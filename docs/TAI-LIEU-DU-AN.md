# Thầy Đồ AI cho chữ – Tài liệu dự án

Mini-game tương tác cho booth Tết **FTEL30 × GO!** của FPT Telecom tại các trung tâm thương mại GO! dịp **Xuân Đinh Mùi 2027**.
Khách trò chuyện với ông đồ. Thầy hỏi tên và điều khách mong cầu, an ủi khi khách đang buồn, rồi tự tay viết một chữ thư pháp và trao tấm liễn. Khách lưu được ảnh chữ hoặc chụp ảnh kỷ niệm cùng thầy.

| Màn hình chờ | Trò chuyện | Trao liễn |
|---|---|---|
| ![](images/man-hinh-cho.jpg) | ![](images/tro-chuyen.jpg) | ![](images/trao-chu.jpg) |

| Ảnh "Lưu ảnh chữ" | Khung ảnh kỷ niệm | Các trạng thái của thầy |
|---|---|---|
| ![](images/luu-anh-chu.jpg) | ![](images/anh-ky-niem.jpg) | ![](images/cac-trang-thai.jpg) |

---

## Mục lục
1. [Tổng quan](#1-tổng-quan)
2. [Trải nghiệm của khách](#2-trải-nghiệm-của-khách)
3. [Tính năng chi tiết](#3-tính-năng-chi-tiết)
4. [Kiến trúc kỹ thuật](#4-kiến-trúc-kỹ-thuật)
5. [Cấu trúc thư mục](#5-cấu-trúc-thư-mục)
6. [Deploy](#6-deploy)
7. [Vận hành ở booth](#7-vận-hành-ở-booth)
8. [Cập nhật nội dung](#8-cập-nhật-nội-dung)
9. [Dựng lại tài nguyên](#9-dựng-lại-tài-nguyên)
10. [Bản quyền và lưu ý pháp lý](#10-bản-quyền-và-lưu-ý-pháp-lý)
11. [Hạn chế đã biết và hướng phát triển](#11-hạn-chế-đã-biết-và-hướng-phát-triển)
12. [Lịch sử thay đổi](#12-lịch-sử-thay-đổi)

---

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| Tên | Thầy Đồ AI cho chữ |
| Dùng cho | Booth Tết FTEL30 × GO!, Xuân Đinh Mùi 2027 |
| Đơn vị | FPT Telecom (Trade Marketing / FCM) |
| Thông điệp | "Mỗi người một chữ, may mắn cả năm" |
| Thiết bị | Laptop, màn hình cảm ứng, tablet (iPad, Android), điện thoại |
| Hình thức | Trang web tĩnh, **một file `index.html`**, không cần máy chủ |
| Bản chạy công khai | GitHub Pages: `https://<tài-khoản>.github.io/<repo>/thay-do-ai/` |

Game có hai chế độ:

| Chế độ | Khi nào | Chọn chữ, thơ, lời chúc |
|---|---|---|
| **Bản tĩnh** (GitHub Pages, Render, Netlify…) | Mặc định | Lấy từ **sổ chữ** có sẵn (14 chữ + thơ), và **bộ tâm trạng** (18 cặp thơ an ủi) khi khách buồn, mệt, lo… |
| **Bản chạy trong Claude** (artifact) | Mở bằng link artifact Claude của tổ chức | AI chọn 1 trong 29 chữ, viết thơ lục bát và lời chúc riêng có tên khách |

Chân trang góc phải cho biết chế độ đang chạy ("Thầy cho chữ theo sổ chữ" là bản tĩnh).

---

## 2. Trải nghiệm của khách

```mermaid
flowchart TD
    A[Màn hình chờ<br/>nhạc nền đàn tranh] -->|Bấm "Gặp thầy đồ"| B[Thầy vẫy tay, chào, hỏi tên]
    B -->|Khách nói / gõ tên| C[Thầy hỏi điều mong cầu]
    C -->|Bấm 1 trong 8 lựa chọn<br/>hoặc nói / gõ một câu| D{Khách đang buồn,<br/>mệt, lo…?}
    D -->|Không| E[Thầy bình một câu theo chủ đề<br/>"Con còn muốn cầu thêm gì không?"]
    D -->|Có| F[Thầy an ủi<br/>"Con còn muốn cầu thêm gì không?"]
    D -->|Câu rất nặng| G[Thầy nói nhẹ nhàng,<br/>hiện số đường dây hỗ trợ]
    E --> H[Khách gửi gắm thêm hoặc bỏ qua]
    F --> H
    H -->|Nếu lời gửi gắm có tâm trạng| F2[Thầy an ủi thêm một câu]
    H --> I[Thầy mài mực, viết chữ]
    F2 --> I
    G --> I
    I --> J[Đoạn kết: thầy đặt bút, vuốt râu,<br/>nhạc Tết, chữ chúc mừng, hoa rơi]
    J --> K[Liễn bay ra, mở cuộn, chữ hiện theo nét<br/>gió + chiêng, nốt đàn từng chữ]
    K --> L{Khách chọn}
    L --> M[Chụp ảnh kỷ niệm với thầy]
    L --> N[Lưu ảnh chữ]
    L --> O[Xin chữ khác]
    L --> P[Người tiếp theo]
    O --> I
    P --> A
```

Chi tiết từng bước:

1. **Màn hình chờ.** Ông đồ ngồi bên án thư, thở, chớp mắt, hoa mai rơi. Nhạc nền đàn tranh phát ngay nếu trình duyệt cho phép; nếu không, có dòng nhắc *"Chạm vào màn hình để nghe nhạc"*.
2. **Chào và hỏi tên.** Bấm **Gặp thầy đồ**: thầy vẫy tay, nói *"Chúc mừng năm mới! Thầy là ông đồ, ngồi cho chữ ở đây. Con tên là gì nào?"*. Khách nói vào micro hoặc gõ tên.
3. **Hỏi điều mong cầu.** 8 lựa chọn: Sức khỏe, Tài lộc, Sự nghiệp, Học hành, Gia đạo, Tình duyên, Bình an, Để thầy chọn. Khách cũng có thể nói hoặc gõ nguyên câu, game tự nhận ra chủ đề.
4. **Thầy đáp lại.**
   - Mong cầu bình thường: thầy bình một câu theo chủ đề, rồi hỏi *"Con còn muốn cầu thêm gì không?"*.
   - Khách đang buồn, mệt, lo, xui, chia tay, ốm đau: thầy **an ủi** thay cho câu bình (xem [3.4](#34-nhận-biết-tâm-trạng-và-an-ủi)).
5. **Gửi gắm thêm** (không bắt buộc). Nếu trong đó có tâm trạng, thầy an ủi thêm một câu khác.
6. **Thầy viết.** Tay cầm bút lông đưa qua lại trên tờ giấy đỏ, nét mực hiện dần.
7. **Đoạn kết.** Thầy chuyển sang tư thế đặt bút xuống bàn, đưa tay vuốt râu 3 nhịp. Nhạc Tết vang lên, chữ *"Chúc Mừng Năm Mới!"* hiện ra, hoa mai và hoa đào rơi khắp màn hình (khoảng 3,2 giây).
8. **Trao liễn.** Liễn bay ra từ tay thầy ở dạng cuộn, bung từ trên xuống. Chữ thư pháp hiện dần từng chữ cái theo nét cọ, mỗi chữ cái một nốt đàn tranh. Sau đó hiện nét cọ, hai câu thơ, dòng *"Thầy tặng [tên] · Xuân Đinh Mùi"*, rồi tới các nút. Thầy đọc ý nghĩa chữ.
9. **Các nút tiếp theo:** Chụp ảnh kỷ niệm với thầy, Lưu ảnh chữ, Xin chữ khác, Người tiếp theo. Không ai chạm vào trong **2 phút** thì game tự quay về màn hình chờ.

---

## 3. Tính năng chi tiết

### 3.1. Nhân vật ông đồ
- Ông đồ là **tranh vẽ chân thực** (`tools/ong-do-goc.png`), được tách thành các lớp ảnh WebP đặt trong một SVG `viewBox 0 0 911 846`:

| Lớp | Class trong SVG | Dùng cho |
|---|---|---|
| Thân + án thư (đã vá kín phần bị tay, râu che) | `.body` | Thở |
| Đầu + râu | `.nodder > .head` | Lắc đầu khi nói, gật đầu |
| Mắt nhắm | `.lid` | Chớp mắt (đổi độ trong suốt) |
| Miệng mở | `.m-in` | Mấp máy theo giọng nói |
| Tay trái | `.armL` | Vẫy tay chào |
| Tay phải cầm bút | `.armR` | Viết chữ, trao liễn (`.giftroll` là cuộn liễn đỏ hiện trên tay) |
| Khung hình vuốt râu | `.f2` (trong đó `.hand2` là bàn tay) | Đoạn kết, dựng từ tranh thứ hai `tools/ong-do-vuot-rau.png` đã căn khớp với tranh gốc |

- Chuyển động bằng CSS animation theo class trên `#thay`: `talk`, `sync`, `mo`, `wave`, `nod`, `write`, `inked`, `give`, `vuot`.
- Khi máy bật chế độ **giảm chuyển động** (prefers-reduced-motion), các hiệu ứng lớn tự tắt.

### 3.2. Giọng thầy
- **99 câu thoại thu sẵn**, nhúng trong file (hằng `AUDIO`), phát qua **một thẻ `<audio>` duy nhất** để iOS và Android không tắt tiếng sau câu đầu.
- Độ mở miệng tính sẵn 25 khung hình/giây cho từng câu (hằng `ENV`), miệng mở to hay nhỏ theo âm lượng.
- Giọng tạo bằng mô hình mã nguồn mở **Piper `vi_VN-vais1000-medium`**, hạ trầm thành giọng ông cụ: `asetrate=0.80, atempo=1.12` (gọi là "giọng số 6").
- Thầy **không đọc thành tiếng** tên khách và câu thơ (vì thay đổi theo từng người), những phần này chỉ hiện trên màn hình.
- Nếu trình duyệt chặn âm thanh, nút **"Chạm để nghe thầy nói"** hiện ra.

### 3.3. Nghe khách nói và nhận diện mong cầu
- 3 cách nghe khách: nút micro một chạm (bản Claude: capability `dictation`; bản tĩnh: nhận giọng có sẵn của trình duyệt, cần `https`), micro trên bàn phím iPad, hoặc gõ.
- Nhận diện chủ đề theo từ khóa (hằng `CAT_KEYS`, hàm `catFromSpeech`). Không khớp thì vào nhóm "Để thầy chọn".

### 3.4. Nhận biết tâm trạng và an ủi
Thầy nhận ra tâm trạng trong câu khách nói hoặc gõ, **có dấu hay không dấu** đều được (hằng `MOOD_KEYS`, hàm `moodOf`). Thứ tự ưu tiên từ cụ thể tới chung:

| Tâm trạng | Ví dụ từ khóa | Chữ thầy chọn |
|---|---|---|
| `nang` – câu rất nặng | muốn chết, không muốn sống, tự sát… | An |
| `om` – ốm đau | nằm viện, phẫu thuật, bị ốm… | Khang, An Khang |
| `tinh` – chia tay | thất tình, chia tay, đơn phương, ly hôn… | Tâm, Duyên, Hạnh Phúc |
| `xui` – xui, thất bại | xui, thất bại, mất việc, hết tiền… | Thuận, Chí, Bình An |
| `met` – mệt, áp lực | mệt, áp lực, stress, deadline… | An, Nhẫn, Khang |
| `lo` – lo lắng | lo lắng, bất an, hoang mang, sợ… | Bình An, An, Thuận |
| `buon` – buồn | buồn, chán, cô đơn, tụt mood… | An, Tâm, Hạnh Phúc |

- Mỗi tâm trạng có **2 câu an ủi thu bằng giọng thầy**. Khách nhắc lại thì thầy nói câu thứ hai, không lặp.
- Chữ đi kèm **thơ lục bát an ủi** (18 cặp, đã kiểm tra 6–8 chữ và vần) và **lời chúc riêng**.
- "buôn bán" không bị nhầm thành "buồn".
- **Câu rất nặng:** thầy nói *"Thầy nghe con nói mà thương lắm. Con không một mình đâu. Hãy kể với người thân, hay người con tin cậy nhé…"*, hiện thẻ **Đường dây nóng Ngày Mai 096 306 1414** (13:00–20:30, thứ Tư đến Chủ nhật) và số khẩn cấp **115**, cho chữ **An**, **không** bung pháo hoa hay chữ "Chúc Mừng Năm Mới". *(Thông tin đường dây kiểm tra ngày 01/12/2026, nên kiểm tra lại trước sự kiện.)*
- Toàn bộ dữ liệu nằm trong `tools/tam_trang.py`.

### 3.5. Chọn chữ

**29 chữ** (khớp mảng `CHUS` trong `index.html` và `CHU` trong `tools/lines.py`):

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

Thứ tự chọn (hàm `write`): AI (nếu chạy trong Claude) → bộ tâm trạng (`fromMood`, nếu khách đang buồn…) → sổ chữ (`fromLib`, hằng `LIB`). "Xin chữ khác" luôn cho chữ khác chữ vừa viết.

### 3.6. Tấm liễn
- **Thiết kế** theo mẫu `tools/mau-lien.png`: nền giấy kem, logo **FPT Telecom**, cành mai, mây, cánh hoa vàng, viền đỏ đôi, sóng vàng ở đáy, chữ dọc "Xuân Đinh Mùi", triện "Thầy Đồ AI". Nền đã xóa chữ mẫu nằm ở `tools/nen-lien.png`; game tự điền chữ, nét cọ, thơ, dòng tặng.
- Chữ một từ hiện to; chữ hai từ tự thu nhỏ để không đè thơ.
- **Hiệu ứng:** liễn bay ra ở dạng cuộn → bung từ trên xuống (trục dưới chạy theo) → chữ hiện từng chữ cái theo nét cọ (0,3 giây/chữ) → nét cọ, thơ, dòng tặng, triện hiện lên → các nút.
- Font thư pháp **Fz Thu Phap Giao Long** (bản rút gọn chỉ gồm chữ Việt, nhúng trong file).

### 3.7. Âm thanh

| Âm thanh | Khi nào | Cách phát |
|---|---|---|
| Nhạc nền Tết "Nhạc Nền Tạo Không Khí Tết Cho Video" của **AudioBay** (3 phút 17 giây, lặp lại) – file `thay-do-ai/nhac-nen.mp3` | Suốt game | Web Audio, âm lượng 0,26; **tự nhỏ còn 0,07** khi thầy nói hoặc khi nhạc đoạn kết vang; tắt hẳn khi đang ghi âm khách nói |
| Nhạc Tết đoạn kết (4,6 giây) | Lúc thầy vuốt râu | Thẻ `<audio>` riêng |
| Gió "vút" + chiêng | Liễn mở cuộn | Web Audio |
| Nốt đàn tranh đi lên | Mỗi chữ cái hiện ra | Web Audio |
| Rải 4 nốt kết | Viết xong chữ | Web Audio |
| Tiếng "tách" | Bấm nút bất kỳ | Web Audio (tổng hợp tại chỗ) |

- Nhạc nền là bài của **AudioBay** (xem [mục 10](#10-bản-quyền-và-lưu-ý-pháp-lý)), đã cân độ to về khoảng -25 LUFS và thêm đoạn vào/ra nhạc 1,5 giây / 3,5 giây để lặp lại không bị giật. Muốn thay bài khác: chép đè `thay-do-ai/nhac-nen.mp3`, nên cân độ to tương tự, ví dụ `ffmpeg -i bai-moi.mp3 -af "loudnorm=I=-25:TP=-2" -b:a 96k nhac-nen.mp3`.
- Nhạc đoạn kết và các hiệu ứng **tự soạn bằng code** (ngũ cung, tiếng gảy Karplus-Strong). Bản nhạc nền đàn tranh tự soạn cũ vẫn còn ở `tools/nhac_nen.py` làm phương án dự phòng không vướng bản quyền.
- Nút **Tắt nhạc**: tắt nhạc nền. Nút **Tắt tiếng thầy**: tắt giọng thầy và nhạc đoạn kết. Tắt cả hai thì im hoàn toàn.
- Trình duyệt chặn âm thanh tự phát khi trang vừa mở: game thử phát ngay, nếu bị chặn thì phát ở **lần chạm đầu tiên** (xem [7.2](#72-cho-nhạc-tự-phát-khi-mở-game)).

### 3.8. Ảnh cho khách mang về
- **Lưu ảnh chữ** (`makeImage`): ảnh dọc 1080×1440, liễn đúng thiết kế mới trên nền đỏ, lời chúc bên dưới.
- **Chụp ảnh kỷ niệm với thầy** (`makeFrame`): mở camera trước, ghép vào khung 4:5 (1080×1350): ảnh khách ở trên (cắt ưu tiên phần trên để giữ khuôn mặt), cành mai thật ở hai góc, ông đồ kèm bong bóng "Chúc mừng năm mới!", **liễn ngang** cùng phong cách (logo, mai, mây, sóng, triện) với chữ, thơ, tên, lời chúc.
- Ảnh được ghép bằng canvas **ngay trên máy**, không gửi ảnh khách đi đâu.

### 3.9. Tiện ích booth
- Bộ đếm "Đã cho N chữ hôm nay", lưu trên máy (localStorage, theo ngày).
- Nút **Toàn màn hình**, **Tắt nhạc**, **Tắt tiếng thầy**.
- Tự quay về màn hình chờ sau 2 phút không thao tác.

---

## 4. Kiến trúc kỹ thuật

- **Một file `thay-do-ai/index.html` (~4,4 MB)** chứa toàn bộ: HTML, CSS, JavaScript, SVG nhân vật (lớp ảnh WebP), font thư pháp rút gọn, 99 câu giọng thầy, nhạc nền, nhạc kết, hiệu ứng âm thanh, nền liễn.
- **Không có máy chủ (backend)**, không gọi ra ngoài trừ **Google Fonts** (Be Vietnam Pro, Playfair Display). Mất mạng thì chữ thường dùng font dự phòng, game vẫn chạy.
- API trình duyệt dùng: `HTMLAudioElement`, Web Audio (`AudioContext`), Web Speech (`SpeechRecognition`, `speechSynthesis` dự phòng), Canvas 2D, `localStorage`, Fullscreen API, `<input capture>` cho camera.
- Khi chạy trong Claude: capability `sample` (AI), `dictation` (micro một chạm), `downloads` (tải ảnh).

**Các hằng và hàm chính trong `index.html`:**

| Nhóm | Tên |
|---|---|
| Dữ liệu chữ | `CHUS` (29 chữ + ý nghĩa), `LIB` (sổ chữ có thơ), `WISH` (lời chúc), `CATS`, `CAT_KEYS`, `CAT_SAY`, `ME_CAT` |
| Tâm trạng | `MOOD`, `MOOD_KEYS`, `moodOf`, `moodLine`, `fromMood`, `hotlineCard` |
| Giọng | `AUDIO`, `ENV`, `AU`, `speak`, `speakNow`, `lip`, `mouthSet`, `hush`, `unlockAudio` |
| Luồng trò chuyện | `startChat`, `onName`, `onCat`, `onNote`, `write`, `fromAI`, `fromLib`, `chucTet`, `handOver`, `fillLien`, `reset` |
| Âm thanh | `BG_NHAC`, `startBg`, `duck`, `moNhac`, `NHAC_TET`, `MU`, `phatNhac`, `SFX_SRC`, `sfx`, `tach` |
| Ảnh | `makeImage`, `makeFrame`, `LIEN_NGANG`, `MAI_GOC`, `AV` (ảnh thầy cho khung) |

---

## 5. Cấu trúc thư mục

```
.
├── README.md                 # Giới thiệu nhanh + cách deploy
├── index.html                # Trang chọn game: Thầy Đồ AI / Lắc quẻ (cho GitHub Pages)
├── render.yaml               # Cấu hình deploy Render (Blueprint)
├── docs/
│   ├── TAI-LIEU-DU-AN.md     # Tài liệu này
│   └── images/               # Ảnh chụp màn hình
└── thay-do-ai/
    ├── index.html            # TOÀN BỘ GAME (một file, deploy là chạy)
    ├── nhac-nen.mp3          # Nhạc nền Tết (AudioBay), deploy cùng index.html
    ├── netlify.toml          # Cấu hình Netlify
    ├── README.md             # Ghi chú kỹ thuật của game
    └── tools/                # Script và ảnh gốc để dựng lại tài nguyên (không cần khi deploy)
        ├── _chung.py             # Hàm dùng chung (đường dẫn, tách nền đỏ)
        ├── lines.py              # Lời thoại chính, 29 chữ + ý nghĩa
        ├── tam_trang.py          # Từ khóa tâm trạng, câu an ủi, thơ, lời chúc
        ├── build_voice.py        # Thu giọng thầy (Piper) và gắn vào index.html
        ├── layers.py             # Tách tranh ông đồ thành lớp ảnh
        ├── frame2.py             # Khung hình vuốt râu từ tranh thứ hai
        ├── nen_lien.py           # Nền liễn dọc từ mẫu thiết kế
        ├── lien_ngang.py         # Nền liễn ngang + cành mai cho khung ảnh
        ├── nhac_nen.py           # Nhạc nền đàn tranh
        ├── nhac_tet.py           # Nhạc đoạn kết
        ├── hieu_ung_am_thanh.py  # Tiếng liễn mở, nốt đàn từng chữ
        ├── nhung_tai_nguyen.py   # Gắn ảnh + âm thanh đã dựng vào index.html
        ├── ong-do-goc.png        # Tranh ông đồ gốc
        ├── ong-do-vuot-rau.png   # Tranh ông đồ vuốt râu
        ├── mau-lien.png          # Mẫu thiết kế liễn
        └── nen-lien.png          # Nền liễn đã xóa chữ mẫu
```

---

## 6. Deploy

Game là **trang web tĩnh**: chỉ cần đưa thư mục `thay-do-ai/` lên bất kỳ dịch vụ host tĩnh nào có **HTTPS** (micro và camera bắt buộc https).

### 6.1. GitHub Pages (miễn phí, đang dùng)
1. Repo → **Settings** → **Pages**.
2. **Source:** Deploy from a branch → **Branch:** `main`, thư mục `/ (root)` → **Save**.
3. Sau 1–2 phút, game chạy ở `https://<tài-khoản>.github.io/<repo>/thay-do-ai/`. Trang gốc `https://<tài-khoản>.github.io/<repo>/` là trang chọn game (Thầy Đồ AI cho chữ hoặc [Lắc quẻ đầu năm](TAI-LIEU-LAC-QUE.md)).

### 6.2. Render
- **Cách 1 (Blueprint):** New → **Blueprint** → chọn repo; Render đọc `render.yaml` và tạo 2 static site: `thay-do-ai` (game này) và `lac-que` (game Lắc quẻ), mỗi site có header cho phép micro và camera.
- **Cách 2:** New → **Static Site** → chọn repo → Root Directory `thay-do-ai`, Build Command để trống, Publish Directory `.`.

### 6.3. Netlify
- Kéo thả thư mục `thay-do-ai` vào https://app.netlify.com/drop, hoặc nối repo với base directory `thay-do-ai`. `netlify.toml` đã đặt header micro và camera.

### 6.4. Host khác (S3, Firebase Hosting, máy chủ nội bộ…)
- Chép `thay-do-ai/index.html` **và** `thay-do-ai/nhac-nen.mp3` lên, đảm bảo HTTPS. Nên đặt header `Permissions-Policy: microphone=(self), camera=(self)`.

### 6.5. Sau khi cập nhật
- Trình duyệt có thể giữ bản cũ: bấm **Ctrl + F5** (máy tính) hoặc kéo xuống tải lại (điện thoại).

---

## 7. Vận hành ở booth

### 7.1. Thiết bị

| Thiết bị | Cách khách nói với thầy | Ghi chú |
|---|---|---|
| Laptop / màn hình cảm ứng, Chrome hoặc Edge | Nút **Bấm để nói với thầy** | Nên dùng loa ngoài |
| Tablet Android, Chrome | Nút micro một chạm | Lần đầu bấm **Cho phép** micro |
| iPad, Safari (bản tĩnh) | Nút micro một chạm (nhận giọng của Safari) | Cần https |
| iPad, link Claude | Chạm ô nhập → micro trên bàn phím | Cài đặt → Cài đặt chung → Bàn phím: thêm Tiếng Việt, bật Đọc chính tả |

### 7.2. Cho nhạc tự phát khi mở game
Trình duyệt chặn âm thanh tự phát cho tới khi người dùng chạm vào trang. Cách xử lý:
- **Chrome trên Windows:** tạo lối tắt (chuột phải màn hình nền → New → Shortcut):
  ```
  "C:\Program Files\Google\Chrome\Application\chrome.exe" --user-data-dir="C:\booth-chrome" --autoplay-policy=no-user-gesture-required --start-fullscreen https://<tài-khoản>.github.io/<repo>/thay-do-ai/
  ```
  Bấm đúp lối tắt là game mở toàn màn hình, có nhạc ngay. Lần đầu cho phép micro.
- **Microsoft Edge:** mở `edge://settings/content/mediaAutoplay` → chọn **Allow**.
- **iPad / điện thoại:** không có cài đặt; nhân viên chạm một lần (ví dụ bấm **Toàn màn hình**), nhạc chạy suốt cho các lượt sau.

### 7.3. Checklist trước giờ mở booth
- [ ] Gạt công tắc im lặng của iPhone/iPad sang **có tiếng** (Web Audio bị tắt khi máy để im lặng), chỉnh âm lượng to.
- [ ] Bật **Truy cập được hướng dẫn** (Guided Access) trên iPad để khách không thoát game.
- [ ] Mở game bằng lối tắt (laptop) hoặc bấm **Toàn màn hình**: nhạc nền bắt đầu.
- [ ] Chạy thử 1 lượt: nói tên, chọn điều cầu, nhận chữ, chụp ảnh, lưu ảnh.
- [ ] Kiểm tra wifi/4G (cần cho font Google và AI nếu dùng bản Claude).
- [ ] Đặt mã QR dẫn tới link game cho khách chơi trên điện thoại.

### 7.4. Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Không có nhạc nền | Chạm vào màn hình một lần; kiểm tra nút **Tắt nhạc**; iPad: tắt chế độ im lặng |
| Không nghe giọng thầy | Bấm **"Chạm để nghe thầy nói"**; kiểm tra nút **Tắt tiếng thầy** |
| Micro không nghe | Trang phải chạy https; cấp quyền micro trong cài đặt trang |
| Vẫn thấy giao diện cũ | Ctrl + F5 / tải lại; đợi 1–2 phút sau khi deploy |
| Chữ thường hiện font khác | Mạng chặn Google Fonts; game vẫn chạy bình thường |

---

## 8. Cập nhật nội dung

| Muốn đổi | Sửa ở đâu | Sau đó |
|---|---|---|
| Lời thoại chính, ý nghĩa 29 chữ | `tools/lines.py` (danh sách `CHU`, `LINES` phải khớp mảng `CHUS` trong `index.html`) | Chạy `tools/build_voice.py` |
| Câu an ủi theo tâm trạng | `tools/tam_trang.py` | Chạy `tools/build_voice.py`, rồi cập nhật hằng `MOOD` / `MOOD_KEYS` trong `index.html` cho khớp |
| Sổ chữ dự phòng (chữ, thơ) | Hằng `LIB` trong `index.html` | – |
| Lời chúc mặc định | Mảng `WISH` trong `index.html` | – |
| Thiết kế liễn | Thay `tools/mau-lien.png` (giữ bố cục tương tự) | `nen_lien.py` → `lien_ngang.py` → `nhung_tai_nguyen.py` |
| Tranh ông đồ | Thay `tools/ong-do-goc.png`, `tools/ong-do-vuot-rau.png` (giữ khung 1301×1209 và tư thế tương tự) | `layers.py` → `frame2.py` → `nhung_tai_nguyen.py`; kiểm tra lại toạ độ cắt trong script nếu tư thế khác |
| Nhạc nền | Chép đè `thay-do-ai/nhac-nen.mp3` (cân độ to khoảng -25 LUFS) | – |
| Nhạc kết, hiệu ứng | `tools/nhac_tet.py`, `hieu_ung_am_thanh.py` | `nhung_tai_nguyen.py` |
| Số đường dây hỗ trợ | Hàm `hotlineCard` trong `index.html` | – |

---

## 9. Dựng lại tài nguyên

Không cần cho việc deploy (mọi tài nguyên đã nằm trong `index.html`). Chỉ dùng khi muốn đổi tranh, nền liễn, nhạc.

```bash
cd thay-do-ai
pip install numpy scipy opencv-python-headless pillow
python3 tools/layers.py            # lớp ảnh ông đồ        → tools/build/L_*.webp
python3 tools/frame2.py            # khung hình vuốt râu    → tools/build/F2_*.webp
python3 tools/nen_lien.py          # nền liễn dọc           → tools/build/nen-lien.*
python3 tools/lien_ngang.py        # liễn ngang + cành mai  → tools/build/lien-ngang.webp, mai-goc.webp
python3 tools/nhac_tet.py          # nhạc đoạn kết          → tools/build/nhac-tet.wav
python3 tools/hieu_ung_am_thanh.py # hiệu ứng âm thanh      → tools/build/*.wav
python3 tools/nhung_tai_nguyen.py  # gắn tất cả vào index.html (cần ffmpeg)
```

**Giọng thầy** (cần thêm `piper-tts`, `librosa` và mô hình giọng):
```bash
pip install piper-tts librosa
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-vi_VN-vais1000-medium.tar.bz2
tar xjf vits-piper-vi_VN-vais1000-medium.tar.bz2
python3 tools/build_voice.py --model vits-piper-vi_VN-vais1000-medium/vi_VN-vais1000-medium.onnx
```
`build_voice.py` thu lại **toàn bộ 99 câu** (từ `lines.py` và `tam_trang.py`) và thay hằng `AUDIO`, `ENV` trong `index.html`.

Đã kiểm tra: chạy lại toàn bộ quy trình trên cho ra game trùng với bản đang chạy (chênh lệch hình ảnh trung bình ~0,2/255).

---

## 10. Bản quyền và lưu ý pháp lý

- **Font Fz Thu Phap Giao Long:** tác giả Thái Hiếu (Fontzin.com, https://m.me/hieufz), lấy từ bộ font chia sẻ trên thuphapdungpham.com. Booth là hoạt động thương mại nên **cần liên hệ tác giả xin phép hoặc mua bản quyền trước sự kiện**. Repo chỉ chứa bản rút gọn nhúng trong `index.html`, không chứa file `.ttf` gốc.
- **Giọng thầy:** mô hình Piper `vi_VN-vais1000-medium`, huấn luyện trên bộ dữ liệu **VAIS-1000** (giấy phép **CC BY 4.0**, cần ghi nguồn), tinh chỉnh từ giọng tiếng Anh "lessac". **Nên xác minh giấy phép của mô hình gốc lessac cho mục đích thương mại** trước sự kiện.
- **Logo FPT Telecom:** tài sản thương hiệu của FPT Telecom, dùng cho hoạt động của chính FPT Telecom.
- **Tranh ông đồ, mẫu liễn:** do đội dự án cung cấp.
- **Nhạc nền:** "Nhạc Nền Tạo Không Khí Tết Cho Video" của **AudioBay** (lấy từ NhacCuaTui). Cần xác nhận điều khoản sử dụng của AudioBay cho sự kiện thương mại và ghi nguồn, giống game Lắc quẻ.
- **Nhạc kết, hiệu ứng âm thanh:** tự soạn và tổng hợp bằng code trong `tools/`, không dùng bản nhạc có bản quyền.
- **Ảnh khách:** ghép trên máy khách, không tải lên đâu. Bộ đếm lượt chỉ lưu số đếm trên máy.
- **Đường dây hỗ trợ tâm lý:** Đường dây nóng Ngày Mai 096 306 1414 (13:00–20:30, thứ Tư đến Chủ nhật), khẩn cấp 115. Kiểm tra lại trước sự kiện.

---

## 11. Hạn chế đã biết và hướng phát triển

**Hạn chế hiện tại**
- Bản tĩnh không có AI: thơ và lời chúc lấy từ sổ chữ và bộ tâm trạng.
- Mong cầu thường gõ **không dấu** (ví dụ "cau cho ba me khoe") chưa nhận ra chủ đề; tâm trạng thì đã nhận cả không dấu.
- Trong 3 giây vuốt râu, thầy không chớp mắt (tranh thứ hai chưa tách lớp mắt).
- Lúc trao liễn, bút vẫn trong tay thầy (cần thêm tranh tay không cầm bút nếu muốn cất bút).
- Nhạc không tự phát được 100% trên mọi trình duyệt (quy định của trình duyệt), xem [7.2](#72-cho-nhạc-tự-phát-khi-mở-game).
- Bản chạy trong Claude (artifact) là bản riêng, cần đồng bộ khi muốn dùng các thay đổi mới.

**Hướng phát triển đã bàn**
- (A) Mở rộng từ khóa, nhận không dấu cho cả mong cầu thường, nhận cách gõ nhanh ("ko", "hông").
- (B) Thầy hỏi lại khi chưa rõ ("Con buồn chuyện gì thế? Công việc, gia đình hay chuyện tình cảm?") kèm nút chọn nhanh.
- (D) Hiểu câu "không, …": đọc tiếp phần sau chữ "không".
- (E) Gắn AI cho bản tĩnh qua máy chủ trung gian giữ khóa API; có thể kết hợp đọc giọng trực tiếp bằng FPT.AI Text-to-Speech. Cần tính chi phí, độ trễ và phê duyệt.

---

## 12. Lịch sử thay đổi

| Ngày | Thay đổi |
|---|---|
| 30/11/2026 | Phiên bản đầu: ông đồ vẽ SVG, trò chuyện, 29 chữ, giọng thu sẵn, liễn, ảnh kỷ niệm |
| 30/11/2026 | Đoạn kết vui: vuốt râu, nhạc Tết tự soạn, chữ chúc mừng, mai đào rơi |
| 01/12/2026 | Ông đồ dùng **tranh chân thực**, tách lớp đầu, tay, mắt, miệng |
| 01/12/2026 | Vuốt râu bằng **tranh tư thế thật** (đặt bút, tay nắm râu vuốt xuống) |
| 01/12/2026 | **Nhạc nền đàn tranh**, tiếng bấm nút, nhạc tự phát ngay hoặc ở lần chạm đầu |
| 01/12/2026 | **Liễn mở cuộn**, **chữ hiện theo nét**, tiếng gió + chiêng + nốt đàn từng chữ |
| 01/12/2026 | **Thiết kế liễn mới** có logo FPT Telecom; áp dụng cho ảnh lưu chữ và khung ảnh kỷ niệm |
| 01/12/2026 | **Thầy nhận biết tâm trạng và an ủi** (25 câu giọng mới, 18 cặp thơ), xử lý riêng câu rất nặng |
| 01/12/2026 | Nhạc nền đổi sang bài "Nhạc Nền Tạo Không Khí Tết Cho Video" của AudioBay (file `nhac-nen.mp3`) |
| 01/12/2026 | Script `tools/` chạy độc lập, có `nhung_tai_nguyen.py` gắn tài nguyên một lệnh; tài liệu dự án |
