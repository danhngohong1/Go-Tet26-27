/* Kiểm duyệt nội dung cho game Thả đèn ước nguyện.
 * Dùng chung cho trang game (trình duyệt) và máy chủ (Node), để hai bên chặn giống hệt nhau.
 * Muốn chặn thêm từ: thêm vào các danh sách dưới đây, hoặc đặt biến môi trường BLOCK_WORDS trên máy chủ
 * (các từ cách nhau bằng dấu phẩy).
 */
(function (root) {
  'use strict';

  // Từ/cụm từ CÓ DẤU, so khớp nguyên từ (đã viết thường).
  var CO_DAU = [
    'địt', 'đụ', 'đéo', 'đếch', 'lồn', 'buồi', 'cặc', 'cứt', 'đĩ', 'điếm', 'đái',
    'óc chó', 'chó đẻ', 'chó má', 'mẹ mày', 'bố mày', 'mả mẹ', 'súc vật', 'khốn nạn', 'thằng ngu', 'con ngu',
    'đồ ngu', 'chết tiệt', 'cút',
    'cộng sản', 'phản động', 'biểu tình', 'đả đảo', 'việt tân'
  ];

  // Viết KHÔNG DẤU / viết tắt / tiếng Anh, so khớp sau khi bỏ dấu.
  var KHONG_DAU = [
    'dm', 'dmm', 'dcm', 'dcmm', 'dkm', 'dmcs', 'vcl', 'vkl', 'vcc', 'vl', 'clm', 'cmm', 'cmnr', 'dume', 'duma', 'ditme',
    'dit me', 'du ma', 'oc cho',
    'fuck', 'fck', 'shit', 'bitch', 'dick', 'pussy', 'porn', 'sex', 'xxx',
    // Đối thủ: không hiện tên đối thủ trên bầu trời đèn của FPT
    'viettel', 'vnpt', 'vinaphone', 'mobifone', 'cmc', 'sctv', 'vtvcab', 'vietnamobile', 'itel'
  ];

  // Chỉ chặn khi khách GÕ KHÔNG DẤU đúng từ này. Các từ dễ nhầm như "lon" (lớn), "cac" (các), "buoi" (buổi),
  // "deo" (đeo) không chặn để tránh chặn nhầm lời chúc bình thường; nhân viên ẩn tay trong trang quản trị nếu cần.
  var CHI_KHI_KHONG_DAU = { 'dit': 1 };

  function boDau(s) {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }
  function chuan(s) {
    return ' ' + String(s || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
  }

  var them = [];
  function themTu(ds) {
    them = (ds || []).map(function (w) { return String(w).trim().toLowerCase(); }).filter(Boolean);
  }

  /** Trả về null nếu ổn, hoặc chuỗi lý do nếu không ổn. */
  function kiemTra(text) {
    var raw = String(text || '');
    var t = chuan(raw);
    var u = boDau(t);
    var i, w;
    for (i = 0; i < CO_DAU.length; i++) if (t.indexOf(' ' + CO_DAU[i] + ' ') >= 0) return 'tu-ngu';
    for (i = 0; i < KHONG_DAU.length; i++) if (u.indexOf(' ' + KHONG_DAU[i] + ' ') >= 0) return 'tu-ngu';
    for (i = 0; i < them.length; i++) {
      w = them[i];
      if (t.indexOf(' ' + w + ' ') >= 0 || u.indexOf(' ' + boDau(w) + ' ') >= 0) return 'tu-ngu';
    }
    var tok = t.trim().split(' ');
    for (i = 0; i < tok.length; i++) {
      w = tok[i];
      if (CHI_KHI_KHONG_DAU[w] && boDau(w) === w) return 'tu-ngu';
    }
    // Không cho số điện thoại, đường link, email trong điều ước
    if (/\d[\d .\-]{7,}\d/.test(raw)) return 'so';
    if (/(https?:|www\.|\.com|\.vn|\.net|@)/i.test(raw)) return 'link';
    return null;
  }

  /** Chuẩn hóa số điện thoại Việt Nam. Trả về "0xxxxxxxxx" hoặc null nếu sai. */
  function chuanSdt(s) {
    var d = String(s || '').replace(/[\s.\-()]/g, '');
    if (/^\+?84/.test(d)) d = '0' + d.replace(/^\+?84/, '');
    return /^0(3|5|7|8|9)\d{8}$/.test(d) ? d : null;
  }

  /** Chuẩn hóa họ tên: bỏ khoảng trắng thừa, chỉ cho chữ và khoảng trắng. */
  function chuanTen(s) {
    var t = String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim();
    if (t.length < 2 || t.length > 30) return null;
    if (!/^[\p{L} .'-]+$/u.test(t)) return null;
    // Viết hoa chữ cái đầu mỗi từ: "trần thị thùy" → "Trần Thị Thùy"
    return t.split(' ').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }).join(' ');
  }

  /** Tên hiện công khai trên bầu trời: tối đa 2 chữ cuối (Trần Thị Thùy → Thị Thùy → "Thùy" nếu tên đệm là Thị/Văn). */
  function tenNgan(ten) {
    var p = String(ten || '').trim().split(/\s+/);
    if (p.length <= 2) return p.join(' ');
    var a = p[p.length - 2], b = p[p.length - 1];
    if (/^(thị|văn|thi|van)$/i.test(a)) return b;
    return a + ' ' + b;
  }

  var api = { kiemTra: kiemTra, chuanSdt: chuanSdt, chuanTen: chuanTen, tenNgan: tenNgan, themTu: themTu, boDau: boDau };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KiemDuyet = api;
})(this);
