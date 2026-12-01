# -*- coding: utf-8 -*-
"""Hàm dùng chung cho các script dựng tài nguyên: đường dẫn và tách nền đỏ khỏi tranh ông đồ."""
import os
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
os.makedirs(BUILD, exist_ok=True)


def vao(ten):
    """File đầu vào nằm trong tools/."""
    return os.path.join(HERE, ten)


def ra(ten):
    """File đầu ra nằm trong tools/build/."""
    return os.path.join(BUILD, ten)


def tach_nen_do(src):
    """Trả về alpha (0..1) của nhân vật trên nền đỏ hoa văn: nền đỏ sẫm nối từ mép ảnh bị loại."""
    R, G, B = [src[..., i].astype(int) for i in range(3)]
    bg = (R > 70) & (G < 60) & (B < 60) & (np.abs(B - G) <= 9) & (R > G * 2.2)
    lab, _ = nd.label(bg)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    fg = nd.binary_opening(fg, iterations=2)
    lab2, n2 = nd.label(fg)
    sizes = nd.sum(fg, lab2, range(1, n2 + 1))
    fg = nd.binary_fill_holes(lab2 == np.argmax(sizes) + 1)
    return nd.gaussian_filter(fg.astype(float), 1.0)
