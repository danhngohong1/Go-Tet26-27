# Thả đèn ước nguyện – Tài liệu dự án

Mini-game thứ ba cho booth Tết **FTEL30 × GO!** của FPT Telecom dịp **Xuân Đinh Mùi 2027**, chạy cùng [Thầy Đồ AI cho chữ](TAI-LIEU-DU-AN.md) và [Lắc quẻ đầu năm](TAI-LIEU-LAC-QUE.md).

Khách quét QR, nhập **họ tên + số điện thoại**, viết một điều ước, **chạm để châm lửa** rồi **vuốt để thả đèn**. Đèn bay lên một **bầu trời chung**, nơi khách thấy đèn của mình giữa đèn của mọi người. Cuối cùng khách nhận thiệp kỷ niệm và đưa màn hình cho nhân viên để nhận lộc.

| Màn hình đầu | Viết điều ước | Châm hoa đăng | Đèn đang bay |
|---|---|---|---|
| ![](images/tha-den-man-hinh-dau.jpg) | ![](images/tha-den-dieu-uoc.jpg) | ![](images/tha-den-hoa-dang.jpg) | ![](images/tha-den-dang-bay.jpg) |

| Thiệp + nhận lộc | Ngắm bầu trời đèn | Ảnh thiệp lưu về máy |
|---|---|---|
| ![](images/tha-den-thiep.jpg) | ![](images/tha-den-bau-troi.jpg) | ![](images/tha-den-anh-thiep.jpg) |

---

## Mục lục
1. [Tổng quan](#1-tổng-quan)
2. [Trải nghiệm của khách](#2-trải-nghiệm-của-khách)
3. [Tính năng chi tiết](#3-tính-năng-chi-tiết)
4. [Dữ liệu khách hàng và kiểm duyệt](#4-dữ-liệu-khách-hàng-và-kiểm-duyệt)
5. [Kiến trúc kỹ thuật](#5-kiến-trúc-kỹ-thuật)
6. [Deploy (Neon + Render, miễn phí, không cần thẻ)](#6-deploy-neon--render-miễn-phí-không-cần-thẻ)
7. [Vận hành ở booth](#7-vận-hành-ở-booth)
8. [Trang quản trị](#8-trang-quản-trị)
9. [Cập nhật nội dung](#9-cập-nhật-nội-dung)
10. [Pháp lý và việc cần làm trước khi chạy thật](#10-pháp-lý-và-việc-cần-làm-trước-khi-chạy-thật)
11. [Hạn chế đã biết](#11-hạn-chế-đã-biết)

---

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| Tên | Thả đèn ước nguyện |
| Thông điệp | "Kết nối mọi điều ước": các đèn trên trời được nối bằng sợi sáng mảnh, có xung sáng chạy dọc, ẩn dụ nhẹ nhàng cho kết nối Internet |
| Thiết bị | Điện thoại của khách (quét QR). Tablet ở booth cũng dùng được (có tự về màn hình đầu sau 2 phút). |
| Hình thức | 1 trang game (`tha-den/index.html`) + 1 trang quản trị (`tha-den/admin.html`) + máy chủ Node nhỏ (`tha-den/server.js`) + cơ sở dữ liệu Postgres (Neon) |
| Thu thập | Họ tên, số điện thoại, điều ước, kiểu đèn, booth, thời gian. Có ô đồng ý bắt buộc. |
| Lộc | Mỗi **số điện thoại nhận lộc 1 lần**. Thả thêm vẫn được, nhưng thiệp ghi "đã nhận lộc ở lần thả trước". |
| Chế độ demo | Mở trang game trên host tĩnh (GitHub Pages) thì game tự chạy chế độ demo: có sẵn 30 điều ước mẫu, dữ liệu chỉ lưu trên máy đang mở. Dùng để trình duyệt ý tưởng. Muốn ép chạy demo ở bất kỳ đâu: thêm `?demo=1` vào link. |

---

## 2. Trải nghiệm của khách

```mermaid
flowchart TD
    A[Màn hình đầu<br/>bầu trời đèn đang bay, bộ đếm số đèn] -->|Thả đèn của tôi| B[Nhập họ tên + SĐT<br/>tick đồng ý]
    B --> C[Viết điều ước ≤ 60 ký tự<br/>hoặc chọn gợi ý<br/>chọn Đèn trời / Đèn trời đỏ / Hoa đăng]
    C -->|Viết lên đèn| D[Đèn lớn hiện giữa màn hình<br/>điều ước viết bằng thư pháp trên giấy đèn]
    D -->|Chạm bấc / nến| E[Tiếng xoẹt diêm, lửa bén<br/>giấy đèn sáng dần từ dưới lên]
    E -->|Vuốt lên<br/>hoa đăng: kéo xuống| F[Đèn bay lên trời<br/>hoa đăng trôi xuống hồ]
    F --> G[Đèn hòa vào bầu trời chung<br/>tiếng chuông, nhãn 'Đèn của …'<br/>'Ngọn đèn thứ 1.285']
    G --> H[Thiệp kỷ niệm + thẻ nhận lộc]
    H --> I[Lưu thiệp / Chia sẻ]
    H --> J[Ngắm bầu trời đèn<br/>chạm đèn bất kỳ để đọc điều ước]
    H --> K[Người tiếp theo]
    K --> A
```

---

## 3. Tính năng chi tiết

**Cảnh đêm Tết (vẽ hoàn toàn bằng code, không dùng ảnh)**
- Trời đêm mùng 1 không trăng (đúng lịch âm), sao lấp lánh, dải Ngân Hà mờ, ánh đèn thành phố ấm ở chân trời.
- Hai lớp đồi, mái chùa nhỏ, ánh đèn nhà xa nhấp nháy. Đèn mới thả **bay lên từ sau đồi**.
- Mặt hồ có gợn sóng và **phản chiếu ánh đèn**; hoa đăng trôi trên mặt nước có bóng soi.
- Cành mai vàng phía trước khẽ đung đưa, cánh mai thỉnh thoảng rơi.

**Ba kiểu đèn**
- **Đèn trời** (giấy dó vàng): giấy sáng dần từ dưới lên khi lửa bén, có nếp giấy, nan tre, vòng tre, dây chéo, cục nhiên liệu.
- **Đèn trời đỏ**: giấy đỏ, chữ màu vàng kim.
- **Hoa đăng**: hoa sen hồng trên lá, nến ở giữa; điều ước ghi trên tờ giấy đặt trước hoa. Thả bằng cách **kéo xuống hồ**.

**Thao tác**
- Chạm vào bấc đèn (hoặc nến) để châm, có vòng sáng gợi ý chỗ chạm.
- Vuốt hoặc kéo đèn theo tay; buông nhẹ thì đèn trở về chỗ cũ. Có nút "Thả đèn" cho người không quen vuốt.
- Rung nhẹ khi châm và khi thả (Android; iPhone không hỗ trợ rung trên web).

**Âm thanh** (tự tổng hợp bằng Web Audio, không cần file, không lo bản quyền)
- Tiếng gió đêm rất nhỏ + nhạc gảy ngũ cung thưa, ngẫu nhiên.
- Tiếng xoẹt diêm và lửa lách tách khi châm; tiếng gió vút khi đèn bay; chuông nhỏ khi đèn hòa vào bầu trời.
- Nút bật/tắt âm thanh ở góc phải, nhớ lựa chọn trên máy. Phát được cả khi iPhone gạt im lặng (cùng cách với game Lắc quẻ).

**Bầu trời chung**
- Màn hình đầu hiện ngay bộ đếm **"972 đèn trời · 312 hoa đăng đã được thả"**; ở bước chọn đèn, mỗi kiểu đèn ghi "… người đã thả". Số tự tăng khi có người thả.
- Tải 46 đèn mới nhất khi mở, cứ 12 giây tải thêm đèn mới của người khác.
- **Tên người thả hiện ngay dưới mỗi đèn** (ví dụ Thùy, TuấnPA, Ngọc Anh), đèn gần được ưu tiên, tên nào đè lên tên khác thì tạm ẩn. Tên dưới hoa đăng hiện khi mặt hồ không bị giao diện che (lúc châm đèn và lúc "Ngắm bầu trời đèn").
- Chạm vào đèn bất kỳ để đọc tên gọi và điều ước.
- Trên trời chỉ hiện **tên gọi**, bỏ họ phổ biến (Trần Thị Thùy → "Thùy", Nguyễn Ngọc Anh → "Ngọc Anh", Nguyễn Hoàng → "Hoàng"); biệt danh như "TuấnPA" giữ nguyên. **Không bao giờ hiện số điện thoại.**

**Thiệp kỷ niệm 1080×1350** (ghép ngay trên máy khách)
- Logo FPT Telecom, huy hiệu FTEL30 × GO!, đèn của khách rực sáng, điều ước và họ tên bằng thư pháp, cành mai, đèn của mọi người ở xa.
- Dòng "Ngọn đèn thứ N · tên booth · ngày" và khẩu hiệu "Kết nối mọi điều ước · Xuân Đinh Mùi 2027".
- Nút **Lưu thiệp**, **Chia sẻ** (hiện khi máy hỗ trợ), hoặc nhấn giữ ảnh để lưu vào thư viện.

**Thẻ nhận lộc** (dưới thiệp, không nằm trong ảnh để khách không chia sẻ lại được)
- Lần đầu: "Đưa màn hình này cho nhân viên booth để nhận lộc đầu xuân" + **số đèn, giờ, booth** để nhân viên đối chiếu nhanh.
- Từ lần thứ hai: "Số điện thoại này đã nhận lộc ở lần thả trước…"

**Chịu được mạng yếu ở siêu thị**
- Khách không phải chờ máy chủ: đèn bay ngay, dữ liệu gửi song song.
- Nếu mất mạng hoặc máy chủ đang "ngủ", dữ liệu được **lưu trên máy khách và tự gửi lại** (mỗi 30 giây, khi có mạng lại, hoặc lần mở sau). Không mất số điện thoại.

---

## 4. Dữ liệu khách hàng và kiểm duyệt

**Kiểm tra dữ liệu** (cả trên điện thoại lẫn máy chủ)
- Họ tên: 2–30 ký tự, chỉ chữ cái; tự viết hoa chữ cái đầu.
- Số điện thoại: chuẩn hóa `+84`/khoảng trắng/dấu chấm về dạng `0xxxxxxxxx`, phải là 10 số bắt đầu bằng 03, 05, 07, 08, 09. Không gửi OTP (tránh phí SMS).
- Điều ước: 2–60 ký tự.
- Ô đồng ý bắt buộc tick.

**Kiểm duyệt nội dung** (file `tha-den/kiem-duyet.js`, dùng chung cho điện thoại và máy chủ)
- Chặn từ thô tục có dấu, không dấu, viết tắt (đm, vcl, dcm…) và tiếng Anh.
- Chặn tên đối thủ (Viettel, VNPT, Vinaphone, Mobifone, CMC, SCTV…) để không hiện trên bầu trời của FPT.
- Chặn vài từ nhạy cảm chính trị, số điện thoại, đường link, email trong điều ước.
- Cố ý **không** chặn các từ dễ nhầm khi gõ không dấu (lon/lớn, cac/các, deo/đeo…) để không làm phiền khách bình thường. Lọt gì thì nhân viên **Ẩn** trong trang quản trị.
- Thêm từ chặn nhanh không cần sửa code: đặt biến môi trường `BLOCK_WORDS` trên Render, ví dụ `từ một,từ hai`.

**Chống spam**: tối đa 120 lượt thả mỗi IP trong 10 phút (wifi siêu thị dùng chung IP nên không để thấp).

**Chống nhận lộc trùng**: máy chủ khóa theo số điện thoại khi ghi, nên dù khách bấm nhiều lần cùng lúc cũng chỉ 1 lượt được nhận lộc (đã thử 10 lượt gửi đồng thời).

---

## 5. Kiến trúc kỹ thuật

```
Điện thoại khách ──HTTPS──► Render (Node, server.js) ──SSL──► Neon (Postgres, bảng "den")
   index.html                  /api/den        GET: đèn công khai (không có SĐT)
   kiem-duyet.js               /api/den        POST: thả đèn
                               /api/admin/*    cần header x-admin-key = ADMIN_PASSWORD
   admin.html  ───────────────►/api/admin/thong-ke, /den, /den/:id/an, /xuat.csv
```

- **Không framework**: máy chủ dùng `http` có sẵn của Node, chỉ phụ thuộc gói `pg`. Trang game là HTML + Canvas 2D + Web Audio thuần.
- **Không có `DATABASE_URL`** → máy chủ lưu tạm trong bộ nhớ (để thử nhanh); trang quản trị sẽ hiện cảnh báo đỏ.
- Bảng `den` tự tạo khi máy chủ khởi động: `id, tao_luc, ten, sdt, uoc, kieu, booth, an, lan_thu, nhan_loc, ip, ua`.
- API công khai bật CORS, nên có thể để trang game trên GitHub Pages và trỏ về máy chủ Render bằng `?api=https://<máy-chủ>.onrender.com`.
- Hiệu năng: đèn vẽ sẵn thành ảnh (sprite) một lần, mỗi khung hình chỉ dán ảnh, nên 46 đèn vẫn mượt trên điện thoại tầm trung.

| File | Vai trò |
|---|---|
| `tha-den/index.html` | Toàn bộ game. Khối `CONFIG` ở đầu script chứa mọi nội dung chữ có thể sửa. |
| `tha-den/admin.html` | Trang quản trị |
| `tha-den/server.js` | Máy chủ + API + phục vụ trang tĩnh |
| `tha-den/kiem-duyet.js` | Kiểm tra tên, SĐT, lọc từ ngữ (dùng chung 2 phía) |
| `tha-den/assets/giao-long.woff2` | Font thư pháp Giao Long (bản rút gọn, cùng font với 2 game kia) |
| `tha-den/package.json` | Khai báo gói `pg`, lệnh `npm start` |

---

## 6. Deploy (Neon + Render, miễn phí, không cần thẻ)

**Bước 1 – Tạo cơ sở dữ liệu Neon**
1. Vào https://neon.tech, đăng nhập bằng GitHub hoặc Google.
2. Tạo project (Region nên chọn **Singapore** cho gần Việt Nam).
3. Ở mục **Connection string**, copy chuỗi dạng `postgresql://…@…neon.tech/neondb?sslmode=require`. Giữ chuỗi này bí mật.

**Bước 2 – Tạo máy chủ trên Render**
- Cách nhanh: Render → **New → Blueprint** → chọn repo này. File `render.yaml` sẽ tạo service `tha-den` (cùng 2 static site của Thầy Đồ và Lắc quẻ). Render hỏi 2 biến:
  - `DATABASE_URL`: dán chuỗi Neon ở bước 1.
  - `ADMIN_PASSWORD`: tự đặt mật khẩu trang quản trị (dài, khó đoán).
- Cách thủ công: **New → Web Service** → chọn repo → Root Directory `tha-den`, Build `npm install`, Start `node server.js`, Instance **Free**, thêm 2 biến trên.

**Bước 3 – Kiểm tra**
- Mở `https://tha-den-xxxx.onrender.com/` → chơi thử một lượt.
- Mở `https://tha-den-xxxx.onrender.com/admin` → đăng nhập → thấy đèn vừa thả, và **không** thấy cảnh báo đỏ "chưa nối cơ sở dữ liệu".

**Lưu ý bản miễn phí của Render**: máy chủ **tự ngủ sau 15 phút** không có ai vào, lần mở đầu tiên mất khoảng 30–60 giây để thức dậy (game vẫn hiện bầu trời và cho khách chơi trong lúc đó, dữ liệu được gửi bù). Để booth chạy mượt cả ngày:
- Mỗi sáng mở trang game trước giờ mở booth 2–3 phút, **hoặc**
- Dùng dịch vụ miễn phí như UptimeRobot gọi `https://tha-den-xxxx.onrender.com/healthz` mỗi 10 phút trong giờ hoạt động.

---

## 7. Vận hành ở booth

**Mã QR riêng cho từng booth** – thêm tên booth vào link, tên này hiện trên thiệp, thẻ lộc và cột Booth trong file Excel:
```
https://tha-den-xxxx.onrender.com/?booth=GO! Dĩ An
https://tha-den-xxxx.onrender.com/?booth=GO! Gò Vấp
```
(Khi tạo QR, công cụ sẽ tự mã hóa dấu cách và dấu tiếng Việt.)

**Quy trình nhân viên**
1. Mời khách quét QR, gợi ý chọn đèn và vuốt thả.
2. Khách đưa màn hình thẻ lộc màu đỏ → kiểm tra **số đèn + giờ + booth** → trao lộc.
3. Thẻ màu xám "đã nhận lộc ở lần thả trước" → không trao thêm.
4. Thấy điều ước không phù hợp → vào trang quản trị bấm **Ẩn** (đèn biến khỏi bầu trời của mọi người ở lần tải kế tiếp).

**Tablet đặt tại booth**: mở link game, khách chơi xong bấm "Người tiếp theo"; nếu quên, sau 2 phút game tự quay về màn hình đầu và xóa thông tin người trước.

---

## 8. Trang quản trị (dashboard)

`https://tha-den-xxxx.onrender.com/admin` (mật khẩu = `ADMIN_PASSWORD`). Xem thử giao diện với dữ liệu mẫu, không cần mật khẩu: `…/admin.html?demo=1`.

![](images/tha-den-quan-tri.jpg)

- 4 con số chính: đèn đã thả (+ hôm nay), khách (SĐT khác nhau, trung bình mấy đèn mỗi khách), lộc đã trao (+ hôm nay), điều ước đã ẩn.
- Biểu đồ: lượt thả theo giờ hôm nay (để xếp nhân viên vào giờ đông), lượt thả theo ngày (30 ngày), tỉ lệ đèn trời / đèn trời đỏ / hoa đăng, so sánh các booth. Rê chuột vào cột để xem số chính xác.
- Tìm theo tên, SĐT hoặc điều ước; lọc Đang hiện / Đã ẩn; nút **Ẩn / Hiện lại**.
- **Tải file Excel (CSV)**: mở thẳng bằng Excel, giữ đúng tiếng Việt và số 0 đầu của SĐT. Cột: STT, Thời gian (giờ VN), Họ tên, Số điện thoại, Điều ước, Kiểu đèn, Booth, Lần thả, Nhận lộc, Trạng thái.
- Dashboard tự làm mới mỗi 30 giây, nên có thể để mở trên laptop ở booth hoặc văn phòng. Mật khẩu chỉ lưu trong tab đang mở, đóng tab là phải đăng nhập lại.

---

## 9. Cập nhật nội dung

Mọi chữ hiển thị nằm trong khối `CONFIG` ở đầu phần script của `tha-den/index.html`:

| Khóa | Nội dung |
|---|---|
| `dongYNgan`, `dongYChiTiet` | Câu đồng ý và điều khoản chi tiết (**đang là bản tạm**) |
| `goiY` | 8 gợi ý điều ước |
| `kieu` | Tên 3 kiểu đèn |
| `locMoi`, `locDaNhan`, `locChoGui` | Câu trên thẻ nhận lộc |
| `khauHieu` | "Kết nối mọi điều ước" |
| `links` | Link sang Lắc quẻ và Thầy Đồ AI. Khi game chạy trên Render riêng, đổi thành địa chỉ đầy đủ của 2 game kia. |
| `toiDaDen` | Số đèn tối đa trên trời (mặc định 46) |
| `tuVeSauGiay` | Thời gian tự về màn hình đầu ở thiệp (mặc định 120 giây) |

Danh sách từ chặn: sửa trong `tha-den/kiem-duyet.js`, hoặc thêm nhanh bằng biến `BLOCK_WORDS` trên Render.

---

## 10. Pháp lý và việc cần làm trước khi chạy thật

- [ ] **Câu đồng ý xử lý dữ liệu cá nhân**: game thu họ tên + SĐT nên cần câu đồng ý theo **Nghị định 13/2023/NĐ-CP**. Câu hiện tại chỉ là bản tạm, cần FCM / pháp chế FPT Telecom duyệt và thay vào `CONFIG.dongYNgan`, `CONFIG.dongYChiTiet` (kể cả số tổng đài nhận yêu cầu xóa dữ liệu).
- [ ] **Bảo vệ file dữ liệu**: file CSV chứa SĐT khách, chỉ chia sẻ nội bộ, không gửi qua nhóm chat công khai.
- [ ] **Mật khẩu quản trị** đủ mạnh, chỉ đưa cho người trực booth.
- [ ] **Font Giao Long**: như 2 game kia, cần xin phép / mua bản quyền trước khi dùng cho sự kiện thương mại.
- [ ] Âm thanh và hình vẽ do code tự tạo, không dùng tài nguyên có bản quyền.
- [ ] Thả đèn trời ngoài đời thật bị hạn chế ở nhiều nơi vì nguy cơ cháy; game này chỉ là đèn ảo nên an toàn để truyền thông, nhưng tránh câu chữ khuyến khích thả đèn thật.

---

## 11. Hạn chế đã biết

- Render miễn phí ngủ sau 15 phút (xem mục 6).
- Không có OTP nên không chắc 100% SĐT là của khách; trùng SĐT được đánh dấu "Lần 2, 3…" trong file.
- Rung không hoạt động trên iPhone.
- Bầu trời hiện tối đa 46 đèn mới nhất; khi có hàng nghìn đèn, đèn cũ sẽ nhường chỗ (bộ đếm vẫn tính đủ).
