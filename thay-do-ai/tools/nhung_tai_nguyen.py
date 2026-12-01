# -*- coding: utf-8 -*-
"""Gắn ảnh và âm thanh đã dựng trong tools/build/ vào index.html (mọi thứ nằm trong một file, không cần máy chủ).

Thứ tự dựng đầy đủ (chạy từ thư mục thay-do-ai/):
    pip install numpy scipy opencv-python-headless pillow
    python3 tools/layers.py            # lớp ảnh ông đồ
    python3 tools/frame2.py            # khung hình vuốt râu
    python3 tools/nen_lien.py          # nền liễn dọc
    python3 tools/lien_ngang.py        # nền liễn ngang + cành mai cho khung ảnh
    python3 tools/nhac_tet.py          # nhạc đoạn kết
    python3 tools/hieu_ung_am_thanh.py # tiếng liễn mở, nốt đàn từng chữ
    python3 tools/nhung_tai_nguyen.py  # gắn tất cả vào index.html (cần ffmpeg để đổi wav → mp3)
Giọng thầy dựng riêng bằng tools/build_voice.py (xem hướng dẫn đầu file đó).
Chỉ những tài nguyên có trong tools/build/ mới được thay; thiếu file nào thì giữ nguyên bản đang có trong index.html."""
import base64, io, json, os, re, subprocess, sys
from PIL import Image
from _chung import HERE, ra

INDEX = os.path.join(HERE, "..", "index.html")
html = open(INDEX, encoding="utf-8").read()
doi = []


def webp_uri(ten, crop=True):
    im = Image.open(ra(ten)).convert("RGBA")
    bb = (0, 0) + im.size
    if crop:
        bb = im.getchannel("A").point(lambda a: 255 if a > 3 else 0).getbbox()
        im = im.crop(bb)
    b = io.BytesIO(); im.save(b, "WEBP", quality=86, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode(), bb, im.size


def mp3_uri(wav, kbps=56):
    mp3 = ra(os.path.splitext(os.path.basename(wav))[0] + ".mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", ra(wav), "-codec:a", "libmp3lame", "-b:a", f"{kbps}k", mp3], check=True)
    return "data:audio/mpeg;base64," + base64.b64encode(open(mp3, "rb").read()).decode()


def co(ten): return os.path.exists(ra(ten))


def thay_image(sau, ten, cls=None, crop=True):
    """Thay thẻ <image> đầu tiên nằm sau chuỗi `sau` trong SVG nhân vật."""
    global html
    u, bb, sz = webp_uri(ten, crop)
    a = html.index(sau); i = html.index("<image", a); j = html.index("/>", i) + 2
    old = html[i:j]
    x = re.search(r' x="([\d.]+)"', old).group(1) if not crop else bb[0]
    y = re.search(r' y="([\d.]+)"', old).group(1) if not crop else bb[1]
    c = f' class="{cls}"' if cls else ""
    html = html[:i] + f'<image{c} href="{u}" x="{x}" y="{y}" width="{sz[0]}" height="{sz[1]}"/>' + html[j:]
    doi.append(ten)


def thay_hang(ten_hang, gia_tri):
    global html
    html, n = re.subn(r'const %s=(".*?"|\{.*?\});' % ten_hang, lambda _: f"const {ten_hang}={gia_tri};", html, count=1, flags=re.S)
    if n: doi.append(ten_hang)


# --- lớp ảnh ông đồ ---
for ten, sau, cls in [("L_base.webp", '<g class="body">', None), ("L_head.webp", '<g class="head">', None),
                      ("L_armL.webp", '<g class="armL">', None), ("L_armR.webp", '<g class="armR">', None),
                      ("F2_base.webp", '<g class="f2">', None), ("F2_hand.webp", '<g class="hand2">', None)]:
    if co(ten): thay_image(sau, ten, cls)
# mắt nhắm / miệng mở giữ nguyên toạ độ cũ (x,y lấy từ thẻ đang có)
for ten, cls in [("L_lid.webp", "lid"), ("L_mouth.webp", "m-in")]:
    if co(ten):
        u, _, sz = webp_uri(ten, crop=False)
        html, n = re.subn(r'<image class="%s" href="[^"]*"' % cls, lambda _: f'<image class="{cls}" href="{u}"', html, count=1)
        if n: doi.append(ten)
# --- liễn ---
if co("nen-lien.webp"):
    u = "data:image/webp;base64," + base64.b64encode(open(ra("nen-lien.webp"), "rb").read()).decode()
    html, n = re.subn(r'(\.paper\{display:block;padding:0;background:url\(")[^"]*(")', lambda m: m.group(1) + u + m.group(2), html, count=1)
    if n: doi.append("nen-lien.webp")
for ten, hang in [("lien-ngang.webp", "LIEN_NGANG"), ("mai-goc.webp", "MAI_GOC")]:
    if co(ten): thay_hang(hang, json.dumps("data:image/webp;base64," + base64.b64encode(open(ra(ten), "rb").read()).decode()))
# --- âm thanh ---
# Nhạc nền là file riêng thay-do-ai/nhac-nen.mp3 (BG_NHAC="nhac-nen.mp3"), không nhúng vào index.html.
# Muốn thay bài khác: chép đè file đó (nên cân độ to về khoảng -25 LUFS, xem docs/TAI-LIEU-DU-AN.md mục 3.7).
if co("nhac-tet.wav"): thay_hang("NHAC_TET", json.dumps(mp3_uri("nhac-tet.wav", 64)))
sfx = ["unrollB", "endB"] + [f"letterB{i}" for i in range(10)]
if all(co(k + ".wav") for k in sfx):
    thay_hang("SFX_SRC", json.dumps({k: mp3_uri(k + ".wav") for k in sfx}))

open(INDEX, "w", encoding="utf-8").write(html)
print("Đã gắn vào index.html:", ", ".join(doi) if doi else "(không có tài nguyên mới trong tools/build/)")
