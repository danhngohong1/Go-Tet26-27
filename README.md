# Go! Tết 26–27 · Mini-game booth FTEL30 × GO!

Bộ mini-game cho booth Tết **FTEL30 × GO!** của **FPT Telecom** (Xuân Đinh Mùi 2027). Repo gồm **3 game chạy song song**. Thầy Đồ AI và Lắc quẻ là trang web tĩnh (một file `index.html`), không cần máy chủ. Thả đèn ước nguyện có máy chủ nhỏ để lưu tên, số điện thoại khách và tạo bầu trời đèn chung:

| | Thầy Đồ AI cho chữ | Lắc quẻ đầu năm | Thả đèn ước nguyện |
|---|---|---|---|
| Ảnh | ![Thầy Đồ AI cho chữ](docs/images/man-hinh-cho.jpg) | ![Lắc quẻ đầu năm](docs/images/lac-que-la-xam.jpg) | ![Thả đèn ước nguyện](docs/images/tha-den-man-hinh-dau.jpg) |
| Chơi thế nào | Trò chuyện với ông đồ: thầy hỏi tên, hỏi điều mong cầu, an ủi khi khách buồn, rồi viết tặng một chữ thư pháp trên tấm liễn. Lưu ảnh chữ hoặc chụp ảnh kỷ niệm cùng thầy. | Nhập tên và ngày sinh, lắc điện thoại đủ 6 giây, que xăm trượt ra, lá xăm năm Đinh Mùi 2027 hiện lên kèm câu chúc có vần của FPT Telecom. Lưu và chia sẻ ảnh lá xăm. | Nhập họ tên + số điện thoại, viết điều ước, chạm để châm lửa, vuốt để thả đèn trời (hoặc kéo hoa đăng xuống hồ). Đèn bay vào bầu trời chung cùng đèn của mọi người. Nhận thiệp kỷ niệm và thẻ nhận lộc. |
| Thư mục | [`thay-do-ai/`](thay-do-ai/) | [`lac-que/`](lac-que/) | [`tha-den/`](tha-den/) |
| Tài liệu chi tiết | [docs/TAI-LIEU-DU-AN.md](docs/TAI-LIEU-DU-AN.md) | [docs/TAI-LIEU-LAC-QUE.md](docs/TAI-LIEU-LAC-QUE.md) | [docs/TAI-LIEU-THA-DEN.md](docs/TAI-LIEU-THA-DEN.md) |
| Thiết bị hợp nhất | Laptop, màn hình cảm ứng, tablet ở booth | Điện thoại của khách (quét QR), tablet | Điện thoại của khách (quét QR) |
| Kích thước | ~4,4 MB + nhạc nền 2,8 MB | ~330 KB + nhạc nền 2,8 MB | ~150 KB + máy chủ Node nhỏ |

Trang gốc [`index.html`](index.html) là **trang chọn game**, dẫn tới ba game. Game Lắc quẻ có link "Ghé xin chữ Thầy Đồ AI" sang game Thầy Đồ; game Thả đèn có link sang cả hai game kia.

## Điểm chính

**Thầy Đồ AI cho chữ**
- Ông đồ tranh chân thực: thở, chớp mắt, mấp máy miệng theo giọng, vẫy tay, viết chữ, trao liễn, vuốt râu.
- 99 câu thoại thu sẵn bằng giọng ông cụ; nghe khách qua micro hoặc bàn phím.
- Nhận biết khách đang buồn, mệt, lo, xui, chia tay, ốm đau để an ủi và chọn chữ hợp lòng; câu rất nặng có thẻ đường dây hỗ trợ.
- Liễn mở cuộn, chữ hiện theo nét cọ; nhạc nền Tết (AudioBay), nhạc kết, tiếng gió, chiêng, nốt đàn (tự soạn).
- Ảnh "Lưu ảnh chữ" 1080×1440 và khung ảnh kỷ niệm 1080×1350, ghép ngay trên máy khách.

**Lắc quẻ đầu năm**
- Lắc điện thoại cộng dồn đủ 6 giây (máy tính: nhấn giữ), có đếm ngược và mốc hồi hộp kèm rung.
- Ống xăm nghiêng dần, que trồi lên rồi trượt ra rơi nảy; tiếng lắc xăm và tiếng que rơi thu âm thật.
- 30 quẻ, tất cả từ Trung Cát trở lên, thơ lục bát đúng vần, lời giải 5 mặt, tuổi can chi theo năm âm lịch, số may mắn theo ngày sinh.
- Mỗi quẻ một câu chúc có vần của FPT Telecom, ví dụ *"Tiền vào như nước, mạng nhà chẳng chậm bước."*
- Nhạc nền Tết ở màn hình đầu và khi lá xăm lật ra (có thể đổi sang mẫu tự soạn bằng `?nhac=A…F`), phát được cả khi iPhone gạt im lặng.
- Ghi chú rõ nội dung quẻ chỉ mang tính giải trí.

**Thả đèn ước nguyện**
- Cảnh đêm Tết vẽ bằng code: trời không trăng đêm mùng 1, đồi, mái chùa, mặt hồ phản chiếu ánh đèn, cành mai vàng rụng cánh.
- 3 kiểu đèn: đèn trời giấy dó, đèn trời đỏ, hoa đăng. Điều ước viết bằng thư pháp ngay trên giấy đèn.
- Chạm bấc để châm, giấy sáng dần; vuốt lên để thả (hoa đăng kéo xuống hồ). Tiếng diêm, lửa, gió, chuông tự tổng hợp.
- Bầu trời chung: các đèn nối nhau bằng sợi sáng ("Kết nối mọi điều ước"), chạm đèn bất kỳ để đọc điều ước.
- Thu họ tên + SĐT (có ô đồng ý), **mỗi SĐT nhận lộc 1 lần**, kiểm duyệt từ ngữ và tên đối thủ, mạng yếu vẫn không mất dữ liệu.
- Dashboard `/admin`: số liệu chính, biểu đồ theo giờ / ngày / kiểu đèn / booth, ẩn điều ước, tải file Excel (CSV). Tên người chơi hiện dưới mỗi đèn trên bầu trời.
- Chạy trên GitHub Pages thì tự vào **chế độ demo** (không cần máy chủ) để trình duyệt ý tưởng.

## Ba game chạy song song

Ba game độc lập, mỗi game một thư mục, không dùng chung code nên sửa game này không ảnh hưởng game kia. Trang chọn game ở gốc repo dẫn tới cả ba; mỗi game cũng có link riêng để in QR riêng.

| | Thầy Đồ AI | Lắc quẻ | Thả đèn |
|---|---|---|---|
| Phần giao diện | Trang tĩnh `thay-do-ai/` | Trang tĩnh `lac-que/` | Trang tĩnh `tha-den/` (chạy được demo không cần máy chủ) |
| Phần phụ trợ | Cloudflare Worker `thay-do-ai/worker/` (nhận giọng nói, AI viết chữ). Không có Worker thì game vẫn chạy bằng sổ chữ có sẵn | Không cần | Máy chủ Node `tha-den/server.js` + cơ sở dữ liệu Neon (lưu tên, SĐT, bầu trời đèn chung, dashboard) |
| Biến bí mật | `GROQ_API_KEY`, `GEMINI_API_KEY` (đặt trên Cloudflare) | Không | `DATABASE_URL`, `ADMIN_PASSWORD` (đặt trên Render) |
| Thu dữ liệu khách | Không | Không | Họ tên + SĐT (có ô đồng ý) |

Thứ tự gợi ý khi dựng booth: bật GitHub Pages cho cả repo (3 game chạy ngay, Thả đèn ở chế độ demo) → deploy Worker cho Thầy Đồ → deploy Render + Neon cho Thả đèn rồi in QR trỏ về địa chỉ Render của game này.

## Deploy nhanh
Cả ba game cần chạy qua **HTTPS** (micro, camera và cảm biến chuyển động yêu cầu https). Game Thả đèn cần thêm **Neon** (cơ sở dữ liệu) + **Render web service**, xem [mục 6 tài liệu Thả đèn](docs/TAI-LIEU-THA-DEN.md#6-deploy-neon--render-miễn-phí-không-cần-thẻ).

| Cách | Làm gì | Địa chỉ |
|---|---|---|
| **GitHub Pages** | Settings → Pages → Branch `main`, thư mục `/ (root)` → Save | Trang chọn game: `https://<tài-khoản>.github.io/<repo>/`<br>Thầy Đồ: `…/thay-do-ai/`<br>Lắc quẻ: `…/lac-que/`<br>Thả đèn (bản demo): `…/tha-den/` |
| **Render** | New → Blueprint → chọn repo. `render.yaml` tạo 2 static site `thay-do-ai`, `lac-que` và web service `tha-den` (hỏi `DATABASE_URL`, `ADMIN_PASSWORD`) | Mỗi game một địa chỉ `*.onrender.com` |
| **Netlify** | Kéo thả thư mục `thay-do-ai` hoặc `lac-que` vào https://app.netlify.com/drop | Mỗi game một địa chỉ `*.netlify.app` |
| **Host khác** | Chép `thay-do-ai/index.html` hoặc `lac-que/index.html` lên máy chủ có HTTPS | |

Vận hành ở booth: xem [mục 7 tài liệu Thầy Đồ](docs/TAI-LIEU-DU-AN.md#7-vận-hành-ở-booth), [mục 8 tài liệu Lắc quẻ](docs/TAI-LIEU-LAC-QUE.md#8-vận-hành-ở-booth) và [mục 7 tài liệu Thả đèn](docs/TAI-LIEU-THA-DEN.md#7-vận-hành-ở-booth).

## Cấu trúc
```
README.md                  Giới thiệu + deploy nhanh
index.html                 Trang chọn game (Thầy Đồ AI / Lắc quẻ / Thả đèn)
render.yaml                Cấu hình Render: 2 static site + 1 web service (tha-den)
wrangler.toml              Cấu hình Cloudflare Worker của Thầy Đồ AI (deploy từ gốc repo)
docs/
  TAI-LIEU-DU-AN.md        Tài liệu chi tiết Thầy Đồ AI
  TAI-LIEU-LAC-QUE.md      Tài liệu chi tiết Lắc quẻ
  TAI-LIEU-THA-DEN.md      Tài liệu chi tiết Thả đèn ước nguyện
  images/                  Ảnh chụp màn hình (lac-que-*.jpg, tha-den-*.jpg)
thay-do-ai/
  index.html               TOÀN BỘ GAME THẦY ĐỒ
  nhac-nen.mp3             Nhạc nền Tết (AudioBay)
  netlify.toml             Cấu hình Netlify
  tools/                   Script + ảnh gốc để dựng lại giọng, tranh, liễn, nhạc
  worker/                  Cloudflare Worker: nhận giọng nói + AI viết chữ (xem worker/README.md)
lac-que/
  index.html               TOÀN BỘ GAME LẮC QUẺ
  nhac-nen.mp3             Nhạc nền màn hình đầu
  netlify.toml             Cấu hình Netlify (cho phép cảm biến chuyển động)
  tools/cat_am_thanh.py    Cắt lại tiếng lắc xăm + tiếng que rơi từ file gốc
tha-den/
  index.html               TOÀN BỘ GAME THẢ ĐÈN (nội dung sửa ở khối CONFIG)
  admin.html               Dashboard: số liệu, biểu đồ, ẩn điều ước, tải CSV (?demo=1 để xem mẫu)
  server.js                Máy chủ Node + API, lưu vào Neon (Postgres)
  kiem-duyet.js            Kiểm tra tên, SĐT, lọc từ ngữ (dùng chung game + máy chủ)
  assets/giao-long.woff2   Font thư pháp rút gọn
  package.json             Gói pg, lệnh npm start
```
Thư mục `tools/` không cần khi deploy.

## Lưu ý bản quyền
- Font thư pháp **Fz Thu Phap Giao Long** (dùng ở cả ba game) cần xin phép hoặc mua bản quyền từ tác giả trước khi dùng cho sự kiện thương mại.
- Giọng thầy đồ dùng mô hình Piper `vi_VN-vais1000-medium` (dữ liệu VAIS-1000, CC BY 4.0).
- Tiếng lắc xăm và que rơi của game Lắc quẻ cắt từ file của **Vietnam Sound Library** (vietnamsoundlibrary.com); nhạc nền của Thầy Đồ và Lắc quẻ là bài của **AudioBay**. Cả hai có ghi nguồn ở chân trang game.
- Game Thả đèn thu **họ tên và số điện thoại**: câu đồng ý hiện là bản tạm, cần FCM / pháp chế duyệt theo Nghị định 13/2023 trước khi chạy thật. Âm thanh và hình vẽ của game này do code tự tạo.

Chi tiết ở [mục 10 tài liệu Thầy Đồ](docs/TAI-LIEU-DU-AN.md#10-bản-quyền-và-lưu-ý-pháp-lý), [mục 10 tài liệu Lắc quẻ](docs/TAI-LIEU-LAC-QUE.md#10-bản-quyền-và-lưu-ý) và [mục 10 tài liệu Thả đèn](docs/TAI-LIEU-THA-DEN.md#10-pháp-lý-và-việc-cần-làm-trước-khi-chạy-thật).
