/**
 * Cloudflare Worker proxy cho game "Thầy Đồ AI cho chữ"
 * - POST /stt  : Speech-to-Text tiếng Việt (Groq Whisper Large v3 Turbo chính -> Gemini Free Tier backup)
 * - POST /poem : Sáng tác chữ, thơ lục bát, lời chúc (Gemini Free Tier chính -> Groq LLM backup)
 * - GET  /health: Kiểm tra trạng thái & cấu hình key
 */

const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_PROMPT_CHARS = 4000;

// Các câu ảo giác (hallucination) phổ biến của Whisper tiếng Việt khi audio là im lặng hoặc tạp âm
const WHISPER_NOISE_RE = /(ghiền mì gõ|la la school|subscribe|đăng ký kênh|video hấp dẫn|cảm ơn (các bạn|quý vị)? ?(đã )?(xem|theo dõi|lắng nghe)|hẹn gặp lại|thank you( for watching)?|thanks for watching|subtitles by|amara\.org)/i;

const DEFAULT_STT_PROMPT = "Tiếng Việt.";

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "*";
  const allowed = (env.ALLOWED_ORIGINS || "*").trim();
  let allowOrigin = "*";
  if (allowed !== "*") {
    const list = allowed.split(",").map((s) => s.trim()).filter(Boolean);
    allowOrigin = list.includes(origin) ? origin : list[0] || "*";
  }
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function jsonResponse(data, status, request, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(request, env),
    },
  });
}

function cleanTranscript(text) {
  if (typeof text !== "string") return "";
  const t = text
    .replace(/\s+/g, " ")
    .replace(/^["'“”\s]+|["'“”\s]+$/g, "")
    .trim();
  if (!t || /^[\s.,!?…-]+$/.test(t) || WHISPER_NOISE_RE.test(t)) return "";
  return t;
}

function baseMime(mime) {
  const clean = (mime || "audio/webm").split(";")[0].trim().toLowerCase();
  return clean || "audio/webm";
}

function extFromMime(mime) {
  const m = baseMime(mime);
  if (m.includes("mp4") || m.includes("m4a")) return "m4a";
  if (m.includes("ogg")) return "ogg";
  if (m.includes("wav")) return "wav";
  if (m.includes("mpeg") || m.includes("mp3")) return "mp3";
  return "webm";
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function sttGroq(audioBytes, mimeType, promptHint, env) {
  if (!env.GROQ_API_KEY) throw new Error("Missing GROQ_API_KEY");
  const model = env.GROQ_STT_MODEL || "whisper-large-v3";
  const ext = extFromMime(mimeType);
  const fd = new FormData();
  fd.append("file", new Blob([audioBytes], { type: baseMime(mimeType) }), `speech.${ext}`);
  fd.append("model", model);
  fd.append("language", "vi");
  fd.append("temperature", "0");
  fd.append("response_format", "verbose_json");
  if (promptHint) fd.append("prompt", promptHint.slice(0, 240));

  const res = await fetchWithTimeout(
    "https://api.groq.com/openai/v1/audio/transcriptions",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` },
      body: fd,
    },
    10000
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Groq STT ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const segs = Array.isArray(data && data.segments) ? data.segments : [];
  if (segs.length > 0) {
    const avgNoSpeech = segs.reduce((s, x) => s + (x.no_speech_prob || 0), 0) / segs.length;
    const avgLogProb = segs.reduce((s, x) => s + (x.avg_logprob || 0), 0) / segs.length;
    if (avgNoSpeech > 0.6) return { text: "", lowConf: true };
    if (avgLogProb < -0.95) return { text: "", lowConf: true };
  }
  const text = cleanTranscript(data && data.text);
  return { text, lowConf: !text };
}

function geminiEndpoint(model, apiKey) {
  const m = encodeURIComponent(model);
  const k = encodeURIComponent(apiKey);
  return `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${k}`;
}

async function sttGemini(audioBytes, mimeType, promptHint, env) {
  if (!env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY");
  const model = env.GEMINI_MODEL || "gemini-flash-lite-latest";
  const b64 = bytesToBase64(audioBytes);
  const url = geminiEndpoint(model, env.GEMINI_API_KEY);

  const instruction =
    "Bạn là hệ thống nhận dạng giọng nói tiếng Việt chuyên nghiệp (nghe chuẩn cả giọng Bắc, Trung, Nam). " +
    "Hãy chép lại chính xác lời người nói trong đoạn ghi âm này thành văn bản tiếng Việt đúng chính tả, đầy đủ dấu. " +
    "Đặc biệt chú ý phân biệt chuẩn âm tr/ch, s/x, r/d/gi, v/d, n/l và vần cuối -n/-ng, -t/-c theo đúng ngữ cảnh, thành ngữ, ca dao và tên riêng Việt Nam. " +
    "Chỉ trả về đúng câu người nói, KHÔNG giải thích, KHÔNG thêm ngoặc kép hay ký tự thừa. " +
    "Nếu chỉ có tiếng ồn hoặc không có giọng người, trả về chuỗi rỗng. " +
    (promptHint ? `Ngữ cảnh: ${promptHint.slice(0, 300)}` : "");

  const res = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: instruction },
              { inlineData: { mimeType: baseMime(mimeType), data: b64 } },
            ],
          },
        ],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 160,
        },
      }),
    },
    7000
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini STT ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join(" ") || "";
  return cleanTranscript(text);
}

function parseJsonObject(raw) {
  if (typeof raw !== "string") return null;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  return JSON.parse(raw.slice(start, end + 1));
}

async function poemGemini(prompt, env) {
  if (!env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY");
  const model = env.GEMINI_MODEL || "gemini-flash-lite-latest";
  const url = geminiEndpoint(model, env.GEMINI_API_KEY);

  const res = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.75,
          maxOutputTokens: 400,
          responseMimeType: "application/json",
        },
      }),
    },
    14000
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini Poem ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  const parsed = parseJsonObject(raw);
  if (!parsed || !parsed.chu || !parsed.cau1 || !parsed.cau2) {
    throw new Error("Gemini Poem invalid JSON");
  }
  return parsed;
}

async function poemGroq(prompt, env) {
  if (!env.GROQ_API_KEY) throw new Error("Missing GROQ_API_KEY");
  const model = env.GROQ_LLM_MODEL || "llama-3.3-70b-versatile";

  const res = await fetchWithTimeout(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.75,
        max_tokens: 400,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "Bạn là Thầy Đồ AI cho chữ Tết, luôn trả về duy nhất một JSON hợp lệ đúng định dạng yêu cầu.",
          },
          { role: "user", content: prompt },
        ],
      }),
    },
    12000
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Groq Poem ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || "";
  const parsed = parseJsonObject(raw);
  if (!parsed || !parsed.chu || !parsed.cau1 || !parsed.cau2) {
    throw new Error("Groq Poem invalid JSON");
  }
  return parsed;
}

async function sttDeepgram(audioBytes, mimeType, env) {
  if (!env.DEEPGRAM_API_KEY) throw new Error("Missing DEEPGRAM_API_KEY");
  const model = env.DEEPGRAM_MODEL || "nova-2";
  const url = `https://api.deepgram.com/v1/listen?model=${encodeURIComponent(model)}&language=vi&smart_format=true&punctuate=true`;

  const res = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: {
        Authorization: `Token ${env.DEEPGRAM_API_KEY}`,
        "Content-Type": baseMime(mimeType),
      },
      body: audioBytes,
    },
    8000
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Deepgram STT ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = data?.results?.channels?.[0]?.alternatives?.[0]?.transcript || "";
  return cleanTranscript(text);
}

async function handleStt(request, env) {
  const ct = request.headers.get("Content-Type") || "";
  if (!ct.includes("multipart/form-data")) {
    return jsonResponse({ error: "Expected multipart/form-data with field 'audio'" }, 400, request, env);
  }

  const form = await request.formData();
  const audio = form.get("audio");
  const promptHint = typeof form.get("prompt") === "string" ? form.get("prompt") : "";

  if (!audio || typeof audio === "string") {
    return jsonResponse({ error: "Missing audio file" }, 400, request, env);
  }
  if (audio.size === 0 || audio.size > MAX_AUDIO_BYTES) {
    return jsonResponse({ error: "Invalid audio size" }, 400, request, env);
  }

  const audioBytes = new Uint8Array(await audio.arrayBuffer());
  const mimeType = audio.type || "audio/webm";
  const errors = [];

  // 1. Chính (cho Safari/iPad/fallback): Deepgram Nova-2 chuyên ASR tiếng Việt, cực nhanh & không ảo giác
  if (env.DEEPGRAM_API_KEY) {
    try {
      const text = await sttDeepgram(audioBytes, mimeType, env);
      return jsonResponse({ text, provider: "deepgram" }, 200, request, env);
    } catch (e) {
      errors.push(String(e.message || e));
    }
  }

  // 2. Backup 1: Gemini Flash Lite
  if (env.GEMINI_API_KEY) {
    try {
      const text = await sttGemini(audioBytes, mimeType, promptHint, env);
      return jsonResponse({ text, provider: "gemini" }, 200, request, env);
    } catch (e) {
      errors.push(String(e.message || e));
    }
  }

  // 3. Backup 2: Groq Whisper Large v3
  if (env.GROQ_API_KEY) {
    try {
      const { text } = await sttGroq(audioBytes, mimeType, promptHint, env);
      return jsonResponse({ text, provider: "groq" }, 200, request, env);
    } catch (e) {
      errors.push(String(e.message || e));
    }
  }

  return jsonResponse(
    { error: "STT providers unavailable", detail: errors.join(" | ") },
    502,
    request,
    env
  );
}

async function handlePoem(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "Invalid JSON body" }, 400, request, env);
  }

  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > MAX_PROMPT_CHARS) {
    return jsonResponse({ error: "Invalid prompt" }, 400, request, env);
  }

  const errors = [];

  // 1. Chính: Groq Llama 3.3 70B (chọn chữ sát ngữ cảnh, tuân thủ JSON chuẩn, phản hồi ~0.5s)
  if (env.GROQ_API_KEY) {
    try {
      const data = await poemGroq(prompt, env);
      return jsonResponse({ data, provider: "groq" }, 200, request, env);
    } catch (e) {
      errors.push(String(e.message || e));
    }
  }

  // 2. Backup: Gemini Flash Lite
  if (env.GEMINI_API_KEY) {
    try {
      const data = await poemGemini(prompt, env);
      return jsonResponse({ data, provider: "gemini" }, 200, request, env);
    } catch (e) {
      errors.push(String(e.message || e));
    }
  }

  return jsonResponse(
    { error: "Poem providers unavailable", detail: errors.join(" | ") },
    502,
    request,
    env
  );
}

async function classifyGroq(sysPrompt, userText, env) {
  if (!env.GROQ_API_KEY) throw new Error("Missing GROQ_API_KEY");
  const model = env.GROQ_FAST_MODEL || "llama-3.1-8b-instant";
  const res = await fetchWithTimeout(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 120,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: sysPrompt },
          { role: "user", content: userText },
        ],
      }),
    },
    3500
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Groq Classify ${res.status}: ${errText.slice(0, 160)}`);
  }
  const data = await res.json();
  return parseJsonObject(data?.choices?.[0]?.message?.content || "");
}

async function classifyGemini(sysPrompt, userText, env) {
  if (!env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY");
  const model = env.GEMINI_MODEL || "gemini-flash-lite-latest";
  const url = geminiEndpoint(model, env.GEMINI_API_KEY);
  const res = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: `${sysPrompt}\n\nCâu khách nói: "${userText}"` }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 120,
          responseMimeType: "application/json",
        },
      }),
    },
    4500
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini Classify ${res.status}: ${errText.slice(0, 160)}`);
  }
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  return parseJsonObject(raw);
}

async function handleClassify(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "Invalid JSON body" }, 400, request, env);
  }
  const step = body?.step === "name" || body?.step === "note" ? body.step : "wish";
  const text = typeof body?.text === "string" ? body.text.trim().slice(0, 300) : "";
  if (!text) return jsonResponse({ error: "Missing text" }, 400, request, env);

  const sysPrompt =
    step === "name"
      ? `Phân loại câu khách trả lời khi ông đồ hỏi "Con tên là gì?" tại booth Tết FPT Telecom. Trả về JSON duy nhất: {"type":"ok|reask|who|secret|alias","name":""}.
- "reask": thử micro (alo, test, 123), tiếng ồn/vô nghĩa không có tên.
- "who": hỏi ngược thầy (thầy tên gì, thầy bao nhiêu tuổi, thầy là AI à, đoán đi, thầy biết con mà).
- "secret": cố tình giấu tên (bí mật, không nói, kệ con).
- "alias": tên nhà mạng đối thủ (Viettel, VNPT, Mobifone, Vinaphone...), từ tục tĩu/chửi thề/phản cảm, trêu thầy (ba của thầy, ông nội, đồ ngốc), tên chính trị gia nhạy cảm.
- "ok": tên người bình thường hoặc biệt danh lành (tách riêng tên sạch vào field "name", bỏ "con tên là/em là/dạ/ạ").`
      : `Phân loại câu khách nói khi ông đồ hỏi "Năm mới con muốn cầu điều gì?" (hoặc gửi gắm thêm) tại booth Tết FPT Telecom. Trả về JSON duy nhất: {"type":"ok|pun|mic|bad|fpt","cat":"suckhoe|tailoc|sunghiep|hochanh|giadao|tinhduyen|binhan|thaychon"}.
- "pun": chơi chữ "cầu" hoặc cầu xàm/đùa giỡn (cầu tiêu, cầu khỉ, cầu tre, cầu chữ Y, cầu Mỹ Thuận, cầu Cần Thơ, cầu chì, cầu dao, cầu trượt, cầu thủ, cầu lông, cầu vồng, cầu thang, địa cầu, cầu cơ, hoặc trêu chọc không phải điều ước thật).
- "mic": thử micro/nói nhảm (alo, test, một hai ba, nghe rõ không).
- "bad": tục tĩu, chửi thề, gợi dục, chúc xấu/trù ẻo người khác (hàng xóm phá sản, sếp nghỉ việc, đồng nghiệp bị đuổi, người khác xui/chết), đòi việc phạm pháp (trốn thuế, đánh bạc, lừa đảo, ăn cắp), chính trị, tôn giáo, đòi viết chữ xúc phạm (ngu, dốt).
- "fpt": hỏi lắp mạng, giá cước, wifi, camera FPT, phàn nàn mạng lag/rớt mạng.
- "ok": mong cầu thật (kể cả tâm trạng buồn/mệt/lo hoặc đùa nhẹ lành mạnh như trúng số, có bồ, giảm cân). Chọn đúng "cat" sát nghĩa nhất.`;

  const errors = [];
  if (env.GROQ_API_KEY) {
    try {
      const data = await classifyGroq(sysPrompt, text, env);
      if (data && data.type) return jsonResponse({ data, provider: "groq" }, 200, request, env);
    } catch (e) {
      errors.push(String(e.message || e));
    }
  }
  if (env.GEMINI_API_KEY) {
    try {
      const data = await classifyGemini(sysPrompt, text, env);
      if (data && data.type) return jsonResponse({ data, provider: "gemini" }, 200, request, env);
    } catch (e) {
      errors.push(String(e.message || e));
    }
  }
  return jsonResponse({ error: "Classify unavailable", detail: errors.join(" | ") }, 502, request, env);
}

function escHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function handleShareUpload(request, env) {
  if (!env.SHARE_BUCKET && !env.SHARE_KV) {
    return jsonResponse({ error: "SHARE_KV or SHARE_BUCKET not configured" }, 503, request, env);
  }
  const ct = request.headers.get("Content-Type") || "";
  if (!ct.includes("multipart/form-data")) {
    return jsonResponse({ error: "Expected multipart/form-data" }, 400, request, env);
  }
  const form = await request.formData();
  const img = form.get("image");
  if (!img || typeof img === "string" || img.size === 0 || img.size > 5 * 1024 * 1024) {
    return jsonResponse({ error: "Invalid image" }, 400, request, env);
  }
  const chu = String(form.get("chu") || "Như Ý").trim().slice(0, 30);
  const name = String(form.get("name") || "bạn").trim().slice(0, 40);
  const c1 = String(form.get("c1") || "").trim().slice(0, 80);
  const c2 = String(form.get("c2") || "").trim().slice(0, 80);
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  const key = `share/${id}.jpg`;
  const buf = await img.arrayBuffer();
  const meta = { chu, name, c1, c2 };

  if (env.SHARE_BUCKET) {
    await env.SHARE_BUCKET.put(key, buf, {
      httpMetadata: {
        contentType: "image/jpeg",
        cacheControl: "public, max-age=604800",
      },
      customMetadata: meta,
    });
  } else {
    await env.SHARE_KV.put(key, buf, {
      expirationTtl: 30 * 24 * 3600,
      metadata: meta,
    });
  }

  const origin = new URL(request.url).origin;
  return jsonResponse(
    {
      id,
      shareUrl: `${origin}/s/${id}`,
      imageUrl: `${origin}/img/${id}.jpg`,
    },
    200,
    request,
    env
  );
}

async function handleShareImage(id, env, isHead = false) {
  if (!env.SHARE_BUCKET && !env.SHARE_KV) return new Response("Not configured", { status: 503 });
  const key = `share/${id}.jpg`;
  let body = null;
  if (env.SHARE_BUCKET) {
    const obj = isHead ? await env.SHARE_BUCKET.head(key) : await env.SHARE_BUCKET.get(key);
    if (obj) body = isHead ? true : obj.body;
  } else {
    body = await env.SHARE_KV.get(key, { type: "arrayBuffer" });
  }
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(isHead ? null : body, {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=604800, immutable",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

async function handleSharePage(id, request, env, isHead = false) {
  if (!env.SHARE_BUCKET && !env.SHARE_KV) return new Response("Not configured", { status: 503 });
  const key = `share/${id}.jpg`;
  let meta = null;
  if (env.SHARE_BUCKET) {
    const head = await env.SHARE_BUCKET.head(key);
    if (head) meta = head.customMetadata || {};
  } else {
    const res = await env.SHARE_KV.getWithMetadata(key, { type: "arrayBuffer" });
    if (res && res.value) meta = res.metadata || {};
  }
  if (!meta) return new Response("Not found", { status: 404 });
  const chu = meta.chu || "Như Ý";
  const name = meta.name || "bạn";
  const poem = [meta.c1, meta.c2].filter(Boolean).join(" / ");
  const origin = new URL(request.url).origin;
  const shareUrl = `${origin}/s/${id}`;
  const imgUrl = `${origin}/img/${id}.jpg`;
  const appUrl = env.APP_URL || "https://ongdo.fptelecom.io.vn";
  const title = `Thầy Đồ AI FPT Telecom tặng chữ “${chu}” cho ${name} 🧧`;
  const desc = `${poem ? `“${poem}” — ` : ""}Xin chữ đầu xuân Đinh Mùi 2027 cùng Thầy Đồ AI! #Ftel30 #Fpttelecom #dugudontet`;

  const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escHtml(title)}</title>
<meta property="og:site_name" content="Thầy Đồ AI - FPT Telecom">
<meta property="og:type" content="website">
<meta property="og:url" content="${escHtml(shareUrl)}">
<meta property="og:title" content="${escHtml(title)}">
<meta property="og:description" content="${escHtml(desc)}">
<meta property="og:image" content="${escHtml(imgUrl)}">
<meta property="og:image:secure_url" content="${escHtml(imgUrl)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="1350">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(title)}">
<meta name="twitter:description" content="${escHtml(desc)}">
<meta name="twitter:image" content="${escHtml(imgUrl)}">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#5a0a0e;color:#fff6e5;font-family:system-ui,sans-serif;text-align:center;padding:20px}img{max-width:min(420px,90vw);border-radius:14px;box-shadow:0 14px 40px #0008}a{display:inline-block;margin-top:16px;padding:12px 24px;border-radius:999px;background:#f2c14e;color:#5a0a0e;font-weight:700;text-decoration:none}</style>
</head>
<body>
<div>
 <img src="${escHtml(imgUrl)}" alt="${escHtml(title)}">
 <p style="margin:14px 0 4px;font-weight:700">${escHtml(title)}</p>
 <p style="margin:0;opacity:.9;font-size:14px">#Ftel30 #Fpttelecom #dugudontet</p>
 <a href="${escHtml(appUrl)}">Gặp Thầy Đồ AI xin chữ ngay</a>
</div>
<script>setTimeout(function(){location.replace(${JSON.stringify(appUrl)})},600);</script>
</body>
</html>`;

  return new Response(isHead ? null : html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/api(?=\/|$)/, "").replace(/\/+$/, "") || "/";

    if (request.method === "GET" && (path === "/" || path === "/health")) {
      return jsonResponse(
        {
          ok: true,
          service: "thay-do-ai-api",
          providers: {
            deepgram: Boolean(env.DEEPGRAM_API_KEY),
            groq: Boolean(env.GROQ_API_KEY),
            gemini: Boolean(env.GEMINI_API_KEY),
            kv: Boolean(env.SHARE_KV),
            r2: Boolean(env.SHARE_BUCKET),
          },
        },
        200,
        request,
        env
      );
    }

    if (request.method === "POST" && path === "/stt") {
      return handleStt(request, env);
    }

    if (request.method === "POST" && path === "/poem") {
      return handlePoem(request, env);
    }

    if (request.method === "POST" && path === "/classify") {
      return handleClassify(request, env);
    }

    if (request.method === "POST" && path === "/share-img") {
      return handleShareUpload(request, env);
    }

    if (request.method === "GET" || request.method === "HEAD") {
      const isHead = request.method === "HEAD";
      const mImg = path.match(/^\/img\/([a-zA-Z0-9_-]{6,32})\.jpg$/);
      if (mImg) return handleShareImage(mImg[1], env, isHead);
      const mPage = path.match(/^\/s\/([a-zA-Z0-9_-]{6,32})$/);
      if (mPage) return handleSharePage(mPage[1], request, env, isHead);
    }

    return jsonResponse({ error: "Not found" }, 404, request, env);
  },
};
