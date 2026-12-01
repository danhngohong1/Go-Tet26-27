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
    // Viết hoa chữ cái đầu mỗi từ, giữ nguyên phần còn lại: "trần thị thùy" → "Trần Thị Thùy", "TuấnPA" giữ "TuấnPA"
    return t.split(' ').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }

  // Họ phổ biến (bỏ khỏi tên hiện trên trời). Không đưa Hoàng, Mai, Hà, Lâm, Châu, Cao vì cũng hay là tên gọi.
  var HO = ['nguyễn', 'trần', 'lê', 'phạm', 'huỳnh', 'phan', 'vũ', 'võ', 'đặng', 'bùi', 'đỗ', 'hồ', 'ngô', 'dương', 'lý',
    'đào', 'đinh', 'trương', 'trịnh', 'đoàn', 'lương', 'tạ', 'tô', 'vương', 'thái', 'kiều', 'quách', 'tăng', 'lưu', 'triệu'];
  /** Tên gọi hiện công khai trên bầu trời, không lộ họ tên đầy đủ:
   *  "Trần Thị Thùy" → "Thùy", "Nguyễn Ngọc Anh" → "Ngọc Anh", "Nguyễn Hoàng" → "Hoàng", "Ngọc Anh" → "Ngọc Anh", "TuấnPA" → "TuấnPA" */
  function tenNgan(ten) {
    var p = String(ten || '').trim().split(/\s+/);
    if (p.length >= 2 && HO.indexOf(p[0].toLowerCase()) >= 0) p = p.slice(1);
    if (p.length <= 1) return p.join(' ');
    var a = p[p.length - 2], b = p[p.length - 1];
    if (/^(thị|văn|thi|van)$/i.test(a)) return b;
    return a + ' ' + b;
  }

  var api = { kiemTra: kiemTra, chuanSdt: chuanSdt, chuanTen: chuanTen, tenNgan: tenNgan, themTu: themTu, boDau: boDau };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KiemDuyet = api;
})(this);
