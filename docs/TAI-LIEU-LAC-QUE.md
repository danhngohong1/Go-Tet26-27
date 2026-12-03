# Lắc quẻ đầu năm – Tài liệu dự án

Mini-game thứ hai cho booth Tết **FTEL30 × GO!** của FPT Telecom dịp **Xuân Đinh Mùi 2027**, chạy song song với [Thầy Đồ AI cho chữ](TAI-LIEU-DU-AN.md).
Khách nhập tên và ngày sinh, lắc điện thoại đủ 6 giây, một que xăm trượt ra khỏi ống, rồi một lá xăm vui cho năm 2027 hiện lên kèm câu chúc có vần của FPT Telecom. Khách lưu hoặc chia sẻ ảnh lá xăm.

| Màn hình đầu | Đang lắc | Que xăm rơi |
|---|---|---|
| ![](images/lac-que-man-hinh-dau.jpg) | ![](images/lac-que-dang-lac.jpg) | ![](images/lac-que-que-roi.jpg) |

| Lá xăm trên điện thoại | Ảnh lá xăm lưu về máy |
|---|---|
| ![](images/lac-que-la-xam.jpg) | ![](images/lac-que-anh-luu.jpg) |

---

## Mục lục
1. [Tổng quan](#1-tổng-quan)
2. [Trải nghiệm của khách](#2-trải-nghiệm-của-khách)
3. [Tính năng chi tiết](#3-tính-năng-chi-tiết)
4. [Nội dung 30 quẻ](#4-nội-dung-30-quẻ)
5. [Kiến trúc kỹ thuật](#5-kiến-trúc-kỹ-thuật)
6. [Cấu trúc thư mục](#6-cấu-trúc-thư-mục)
7. [Deploy](#7-deploy)
8. [Vận hành ở booth](#8-vận-hành-ở-booth)
9. [Cập nhật nội dung](#9-cập-nhật-nội-dung)
10. [Bản quyền và lưu ý](#10-bản-quyền-và-lưu-ý)
11. [Hạn chế đã biết và hướng phát triển](#11-hạn-chế-đã-biết-và-hướng-phát-triển)
12. [Lịch sử thay đổi](#12-lịch-sử-thay-đổi)

---

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| Tên | Lắc quẻ đầu năm |
| Dùng cho | Booth Tết FTEL30 × GO!, Xuân Đinh Mùi 2027 |
| Đơn vị | FPT Telecom (Trade Marketing / FCM) |
| Thông điệp | "Mỗi người một quẻ, vui vẻ cả năm" |
| Thiết bị chính | Điện thoại của khách (quét QR) hoặc tablet ở booth. Máy tính dùng được bằng cách nhấn giữ. |
| Hình thức | Trang web tĩnh: `lac-que/index.html` (~330 KB) + nhạc nền `nhac-nen.mp3` (~2,8 MB), không cần máy chủ, không cần AI |
| Bản chạy công khai | GitHub Pages: `https://<tài-khoản>.github.io/<repo>/lac-que/` |

---

## 2. Trải nghiệm của khách

```mermaid
flowchart TD
    A[Màn hình đầu<br/>nhạc nền đàn tranh nhẹ] -->|Nhập tên + ngày sinh| B[Bắt đầu lắc quẻ]
    B -->|iPhone: cho phép cảm biến chuyển động| C[Màn hình lắc]
    C -->|Lắc cộng dồn 6 giây<br/>hoặc nhấn giữ 6 giây| D[Ống nghiêng dần, que trồi lên<br/>tiếng xin xăm thật]
    D --> E[Que trượt ra, rơi nảy<br/>tiếng 'cạch', máy rung]
    E --> F[Lá xăm lật ra<br/>nhạc nền Tết]
    F --> G{Khách chọn}
    G --> H[Lưu lá xăm / Chia sẻ ảnh]
    G --> I[Lắc quẻ khác]
    G --> J[Người tiếp theo]
    G --> K[Ghé xin chữ Thầy Đồ AI]
    I --> C
    J --> A
```

1. **Màn hình đầu.** Tiêu đề "Lắc quẻ" viết bằng font Giao Long, ống xăm đỏ viền vàng, hoa mai rơi. Nhạc nền Tết (file `nhac-nen.mp3`, lặp lại) bắt đầu khi khách chạm vào màn hình lần đầu (trình duyệt không cho tự phát âm thanh). Có nút nhỏ **Bật nhạc**.
2. **Nhập thông tin.** Tên và **ngày tháng năm sinh dương lịch** (3 ô chọn Ngày / Tháng / Năm). Thiếu thông tin hoặc ngày không có thật (ví dụ 31/2) thì game nhắc chọn lại.
3. **Bắt đầu lắc quẻ.** Trên iPhone và iPad, máy hỏi quyền dùng cảm biến chuyển động, khách bấm **Cho phép**. Màn hình gọi theo tuổi: *"Minh Anh (tuổi Kỷ Mão) ơi, nghĩ về điều bạn mong cho năm 2027, rồi lắc liên tục 6 giây nhé!"*.
4. **Lắc 6 giây.**
   - Thời gian lắc được **cộng dồn**. Dừng tay thì đồng hồ dừng, không tụt về 0. Màn hình hiện *"Đã lắc 3/6 giây. Lắc tiếp nhé!"*. Trong lúc lắc, màn hình đếm *"Còn X giây"*.
   - Lắc nhẹ cũng được tính.
   - Ống xăm nghiêng dần như tay người lắc thật, một que trồi dần lên khỏi miệng ống. Các que khác nảy lên xuống. Tiếng lắc xăm thật to lên khi lắc, nhỏ dần khi dừng. Thanh năng lượng chạy 3 màu FPT.
   - Mốc hồi hộp kèm rung nhẹ: 1,5 giây *"Lắc tiếp nào…"*, 3 giây *"Ống xăm đang nóng lên…"*, 4,5 giây *"Sắp ra rồi, lắc thêm chút nữa!"*.
   - Máy không có cảm biến: **nhấn giữ** ống xăm hoặc nút **Hoặc nhấn giữ vào đây để lắc** đủ 6 giây.
5. **Que rơi.** Đủ 6 giây, ống dựng thẳng lại, que xăm trượt ra, rơi xuống trước ống và nảy, kèm tiếng "cạch" thật và máy rung.
6. **Lá xăm lật ra**, kèm nhạc (mặc định là bài nhạc nền Tết, giống màn hình đầu). Nội dung xem [mục 3.3](#33-lá-xăm).
7. **Các nút:** Lưu lá xăm, Lắc quẻ khác (không bao giờ ra trùng quẻ vừa nhận), Người tiếp theo, Tắt nhạc / Bật nhạc, link **Ghé xin chữ Thầy Đồ AI →**. Không ai chạm vào trong **2 phút**, game tự quay về màn hình đầu.

---

## 3. Tính năng chi tiết

### 3.1. Nhận cú lắc
- Dùng sự kiện `devicemotion`. Mỗi lần đọc cảm biến, game so vector gia tốc với lần đọc trước; thay đổi hơn **4 m/s²** thì coi là đang lắc. Cách này bắt được cả lắc qua lại đều tay.
- Thời gian đang lắc cộng dồn tới `NEED = 6000` ms thì ra quẻ (vòng lặp 50 ms, hàm `loop()`).
- iOS 13 trở lên bắt buộc xin quyền bằng `DeviceMotionEvent.requestPermission()` ngay trong cú bấm "Bắt đầu lắc quẻ". Cảm biến chỉ chạy trên trang **https**.
- Nhấn giữ ống xăm hoặc nút bên dưới được tính như đang lắc (hàm `holdStart` / `holdEnd`).

### 3.2. Tuổi âm lịch và can chi
- Ngày sinh dương lịch được đổi sang **năm âm lịch** bằng lịch âm có sẵn trong trình duyệt (`Intl.DateTimeFormat` với lịch `chinese`), nên có tính mốc Tết. Ví dụ sinh 20/01/1999 là tuổi **Mậu Dần**, sinh 12/05/1999 là **Kỷ Mão**.
- Can chi tính từ năm âm: `CAN[y % 10]` + `CHI[y % 12]`.
- Mỗi con giáp có **một câu riêng khi gặp năm Đinh Mùi**, tất cả đều ý tốt (object `CHI_MSG`):

| Tuổi | Câu |
|---|---|
| Tý | chăm chỉ tích lũy, cuối năm thành quả rõ ràng. |
| Sửu | kiên trì từng bước, ruộng nhà đầy lúa chín. |
| Dần | mạnh dạn bứt phá, nhiều cơ hội mới mở ra. |
| Mão | tam hợp Hợi – Mão – Mùi, quý nhân giúp đỡ khắp nơi. |
| Thìn | tài năng được ghi nhận, như rồng gặp mây. |
| Tỵ | khéo léo, linh hoạt, làm đâu được đó. |
| Ngọ | lục hợp Ngọ – Mùi, mọi việc thuận buồm xuôi gió. |
| Mùi | năm của chính mình, hãy tự tặng một khởi đầu thật đẹp. |
| Thân | lanh lợi sáng tạo, ý tưởng mới mang lại lộc. |
| Dậu | chăm chút việc nhỏ, gặt hái việc lớn. |
| Tuất | thật thà, được tin tưởng, bạn bè quý mến. |
| Hợi | tam hợp Hợi – Mão – Mùi, no đủ và an vui. |

- **Số may mắn** tính từ ngày sinh: `1 + (tổng các chữ số của ngày, tháng, năm × 7 + ngày) % 99`.

### 3.3. Lá xăm
Từ trên xuống:
1. Số quẻ (ví dụ *Quẻ số 12/30*) và mức quẻ: Đại Cát, Thượng Cát hoặc Trung Cát. **Không có quẻ dưới Trung Cát.**
2. Tên quẻ viết bằng font thư pháp Giao Long.
3. *"Gửi [tên] · Sinh ngày [dd/mm/yyyy]"*.
4. Hai câu thơ lục bát (đúng luật: chữ cuối câu 6 vần với chữ thứ 6 câu 8).
5. Khung **"Tuổi [can chi] gặp năm Đinh Mùi 2027: …"**.
6. Lời giải chung của quẻ.
7. Lời giải 5 mặt: **Tài lộc, Công việc, Gia đạo, Tình duyên, Sức khỏe**. Mỗi mặt chọn ngẫu nhiên 1 trong 6 câu (object `AREA`), nên hai người cùng rút một quẻ vẫn khác nhau.
8. **Màu may mắn** (8 màu), **Số may mắn** (từ ngày sinh), **Tháng đẹp** (12 tháng).
9. Khung cam **"FPT Telecom chúc bạn"**: một câu chúc có vần riêng cho từng quẻ, kiểu câu nói cửa miệng ngày Tết, lồng ý kết nối (mảng `CHUC`).
10. Ghi chú: *"Nội dung quẻ chỉ mang tính giải trí đầu xuân, không mang ý nghĩa tâm linh hay dự đoán. Chúc bạn năm mới thật vui!"*
11. Viền dưới 3 màu FPT.

### 3.4. Âm thanh

| Lúc | Âm thanh | Nguồn |
|---|---|---|
| Màn hình đầu | Nhạc nền Tết, lặp lại, mờ dần khi bấm Bắt đầu lắc quẻ, phát tiếp khi lá xăm lật ra và khi bấm Người tiếp theo (`lobbyStart`, file `lac-que/nhac-nen.mp3`, ~2,8 MB, 3 phút 17 giây) | *Nhạc Nền Tạo Không Khí Tết Cho Video* – AudioBay |
| Đang lắc | Tiếng lắc xăm thật, lặp liền mạch, to khi lắc, nhỏ dần khi dừng (`loopLevel`) | Vietnam Sound Library, giây 0,95–4,07 |
| Que rơi | Tiếng "cạch" ngân (`playDrop`) | Vietnam Sound Library, giây 18,68–19,85 |
| Lá xăm lật ra | Mặc định: bài nhạc nền Tết phát tiếp suốt lúc đọc quẻ (`musicStart`). Có thể đổi sang mẫu tự soạn bằng `?nhac=` | AudioBay / tự soạn bằng Web Audio |

**Nhạc lá xăm**, chọn bằng tham số `?nhac=` trên link:

| Mẫu | Nhạc | Link |
|---|---|---|
| (mặc định) | Bài nhạc nền Tết của AudioBay, giống màn hình đầu | `.../lac-que/` |
| A | Đàn tranh khai xuân | `?nhac=A` |
| B | Trống chiêng khai hội | `?nhac=B` |
| C | Chuông gió và sáo | `?nhac=C` |
| D | Pháo hoa trúng quẻ | `?nhac=D` |
| E | Đàn bầu ngân nga | `?nhac=E` |
| F | Không nhạc | `?nhac=F` |

- Nút **Tắt nhạc / Bật nhạc** dưới lá xăm tắt cả nhạc lá xăm và nhạc nền.
- **iPhone đang gạt công tắc im lặng** vẫn phát được: game phát kèm một đoạn âm thanh im lặng qua thẻ `<audio>` và đặt `navigator.audioSession.type = "playback"` (hàm `unmuteIOS`).

### 3.5. Ảnh lá xăm
- Bấm **Lưu lá xăm**: ảnh dọc rộng 1080 px, cao tự co theo nội dung (khoảng 1080×2000), vẽ bằng canvas ngay trên máy, không gửi đi đâu.
- Ảnh có đủ nội dung lá xăm, chữ **FPT Telecom**, vạch 3 màu và dòng *FTEL30 × GO! · Lắc quẻ đầu năm Đinh Mùi 2027*.
- Nút **Tải ảnh về**. Trên điện thoại có thêm **Chia sẻ ảnh** (Web Share, gửi thẳng qua Zalo, Facebook…). iPhone có thể nhấn giữ ảnh để lưu.

### 3.6. Nhận diện FPT
- Đầu trang: chữ **FPT Telecom** với vạch 3 màu xanh dương `#1666b5`, cam `#f37021`, xanh lá `#4cb050`; huy hiệu **FTEL30 × GO!**.
- Nút chính màu cam FPT; thanh năng lượng 3 màu; viền dưới lá xăm 3 màu; khung câu chúc màu cam.
- Nền vẫn đỏ sơn mài, vàng kim, hoa văn đồng tiền để giữ không khí Tết.

### 3.7. Tiện ích booth
- Đếm **"N quẻ hôm nay"** ở góc trên, lưu trên chính máy đó (localStorage, theo ngày).
- Tự quay về màn hình đầu sau 2 phút không có ai chạm.
- Tắt bớt chuyển động khi máy bật chế độ giảm chuyển động (prefers-reduced-motion).
- Link sang game Thầy Đồ AI (`../thay-do-ai/`).

---

## 4. Nội dung 30 quẻ

| # | Tên quẻ | Mức | Thơ lục bát | FPT Telecom chúc bạn |
|---|---|---|---|---|
| 1 | Mai Nở Trước Sân | Đại Cát | Xuân về mai nở trước sân / Phúc lành gõ cửa, xa gần đón vui | Mai nở trước sân, sóng nhà phủ khắp xa gần. |
| 2 | Đồng Hành | Thượng Cát | Đường xa có bạn đồng hành / Việc gì quyết chí ắt thành, ắt nên | Có bạn đồng hành, mạng mạnh việc thành. |
| 3 | Lộc Đầy Tay | Đại Cát | Năm Mùi lộc đến đầy tay / Làm ăn phát đạt, gặp may bốn mùa | Lộc đầy tay, mạng nhà chạy bay. |
| 4 | Rễ Sâu Cây Vững | Trung Cát | Cây cao nhờ có rễ sâu / Chăm vun năm mới, trước sau vững vàng | Rễ sâu cây vững, mạng khỏe chẳng ngừng. |
| 5 | Trăng Tròn | Thượng Cát | Trăng tròn soi sáng đôi bờ / Người thương tìm đến, chẳng chờ đợi lâu | Nhắn tin cho người thương, tín hiệu luôn thông đường. |
| 6 | Mái Nhà Ấm | Đại Cát | Mái nhà ấm áp yêu thương / Mẹ cha khỏe mạnh, con đường hanh thông | Nhà có sóng khỏe, người trong nhà cũng khỏe. |
| 7 | Bút Nghiên | Trung Cát | Bút nghiên chăm chỉ sớm hôm / Mùa thi tới cửa, điểm thơm đầy bài | Học online chẳng lo, điểm cao ăn no. |
| 8 | Tùng Trên Non | Thượng Cát | Thân khỏe như tùng giữa non / Tinh thần sảng khoái, vuông tròn cả năm | Sức khỏe dồi dào, mạng nhà vù vù vào. |
| 9 | Thuận Buồm | Đại Cát | Thuận buồm xuôi gió ra khơi / Thuyền về đầy cá, nơi nơi gọi mời | Thuận buồm xuôi gió, mạng nhà chẳng khó. |
| 10 | Thong Dong | Trung Cát | Chậm mà chắc, bước thong dong / Năm nay an ổn, trong lòng thảnh thơi | Sống chậm thong dong, mạng nhanh khỏi mong. |
| 11 | Quý Nhân | Thượng Cát | Ra đường gặp được quý nhân / Việc khó hóa dễ, xa gần giúp cho | Gặp quý nhân giúp sức, kết nối thêm hết mức. |
| 12 | Dê Vàng Đồi Xanh | Đại Cát | Dê vàng gặm cỏ đồi xanh / Năm Mùi no đủ, an lành quanh năm | Năm Mùi no đủ, mạng nhà chẳng ngủ. |
| 13 | Cửa Mới | Trung Cát | Cửa mới mở rộng trước mình / Mạnh dạn bước tới, hành trình hanh thông | Nhà mới việc mới, mạng mới phơi phới. |
| 14 | Nước Trong | Thượng Cát | Bạn hiền như nước trong veo / Đi đâu cũng có người theo giúp mình | Bạn bè gần xa, gọi một cái là ra. |
| 15 | Heo Đất Trĩu Tay | Đại Cát | Heo đất nặng trĩu tay cầm / Tiền vào như nước, cả năm rủng rỉnh | Tiền vào như nước, mạng nhà chẳng chậm bước. |
| 16 | Thượng Lộ | Trung Cát | Đi xa thượng lộ bình an / Về nhà gặp được muôn vàn niềm vui | Đi đâu cũng xa, gọi về là thấy nhà. |
| 17 | Sum Vầy | Thượng Cát | Tết này đông đủ một nhà / Ông bà con cháu, gần xa sum vầy | Tết này sum vầy, wifi nhà đủ cho cả bầy. |
| 18 | Lúa Vàng | Trung Cát | Mưa xuân thấm đất nhẹ nhàng / Kiên trì vun xới, lúa vàng trĩu bông | Gieo hạt chăm chỉ, lộc về đều như wifi. |
| 19 | Diều Gặp Gió | Đại Cát | Diều bay gặp gió lên cao / Công danh rạng rỡ, ước ao thành hình | Công danh lên cao, mạng nhà mạnh làm sao. |
| 20 | Tiếng Cười | Thượng Cát | Một năm rộn rã tiếng cười / Lòng vui phơi phới, mười mươi tốt lành | Cả năm cười tươi, mạng nhà chẳng lười. |
| 21 | Chung Thuyền | Trung Cát | Hai người chung một con thuyền / Thương nhau vững dạ, bình yên tháng ngày | Có người thương nhớ, tin nhắn chẳng lỡ. |
| 22 | Chim Hót Đầu Cành | Đại Cát | Sáng xuân chim hót đầu cành / Tin vui bất chợt, nhanh nhanh đến nhà | Tin vui tới tấp, mạng nhà chẳng vấp. |
| 23 | Bữa Cơm Ấm | Trung Cát | Trong nhà ai cũng an khang / Bữa cơm ấm áp, rộn ràng tiếng vui | Nhà ấm cơm no, mạng khỏe khỏi lo. |
| 24 | Mỗi Ngày Một Chữ | Thượng Cát | Học thêm một chữ mỗi ngày / Năm sau nhìn lại, đổi thay rõ ràng | Học hỏi mỗi ngày, mạng nhanh trí hay. |
| 25 | Pháo Hồng Mừng Xuân | Đại Cát | Pháo hồng rộn rã đón xuân / Muôn điều như ý, mười phân vẹn mười | Xuân sang như ý, mạng nhà bền bỉ. |
| 26 | Én Liệng Trời Xanh | Thượng Cát | Én bay liệng giữa trời xanh / Tin vui gửi gió, tốt lành muôn nơi | Ở xa vẫn gần, gọi video là thấy người thân. |
| 27 | Hoa Đào Khoe Sắc | Đại Cát | Đào hồng khoe sắc đầu năm / Gia đình hạnh phúc, tình thâm vẹn tròn | Nhà vui như hội, wifi phủ khắp mọi lối. |
| 28 | Cá Gặp Mưa Xuân | Thượng Cát | Cá gặp mưa xuân vẫy vùng / Thời cơ đã đến, ung dung tiến lên | Gặp thời gặp vận, mạng nhanh chẳng lận đận. |
| 29 | Giọt Nước Thành Sông | Trung Cát | Góp từng giọt nước thành sông / Chắt chiu từng chút, thành công đến gần | Tích tiểu thành đại, mạng nhà bền mãi. |
| 30 | Đèn Lồng Sáng Lối | Thượng Cát | Đèn lồng soi sáng đường đi / Gặp nhiều may mắn, việc gì cũng xong | Đường đi sáng rỡ, mạng nhà chẳng lỡ. |

Tỷ lệ: 10 Đại Cát, 11 Thượng Cát, 9 Trung Cát. Không có quẻ dưới Trung Cát.

---

## 5. Kiến trúc kỹ thuật
- **Một file `lac-que/index.html`** chứa toàn bộ HTML, CSS, JavaScript, SVG ống xăm, font Giao Long rút gọn (WOFF2, nhúng base64), tiếng lắc (WAV 22 kHz) và tiếng que rơi (MP3), nhúng base64. Ngoài Google Fonts (Playfair Display, Be Vietnam Pro), game không gọi ra ngoài.
- Không có backend, không thu thập dữ liệu: tên và ngày sinh chỉ dùng trên máy khách, không lưu, không gửi đi.

**Các hằng và hàm chính:**

| Tên | Vai trò |
|---|---|
| `QUE` | 30 quẻ: `bac` (mức), `ten`, `p` (2 câu thơ), `g` (lời giải), `a` (lời nhắn, hiện không dùng) |
| `CHUC` | 24 câu chúc FPT, theo thứ tự quẻ |
| `AREA` | 5 mặt × 6 câu giải |
| `COLORS`, `MONTHS` | Màu và tháng may mắn |
| `CAN`, `CHI`, `CHI_MSG`, `lunarYear()` | Tuổi can chi |
| `NEED`, `loop()`, `active()`, `holdStart()` | Đo thời gian lắc |
| `poseTube()`, `dropStick()`, `resetTube()`, `bounceY()` | Hiệu ứng ống nghiêng, que trượt ra rơi nảy |
| `SND`, `audioInit()`, `loopLevel()`, `playDrop()`, `unmuteIOS()` | Âm thanh thật và mở khóa âm thanh iPhone |
| `bgPlay()`, `bgStop()`, `lobbyStart()`, `REVEAL`, `NHAC`, `musicStart()`, `pluck()` | Nhạc nền (file) và các mẫu nhạc lá xăm tự soạn |
| `fill()`, `makeImage()` | Hiện lá xăm, vẽ ảnh lưu về máy |

---

## 6. Cấu trúc thư mục

```
index.html                    # Trang chọn game: Thầy Đồ AI / Lắc quẻ
render.yaml                   # Render Blueprint: 2 static site (thay-do-ai, lac-que)
docs/
├── TAI-LIEU-DU-AN.md         # Tài liệu game Thầy Đồ AI
├── TAI-LIEU-LAC-QUE.md       # Tài liệu này
└── images/lac-que-*.jpg      # Ảnh chụp màn hình Lắc quẻ
lac-que/
├── index.html                # TOÀN BỘ GAME
├── nhac-nen.mp3              # Nhạc nền màn hình đầu (deploy cùng index.html)
├── netlify.toml              # Cấu hình Netlify (header micro, camera, cảm biến)
└── tools/
    └── cat_am_thanh.py       # Cắt lại tiếng lắc + tiếng que rơi từ file gốc và gắn vào index.html
thay-do-ai/                   # Game Thầy Đồ AI (xem TAI-LIEU-DU-AN.md)
```

---

## 7. Deploy
Host cả thư mục `lac-que/` (gồm `index.html` và `nhac-nen.mp3`) qua **HTTPS** (cảm biến chuyển động yêu cầu https).

| Cách | Làm gì |
|---|---|
| **GitHub Pages** | Settings → Pages → Branch `main`, thư mục `/ (root)` → Save. Game ở `https://<tài-khoản>.github.io/<repo>/lac-que/`, trang chọn game ở gốc. |
| **Render** | New → Blueprint → chọn repo. `render.yaml` tạo static site `lac-que` (Root Directory `lac-que`, Publish `.`). |
| **Netlify** | Kéo thả thư mục `lac-que` vào https://app.netlify.com/drop. |
| **Host khác** | Chép `lac-que/index.html` và `lac-que/nhac-nen.mp3` lên máy chủ có HTTPS; nên đặt header `Permissions-Policy: accelerometer=(self), gyroscope=(self)`. |

Sau khi cập nhật, trình duyệt có thể giữ bản cũ tới khoảng 10 phút. Thêm `?v=` bất kỳ vào link, hoặc kéo xuống tải lại (máy tính: Ctrl + Shift + R).

---

## 8. Vận hành ở booth

### 8.1. Cách cho khách chơi
- **Trên điện thoại khách (khuyến nghị):** in mã QR dẫn tới `https://<tài-khoản>.github.io/<repo>/lac-que/`. Khách tự lắc máy của mình, tự lưu và chia sẻ ảnh.
- **Trên tablet ở booth:** tablet nặng, khó lắc, nên hướng dẫn khách nhấn giữ ống xăm 6 giây. Mỗi sáng, nhân viên chạm vào màn hình một lần để nhạc nền chạy.

### 8.2. Checklist trước giờ mở booth
- [ ] Mở link, chạm màn hình, nghe thấy nhạc nền.
- [ ] Chơi thử 1 lượt: lắc đủ 6 giây, nghe tiếng lắc, tiếng que rơi, nhạc lá xăm.
- [ ] Bấm Lưu lá xăm, kiểm tra ảnh đủ nội dung.
- [ ] Tablet: bật Truy cập được hướng dẫn (iPad) hoặc ghim màn hình (Android) để khách không thoát game.

### 8.3. Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Lắc mà thanh không chạy | iPhone: lúc bấm "Bắt đầu lắc quẻ" phải chọn **Cho phép** cảm biến. Nếu lỡ từ chối, đóng hẳn tab rồi mở lại. Trang phải chạy qua https. Có thể dùng nút nhấn giữ thay thế. |
| Không nghe tiếng | Tăng âm lượng. Chạm vào màn hình một lần (trình duyệt cần cú chạm đầu tiên). Kiểm tra nút Tắt nhạc. |
| Vẫn thấy bản cũ | Thêm `?v=2` vào cuối link hoặc tải lại trang. |
| Font chữ hiện kiểu thường | Mất mạng nên không tải được Google Fonts; tên quẻ (Giao Long) vẫn đúng vì font đã nhúng. |

---

## 9. Cập nhật nội dung
Mọi nội dung nằm trong `lac-que/index.html`, sửa trực tiếp:

| Muốn sửa | Sửa ở đâu |
|---|---|
| Quẻ: tên, mức, thơ, lời giải | Mảng `QUE` (giữ đủ 30 quẻ, hoặc sửa đồng thời `CHUC`) |
| Câu chúc FPT | Mảng `CHUC` (câu thứ i đi với quẻ thứ i) |
| Lời giải 5 mặt | Object `AREA` |
| Câu theo tuổi | Object `CHI_MSG` |
| Màu, tháng may mắn | `COLORS`, `MONTHS` |
| Thời gian phải lắc | Hằng `NEED` (mili giây, hiện là 6000) |
| Độ nhạy cảm biến | Số `4` trong `if(d>4)active()` (nhỏ hơn thì nhạy hơn) |
| Nhạc lá xăm mặc định | Chữ `"N"` trong hằng `NHAC` (N = nhạc nền file; A–E = mẫu tự soạn; F = không nhạc) |
| Nhạc nền màn hình đầu | Thay file `lac-que/nhac-nen.mp3` (giữ tên; nên nén MP3 96 kbps cho nhẹ) |
| Tiếng lắc, tiếng que rơi | Chạy `python3 lac-que/tools/cat_am_thanh.py <file-gốc.mp3>` (xem hướng dẫn trong file) |

---

## 10. Bản quyền và lưu ý
- **Âm thanh lắc xăm và que rơi:** cắt từ *"Âm thanh gieo quẻ xin xăm – The sounds of fortune-stick divination ritual"* của **Vietnam Sound Library** (vietnamsoundlibrary.com). Chân trang game ghi nguồn *"Âm thanh: Vietnam Sound Library"*. Cần lưu lại điều khoản sử dụng của Vietnam Sound Library để đối chiếu khi dùng thương mại. File gốc không nằm trong repo.
- **Font Fz Thu Phap Giao Long:** tác giả Thái Hiếu (Fontzin.com). Cần xin phép hoặc mua bản quyền trước khi dùng cho sự kiện thương mại (xem thêm [mục 10 tài liệu Thầy Đồ](TAI-LIEU-DU-AN.md#10-bản-quyền-và-lưu-ý-pháp-lý)). Repo chỉ chứa bản rút gọn nhúng trong game.
- **Nhạc nền màn hình đầu:** *Nhạc Nền Tạo Không Khí Tết Cho Video* của **AudioBay** (file Thùy cung cấp, tải từ NhacCuaTui). Chân trang ghi *"Nhạc nền: AudioBay"*. Cần xác nhận điều khoản dùng của AudioBay trước khi dùng cho sự kiện thương mại; muốn đổi bài, thay file `lac-que/nhac-nen.mp3` (giữ nguyên tên).
- **Nhạc lá xăm:** tự soạn, tạo bằng Web Audio ngay trên trình duyệt.
- **Nội dung quẻ:** tự viết, toàn ý tốt, có ghi chú *"chỉ mang tính giải trí, không mang ý nghĩa tâm linh hay dự đoán"*. Câu chúc FPT chỉ so sánh vui, không hứa chất lượng dịch vụ và không nhắc nhà mạng khác.
- **Dữ liệu khách:** tên và ngày sinh không lưu, không gửi đi; ảnh chỉ tạo trên máy khách.

---

## 11. Hạn chế đã biết và hướng phát triển
- Nhạc lá xăm tạo bằng máy nên còn đơn giản; có thể thay bằng file nhạc Tết không lời miễn phí bản quyền.
- Chưa có logo FPT Telecom chính thức, mới dùng chữ và vạch 3 màu. Có file logo (PNG nền trong hoặc SVG) thì thay vào đầu trang và ảnh lưu.
- Lắc trên máy tính dùng nhấn giữ thay thế.
- Hướng phát triển: phong bao lì xì kèm thu số điện thoại để tặng voucher, mã QR "kích hoạt lộc" mang tới quầy, màn hình lớn đếm số quẻ theo thời gian thực, quẻ đặc biệt hiếm gặp.

---

## 12. Lịch sử thay đổi

| Ngày | Thay đổi |
|---|---|
| 30/11/2026 | Bản đầu: nhập tên, lắc điện thoại, 24 quẻ tốt, lời giải 5 mặt, lưu và chia sẻ ảnh, ghi chú giải trí. |
| 30/11/2026 | Thêm ngày tháng năm sinh, tuổi can chi theo năm âm, câu theo tuổi, số may mắn theo ngày sinh. |
| 30/11/2026 | Thêm câu chúc có vần của FPT Telecom cho từng quẻ và nhận diện FPT (chữ, vạch 3 màu, FTEL30 × GO!, nút cam). |
| 30/11/2026 | Phải lắc cộng dồn đủ 6 giây, có đếm ngược và mốc hồi hộp; nhận lắc theo cả hướng. |
| 01/12/2026 | Tiếng lắc xăm và que rơi thu âm thật (Vietnam Sound Library); hiệu ứng ống nghiêng, que trượt ra rơi nảy. |
| 01/12/2026 | Nhạc khi lá xăm lật ra (6 mẫu, chọn bằng `?nhac=`), phát được khi iPhone gạt im lặng. |
| 01/12/2026 | Nhạc nền nhẹ ở màn hình đầu. Đưa vào repo Go-Tet26-27, chạy song song với Thầy Đồ AI. |
| 01/12/2026 | Thay nhạc nền màn hình đầu bằng bài *Nhạc Nền Tạo Không Khí Tết Cho Video* (AudioBay). |
| 01/12/2026 | Nhạc khi lá xăm lật ra mặc định cũng dùng bài nhạc nền này; các mẫu cũ vẫn chọn được bằng `?nhac=A…F`. |
| 03/12/2026 | Tăng lên 30 quẻ (thêm quẻ 25–30), bỏ mức Bình An: mọi quẻ từ Trung Cát trở lên. |
