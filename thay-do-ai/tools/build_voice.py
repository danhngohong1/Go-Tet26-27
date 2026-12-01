#!/usr/bin/env python3
"""Dựng lại giọng thầy đồ (giọng số 6) và gắn vào index.html.

Cách dùng:
    pip install piper-tts librosa numpy
    # tải mô hình giọng (một lần):
    curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-vi_VN-vais1000-medium.tar.bz2
    tar xjf vits-piper-vi_VN-vais1000-medium.tar.bz2
    python3 tools/build_voice.py --model vits-piper-vi_VN-vais1000-medium/vi_VN-vais1000-medium.onnx

Script đọc toàn bộ lời thoại trong tools/lines.py, tạo file mp3 cho từng câu,
tính độ mở miệng (25 khung hình/giây) rồi thay hai dòng `const AUDIO=` và
`const ENV=` trong index.html. Cần ffmpeg trong PATH.
"""
import argparse, base64, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from lines import LINES  # noqa: E402
from tam_trang import LINES as LINES_TAM_TRANG  # noqa: E402
LINES = {**LINES, **LINES_TAM_TRANG}

# Giọng số 6: giọng nữ vais1000 hạ trầm thành giọng ông cụ
VOICE_FILTER = "asetrate=22050*0.80,aresample=22050,atempo=1.12,highpass=f=70,loudnorm=I=-16:TP=-1.5"


def build(model, index_path, out_dir):
    import librosa, numpy as np
    os.makedirs(out_dir, exist_ok=True)
    audio, env = {}, {}
    for key, text in LINES.items():
        wav = os.path.join(out_dir, key + ".wav")
        mp3 = os.path.join(out_dir, key + ".mp3")
        subprocess.run([sys.executable, "-m", "piper", "-m", model, "-c", model + ".json",
                        "--sentence-silence", "0.3", "-f", wav], input=text.encode(), check=True,
                       capture_output=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", VOICE_FILTER,
                        "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-b:a", "40k", mp3], check=True)
        audio[key] = "data:audio/mpeg;base64," + base64.b64encode(open(mp3, "rb").read()).decode()
        y, sr = librosa.load(mp3, sr=16000, mono=True)
        hop = sr // 25
        r = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y), hop)])
        r = r / (np.percentile(r, 95) + 1e-9)
        env[key] = "".join(str(int(min(9, max(0, round(v * 9))))) for v in r)
        print("ok", key)
    html = open(index_path, encoding="utf-8").read()
    html = re.sub(r"^const AUDIO=.*$", lambda _: "const AUDIO=" + json.dumps(audio) + ";", html, count=1, flags=re.M)
    html = re.sub(r"^const ENV=.*$", lambda _: "const ENV=" + json.dumps(env) + ";", html, count=1, flags=re.M)
    open(index_path, "w", encoding="utf-8").write(html)
    print(f"Đã gắn {len(audio)} câu thoại vào {index_path}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", required=True, help="đường dẫn file .onnx của giọng vais1000")
    ap.add_argument("--index", default=os.path.join(HERE, "..", "index.html"))
    ap.add_argument("--out", default=os.path.join(tempfile.gettempdir(), "thay-do-voice"))
    a = ap.parse_args()
    build(a.model, a.index, a.out)
