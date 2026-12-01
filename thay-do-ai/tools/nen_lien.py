# -*- coding: utf-8 -*-
"""Dựng nền giấy liễn dọc từ mẫu thiết kế (tools/mau-lien.png): cắt vùng giấy, xóa chữ mẫu "Lộc", nét cọ,
câu thơ và dòng tặng, giữ logo FPT Telecom, mai, mây, cánh hoa, viền đôi, sóng, chữ dọc và triện.
Đầu ra: tools/build/nen-lien.png (930x1241, dùng cho lien_ngang.py) và nen-lien.webp (780x1041, nhúng vào game).
Chạy: python3 tools/nen_lien.py"""
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
from _chung import vao, ra

X0, Y0, X1, Y1 = 72, 94, 1002, 1335            # vùng giấy trong ảnh mẫu (giữa hai trục)
im = np.array(Image.open(vao("mau-lien.png")).convert("RGB"))[Y0:Y1, X0:X1].copy()
H, W = im.shape[:2]
L = im.astype(float) @ [.299, .587, .114]
R, G = im[..., 0].astype(int), im[..., 1].astype(int)


def box(x0, y0, x1, y1):
    b = np.zeros((H, W), bool); b[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = True; return b


m = box(270, 360, 830, 860) & (L < 185)              # chữ + nét cọ
m |= box(190, 870, 900, 1005) & (L < 200)            # hai câu thơ
m |= box(280, 1025, 800, 1085) & ((R - G > 45) | (L < 170))  # dòng "Thầy tặng …"
m = nd.binary_dilation(m, iterations=4)
out = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(im, cv2.COLOR_RGB2BGR), m.astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
sm = cv2.GaussianBlur(out, (0, 0), 6).astype(float)
noise = np.random.default_rng(2).normal(0, 2.2, (H, W, 1))
mm = nd.gaussian_filter(m.astype(float), 3)[..., None]
out = (out * (1 - mm) + (sm + noise) * mm).clip(0, 255).astype(np.uint8)
Image.fromarray(out).save(ra("nen-lien.png"))
Image.fromarray(out).resize((780, 1041), Image.LANCZOS).save(ra("nen-lien.webp"), "WEBP", quality=88, method=6)
print("Đã ghi", ra("nen-lien.png"), "và nen-lien.webp")
