/* Máy chủ game Thả đèn ước nguyện – FTEL30 × GO!
 *
 * Chạy:  npm install && node server.js        (mặc định cổng 3000)
 * Biến môi trường:
 *   DATABASE_URL    chuỗi kết nối Postgres (Neon). Không đặt → lưu tạm trong bộ nhớ (mất khi khởi động lại).
 *   ADMIN_PASSWORD  mật khẩu trang quản trị /admin.html. Không đặt → trang quản trị bị khóa.
 *   BLOCK_WORDS     từ cần chặn thêm, cách nhau bằng dấu phẩy (tùy chọn).
 *   PORT            cổng (Render tự đặt).
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const KD = require('./kiem-duyet.js');

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const KIEU_DEN = ['den-troi', 'den-do', 'hoa-dang'];
if (process.env.BLOCK_WORDS) KD.themTu(process.env.BLOCK_WORDS.split(','));

/* ---------------- Lưu trữ ---------------- */
let db; // { them, ganDay, tatCa, an, thongKe, dem }

function taoBoNho() {
  const ds = [];
  let id = 0;
  console.warn('[tha-den] Chưa có DATABASE_URL: dữ liệu chỉ lưu trong bộ nhớ, sẽ mất khi máy chủ khởi động lại.');
  return {
    loai: 'bo-nho',
    async them(r) {
      const lan = ds.filter((x) => x.sdt === r.sdt).length + 1;
      const row = { id: ++id, tao_luc: new Date(), ...r, an: false, lan_thu: lan, nhan_loc: lan === 1 };
      ds.push(row);
      return row;
    },
    async ganDay(limit, sauId) {
      return ds.filter((x) => !x.an && x.id > sauId).slice(-limit).reverse();
    },
    async dem() { return ds.filter((x) => !x.an).length; },
    async demKieu() {
      const r = { 'den-troi': 0, 'den-do': 0, 'hoa-dang': 0 };
      for (const x of ds) if (!x.an && x.kieu in r) r[x.kieu]++;
      return r;
    },
    async tatCa() { return ds.slice().reverse(); },
    async an(idDen, an) { const x = ds.find((d) => d.id === idDen); if (x) x.an = an; return !!x; },
    async thongKe() {
      const booth = {};
      for (const x of ds) booth[x.booth || '(không rõ)'] = (booth[x.booth || '(không rõ)'] || 0) + 1;
      const kieu = {}, ngay = {}, gio = Array(24).fill(0), homNay = ngayVN(new Date());
      let tNay = 0, lNay = 0;
      for (const x of ds) {
        kieu[x.kieu] = (kieu[x.kieu] || 0) + 1;
        const d = ngayVN(x.tao_luc); ngay[d] = (ngay[d] || 0) + 1;
        if (d === homNay) { tNay++; if (x.nhan_loc) lNay++; gio[gioVNSo(x.tao_luc)]++; }
      }
      return {
        tong: ds.length,
        khach: new Set(ds.map((x) => x.sdt)).size,
        loc: ds.filter((x) => x.nhan_loc).length,
        an: ds.filter((x) => x.an).length,
        homNay: tNay, locHomNay: lNay,
        theoBooth: Object.entries(booth).map(([b, n]) => ({ booth: b, n })).sort((a, b) => b.n - a.n),
        theoKieu: Object.entries(kieu).map(([k, n]) => ({ kieu: k, n })),
        theoNgay: Object.entries(ngay).map(([d, n]) => ({ ngay: d, n })).sort((a, b) => a.ngay < b.ngay ? -1 : 1).slice(-30),
        theoGio: gio
      };
    }
  };
}

async function taoPostgres(url) {
  const { Pool } = require('pg');
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url) || /host=\/|@\/|sslmode=disable/.test(url);
  const pool = new Pool({ connectionString: url, max: 5, ssl: local ? false : { rejectUnauthorized: true } });
  await pool.query(`
    create table if not exists den (
      id        serial primary key,
      tao_luc   timestamptz not null default now(),
      ten       text not null,
      sdt       text not null,
      uoc       text not null,
      kieu      text not null,
      booth     text,
      an        boolean not null default false,
      lan_thu   int not null default 1,
      nhan_loc  boolean not null default false,
      ip        text,
      ua        text
    );
    create index if not exists den_sdt_idx on den (sdt);
  `);
  console.log('[tha-den] Đã kết nối Postgres.');
  return {
    loai: 'postgres',
    async them(r) {
      // Khóa theo số điện thoại để hai lượt gửi cùng lúc không cùng được nhận lộc
      const c = await pool.connect();
      try {
        await c.query('begin');
        await c.query('select pg_advisory_xact_lock(hashtext($1))', [r.sdt]);
        const { rows: [{ n }] } = await c.query('select count(*)::int n from den where sdt=$1', [r.sdt]);
        const lan = n + 1;
        const { rows: [row] } = await c.query(
          `insert into den (ten,sdt,uoc,kieu,booth,lan_thu,nhan_loc,ip,ua) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *`,
          [r.ten, r.sdt, r.uoc, r.kieu, r.booth, lan, lan === 1, r.ip, r.ua]
        );
        await c.query('commit');
        return row;
      } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
    },
    async ganDay(limit, sauId) {
      const { rows } = await pool.query(
        'select id,tao_luc,ten,uoc,kieu from den where not an and id>$2 order by id desc limit $1', [limit, sauId]);
      return rows;
    },
    async dem() { const { rows: [{ n }] } = await pool.query('select count(*)::int n from den where not an'); return n; },
    async demKieu() {
      const { rows } = await pool.query('select kieu, count(*)::int n from den where not an group by 1');
      const r = { 'den-troi': 0, 'den-do': 0, 'hoa-dang': 0 };
      for (const x of rows) if (x.kieu in r) r[x.kieu] = x.n;
      return r;
    },
    async tatCa() { const { rows } = await pool.query('select * from den order by id desc'); return rows; },
    async an(idDen, an) { const r = await pool.query('update den set an=$2 where id=$1', [idDen, an]); return r.rowCount > 0; },
    async thongKe() {
      const { rows: [t] } = await pool.query(
        'select count(*)::int tong, count(distinct sdt)::int khach, count(*) filter (where nhan_loc)::int loc, count(*) filter (where an)::int an from den');
      const { rows: b } = await pool.query("select coalesce(nullif(booth,''),'(không rõ)') booth, count(*)::int n from den group by 1 order by 2 desc");
      const VN = "(tao_luc at time zone 'Asia/Ho_Chi_Minh')", NAY = "(now() at time zone 'Asia/Ho_Chi_Minh')::date";
      const [{ rows: k }, { rows: d }, { rows: g }, { rows: [h] }] = await Promise.all([
        pool.query('select kieu, count(*)::int n from den group by 1'),
        pool.query(`select to_char(${VN},'YYYY-MM-DD') ngay, count(*)::int n from den where tao_luc > now() - interval '30 days' group by 1 order by 1`),
        pool.query(`select extract(hour from ${VN})::int h, count(*)::int n from den where ${VN}::date = ${NAY} group by 1`),
        pool.query(`select count(*)::int "homNay", count(*) filter (where nhan_loc)::int "locHomNay" from den where ${VN}::date = ${NAY}`)
      ]);
      const gio = Array(24).fill(0); for (const r of g) gio[r.h] = r.n;
      return { ...t, ...h, theoBooth: b, theoKieu: k, theoNgay: d, theoGio: gio };
    }
  };
}

/* ---------------- Tiện ích HTTP ---------------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json' };
const TINH = new Set(['/index.html', '/admin.html', '/kiem-duyet.js', '/assets/giao-long.woff2']);

function guiJson(res, code, obj, them) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(them || {}) });
  res.end(body);
}
function docBody(req, max = 4096) {
  return new Promise((ok, loi) => {
    let n = 0; const parts = [];
    req.on('data', (c) => { n += c.length; if (n > max) { loi(new Error('qua-lon')); req.destroy(); } else parts.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch (e) { loi(e); } });
    req.on('error', loi);
  });
}
function ipCua(req) {
  return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '';
}
function dungMatKhau(req) {
  if (!ADMIN_PASSWORD) return false;
  const a = Buffer.from(String(req.headers['x-admin-key'] || ''));
  const b = Buffer.from(ADMIN_PASSWORD);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Giới hạn: tối đa 120 lượt thả mỗi IP trong 10 phút (wifi siêu thị / 4G nhiều khách dùng chung một IP)
const luot = new Map();
function quaGioiHan(ip) {
  const now = Date.now(), cua = (luot.get(ip) || []).filter((t) => now - t < 600000);
  cua.push(now); luot.set(ip, cua);
  return cua.length > 120;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of luot) if (!v.some((t) => now - t < 600000)) luot.delete(k); }, 600000).unref();

function congKhai(r) {
  return { id: r.id, t: new Date(r.tao_luc).getTime(), ten: KD.tenNgan(r.ten), uoc: r.uoc, kieu: r.kieu };
}
function gioVN(d) { // "01/12/2026 15:26:03" theo giờ Việt Nam
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(d))) p[x.type] = x.value;
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}:${p.second}`;
}
function ngayVN(d) { return new Date(new Date(d).getTime() + 7 * 3600e3).toISOString().slice(0, 10); } // VN không đổi giờ mùa hè
function gioVNSo(d) { return new Date(new Date(d).getTime() + 7 * 3600e3).getUTCHours(); }
function oCsv(v) {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // chống chèn công thức Excel
  return '"' + s.replace(/"/g, '""') + '"';
}

/* ---------------- Định tuyến ---------------- */
async function xuLy(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;

  // Cho phép trang game ở tên miền khác (ví dụ GitHub Pages) gọi API công khai
  if (p === '/api/den') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  }

  if (p === '/api/den' && req.method === 'GET') {
    const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit'), 10) || 40, 1), 80);
    const sau = Math.max(parseInt(url.searchParams.get('sau'), 10) || 0, 0);
    const [rows, tong, theoKieu] = await Promise.all([db.ganDay(limit, sau), db.dem(), db.demKieu()]);
    return guiJson(res, 200, { ok: true, tong, theoKieu, den: rows.map(congKhai) });
  }

  if (p === '/api/den' && req.method === 'POST') {
    const ip = ipCua(req);
    if (quaGioiHan(ip)) return guiJson(res, 429, { ok: false, loi: 'nhieu-qua', thongBao: 'Bạn thả nhanh quá, chờ một chút rồi thử lại nhé.' });
    let b;
    try { b = await docBody(req); } catch (e) { return guiJson(res, 400, { ok: false, loi: 'du-lieu' }); }
    const ten = KD.chuanTen(b.ten);
    const sdt = KD.chuanSdt(b.sdt);
    const uoc = String(b.uoc || '').normalize('NFC').replace(/\s+/g, ' ').trim();
    const kieu = KIEU_DEN.includes(b.kieu) ? b.kieu : 'den-troi';
    const booth = String(b.booth || '').normalize('NFC').replace(/[^\p{L}\p{N} !.\-]/gu, '').trim().slice(0, 40);
    if (!ten) return guiJson(res, 400, { ok: false, loi: 'ten', thongBao: 'Họ tên chưa hợp lệ.' });
    if (!sdt) return guiJson(res, 400, { ok: false, loi: 'sdt', thongBao: 'Số điện thoại chưa đúng.' });
    if (b.dongY !== true) return guiJson(res, 400, { ok: false, loi: 'dong-y', thongBao: 'Bạn cần đồng ý điều khoản.' });
    if (uoc.length < 2 || uoc.length > 220) return guiJson(res, 400, { ok: false, loi: 'uoc', thongBao: 'Nội dung trên đèn từ 2 đến 220 ký tự.' });
    if (KD.kiemTra(ten) || KD.kiemTra(uoc)) {
      return guiJson(res, 400, { ok: false, loi: 'kiem-duyet', thongBao: 'Điều ước chưa phù hợp để thả lên bầu trời chung. Bạn viết lại giúp nhé.' });
    }
    const row = await db.them({ ten, sdt, uoc, kieu, booth, ip, ua: String(req.headers['user-agent'] || '').slice(0, 200) });
    const [tong, theoKieu] = await Promise.all([db.dem(), db.demKieu()]);
    return guiJson(res, 200, { ok: true, id: row.id, so: row.id, lanThu: row.lan_thu, nhanLoc: row.nhan_loc, tong, theoKieu, den: congKhai(row) });
  }

  if (p.startsWith('/api/admin/')) {
    if (!ADMIN_PASSWORD) return guiJson(res, 503, { ok: false, loi: 'chua-dat-mat-khau', thongBao: 'Máy chủ chưa đặt ADMIN_PASSWORD.' });
    if (!dungMatKhau(req)) return guiJson(res, 401, { ok: false, loi: 'sai-mat-khau', thongBao: 'Sai mật khẩu.' });

    if (p === '/api/admin/thong-ke' && req.method === 'GET') return guiJson(res, 200, { ok: true, luuTru: db.loai, ...(await db.thongKe()) });

    if (p === '/api/admin/den' && req.method === 'GET') {
      const rows = await db.tatCa();
      return guiJson(res, 200, { ok: true, den: rows.map((r) => ({
        id: r.id, t: new Date(r.tao_luc).getTime(), ten: r.ten, sdt: r.sdt, uoc: r.uoc, kieu: r.kieu,
        booth: r.booth, an: r.an, lanThu: r.lan_thu, nhanLoc: r.nhan_loc })) });
    }

    const m = p.match(/^\/api\/admin\/den\/(\d+)\/an$/);
    if (m && req.method === 'POST') {
      let b; try { b = await docBody(req); } catch (e) { return guiJson(res, 400, { ok: false }); }
      const ok = await db.an(Number(m[1]), b.an !== false);
      return guiJson(res, ok ? 200 : 404, { ok });
    }

    if (p === '/api/admin/xuat.csv' && req.method === 'GET') {
      const rows = (await db.tatCa()).slice().reverse();
      const ten = { 'den-troi': 'Đèn trời', 'den-do': 'Đèn trời đỏ', 'hoa-dang': 'Hoa đăng' };
      const head = ['STT', 'Thời gian', 'Họ tên', 'Số điện thoại', 'Điều ước', 'Kiểu đèn', 'Booth', 'Lần thả', 'Nhận lộc', 'Trạng thái'];
      const lines = [head.map(oCsv).join(',')];
      for (const r of rows) {
        lines.push([r.id, gioVN(r.tao_luc), r.ten].map(oCsv)
          .concat('="' + r.sdt + '"') // giữ số 0 đầu khi mở bằng Excel
          .concat([r.uoc, ten[r.kieu] || r.kieu, r.booth || '', r.lan_thu, r.nhan_loc ? 'Có' : 'Không', r.an ? 'Đã ẩn' : 'Hiện'].map(oCsv))
          .join(','));
      }
      const ngay = new Date().toISOString().slice(0, 10);
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="tha-den-${ngay}.csv"` });
      return res.end('﻿' + lines.join('\r\n'));
    }
    return guiJson(res, 404, { ok: false });
  }

  if (p.startsWith('/api/')) return guiJson(res, 404, { ok: false });

  if (p === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }

  // Trang tĩnh
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  let f = p === '/' ? '/index.html' : p === '/admin' ? '/admin.html' : p;
  if (!TINH.has(f)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Không tìm thấy'); }
  const file = path.join(__dirname, f);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    const ext = path.extname(file);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.woff2' ? 'public, max-age=2592000, immutable' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
      ...(f === '/admin.html' ? { 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex' } : {})
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

async function batDau() {
  db = process.env.DATABASE_URL ? await taoPostgres(process.env.DATABASE_URL) : taoBoNho();
  if (!ADMIN_PASSWORD) console.warn('[tha-den] Chưa đặt ADMIN_PASSWORD: trang quản trị bị khóa.');
  http.createServer((req, res) => {
    xuLy(req, res).catch((e) => {
      console.error('[tha-den] Lỗi:', e);
      if (!res.headersSent) guiJson(res, 500, { ok: false, loi: 'may-chu', thongBao: 'Máy chủ đang bận, bạn thử lại nhé.' });
      else res.end();
    });
  }).listen(PORT, () => console.log(`[tha-den] Đang chạy ở cổng ${PORT} (lưu trữ: ${db.loai})`));
}
batDau().catch((e) => { console.error('[tha-den] Không khởi động được:', e); process.exit(1); });
