/**
 * Cloudflare Worker proxy cho game "Thầy Đồ AI cho chữ"
 * - POST /stt  : Speech-to-Text tiếng Việt (Groq Whisper Large v3 Turbo chính -> Gemini Free Tier backup)
 * - POST /poem : Sáng tác chữ, thơ lục bát, lời chúc (Gemini Free Tier chính -> Groq LLM backup)
 * - GET  /health: Kiểm tra trạng thái & cấu hình key
 */

const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_PROMPT_CHARS = 4000;

// Các câu ảo giác (hallucination) phổ biến của Whisper khi audio quá nhỏ / chỉ có tạp âm
const WHISPER_NOISE_RE = /^(cảm ơn (các bạn )?(đã )?(xem|theo dõi|lắng nghe)|hãy (đăng ký|subscribe|like)|chào mừng các bạn|thank you( for watching)?|thanks for watching|subtitles by|amara\.org|\.{2,}|\s*)$/i;

const DEFAULT_STT_PROMPT =
  "Khách người Việt nói tên riêng hoặc điều mong cầu đầu năm Tết tại gian hàng ông đồ cho chữ: sức khỏe, tài lộc, sự nghiệp, học hành, gia đạo, tình duyên, bình an, đỗ đạt, phát tài, an khang.";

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
  if (!t || WHISPER_NOISE_RE.test(t)) return "";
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
  const model = env.GROQ_STT_MODEL || "whisper-large-v3-turbo";
  const ext = extFromMime(mimeType);
  const fd = new FormData();
  fd.append("file", new Blob([audioBytes], { type: baseMime(mimeType) }), `speech.${ext}`);
  fd.append("model", model);
  fd.append("language", "vi");
  fd.append("temperature", "0");
  fd.append("response_format", "json");
  fd.append("prompt", (promptHint || DEFAULT_STT_PROMPT).slice(0, 400));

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
  return cleanTranscript(data && data.text);
}

function geminiEndpoint(model, apiKey) {
  const m = encodeURIComponent(model);
  const k = encodeURIComponent(apiKey);
  return `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${k}`;
}

async function sttGemini(audioBytes, mimeType, promptHint, env) {
  if (!env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY");
  const model = env.GEMINI_MODEL || "gemini-3.8-flash";
  const b64 = bytesToBase64(audioBytes);
  const url = geminiEndpoint(model, env.GEMINI_API_KEY);

  const instruction =
    "Chuyển đoạn ghi âm tiếng Việt sau thành văn bản chính xác. " +
    "Chỉ trả về đúng câu người nói, có dấu tiếng Việt đầy đủ, KHÔNG giải thích, KHÔNG thêm ngoặc kép hay ghi chú. " +
    "Nếu đoạn ghi âm chỉ có tiếng ồn hoặc không có giọng nói, trả về chuỗi rỗng. " +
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
          maxOutputTokens: 200,
        },
      }),
    },
    12000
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
  const model = env.GEMINI_MODEL || "gemini-3.8-flash";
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

  // 1. Chính: Groq Whisper Large v3 Turbo
  if (env.GROQ_API_KEY) {
    try {
      const text = await sttGroq(audioBytes, mimeType, promptHint, env);
      return jsonResponse({ text, provider: "groq" }, 200, request, env);
    } catch (e) {
      errors.push(String(e.message || e));
    }
  }

  // 2. Backup: Gemini Free Tier
  if (env.GEMINI_API_KEY) {
    try {
      const text = await sttGemini(audioBytes, mimeType, promptHint, env);
      return jsonResponse({ text, provider: "gemini" }, 200, request, env);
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

  // 1. Chính: Gemini Free Tier (viết thơ lục bát tiếng Việt tự nhiên nhất)
  if (env.GEMINI_API_KEY) {
    try {
      const data = await poemGemini(prompt, env);
      return jsonResponse({ data, provider: "gemini" }, 200, request, env);
    } catch (e) {
      errors.push(String(e.message || e));
    }
  }

  // 2. Backup: Groq LLM (khi Gemini chạm giới hạn RPM)
  if (env.GROQ_API_KEY) {
    try {
      const data = await poemGroq(prompt, env);
      return jsonResponse({ data, provider: "groq" }, 200, request, env);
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
            groq: Boolean(env.GROQ_API_KEY),
            gemini: Boolean(env.GEMINI_API_KEY),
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

    return jsonResponse({ error: "Not found" }, 404, request, env);
  },
};
