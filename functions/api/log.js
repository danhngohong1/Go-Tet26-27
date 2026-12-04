import { CORS_HEADERS, jsonRes } from '../../tha-den/cf-shared.js';

const GAMES = new Set(['lac-que', 'thay-do']);

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return jsonRes({ ok: false, loi: 'chua-gan-db' }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return jsonRes({ ok: false, loi: 'du-lieu' }, 400);
  }

  const game = String(b.game || '').trim();
  if (!GAMES.has(game)) return jsonRes({ ok: false, loi: 'game' }, 400);

  const ten = String(b.ten || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 40);
  const ketQua = String(b.ketQua || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 120);
  const chiTiet = String(b.chiTiet || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 220);
  const booth = String(b.booth || '').normalize('NFC').replace(/[^\p{L}\p{N} !.\-]/gu, '').trim().slice(0, 40);
  const sid = String(b.sid || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const sdt = String(b.sdt || '').replace(/[^0-9]/g, '').slice(0, 15);
  const ip = request.headers.get('cf-connecting-ip') || (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const taoLuc = new Date().toISOString();

  await env.DB.prepare(
    'INSERT INTO luot_choi (tao_luc, game, ten, ket_qua, chi_tiet, booth, ip, sid, sdt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(taoLuc, game, ten, ketQua, chiTiet, booth, ip, sid, sdt).run();

  return jsonRes({ ok: true });
}
