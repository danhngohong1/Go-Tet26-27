import {
  KIEU_DEN, kiemTra, chuanSdt, chuanTen, congKhai, CORS_HEADERS, jsonRes, layTongVaKieu
} from '../../../tha-den/cf-shared.js';

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return jsonRes({ ok: false, loi: 'chua-gan-db', thongBao: 'Chưa gắn D1 database.' }, 503);
  const url = new URL(request.url);
  const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit'), 10) || 40, 1), 80);
  const sau = Math.max(parseInt(url.searchParams.get('sau'), 10) || 0, 0);

  const [rowsRes, tk] = await Promise.all([
    env.DB.prepare('SELECT id, tao_luc, ten, uoc, kieu FROM den WHERE an = 0 AND id > ? ORDER BY id DESC LIMIT ?')
      .bind(sau, limit)
      .all(),
    layTongVaKieu(env.DB)
  ]);

  return jsonRes({
    ok: true,
    tong: tk.tong,
    theoKieu: tk.theoKieu,
    den: (rowsRes.results || []).map(congKhai)
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return jsonRes({ ok: false, loi: 'chua-gan-db', thongBao: 'Chưa gắn D1 database.' }, 503);

  let b;
  try {
    b = await request.json();
  } catch (e) {
    return jsonRes({ ok: false, loi: 'du-lieu' }, 400);
  }

  const ten = chuanTen(b.ten);
  const sdt = chuanSdt(b.sdt);
  const uoc = String(b.uoc || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  const kieu = KIEU_DEN.includes(b.kieu) ? b.kieu : 'den-troi';
  const booth = String(b.booth || '').normalize('NFC').replace(/[^\p{L}\p{N} !.\-]/gu, '').trim().slice(0, 40);

  if (!ten) return jsonRes({ ok: false, loi: 'ten', thongBao: 'Họ tên chưa hợp lệ.' }, 400);
  if (!sdt) return jsonRes({ ok: false, loi: 'sdt', thongBao: 'Số điện thoại chưa đúng.' }, 400);
  if (b.dongY !== true) return jsonRes({ ok: false, loi: 'dong-y', thongBao: 'Bạn cần đồng ý điều khoản.' }, 400);
  if (uoc.length < 2 || uoc.length > 220) {
    return jsonRes({ ok: false, loi: 'uoc', thongBao: 'Nội dung trên đèn từ 2 đến 220 ký tự.' }, 400);
  }

  const blockWords = env.BLOCK_WORDS || '';
  if (kiemTra(ten, blockWords) || kiemTra(uoc, blockWords)) {
    return jsonRes({ ok: false, loi: 'kiem-duyet', thongBao: 'Điều ước chưa phù hợp để thả lên bầu trời chung. Bạn viết lại giúp nhé.' }, 400);
  }

  const ip = request.headers.get('cf-connecting-ip') || (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const ua = String(request.headers.get('user-agent') || '').slice(0, 200);
  const sid = String(b.sid || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);

  const cntRow = await env.DB.prepare('SELECT COUNT(*) AS n FROM den WHERE sdt = ?').bind(sdt).first();
  const lanThu = (Number(cntRow?.n) || 0) + 1;
  const nhanLoc = lanThu === 1 ? 1 : 0;
  const taoLuc = new Date().toISOString();

  const row = await env.DB.prepare(
    'INSERT INTO den (tao_luc, ten, sdt, uoc, kieu, booth, lan_thu, nhan_loc, ip, ua, sid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *'
  ).bind(taoLuc, ten, sdt, uoc, kieu, booth, lanThu, nhanLoc, ip, ua, sid).first();

  if (sid) {
    await env.DB.prepare("UPDATE luot_choi SET sdt = ? WHERE sid = ? AND (sdt IS NULL OR sdt = '')").bind(sdt, sid).run().catch(() => {});
  }

  const tk = await layTongVaKieu(env.DB);
  return jsonRes({
    ok: true,
    id: row.id,
    so: row.id,
    lanThu: row.lan_thu,
    nhanLoc: !!row.nhan_loc,
    tong: tk.tong,
    theoKieu: tk.theoKieu,
    den: congKhai(row)
  });
}
