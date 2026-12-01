# Go! Tết 26–27 · Thầy Đồ AI cho chữ

Mini-game tương tác cho booth Tết **FTEL30 × GO!** của **FPT Telecom** (Xuân Đinh Mùi 2027).
Khách trò chuyện với ông đồ: thầy hỏi tên, hỏi điều mong cầu, an ủi khi khách buồn, rồi viết tặng một chữ thư pháp trên tấm liễn có logo FPT Telecom. Khách lưu ảnh chữ hoặc chụp ảnh kỷ niệm cùng thầy.

![Thầy Đồ AI cho chữ](docs/images/man-hinh-cho.jpg)

- **Tài liệu chi tiết:** [docs/TAI-LIEU-DU-AN.md](docs/TAI-LIEU-DU-AN.md)
- **Toàn bộ game:** [`thay-do-ai/index.html`](thay-do-ai/index.html), một file duy nhất, không cần máy chủ

## Điểm chính
- Ông đồ tranh chân thực: thở, chớp mắt, mấp máy miệng theo giọng, vẫy tay, viết chữ, trao liễn, vuốt râu.
- 99 câu thoại thu sẵn bằng giọng ông cụ; nghe khách qua micro hoặc bàn phím.
- Nhận biết khách đang buồn, mệt, lo, xui, chia tay, ốm đau để an ủi và chọn chữ hợp lòng; câu rất nặng có thẻ đường dây hỗ trợ.
- Liễn mở cuộn, chữ hiện theo nét cọ; nhạc nền đàn tranh, nhạc Tết, tiếng gió, chiêng, nốt đàn (tất cả tự soạn).
- Ảnh "Lưu ảnh chữ" 1080×1440 và khung ảnh kỷ niệm 1080×1350, ghép ngay trên máy khách.

## Deploy nhanh
Game là trang tĩnh, chỉ cần host thư mục `thay-do-ai/` qua **HTTPS** (micro và camera yêu cầu https).

| Cách | Làm gì |
|---|---|
| **GitHub Pages** | Settings → Pages → Branch `main`, thư mục `/ (root)` → Save. Game ở `https://<tài-khoản>.github.io/<repo>/thay-do-ai/` |
| **Render** | New → Blueprint → chọn repo (đọc `render.yaml`), hoặc Static Site với Root Directory `thay-do-ai`, Publish `.` |
| **Netlify** | Kéo thả thư mục `thay-do-ai` vào https://app.netlify.com/drop |
| **Host khác** | Chép `thay-do-ai/index.html` lên máy chủ có HTTPS |

Hướng dẫn vận hành ở booth (thiết bị, cho nhạc tự phát, checklist, xử lý sự cố): xem [mục 7 của tài liệu](docs/TAI-LIEU-DU-AN.md#7-vận-hành-ở-booth).

## Cấu trúc
```
README.md                 Giới thiệu + deploy nhanh
index.html                Trang mở đầu, tự chuyển sang thay-do-ai/
render.yaml               Cấu hình Render
docs/                     Tài liệu dự án + ảnh chụp màn hình
thay-do-ai/index.html     TOÀN BỘ GAME
thay-do-ai/netlify.toml   Cấu hình Netlify
thay-do-ai/tools/         Script + ảnh gốc để dựng lại giọng, tranh, liễn, nhạc (không cần khi deploy)
```

## Lưu ý bản quyền
Font thư pháp **Fz Thu Phap Giao Long** cần xin phép hoặc mua bản quyền từ tác giả trước khi dùng cho sự kiện thương mại. Giọng thầy dùng mô hình Piper `vi_VN-vais1000-medium` (dữ liệu VAIS-1000, CC BY 4.0). Chi tiết ở [mục 10 của tài liệu](docs/TAI-LIEU-DU-AN.md#10-bản-quyền-và-lưu-ý-pháp-lý).
