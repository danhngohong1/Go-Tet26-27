# -*- coding: utf-8 -*-
"""Khung hình "vuốt râu" từ tranh thứ hai (tools/ong-do-vuot-rau.png).
Bước 1: căn tranh thứ hai khớp tranh gốc (đầu khớp theo đầu, án thư khớp theo án thư, phần giữa chuyển dần).
Bước 2: tách nền, tách riêng bàn tay vuốt râu; vùng râu dưới tay được lấp bằng sợi râu thật.
Đầu ra: tools/build/F2_base.webp, F2_hand.webp. Chạy: python3 tools/frame2.py"""
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from _chung import vao, ra, tach_nen_do
A=cv2.imread(vao('ong-do-goc.png'));B2=cv2.imread(vao('ong-do-vuot-rau.png'))
ga,gb=cv2.cvtColor(A,cv2.COLOR_BGR2GRAY).astype(np.float32),cv2.cvtColor(B2,cv2.COLOR_BGR2GRAY).astype(np.float32)
def ecc(y0,y1,x0,x1):
    m=np.zeros_like(ga,np.uint8);m[y0:y1,x0:x1]=1;w=np.eye(2,3,dtype=np.float32)
    return cv2.findTransformECC(ga,gb,w,cv2.MOTION_AFFINE,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,200,1e-6),m,5)[1]
Wd=ecc(880,1190,60,1240); Wh=ecc(20,240,470,810)   # án thư + đệm; khăn đóng + đầu
Hh,Ww=A.shape[:2];yy0,xx0=np.mgrid[0:Hh,0:Ww].astype(np.float32)
t=np.clip((yy0-330)/(820-330),0,1);t=t*t*(3-2*t)
ap=lambda M:(M[0,0]*xx0+M[0,1]*yy0+M[0,2],M[1,0]*xx0+M[1,1]*yy0+M[1,2])
hx,hy=ap(Wh);dx,dy=ap(Wd)
src=cv2.cvtColor(cv2.remap(B2,(hx*(1-t)+dx*t).astype(np.float32),(hy*(1-t)+dy*t).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),cv2.COLOR_BGR2RGB)
H,W=src.shape[:2]; yy,xx=np.mgrid[0:H,0:W]
fgA=tach_nen_do(src)
def poly(pts,blur):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(pts,fill=255);return nd.gaussian_filter(np.array(m,float)/255,blur)
HAND=[(572,418),(706,422),(714,470),(702,560),(642,602),(578,642),(572,700),(542,742),(472,772),(404,764),(384,704),(440,642),(498,560),(518,498),(556,440)]
mh=poly(HAND,4)*fgA
hole=nd.binary_dilation(mh>.3,iterations=3)
bgr=cv2.cvtColor(src,cv2.COLOR_RGB2BGR)
inp=cv2.cvtColor(cv2.inpaint(bgr,hole.astype(np.uint8)*255,12,cv2.INPAINT_TELEA),cv2.COLOR_BGR2RGB)
# vùng râu bị tay che: lấp bằng sợi râu thật lấy từ đoạn râu phía dưới (cách 185px)
luma=src.astype(float)@[.299,.587,.114]
beardsrc=np.zeros_like(src); ok=np.zeros((H,W),bool)
for y in range(400,620):
    ys=min(H-1,y+185)
    row=src[ys]; lum=luma[ys]
    m=(xx[y]>=588)&(xx[y]<=716)&(lum>120)
    beardsrc[y][m]=row[m]; ok[y]|=m
ok=ok&hole
okf=nd.gaussian_filter(ok.astype(float),2.5)
inp=(inp*(1-okf[...,None])+beardsrc*okf[...,None]).astype(np.uint8)
soft=nd.gaussian_filter(hole.astype(float),2)
base=(src*(1-soft[...,None])+inp*soft[...,None]).astype(np.uint8)
def save(rgb,a,name,scale=.7):
    im=Image.fromarray(np.dstack([rgb,(np.clip(a,0,1)*255).astype(np.uint8)]),'RGBA')
    im=im.resize((round(W*scale),round(H*scale)),Image.LANCZOS); im.save(ra(name),'WEBP',quality=86,method=6)
save(base,fgA,'F2_base.webp'); save(src,mh,'F2_hand.webp')
