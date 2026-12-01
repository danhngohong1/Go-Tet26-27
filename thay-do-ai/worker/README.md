# Proxy Cloudflare Worker cho Thầy Đồ AI (Groq + Gemini)

Worker miễn phí (Cloudflare Workers free tier: 100.000 request/ngày, không bị sleep) giữ API key an toàn cho 2 tính năng của bản web tĩnh [../index.html](../index.html):

1. **`POST /stt` – Speech-to-Text tiếng Việt:**
   - **Chính:** Groq `whisper-large-v3-turbo` (rất nhanh, chịu ồn tốt, miễn phí ~2 giờ audio/ngày).
   - **Backup:** Gemini `gemini-2.5-flash` (tự động chuyển sang nếu Groq lỗi hoặc hết quota).
   - Nếu cả hai đều lỗi/rớt mạng, game tự rơi về Web Speech API của trình duyệt.
2. **`POST /poem` – Thầy Đồ AI viết chữ, thơ lục bát và lời chúc:**
   - **Chính:** Gemini `gemini-2.5-flash`.
   - **Backup:** Groq `llama-3.3-70b-versatile`.
   - Nếu cả hai đều lỗi/rớt mạng, game tự rơi về sổ chữ có sẵn (`LIB` / `MOOD`).
3. **`GET /health` – Kiểm tra Worker và trạng thái key.**

---

## 1. Lấy 2 API key miễn phí

- **Groq API Key:** vào https://console.groq.com/keys → tạo key (`gsk_...`).
- **Gemini API Key:** vào https://aistudio.google.com/apikey → tạo key (`AIza...`).

---

## 2. Deploy lên Cloudflare Workers

### Cách A: Dùng CLI (`wrangler`)
```bash
cd thay-do-ai/worker
npx wrangler login
npx wrangler secret put GROQ_API_KEY
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```
Sau khi deploy xong, terminal sẽ in URL dạng:
`https://thay-do-ai-api.<ten-tai-khoan>.workers.dev`

### Cách B: Không cần cài CLI (dùng Cloudflare Dashboard)
1. Vào https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Create Worker** → đặt tên `thay-do-ai-api` → **Deploy**.
2. Bấm **Edit code**, dán toàn bộ nội dung file [`src/index.js`](src/index.js) vào rồi bấm **Deploy**.
3. Vào tab **Settings** → **Variables and Secrets** → thêm 2 **Secret**:
   - `GROQ_API_KEY` = key Groq của bạn
   - `GEMINI_API_KEY` = key Gemini của bạn
   *(Tùy chọn: thêm biến `ALLOWED_ORIGINS` = domain web của bạn, ví dụ `https://thuytrancv28-bit.github.io`, để giới hạn chỉ trang của bạn được gọi.)*

Kiểm tra nhanh bằng trình duyệt: mở `https://<worker-url>/health`, thấy `{"ok":true,"providers":{"groq":true,"gemini":true}}` là xong.

---

## 3. Gắn URL Worker vào game

Mở [../index.html](../index.html), tìm dòng `const API_BASE=""` và điền URL Worker vừa deploy (không có dấu `/` ở cuối):
```js
const API_BASE="https://thay-do-ai-api.<ten-tai-khoan>.workers.dev";
```

*(Hoặc thử nghiệm nhanh không cần sửa file: thêm `?api=https://thay-do-ai-api.<ten-tai-khoan>.workers.dev` vào cuối đường dẫn game.)*
