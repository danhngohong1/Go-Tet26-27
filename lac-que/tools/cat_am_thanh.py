#!/usr/bin/env python3
"""Cắt lại tiếng lắc xăm và tiếng que rơi từ file gốc, rồi gắn vào lac-que/index.html.

File gốc: "ÂM THANH GIEO QUẺ XIN XĂM - THE SOUNDS OF FORTUNE-STICK DIVINATION RITUAL"
của Vietnam Sound Library (vietnamsoundlibrary.com), dài khoảng 20 giây.
File gốc không nằm trong repo (.gitignore bỏ qua *.mp3); tải lại từ nguồn rồi chạy:

    pip install librosa soundfile numpy
    python3 lac-que/tools/cat_am_thanh.py duong-dan/file-goc.mp3

Mặc định:
  - Tiếng lắc: giây 0,95 → 4,07 (cắt đúng khoảng lặng giữa hai nhịp tay để lặp liền mạch),
    lưu WAV mono 22 050 Hz. Không dùng MP3 cho vòng lặp vì MP3 chèn khoảng lặng ở đầu.
  - Tiếng que rơi: giây 18,68 → 19,85, MP3 mono 96 kbps, mờ dần 0,35 giây cuối.
Muốn cắt đoạn khác thì đổi bằng --lac 0.95 4.07 và --roi 18.68 19.85.
Cần ffmpeg trong PATH.
"""
import argparse, base64, os, re, subprocess, sys, tempfile


def cut(src, a, b, fade_in, fade_out, sr):
    import librosa, numpy as np
    y, _ = librosa.load(src, sr=sr, mono=True)
    seg = y[int(a * sr):int(b * sr)].copy()
    n = int(fade_in * sr); seg[:n] *= np.linspace(0, 1, n)
    m = int(fade_out * sr); seg[-m:] *= np.linspace(1, 0, m)
    return seg / (np.max(np.abs(seg)) * 1.05)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src", help="file mp3 gốc của Vietnam Sound Library")
    ap.add_argument("--lac", nargs=2, type=float, default=[0.95, 4.07], metavar=("BAT_DAU", "KET_THUC"))
    ap.add_argument("--roi", nargs=2, type=float, default=[18.68, 19.85], metavar=("BAT_DAU", "KET_THUC"))
    ap.add_argument("--index", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "index.html"))
    a = ap.parse_args()
    import soundfile as sf
    tmp = tempfile.mkdtemp()
    lac = os.path.join(tmp, "lac.wav"); roi_wav = os.path.join(tmp, "roi.wav"); roi = os.path.join(tmp, "roi.mp3")
    sf.write(lac, cut(a.src, *a.lac, .004, .004, 22050), 22050, subtype="PCM_16")
    sf.write(roi_wav, cut(a.src, *a.roi, .003, .35, 44100), 44100)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", roi_wav, "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "96k", roi], check=True)
    b64 = lambda p: base64.b64encode(open(p, "rb").read()).decode()
    line = 'const SND={shake:"data:audio/wav;base64,' + b64(lac) + '",drop:"data:audio/mpeg;base64,' + b64(roi) + '"},BUF={};'
    html = open(a.index, encoding="utf-8").read()
    html, n = re.subn(r"^const SND=\{.*?\},BUF=\{\};$", lambda _: line, html, count=1, flags=re.M)
    if not n:
        sys.exit("Không tìm thấy dòng `const SND=` trong index.html")
    open(a.index, "w", encoding="utf-8").write(html)
    print("Đã gắn tiếng lắc và tiếng que rơi mới vào", a.index)


if __name__ == "__main__":
    main()
