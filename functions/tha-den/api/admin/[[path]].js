import { gioVN, ngayVN, gioVNSo, oCsv, CORS_HEADERS, jsonRes } from '../../../../tha-den/cf-shared.js';

function dungMatKhau(req, secret) {
  if (!secret) return false;
  const got = String(req.headers.get('x-admin-key') || '');
  if (got.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ secret.charCodeAt(i);
  return diff === 0;
}

function gomTheoKhach(denRows, lcRows) {
  const sidToSdt = new Map();
  for (const r of denRows) if (r.sid && r.sdt) sidToSdt.set(r.sid, r.sdt);
  for (const r of lcRows) if (r.sid && r.sdt && !sidToSdt.has(r.sid)) sidToSdt.set(r.sid, r.sdt);

  const map = new Map();
  const getOrMake = (key, sdt) => {
    let cur = map.get(key);
    if (!cur) {
      cur = {
        key,
        ten: '',
        sdt: sdt || '',
        booth: '',
        t: 0,
        lacQue: null,
        thayDo: null,
        thaDen: null,
        soDen: 0,
        nhanLoc: false
      };
      map.set(key, cur);
    }
    return cur;
  };

  for (const r of lcRows) {
    const sdt = r.sdt || (r.sid ? sidToSdt.get(r.sid) : '') || '';
    const key = sdt ? 'sdt:' + sdt : (r.sid ? 'sid:' + r.sid : 'lc:' + r.id);
    const c = getOrMake(key, sdt);
    const ts = new Date(r.tao_luc).getTime();
    if (ts > c.t) c.t = ts;
    if (!c.ten && r.ten) c.ten = r.ten;
    if (!c.booth && r.booth) c.booth = r.booth;
    const item = { ketQua: r.ket_qua || '', chiTiet: r.chi_tiet || '', t: ts };
    if (r.game === 'lac-que' && (!c.lacQue || ts >= c.lacQue.t)) c.lacQue = item;
    if (r.game === 'thay-do' && (!c.thayDo || ts >= c.thayDo.t)) c.thayDo = item;
  }

  for (const r of denRows) {
    const sdt = r.sdt || '';
    const key = sdt ? 'sdt:' + sdt : 'den:' + r.id;
    const c = getOrMake(key, sdt);
    const ts = new Date(r.tao_luc).getTime();
    if (ts > c.t) c.t = ts;
    if (r.ten) c.ten = r.ten; // ưu tiên họ tên đầy đủ từ Thả đèn
    if (r.booth) c.booth = r.booth;
    c.soDen += 1;
    if (r.nhan_loc) c.nhanLoc = true;
    if (!c.thaDen || ts >= c.thaDen.t) {
      c.thaDen = { id: r.id, uoc: r.uoc || '', kieu: r.kieu || 'den-troi', an: !!r.an, t: ts };
    }
  }

  return Array.from(map.values())
    .map((c) => ({
      ...c,
      soGame: (c.lacQue ? 1 : 0) + (c.thayDo ? 1 : 0) + (c.thaDen ? 1 : 0)
    }))
    .sort((a, b) => b.t - a.t);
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
    const [denRes, lcRes] = await Promise.all([
      env.DB.prepare('SELECT id, tao_luc, sdt, kieu, booth, an, nhan_loc FROM den').all(),
      env.DB.prepare('SELECT id, tao_luc, game, booth FROM luot_choi').all().catch(() => ({ results: [] }))
    ]);
    const ds = denRes.results || [];
    const lcs = lcRes.results || [];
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

    let lacQue = 0, lacQueNay = 0, thayDo = 0, thayDoNay = 0;
    for (const x of lcs) {
      const d = ngayVN(x.tao_luc);
      const isToday = d === homNay;
      if (x.game === 'lac-que') { lacQue++; if (isToday) lacQueNay++; }
      else if (x.game === 'thay-do') { thayDo++; if (isToday) thayDoNay++; }
      ngay[d] = (ngay[d] || 0) + 1;
      if (isToday) gio[gioVNSo(x.tao_luc)]++;
      if (x.booth) booth[x.booth] = (booth[x.booth] || 0) + 1;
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
      games: {
        lacQue, lacQueNay,
        thayDo, thayDoNay,
        thaDen: ds.length, thaDenNay: tNay
      },
      theoBooth: Object.entries(booth).map(([b, n]) => ({ booth: b, n })).sort((a, b) => b.n - a.n),
      theoKieu: Object.entries(kieu).map(([k, n]) => ({ kieu: k, n })),
      theoNgay: Object.entries(ngay).map(([d, n]) => ({ ngay: d, n })).sort((a, b) => (a.ngay < b.ngay ? -1 : 1)).slice(-30),
      theoGio: gio
    });
  }

  if (sub === 'khach-hang' && request.method === 'GET') {
    const [denRes, lcRes] = await Promise.all([
      env.DB.prepare('SELECT * FROM den ORDER BY id ASC').all(),
      env.DB.prepare('SELECT * FROM luot_choi ORDER BY id ASC').all().catch(() => ({ results: [] }))
    ]);
    return jsonRes({
      ok: true,
      khachHang: gomTheoKhach(denRes.results || [], lcRes.results || [])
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

  if (sub === 'xuat-khach.csv' && request.method === 'GET') {
    const [denRes, lcRes] = await Promise.all([
      env.DB.prepare('SELECT * FROM den ORDER BY id ASC').all(),
      env.DB.prepare('SELECT * FROM luot_choi ORDER BY id ASC').all().catch(() => ({ results: [] }))
    ]);
    const list = gomTheoKhach(denRes.results || [], lcRes.results || []);
    const tenKieu = { 'den-troi': 'Đèn trời', 'den-do': 'Đèn trời đỏ', 'hoa-dang': 'Hoa đăng' };
    const head = [
      'STT', 'Thời gian gần nhất', 'Họ tên', 'Số điện thoại', 'Tiến độ',
      '1. Lắc quẻ', 'Ngày sinh & Tuổi',
      '2. Thầy Đồ AI (Chữ)', 'Thơ lục bát',
      '3. Thả đèn (Điều ước)', 'Kiểu đèn', 'Số đèn', 'Nhận lộc', 'Booth'
    ];
    const lines = [head.map(oCsv).join(',')];
    list.forEach((c, idx) => {
      lines.push(
        [idx + 1, gioVN(c.t), c.ten || ''].map(oCsv)
          .concat(c.sdt ? '="' + c.sdt + '"' : '""')
          .concat([
            c.soGame + '/3',
            c.lacQue ? c.lacQue.ketQua : '',
            c.lacQue ? c.lacQue.chiTiet : '',
            c.thayDo ? c.thayDo.ketQua : '',
            c.thayDo ? c.thayDo.chiTiet : '',
            c.thaDen ? c.thaDen.uoc : '',
            c.thaDen ? (tenKieu[c.thaDen.kieu] || c.thaDen.kieu) : '',
            c.soDen || 0,
            c.nhanLoc ? 'Đã nhận' : (c.thaDen ? 'Không' : ''),
            c.booth || ''
          ].map(oCsv))
          .join(',')
      );
    });
    const ngay = new Date().toISOString().slice(0, 10);
    return new Response('\uFEFF' + lines.join('\r\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="go-tet-khach-hang-${ngay}.csv"`,
        ...CORS_HEADERS
      }
    });
  }

  if (sub === 'xuat.json' && request.method === 'GET') {
    const [denRes, lcRes] = await Promise.all([
      env.DB.prepare('SELECT * FROM den ORDER BY id ASC').all(),
      env.DB.prepare('SELECT * FROM luot_choi ORDER BY id ASC').all().catch(() => ({ results: [] }))
    ]);
    const denRows = denRes.results || [];
    const lcRows = lcRes.results || [];
    const khachHang = gomTheoKhach(denRows, lcRows);
    const ngay = new Date().toISOString().slice(0, 10);
    const payload = {
      exported_at: new Date().toISOString(),
      database: 'tet2026-tha-den (Cloudflare D1)',
      summary: {
        tong_khach: khachHang.length,
        tha_den: denRows.length,
        lac_que: lcRows.filter((x) => x.game === 'lac-que').length,
        thay_do: lcRows.filter((x) => x.game === 'thay-do').length
      },
      khach_hang: khachHang,
      den: denRows,
      luot_choi: lcRows
    };
    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="go-tet-db-${ngay}.json"`,
        ...CORS_HEADERS
      }
    });
  }

  if (sub === 'xuat.sql' && request.method === 'GET') {
    const [denRes, lcRes] = await Promise.all([
      env.DB.prepare('SELECT * FROM den ORDER BY id ASC').all(),
      env.DB.prepare('SELECT * FROM luot_choi ORDER BY id ASC').all().catch(() => ({ results: [] }))
    ]);
    const denRows = denRes.results || [];
    const lcRows = lcRes.results || [];
    const ngay = new Date().toISOString().slice(0, 10);
    const sq = (v) => v == null ? 'NULL' : "'" + String(v).replace(/'/g, "''") + "'";
    const lines = [
      `-- Backup DB Go! Tet 26-27 (Cloudflare D1) - ${new Date().toISOString()}`,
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
      '  ua TEXT DEFAULT \'\',',
      '  sid TEXT DEFAULT \'\'',
      ');',
      'CREATE TABLE IF NOT EXISTS luot_choi (',
      '  id INTEGER PRIMARY KEY AUTOINCREMENT,',
      '  tao_luc TEXT NOT NULL,',
      '  game TEXT NOT NULL,',
      '  ten TEXT DEFAULT \'\',',
      '  ket_qua TEXT DEFAULT \'\',',
      '  chi_tiet TEXT DEFAULT \'\',',
      '  booth TEXT DEFAULT \'\',',
      '  ip TEXT DEFAULT \'\',',
      '  sid TEXT DEFAULT \'\',',
      '  sdt TEXT DEFAULT \'\'',
      ');',
      ''
    ];
    for (const r of denRows) {
      lines.push(
        `INSERT INTO den (id, tao_luc, ten, sdt, uoc, kieu, booth, an, lan_thu, nhan_loc, ip, ua, sid) VALUES (` +
        `${Number(r.id)}, ${sq(r.tao_luc)}, ${sq(r.ten)}, ${sq(r.sdt)}, ${sq(r.uoc)}, ${sq(r.kieu)}, ${sq(r.booth || '')}, ` +
        `${r.an ? 1 : 0}, ${Number(r.lan_thu) || 1}, ${r.nhan_loc ? 1 : 0}, ${sq(r.ip || '')}, ${sq(r.ua || '')}, ${sq(r.sid || '')});`
      );
    }
    for (const r of lcRows) {
      lines.push(
        `INSERT INTO luot_choi (id, tao_luc, game, ten, ket_qua, chi_tiet, booth, ip, sid, sdt) VALUES (` +
        `${Number(r.id)}, ${sq(r.tao_luc)}, ${sq(r.game)}, ${sq(r.ten || '')}, ${sq(r.ket_qua || '')}, ${sq(r.chi_tiet || '')}, ${sq(r.booth || '')}, ${sq(r.ip || '')}, ${sq(r.sid || '')}, ${sq(r.sdt || '')});`
      );
    }
    return new Response(lines.join('\n') + '\n', {
      status: 200,
      headers: {
        'Content-Type': 'application/sql; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="go-tet-db-${ngay}.sql"`,
        ...CORS_HEADERS
      }
    });
  }

  return jsonRes({ ok: false }, 404);
}
