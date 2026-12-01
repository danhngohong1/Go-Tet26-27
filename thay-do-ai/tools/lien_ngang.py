# -*- coding: utf-8 -*-
"""Dựng nền liễn ngang (960x370) cho khung ảnh kỷ niệm từ các chi tiết của nền liễn dọc (tools/nen-lien.png):
cành mai, logo FPT Telecom, mây, sóng, cánh hoa, triện. Đầu ra: tools/build/lien-ngang.webp, mai-goc.webp.
Chạy sau nen_lien.py: python3 tools/lien_ngang.py"""
import os
import numpy as np, cv2
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
from _chung import vao, ra
P=Image.open(ra('nen-lien.png') if os.path.exists(ra('nen-lien.png')) else vao('nen-lien.png')).convert('RGB'); A=np.array(P).astype(float)
W,H=960,370
# nền giấy: lấy vùng giấy trống, kéo giãn + làm mịn
cream=P.crop((300,560,700,900)).resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(10))
base=np.array(cream).astype(float)
yy,xx=np.mgrid[0:H,0:W]; vign=1-0.06*(((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2)
base*=vign[...,None]; base+=np.random.default_rng(1).normal(0,1.6,(H,W,1))
canvas=Image.fromarray(base.clip(0,255).astype(np.uint8)).convert('RGBA')
def cut(box,scale,thr='sat',hole=None):
    c=P.crop(box); a=np.array(c).astype(float)
    hsv=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(float)
    S=hsv[...,1]/255; V=hsv[...,2]/255
    if thr=='sat': al=np.clip((S-0.33)/0.14,0,1)
    else: al=np.clip((0.93-V)/0.1,0,1)*0+np.clip((S-0.25)/0.1,0,1)
    if hole: x0,y0,x1,y1=hole; al[y0-box[1]:y1-box[1],x0-box[0]:x1-box[0]]=0
    al=nd.gaussian_filter(al,.6)
    im=Image.fromarray(np.dstack([a.astype(np.uint8),(al*255).astype(np.uint8)]),'RGBA')
    return im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
def soft(box,scale,alpha=1.0):
    # chi tiết nhạt (mây, sóng): ghép theo độ chênh so với nền giấy
    c=np.array(P.crop(box)).astype(float); bgc=cv2.GaussianBlur(c,(0,0),25)
    diff=np.clip((bgc-c).mean(-1)/18,0,1)*alpha
    im=Image.fromarray(np.dstack([c.astype(np.uint8),(diff*255).astype(np.uint8)]),'RGBA')
    return im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
maiTL=cut((44,44,300,282),.56,hole=(212,118,300,142)); maiBR=cut((690,945,886,1044),.52)
logo=cut((220,85,745,168),.5); seal=cut((728,1064,868,1186),.5); petals=cut((595,1025,690,1112),.5)
cloudL=soft((48,570,200,695),.55); cloudR=soft((780,460,884,565),.55); waves=soft((48,1055,700,1192),.62,.9)
for im,pos in [(waves,(16,H-waves.height-14)),(cloudL,(28,150)),(cloudR,(W-cloudR.width-30,150)),(maiTL,(14,12)),(logo,(670-logo.width//2,26)),(maiBR,(W-maiBR.width-16,H-maiBR.height-24)),(petals,(560,H-70)),(seal,(306,H-seal.height-24))]:
    canvas.alpha_composite(im,pos)
d=ImageDraw.Draw(canvas)
d.rectangle([14,14,W-15,H-15],outline=(196,40,40,170),width=2); d.rectangle([22,22,W-23,H-23],outline=(196,40,40,110),width=1)
d.line([(390,60),(390,H-60)],fill=(176,20,27,110),width=2)
canvas.convert('RGB').save(ra('lien-ngang.webp'),'WEBP',quality=88,method=6)
maiTL_full=cut((30,30,300,282),1.0); maiTL_full.save(ra('mai-goc.webp'),'WEBP',quality=88,method=6)
print('Đã ghi',ra('lien-ngang.webp'),'và mai-goc.webp')
