# Thầy Đồ AI cho chữ – Booth Tết FTEL30 × GO! (Xuân Đinh Mùi 2027)

Mini-game tương tác cho booth Tết của FPT Telecom tại các trung tâm thương mại GO!. Khách trò chuyện với một ông đồ hoạt hình. Thầy hỏi tên và điều khách mong cầu, rồi tự tay viết một chữ thư pháp và trao tấm liễn cho khách. Khách có thể chụp ảnh kỷ niệm cùng thầy, kèm khung ảnh có chữ và lời chúc.

- **Tài liệu dự án đầy đủ:** [../docs/TAI-LIEU-DU-AN.md](../docs/TAI-LIEU-DU-AN.md)
- **Bản chạy chính (có AI):** https://claude.ai/artifact/FKGBWJ7DEDmwrUKCEH84h1
- **Link công khai (GitHub Pages, không cần đăng nhập):** https://thuytrancv28-bit.github.io/minigame/
- **Bản deploy tĩnh:** thư mục này (`index.html`), chạy trên Render, Netlify hoặc GitHub Pages.

| Màn hình chờ | Trò chuyện | Trao chữ | Ảnh kỷ niệm |
|---|---|---|---|
| ![](docs/images/man-hinh-cho.jpg) | ![](docs/images/tro-chuyen.jpg) | ![](docs/images/trao-chu.jpg) | ![](docs/images/anh-ky-niem.jpg) |

---

## 1. Trải nghiệm của khách

1. **Màn hình chờ:** ông đồ ngồi bên án thư, có hiệu ứng thở và chớp mắt. Khách bấm **Gặp thầy đồ**. Cú bấm này cũng mở khóa âm thanh trên điện thoại và tablet.
2. **Thầy chào và hỏi tên:** thầy vẫy tay, nói *"Chúc mừng năm mới! Thầy là ông đồ, ngồi cho chữ ở đây. Con tên là gì nào?"*. Khách nói vào micro hoặc gõ tên.
3. **Thầy hỏi điều mong cầu:** *"À, [tên]! Cái tên đẹp lắm. Thế năm mới này, con đang muốn cầu điều gì?"*. Khách bấm một trong 8 lựa chọn (Sức khỏe, Tài lộc, Sự nghiệp, Học hành, Gia đạo, Tình duyên, Bình an, Để thầy chọn), hoặc nói và gõ nguyên một câu. Game tự nhận ra chủ đề từ từ khóa.
4. **Thầy bình một câu theo chủ đề, rồi hỏi:** *"Con còn muốn cầu thêm gì không?"*. Câu này không bắt buộc.
5. **Thầy viết:** tay cầm bút lông lướt trên tờ giấy đỏ, nét mực hiện theo đường bút.
6. **Thầy mừng chữ xong:** thầy đặt bút xuống, đưa tay lên vuốt râu ba nhịp (dùng tranh thứ hai `tools/ong-do-vuot-rau.png`, căn khớp với tranh gốc). Một đoạn nhạc Tết ngắn (tự soạn, ngũ cung, tiếng đàn tranh, trống, phách) vang lên, chữ "Chúc Mừng Năm Mới!" hiện ra, hoa mai và hoa đào rơi khắp màn hình. Cả đoạn khoảng 3,2 giây. Nút **Tắt tiếng thầy** tắt luôn nhạc. Đoạn này tự bỏ qua khi máy bật chế độ giảm chuyển động.
7. **Thầy trao chữ:** thầy cất bút, đưa cuộn liễn ra. Tấm liễn bay từ tay thầy ra giữa màn hình, gồm chữ thư pháp, hai câu thơ lục bát, dòng "Thầy tặng [tên]" và triện son. Thầy đọc ý nghĩa chữ và lời chúc.
   Tấm liễn bay ra ở dạng cuộn, bung từ trên xuống (trục dưới chạy theo), rồi chữ thư pháp hiện dần từng chữ cái theo nét cọ. Sau đó mới hiện câu thơ, dòng tặng, triện son và các nút.
8. **Các nút tiếp theo:**
   - **Chụp ảnh kỷ niệm với thầy:** mở camera trước. Ảnh được ghép vào khung 4:5 (1080×1350) có thầy đồ, bong bóng "Chúc mừng năm mới!", chữ thư pháp, câu thơ và lời chúc.
   - **Lưu ảnh chữ:** ảnh dọc 1080×1440, chỉ có tấm liễn.
   - **Xin chữ khác:** thầy viết thêm một chữ khác cho cùng khách.
   - **Người tiếp theo:** quay về màn hình chờ. Nếu 2 phút không ai chạm vào, game cũng tự quay về.

### Khi khách đang buồn, mệt, lo…
Game nhận ra tâm trạng trong câu khách nói hoặc gõ (có dấu hay không dấu đều được): **buồn**, **mệt/áp lực**, **lo lắng**, **xui/thất bại/mất việc**, **chia tay/thất tình**, **ốm đau**. Khi đó thầy nói một câu an ủi thay cho câu bình chủ đề (thu sẵn 2 câu cho mỗi tâm trạng, khách nhắc lại thì thầy nói câu thứ hai), rồi chọn chữ giúp an lòng kèm thơ lục bát và lời chúc riêng, ví dụ buồn: An, Tâm, Hạnh Phúc; mệt: An, Nhẫn, Khang.
Nếu khách gõ những câu rất nặng (muốn chết, không muốn sống…), thầy nói nhẹ nhàng, khuyên khách tìm người tin cậy để chia sẻ, hiện số **Đường dây nóng Ngày Mai 096 306 1414** (13:00–20:30, thứ Tư đến Chủ nhật) và số khẩn cấp **115**, cho chữ An và không bung pháo hoa chúc mừng.
Toàn bộ từ khóa, câu an ủi và thơ nằm trong [`tools/tam_trang.py`](tools/tam_trang.py); câu thoại mới được thu bằng đúng giọng thầy qua `tools/build_voice.py`.

## 2. Tính năng chính

| Hạng mục | Chi tiết |
|---|---|
| Nhân vật | Ông đồ là tranh vẽ chân thực, tách thành các lớp ảnh (thân và án thư, đầu và râu, tay trái, tay phải cầm bút, mắt nhắm, miệng mở) đặt trong SVG. Cử động: thở, chớp mắt, mở miệng theo giọng, lắc đầu khi nói, gật đầu, vẫy tay, tay viết chữ, tay trao liễn, vuốt râu. |
| Giọng nói | 99 câu thoại thu sẵn bằng **giọng số 6** (ông đồ trầm), nhúng trong file. Miệng mở to hay nhỏ theo âm lượng của từng câu (tính sẵn 25 khung hình/giây). Chạy trên mọi máy, không cần internet để phát. |
| Nghe khách nói | Có 3 cách, xem mục 5. |
| Chọn chữ bằng AI | Khi chạy trong Claude, AI chọn 1 trong 29 chữ phù hợp với điều khách cầu, rồi viết 2 câu lục bát và lời chúc riêng có tên khách. Không có AI thì game dùng **sổ chữ** có sẵn: 14 chữ kèm thơ. |
| Thiết kế liễn | Nền giấy lấy từ mẫu `tools/mau-lien.png` (đã xóa chữ mẫu, lưu ở `tools/nen-lien.png`): logo FPT Telecom, cành mai, mây, cánh hoa, viền đỏ đôi, sóng vàng, chữ dọc "Xuân Đinh Mùi", triện "Thầy Đồ AI". Game điền chữ, nét cọ, câu thơ và dòng "Thầy tặng [tên] · Xuân Đinh Mùi" vào đúng vị trí. Ảnh **Lưu ảnh chữ** dùng cùng thiết kế. Khung **ảnh kỷ niệm** dùng liễn ngang cùng phong cách (dựng bằng `tools/lien_ngang.py`) và cành mai thật ở hai góc ảnh. |
| Thư pháp | Font **Fz Thu Phap Giao Long** (bản rút gọn chỉ gồm chữ Việt, nhúng trong file). Có thêm nét cọ quét dưới chữ và hiệu ứng mực loang. |
| Ảnh | Ghép bằng canvas ngay trên máy, không gửi ảnh khách đi đâu. |
| Đếm lượt | Góc trên hiện "Đã cho N chữ hôm nay", lưu trên chính máy đó (localStorage). |
| Âm thanh | Nhạc nền đàn tranh thong thả (tự soạn, ngũ cung, lặp 53 giây) phát bằng Web Audio. Game thử phát ngay khi mở trang; trình duyệt chặn thì nhạc bật ở lần chạm đầu tiên (màn hình chờ có dòng nhắc "Chạm vào màn hình để nghe nhạc"). Nhạc tự nhỏ lại khi thầy nói hoặc khi phát nhạc đoạn kết. Nút **Tắt nhạc** ở góc trên. Có tiếng "tách" nhẹ khi bấm nút. Lúc liễn mở có tiếng gió vút và chiêng, mỗi chữ cái hiện ra là một nốt đàn tranh đi lên, viết xong rải 4 nốt kết. Nút **Tắt nhạc** tắt cả nhạc nền lẫn các tiếng này nếu đồng thời tắt tiếng thầy. |
| Tiện ích booth | Nút **Toàn màn hình** và nút **Tắt/Bật tiếng thầy**. Có hiệu ứng hoa mai rơi, và tắt bớt chuyển động khi máy bật chế độ giảm chuyển động. |

### 29 chữ thầy cho

| Chủ đề | Chữ |
|---|---|
| Sức khỏe | Thọ, An Khang, Khang |
| Tài lộc | Lộc, Phát Tài, Thịnh Vượng, Tài |
| Sự nghiệp | Thành, Chí, Thành Công, Hưng Thịnh |
| Học hành | Trí, Đỗ Đạt, Học |
| Gia đạo | Hòa, Phúc, Hiếu, Gia Hòa |
| Tình duyên | Duyên, Tâm, Hạnh Phúc |
| Bình an | An, Bình An, Nhẫn, Thuận |
| Để thầy chọn | Như Ý, Đức, Tín, Cát Tường |

Toàn bộ lời thoại và ý nghĩa từng chữ nằm trong [`tools/lines.py`](tools/lines.py).

## 3. Cấu trúc thư mục

```
thay-do-ai/
├── index.html          # Toàn bộ game trong 1 file: HTML, CSS, JS, lớp ảnh nhân vật, font, giọng nói, nhạc
├── README.md           # Ghi chú kỹ thuật này
├── netlify.toml        # Cấu hình deploy Netlify
├── docs/images/        # Ảnh chụp màn hình
└── tools/              # Script + ảnh gốc dựng lại tài nguyên (xem docs/TAI-LIEU-DU-AN.md mục 9)
    ├── lines.py, tam_trang.py, build_voice.py          # lời thoại, câu an ủi, thu giọng
    ├── layers.py, frame2.py                            # tách tranh ông đồ, khung vuốt râu
    ├── nen_lien.py, lien_ngang.py                      # nền liễn dọc, liễn ngang
    ├── nhac_nen.py, nhac_tet.py, hieu_ung_am_thanh.py  # nhạc và hiệu ứng
    ├── nhung_tai_nguyen.py, _chung.py                  # gắn tài nguyên vào index.html
    └── ong-do-goc.png, ong-do-vuot-rau.png, mau-lien.png, nen-lien.png
```

`index.html` nặng khoảng 4,4 MB vì chứa sẵn giọng nói, nhạc, ảnh và font. Game không cần máy chủ và không gọi ra ngoài, trừ Google Fonts.

## 4. Chạy và deploy

### 4.1. Bản Claude (khuyến nghị cho booth, có AI)
Mở link artifact ở đầu tài liệu. Chủ artifact chia sẻ ở chế độ *Anyone with the link*. Các tính năng sau chỉ có khi chạy trong Claude:
- **AI viết thơ và lời chúc riêng** (capability `sample`).
- **Nút micro một chạm** (capability `dictation`). Chỉ chạy khi mở bằng Chrome hoặc Edge và máy đã đăng nhập tài khoản Claude của tổ chức.
- **Tải ảnh trực tiếp** (capability `downloads`).

### 4.2. Bản deploy tĩnh (không có AI)
Dùng chính file `index.html`:
- **Render:** New → Static Site → chọn repo, Root Directory là `thay-do-ai`, Publish directory là `.`. Hoặc dùng Blueprint với file `render.yaml`.
- **Netlify Drop:** kéo thả thư mục `thay-do-ai` vào https://app.netlify.com/drop.
- **GitHub Pages:** Settings → Pages → Branch `main`, thư mục `/`. Đường dẫn game sẽ có dạng `/thay-do-ai/`.

Khi chạy ngoài Claude, game tự chuyển sang **sổ chữ** (14 chữ có sẵn thơ). Micro dùng tính năng nhận giọng có sẵn của trình duyệt: Safari trên iPad và Chrome đều nghe được tiếng Việt, với điều kiện trang chạy qua `https`. Lần đầu trình duyệt sẽ hỏi quyền micro.

## 5. Chuẩn bị thiết bị ở booth

| Thiết bị | Cách khách nói với thầy | Ghi chú |
|---|---|---|
| Laptop hoặc màn hình cảm ứng chạy Chrome hay Edge, đăng nhập Claude | Nút **Bấm để nói với thầy** (một chạm) | Có đầy đủ AI. Nên dùng loa ngoài. |
| Tablet Android chạy Chrome, đăng nhập Claude | Nút micro một chạm | Lần đầu bấm **Cho phép** micro. |
| iPad, mở link Claude | Chạm vào ô nhập, rồi bấm micro trên bàn phím iPad | Cài đặt → Cài đặt chung → Bàn phím: thêm bàn phím Tiếng Việt và bật Đọc chính tả. |
| iPad, mở bản deploy tĩnh | Nút micro một chạm (nhận giọng của Safari) | Không có AI, dùng sổ chữ. |

**Checklist trước sự kiện**
- [ ] Gạt công tắc im lặng của iPhone hoặc iPad sang chế độ có tiếng, chỉnh âm lượng to.
- [ ] Bật **Truy cập được hướng dẫn** (Guided Access) trên iPad để khách không thoát game.
- [ ] Bấm **Toàn màn hình** (cú chạm này cũng bật nhạc nền, nhạc chạy suốt cho các lượt khách sau). Chạy thử 1 lượt đầy đủ: nói tên, chọn điều cầu, nhận chữ, chụp ảnh.
- [ ] Kiểm tra wifi hoặc 4G (cần cho AI và font Google).
- [ ] Đặt mã QR dẫn tới link game cho khách muốn chơi trên điện thoại.

## 6. Cập nhật nội dung

- **Sửa lời thoại hoặc thêm chữ:** sửa `tools/lines.py`. Danh sách `CHU`, `LINES` và chỉ số `give_i`, `mean_i` phải khớp với mảng `CHUS` trong `index.html`. Sau đó chạy `tools/build_voice.py` để dựng lại giọng (hướng dẫn ở đầu file).
- **Sửa sổ chữ dự phòng** (chữ, thơ, ý nghĩa khi không có AI): sửa object `LIB` trong `index.html`.
- **Đổi lời chúc mặc định:** sửa mảng `WISH` trong `index.html`.

## 7. Thông tin kỹ thuật

- **Giọng thầy (giọng số 6):** mô hình Piper `vi_VN-vais1000-medium` (mã nguồn mở), xử lý qua ffmpeg `asetrate=0.80, atempo=1.12` để thành giọng ông cụ trầm. Thầy không đọc tên khách và câu thơ thành tiếng, vì hai phần này thay đổi theo từng khách. Chúng chỉ hiện trên màn hình.
- **Phát âm thanh trên điện thoại:** dùng một thẻ `<audio>` duy nhất, không qua Web Audio, để iOS và Android không tắt tiếng sau câu đầu. Câu trả lời của thầy được phát ngay trong cú chạm của khách. Nếu trình duyệt vẫn chặn, nút **"Chạm để nghe thầy nói"** hiện ra.
- **Nhân vật:** SVG `viewBox 0 0 911 846` gồm các lớp ảnh WebP: `.body` (thân, án thư), `.nodder > .head` (đầu và râu, trong đó `.lid` là mắt nhắm, `.m-in` là miệng mở), `.armL`, `.armR`. Chớp mắt và mở miệng dùng độ trong suốt (opacity); đầu, tay xoay quanh cổ, vai, khuỷu bằng CSS animation theo các class `talk`, `wave`, `nod`, `write`, `give`, `vuot`. Các lớp ảnh dựng lại bằng [`tools/layers.py`](tools/layers.py) từ tranh gốc.
- **Ảnh kỷ niệm:** canvas 1080×1350, ảnh khách được cắt vừa khung (ưu tiên phần trên để giữ khuôn mặt). Thầy đồ được vẽ vào khung từ chính file SVG.

## 8. Lưu ý bản quyền

- **Font Fz Thu Phap Giao Long:** tác giả Thái Hiếu (Fontzin.com, https://m.me/hieufz). Font được lấy từ bộ font chia sẻ trên thuphapdungpham.com. Booth là hoạt động thương mại, nên **cần liên hệ tác giả để xin phép hoặc mua bản quyền trước khi chạy sự kiện**. Repo này không chứa file `.ttf` gốc, chỉ có bản rút gọn nhúng trong `index.html`.
- **Giọng Piper vais1000:** xem giấy phép của mô hình (MODEL_CARD đi kèm khi tải).
- Nhân vật ông đồ, giao diện và lời thoại được thiết kế riêng cho dự án.

## 9. Lịch sử phát triển (30/11/2026)

1. **Bản đầu:** form xin chữ, tấm liễn, AI chọn chữ và viết thơ, lưu ảnh chữ.
2. **Khung ảnh kỷ niệm:** chụp camera, ghép khung có chữ và lời chúc.
3. **Đổi font:** Dancing Script, rồi Water Brush, rồi Giao Long.
4. **Ông đồ:** từ ảnh tĩnh chuyển sang nhân vật SVG có cử động. Luồng chơi đổi thành trò chuyện hỏi đáp.
5. **Giọng nói:** thử giọng Claude và giọng có sẵn của máy (bị lơ lớ), cuối cùng chọn giọng số 6 thu sẵn, miệng nhép theo âm lượng.
6. **Nghe khách nói:** micro của Claude, nhận giọng của trình duyệt, micro bàn phím iPad.
7. **Sửa lỗi:** mất tiếng trên điện thoại từ câu thứ hai trở đi.
