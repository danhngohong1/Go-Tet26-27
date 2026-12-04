import { gioVN, ngayVN, gioVNSo, oCsv, CORS_HEADERS, jsonRes } from '../../../../tha-den/cf-shared.js';

function dungMatKhau(req, secret) {
  if (!secret) return false;
  const got = String(req.headers.get('x-admin-key') || '');
  if (got.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ secret.charCodeAt(i);
  return diff === 0;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequest({ request, env, params }) {
  if (!env.DB) return jsonRes({ ok: false, loi: 'chua-gan-db', thongBao: 'Chưa gắn D1 database.' }, 503);
  const adminPw = env.ADMIN_PASSWORD || '';
  if (!adminPw) return jsonRes({ ok: false, loi: 'chua-dat-mat-khau', thongBao: 'Máy chủ chưa đặt ADMIN_PASSWORD.' }, 503);
  if (!dungMatKhau(request, adminPw)) return jsonRes({ ok: false, loi: 'sai-mat-khau', thongBao: 'Sai mật khẩu.' }, 401);

  const sub = Array.isArray(params.path) ? params.path.join('/') : String(params.path || '');

  if (sub === 'thong-ke' && request.method === 'GET') {
    const res = await env.DB.prepare('SELECT id, tao_luc, sdt, kieu, booth, an, nhan_loc FROM den').all();
    const ds = res.results || [];
    const booth = {}, kieu = {}, ngay = {}, gio = Array(24).fill(0);
    const homNay = ngayVN(new Date());
    let tNay = 0, lNay = 0, loc = 0, an = 0;
    const sdtSet = new Set();

    for (const x of ds) {
      sdtSet.add(x.sdt);
      if (x.nhan_loc) loc++;
      if (x.an) an++;
      const bKey = x.booth || '(không rõ)';
      booth[bKey] = (booth[bKey] || 0) + 1;
      kieu[x.kieu] = (kieu[x.kieu] || 0) + 1;
      const d = ngayVN(x.tao_luc);
      ngay[d] = (ngay[d] || 0) + 1;
      if (d === homNay) {
        tNay++;
        if (x.nhan_loc) lNay++;
        gio[gioVNSo(x.tao_luc)]++;
      }
    }

    return jsonRes({
      ok: true,
      luuTru: 'd1',
      tong: ds.length,
      khach: sdtSet.size,
      loc,
      an,
      homNay: tNay,
      locHomNay: lNay,
      theoBooth: Object.entries(booth).map(([b, n]) => ({ booth: b, n })).sort((a, b) => b.n - a.n),
      theoKieu: Object.entries(kieu).map(([k, n]) => ({ kieu: k, n })),
      theoNgay: Object.entries(ngay).map(([d, n]) => ({ ngay: d, n })).sort((a, b) => (a.ngay < b.ngay ? -1 : 1)).slice(-30),
      theoGio: gio
    });
  }

  if (sub === 'den' && request.method === 'GET') {
    const res = await env.DB.prepare('SELECT * FROM den ORDER BY id DESC').all();
    return jsonRes({
      ok: true,
      den: (res.results || []).map((r) => ({
        id: r.id,
        t: new Date(r.tao_luc).getTime(),
        ten: r.ten,
        sdt: r.sdt,
        uoc: r.uoc,
        kieu: r.kieu,
        booth: r.booth,
        an: !!r.an,
        lanThu: r.lan_thu,
        nhanLoc: !!r.nhan_loc
      }))
    });
  }

  const m = sub.match(/^den\/(\d+)\/an$/);
  if (m && request.method === 'POST') {
    let b;
    try { b = await request.json(); } catch (e) { return jsonRes({ ok: false }, 400); }
    const anVal = b.an !== false ? 1 : 0;
    const upd = await env.DB.prepare('UPDATE den SET an = ? WHERE id = ?').bind(anVal, Number(m[1])).run();
    const changed = (upd.meta?.changes || 0) > 0;
    return jsonRes({ ok: changed }, changed ? 200 : 404);
  }

  if (sub === 'xuat.csv' && request.method === 'GET') {
    const res = await env.DB.prepare('SELECT * FROM den ORDER BY id ASC').all();
    const rows = res.results || [];
    const tenKieu = { 'den-troi': 'Đèn trời', 'den-do': 'Đèn trời đỏ', 'hoa-dang': 'Hoa đăng' };
    const head = ['STT', 'Thời gian', 'Họ tên', 'Số điện thoại', 'Điều ước', 'Kiểu đèn', 'Booth', 'Lần thả', 'Nhận lộc', 'Trạng thái'];
    const lines = [head.map(oCsv).join(',')];
    for (const r of rows) {
      lines.push(
        [r.id, gioVN(r.tao_luc), r.ten].map(oCsv)
          .concat('="' + r.sdt + '"')
          .concat([r.uoc, tenKieu[r.kieu] || r.kieu, r.booth || '', r.lan_thu, r.nhan_loc ? 'Có' : 'Không', r.an ? 'Đã ẩn' : 'Hiện'].map(oCsv))
          .join(',')
      );
    }
    const ngay = new Date().toISOString().slice(0, 10);
    return new Response('\uFEFF' + lines.join('\r\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="tha-den-${ngay}.csv"`,
        ...CORS_HEADERS
      }
    });
  }

  if (sub === 'xuat.json' && request.method === 'GET') {
    const res = await env.DB.prepare('SELECT * FROM den ORDER BY id ASC').all();
    const rows = res.results || [];
    const ngay = new Date().toISOString().slice(0, 10);
    const payload = {
      exported_at: new Date().toISOString(),
      database: 'tet2026-tha-den (Cloudflare D1)',
      total: rows.length,
      rows
    };
    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="tha-den-db-${ngay}.json"`,
        ...CORS_HEADERS
      }
    });
  }

  if (sub === 'xuat.sql' && request.method === 'GET') {
    const res = await env.DB.prepare('SELECT * FROM den ORDER BY id ASC').all();
    const rows = res.results || [];
    const ngay = new Date().toISOString().slice(0, 10);
    const sq = (v) => v == null ? 'NULL' : "'" + String(v).replace(/'/g, "''") + "'";
    const lines = [
      `-- Backup DB tet2026-tha-den (Cloudflare D1) - ${new Date().toISOString()}`,
      'CREATE TABLE IF NOT EXISTS den (',
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,',
      '  tao_luc TEXT NOT NULL,',
      '  ten TEXT NOT NULL,',
      '  sdt TEXT NOT NULL,',
      '  uoc TEXT NOT NULL,',
      '  kieu TEXT NOT NULL,',
      '  booth TEXT DEFAULT \'\',',
      '  an INTEGER NOT NULL DEFAULT 0,',
      '  lan_thu INTEGER NOT NULL DEFAULT 1,',
      '  nhan_loc INTEGER NOT NULL DEFAULT 0,',
      '  ip TEXT DEFAULT \'\',',
      '  ua TEXT DEFAULT \'\'',
      ');',
      ''
    ];
    for (const r of rows) {
      lines.push(
        `INSERT INTO den (id, tao_luc, ten, sdt, uoc, kieu, booth, an, lan_thu, nhan_loc, ip, ua) VALUES (` +
        `${Number(r.id)}, ${sq(r.tao_luc)}, ${sq(r.ten)}, ${sq(r.sdt)}, ${sq(r.uoc)}, ${sq(r.kieu)}, ${sq(r.booth || '')}, ` +
        `${r.an ? 1 : 0}, ${Number(r.lan_thu) || 1}, ${r.nhan_loc ? 1 : 0}, ${sq(r.ip || '')}, ${sq(r.ua || '')});`
      );
    }
    return new Response(lines.join('\n') + '\n', {
      status: 200,
      headers: {
        'Content-Type': 'application/sql; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="tha-den-db-${ngay}.sql"`,
        ...CORS_HEADERS
      }
    });
  }

  return jsonRes({ ok: false }, 404);
}
