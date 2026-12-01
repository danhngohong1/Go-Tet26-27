#!/usr/bin/env python3
"""Thu lại toàn bộ 99 câu thoại Thầy Đồ AI bằng Gemini TTS (miễn phí, có cảm xúc)
và gắn trực tiếp vào thay-do-ai/index.html.

Không cần cài thêm thư viện Python ngoài (chỉ cần Python 3 và ffmpeg trong PATH).

1. Nghe thử 3 câu mẫu (vui, trao chữ, an ủi) để chọn giọng ưng ý:
    export GEMINI_API_KEY="AIza..."
    python3 tools/build_voice_gemini.py --sample --voice Charon
    # Thử thêm giọng khác nếu muốn: --voice Orus hoặc --voice Alnilam

2. Thu đủ 99 câu và tự động gắn vào index.html (tự động tiếp tục nếu chạy lại):
    python3 tools/build_voice_gemini.py --voice Charon
"""
import argparse
import base64
import json
import math
import os
import re
import struct
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import wave

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from lines import LINES as LINES_MAIN  # noqa: E402
from tam_trang import LINES as LINES_MOOD  # noqa: E402

ALL_LINES = {**LINES_MAIN, **LINES_MOOD}
SAMPLE_KEYS = ["greet", "give_0", "comfn_buon_0"]

# Hậu kỳ tối ưu cho loa booth ở trung tâm thương mại: ấm giọng ông đồ, rõ chữ, đều âm lượng
BOOTH_FILTER = (
    "highpass=f=80,"
    "equalizer=f=160:t=q:w=1.2:g=2.2,"
    "equalizer=f=3200:t=q:w=1.5:g=1.5,"
    "acompressor=threshold=-20dB:ratio=2.5:attack=15:release=150,"
    "loudnorm=I=-15:TP=-1.5:LRA=9"
)


def style_for_key(key: str) -> str:
    if key.startswith("comfn_nang"):
        return (
            "Đọc câu tiếng Việt sau bằng giọng một ông đồ lớn tuổi miền Bắc, "
            "cực kỳ trầm ấm, chậm rãi, dịu dàng, chân thành và đầy yêu thương như người ông đang vỗ về cháu:"
        )
    if key.startswith("comf_") or key.startswith("comfn_"):
        return (
            "Đọc câu tiếng Việt sau bằng giọng một ông đồ lớn tuổi miền Bắc, "
            "trầm ấm, hiền hậu, thong thả, nhẹ nhàng đồng cảm và an ủi:"
        )
    if key in ("greet", "photo", "photo_ok") or key.startswith("give_"):
        return (
            "Đọc câu tiếng Việt sau bằng giọng một ông đồ lớn tuổi miền Bắc, "
            "trầm ấm, vui tươi, hiền từ, phấn khởi đậm không khí xuân Tết:"
        )
    return (
        "Đọc câu tiếng Việt sau bằng giọng một ông đồ lớn tuổi miền Bắc, "
        "trầm ấm, điềm đạm, hiền hậu, thong thả và rõ chữ:"
    )


def gemini_tts_url(model: str, api_key: str) -> str:
    m = urllib.parse.quote(model, safe="")
    k = urllib.parse.quote(api_key, safe="")
    return f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={k}"


class DailyQuotaError(RuntimeError):
    pass


def call_gemini_tts(text: str, style: str, voice: str, model: str, api_key: str) -> tuple[bytes, str, int]:
    url = gemini_tts_url(model, api_key)
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": f"{style}\n\n{text}"}],
            }
        ],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": voice,
                    }
                }
            },
        },
    }
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    last_err = None
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
            for p in parts:
                inline = p.get("inlineData") or p.get("inline_data")
                if inline and inline.get("data"):
                    mime = inline.get("mimeType") or inline.get("mime_type") or ""
                    rate_match = re.search(r"rate=(\d+)", mime)
                    rate = int(rate_match.group(1)) if rate_match else 24000
                    return base64.b64decode(inline["data"]), mime, rate
            raise RuntimeError(f"Không có audio trong phản hồi: {json.dumps(data)[:240]}")
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")[:500]
            last_err = f"HTTP {e.code}: {err_body}"
            if e.code == 429 and "per day" in err_body.lower():
                raise DailyQuotaError(last_err) from e
            if e.code in (429, 500, 503):
                wait_s = 12 * (attempt + 1)
                print(f"  [retry {attempt + 1}/5] {model} HTTP {e.code} -> đợi {wait_s}s...", flush=True)
                time.sleep(wait_s)
                continue
            raise RuntimeError(last_err) from e
        except Exception as e:
            last_err = str(e)
            wait_s = 5 * (attempt + 1)
            print(f"  [retry {attempt + 1}/5] {last_err} -> đợi {wait_s}s...", flush=True)
            time.sleep(wait_s)
    raise RuntimeError(f"Thất bại sau 5 lần thử: {last_err}")


def save_audio_as_wav(raw: bytes, mime: str, rate: int, wav_path: str) -> None:
    if "wav" in mime.lower() or raw[:4] == b"RIFF":
        with open(wav_path, "wb") as f:
            f.write(raw)
        return
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(rate)
        wf.writeframes(raw)


def polish_to_mp3(wav_path: str, mp3_path: str, bitrate: str) -> None:
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", wav_path,
            "-af", BOOTH_FILTER,
            "-ac", "1", "-ar", "24000",
            "-codec:a", "libmp3lame", "-b:a", bitrate,
            mp3_path,
        ],
        check=True,
    )


def compute_env(mp3_path: str) -> str:
    """Tính biên độ nhép miệng (25 khung hình/giây, thang 0-9) không cần librosa/numpy."""
    proc = subprocess.run(
        [
            "ffmpeg", "-v", "error",
            "-i", mp3_path,
            "-f", "s16le", "-acodec", "pcm_s16le", "-ac", "1", "-ar", "16000",
            "pipe:1",
        ],
        capture_output=True,
        check=True,
    )
    pcm = proc.stdout
    samples = [s[0] / 32768.0 for s in struct.iter_unpack("<h", pcm)]
    hop = 16000 // 25  # 640 mẫu / khung hình
    rms = []
    for i in range(0, len(samples), hop):
        chunk = samples[i : i + hop]
        if not chunk:
            continue
        rms.append(math.sqrt(sum(x * x for x in chunk) / len(chunk)))
    if not rms:
        return "0"
    sorted_r = sorted(rms)
    p95 = sorted_r[min(len(sorted_r) - 1, int(len(sorted_r) * 0.95))] + 1e-9
    return "".join(str(min(9, max(0, round((v / p95) * 9)))) for v in rms)


def embed_into_html(index_path: str, out_dir: str) -> None:
    audio, env = {}, {}
    missing = []
    for key in ALL_LINES:
        mp3 = os.path.join(out_dir, f"{key}.mp3")
        if not os.path.exists(mp3):
            missing.append(key)
            continue
        with open(mp3, "rb") as f:
            audio[key] = "data:audio/mpeg;base64," + base64.b64encode(f.read()).decode("ascii")
        env[key] = compute_env(mp3)
    if missing:
        raise RuntimeError(f"Thiếu {len(missing)} file mp3: {missing[:5]}")

    with open(index_path, encoding="utf-8") as f:
        html = f.read()
    html = re.sub(r"^const AUDIO=.*$", lambda _: "const AUDIO=" + json.dumps(audio) + ";", html, count=1, flags=re.M)
    html = re.sub(r"^const ENV=.*$", lambda _: "const ENV=" + json.dumps(env) + ";", html, count=1, flags=re.M)
    with open(index_path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Đã gắn {len(audio)} câu thoại Gemini TTS vào {index_path}")


def main() -> None:
    ap = argparse.ArgumentParser(description="Thu giọng Thầy Đồ AI bằng Gemini TTS")
    ap.add_argument("--api-key", default=os.environ.get("GEMINI_API_KEY", ""), help="Gemini API key (hoặc biến môi trường GEMINI_API_KEY)")
    ap.add_argument("--voice", default="Charon", help="Tên giọng nam Gemini (gợi ý: Charon, Orus, Alnilam, Fenrir)")
    ap.add_argument("--model", default="gemini-3.1-flash-tts-preview,gemini-3.8-flash-tts,gemini-3.8-flash-lite-tts,gemini-2.5-flash-preview-tts", help="Model Gemini TTS (có thể nhập nhiều model cách nhau bằng dấu phẩy để tự chuyển khi hết quota ngày)")
    ap.add_argument("--bitrate", default="56k", help="Bitrate MP3 (mặc định 56k)")
    ap.add_argument("--delay", type=float, default=2.0, help="Nghỉ giữa các request (giây) để tránh 429")
    ap.add_argument("--sample", action="store_true", help="Chỉ thu 3 câu mẫu (greet, give_0, comfn_buon_0) để nghe thử, chưa sửa index.html")
    ap.add_argument("--force", action="store_true", help="Thu lại kể cả file .mp3 đã có sẵn")
    ap.add_argument("--embed-only", action="store_true", help="Chỉ gắn các file .mp3 đã có trong --out vào index.html")
    ap.add_argument("--index", default=os.path.join(HERE, "..", "index.html"))
    ap.add_argument("--out", default=os.path.join(HERE, "build", "voice-gemini"))
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    if args.embed_only:
        embed_into_html(args.index, args.out)
        return

    if not args.api_key:
        sys.exit("Thiếu GEMINI_API_KEY. Chạy: export GEMINI_API_KEY='AIza...' rồi chạy lại.")

    models = [m.strip() for m in args.model.split(",") if m.strip()]
    model_idx = 0
    keys = SAMPLE_KEYS if args.sample else list(ALL_LINES.keys())
    total = len(keys)
    print(f"Bắt đầu thu {total} câu bằng Gemini TTS (voice={args.voice}, models={models}) -> {args.out}", flush=True)

    for idx, key in enumerate(keys, 1):
        mp3_path = os.path.join(args.out, f"{key}.mp3")
        wav_path = os.path.join(args.out, f"{key}.wav")
        if os.path.exists(mp3_path) and not args.force:
            print(f"[{idx}/{total}] skip {key} (đã có)", flush=True)
            continue
        text = ALL_LINES[key]
        style = style_for_key(key)
        while True:
            cur_model = models[model_idx]
            try:
                raw, mime, rate = call_gemini_tts(text, style, args.voice, cur_model, args.api_key)
                break
            except DailyQuotaError:
                print(f"  [quota] {cur_model} hết lượt ngày!", flush=True)
                model_idx += 1
                if model_idx >= len(models):
                    done = sum(1 for k in ALL_LINES if os.path.exists(os.path.join(args.out, f"{k}.mp3")))
                    sys.exit(f"Tất cả model TTS đã hết quota ngày (đã thu được {done}/{len(ALL_LINES)} câu). Chạy lại sau hoặc dùng key khác để tiếp tục.")
                print(f"  -> chuyển sang {models[model_idx]}", flush=True)
        save_audio_as_wav(raw, mime, rate, wav_path)
        polish_to_mp3(wav_path, mp3_path, args.bitrate)
        print(f"[{idx}/{total}] ok {key} ({cur_model})", flush=True)
        if idx < total and args.delay > 0:
            time.sleep(args.delay)

    if args.sample:
        print(f"\nXong 3 câu mẫu! Mở thư mục {args.out} để nghe thử greet.mp3, give_0.mp3, comfn_buon_0.mp3.")
    else:
        embed_into_html(args.index, args.out)


if __name__ == "__main__":
    main()
