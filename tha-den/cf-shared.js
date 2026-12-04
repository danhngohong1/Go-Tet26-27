/* Tiện ích & kiểm duyệt dùng chung cho Cloudflare Pages Functions (game Thả đèn ước nguyện) */

export const KIEU_DEN = ['den-troi', 'den-do', 'hoa-dang'];

const CO_DAU = [
  'địt', 'đụ', 'đéo', 'đếch', 'lồn', 'buồi', 'cặc', 'cứt', 'đĩ', 'điếm', 'đái',
  'óc chó', 'chó đẻ', 'chó má', 'mẹ mày', 'bố mày', 'mả mẹ', 'súc vật', 'khốn nạn', 'thằng ngu', 'con ngu',
  'đồ ngu', 'chết tiệt', 'cút',
  'cộng sản', 'phản động', 'biểu tình', 'đả đảo', 'việt tân'
];

const KHONG_DAU = [
  'dm', 'dmm', 'dcm', 'dcmm', 'dkm', 'dmcs', 'vcl', 'vkl', 'vcc', 'vl', 'clm', 'cmm', 'cmnr', 'dume', 'duma', 'ditme',
  'dit me', 'du ma', 'oc cho',
  'fuck', 'fck', 'shit', 'bitch', 'dick', 'pussy', 'porn', 'sex', 'xxx',
  'viettel', 'vnpt', 'vinaphone', 'mobifone', 'cmc', 'sctv', 'vtvcab', 'vietnamobile', 'itel'
];

const CHI_KHI_KHONG_DAU = { dit: 1 };

const HO = [
  'nguyễn', 'trần', 'lê', 'phạm', 'huỳnh', 'phan', 'vũ', 'võ', 'đặng', 'bùi', 'đỗ', 'hồ', 'ngô', 'dương', 'lý',
  'đào', 'đinh', 'trương', 'trịnh', 'đoàn', 'lương', 'tạ', 'tô', 'vương', 'thái', 'kiều', 'quách', 'tăng', 'lưu', 'triệu'
];

export function boDau(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}

function chuan(s) {
  return ' ' + String(s || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
}

export function kiemTra(text, blockWords = '') {
  const raw = String(text || '');
  const t = chuan(raw);
  const u = boDau(t);
  for (const w of CO_DAU) if (t.includes(' ' + w + ' ')) return 'tu-ngu';
  for (const w of KHONG_DAU) if (u.includes(' ' + w + ' ')) return 'tu-ngu';
  if (blockWords) {
    for (const w of blockWords.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)) {
      if (t.includes(' ' + w + ' ') || u.includes(' ' + boDau(w) + ' ')) return 'tu-ngu';
    }
  }
  for (const w of t.trim().split(' ')) {
    if (CHI_KHI_KHONG_DAU[w] && boDau(w) === w) return 'tu-ngu';
  }
  if (/\d[\d .\-]{7,}\d/.test(raw)) return 'so';
  if (/(https?:|www\.|\.com|\.vn|\.net|@)/i.test(raw)) return 'link';
  return null;
}

export function chuanSdt(s) {
  let d = String(s || '').replace(/[\s.\-()]/g, '');
  if (/^\+?84/.test(d)) d = '0' + d.replace(/^\+?84/, '');
  return /^0(3|5|7|8|9)\d{8}$/.test(d) ? d : null;
}

export function chuanTen(s) {
  const t = String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  if (t.length < 2 || t.length > 30) return null;
  if (!/^[\p{L} .'-]+$/u.test(t)) return null;
  return t.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export function tenNgan(ten) {
  let p = String(ten || '').trim().split(/\s+/);
  if (p.length >= 2 && HO.includes(p[0].toLowerCase())) p = p.slice(1);
  if (p.length <= 1) return p.join(' ');
  const a = p[p.length - 2], b = p[p.length - 1];
  if (/^(thị|văn|thi|van)$/i.test(a)) return b;
  return a + ' ' + b;
}

export function congKhai(r) {
  return { id: r.id, t: new Date(r.tao_luc).getTime(), ten: tenNgan(r.ten), uoc: r.uoc, kieu: r.kieu };
}

export function gioVN(d) {
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date(d))) p[x.type] = x.value;
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}:${p.second}`;
}

export function ngayVN(d) {
  return new Date(new Date(d).getTime() + 7 * 3600e3).toISOString().slice(0, 10);
}

export function gioVNSo(d) {
  return new Date(new Date(d).getTime() + 7 * 3600e3).getUTCHours();
}

export function oCsv(v) {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-admin-key',
  'Access-Control-Max-Age': '86400'
};

export function jsonRes(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
      ...extraHeaders
    }
  });
}

export async function layTongVaKieu(DB) {
  const [tongRow, kieuRows] = await Promise.all([
    DB.prepare('SELECT COUNT(*) AS n FROM den WHERE an = 0').first(),
    DB.prepare('SELECT kieu, COUNT(*) AS n FROM den WHERE an = 0 GROUP BY kieu').all()
  ]);
  const theoKieu = { 'den-troi': 0, 'den-do': 0, 'hoa-dang': 0 };
  for (const r of (kieuRows.results || [])) {
    if (r.kieu in theoKieu) theoKieu[r.kieu] = Number(r.n) || 0;
  }
  return { tong: Number(tongRow?.n) || 0, theoKieu };
}
