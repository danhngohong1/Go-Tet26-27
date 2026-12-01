# -*- coding: utf-8 -*-
"""Tách tranh ông đồ (tools/ong-do-goc.png) thành các lớp ảnh cho game: thân + án thư (đã vá kín phía sau tay, râu),
đầu + râu, tay trái, tay phải cầm bút, mắt nhắm, miệng mở. Đầu ra: tools/build/L_*.webp (tỉ lệ 0,7 → khung 911x846).
Chạy: python3 tools/layers.py"""
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from _chung import vao, ra, tach_nen_do
src=np.array(Image.open(vao('ong-do-goc.png')).convert('RGB'))
H,W=src.shape[:2]
fgA=tach_nen_do(src)
def poly(pts,blur=1.5):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(pts,fill=255)
    return nd.gaussian_filter(np.array(m,float)/255,blur)
yy,xx=np.mgrid[0:H,0:W]
luma=src.astype(float)@[.299,.587,.114]
# --- đầu + râu ---
HEAD=[(560,8),(700,6),(800,40),(818,120),(812,240),(822,300),(810,350),(800,400),(786,470),(766,560),(746,650),(722,730),(694,805),(672,770),(642,690),(604,610),(568,520),(545,440),(518,385),(494,335),(478,265),(466,200),(464,100),(490,38)]
mh=poly(HEAD,1.2)
hair=np.clip((luma-95)/55,0,1)                 # dưới vai chỉ lấy sợi râu sáng
low=np.clip((yy-425)/20,0,1)
mh=mh*(1-low+low*hair)*fgA
# --- tay trái (cả ống tay) ---
ARML=[(332,468),(275,535),(238,648),(222,760),(228,806),(300,832),(360,852),(522,852),(524,748),(452,742),(398,728),(368,660),(348,582),(340,500)]
ink=np.zeros((H,W));cv2.ellipse(ink,(240,836),(80,33),0,0,360,1,-1);ink=nd.gaussian_filter(ink,1.2)
paperpx=((src[...,0]>170)&(src[...,1]<110)&(src[...,2]<90)&(yy>800)).astype(float)
paperpx=nd.gaussian_filter(nd.binary_dilation(paperpx>0,iterations=1).astype(float),.8)
ml=poly(ARML,2)*fgA*(1-ink)*(1-paperpx)
mlTop=np.clip((yy-545)/45,0,1)   # vai giữ nguyên trên thân, mép nối mờ
ml_hole=ml*(yy>=590)
ml_hole=np.maximum(ml_hole,(poly(ARML,2)*fgA*(1-ink)*(yy>=800)))
ml=ml*mlTop
# --- tay phải: cẳng tay + bàn tay + bút ---
ARMR=[(858,508),(910,522),(893,640),(960,618),(1040,598),(1088,640),(1092,720),(1078,792),(962,832),(902,832),(832,812),(792,772),(776,848),(760,846),(772,770),(786,700),(808,670),(826,662)]
mr=poly(ARMR,2)*fgA*(1-paperpx)
# --- nền thân + án thư, vá kín vùng bị che ---
hole=((mh>.02)&(yy>=425))|(ml_hole>.02)|(mr>.02)
hole=((mh>.5)&(yy>=425))|(ml_hole>.5)|(mr>.5)
hole_dn=nd.binary_dilation(hole,iterations=4)&(yy>=800)
hole=nd.binary_erosion(hole,iterations=2)|hole_dn
small=cv2.resize(src,(W//2,H//2)); hs=cv2.resize(hole.astype(np.uint8)*255,(W//2,H//2))>0
inp=cv2.inpaint(cv2.cvtColor(small,cv2.COLOR_RGB2BGR),hs.astype(np.uint8),9,cv2.INPAINT_TELEA)
inp=cv2.cvtColor(cv2.resize(inp,(W,H),interpolation=cv2.INTER_CUBIC),cv2.COLOR_BGR2RGB)
inp=cv2.GaussianBlur(inp,(0,0),2)
# màu áo lấy mẫu từ thân, có bóng nhẹ theo chiều dọc
robe=np.array([24,28,50],float)
navy=np.zeros_like(src,float)+robe
navy*= (0.85+0.3*np.clip((yy-450)/400,0,1))[...,None]
dist=np.clip((xx-(258+np.clip((yy-590)/(815-590),0,1)**1.6*(302-258)))/90,0,1)
navy*= (0.55+0.4*dist)[...,None]
navy+= nd.gaussian_filter(np.random.default_rng(1).normal(0,6,(H,W)),3)[...,None]
DESK=812
above=(yy<DESK)
# mép sau mặt bàn (phối cảnh): x>=418 ở y=814, sang trái thấp dần tới (85,845)
back=np.where(xx>=418,814,818+(418-xx)*(845-818)/(418-85))
pf110=src[:,110].astype(float); pf600=src[:,600].astype(float)
fillc=navy.copy()
t=np.clip((yy-back)/np.maximum(868-back,1),0,1)
deskc=pf110[np.clip((845+t*(868-845)).astype(int),0,H-1)]
paperc=pf600[np.clip(yy,0,H-1)]
fillc=np.where(((yy>=back)&(xx<418))[...,None],deskc,fillc)
fillc=np.where(((yy>=back)&(xx>=418))[...,None],paperc,fillc)
inp=np.where(hole[...,None],fillc,inp)
above=yy<back
# viền thân bên trái khi tay trái rời đi: đường từ vai (338,470) xuống (305,815)
edgeL=258+np.clip((yy-590)/(815-590),0,1)**1.6*(302-258)
torsoL=xx>edgeL
# viền thân bên phải sau cẳng tay phải: x < đường (1040,600)->(1060,815)
torsoR=xx< (1040+(yy-600)*(1062-1040)/(815-600))
soft=nd.gaussian_filter(hole.astype(float),1.2)
base=(src*(1-soft[...,None])+inp*soft[...,None]).astype(np.uint8)
baseA=fgA.copy()
holeL=nd.binary_erosion(ml_hole>.5,iterations=2)&above&~torsoL
baseA[holeL]=0
holeR=nd.binary_erosion(mr>.5,iterations=2)&above&~torsoR
baseA[holeR]=0
baseA=nd.gaussian_filter(baseA,0.8)
baseA[(yy<425)]*= (1-np.clip(poly(HEAD,1.2),0,1))[(yy<425)]
def save(rgb,a,name,box=None,scale=.7):
    im=Image.fromarray(np.dstack([rgb,(np.clip(a,0,1)*255).astype(np.uint8)]),'RGBA')
    if box: im=im.crop(box)
    im=im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
    im.save(ra(name),'WEBP',quality=84,method=6); return im
save(base,baseA,'L_base.webp')
save(src,mh,'L_head.webp')
save(src,ml,'L_armL.webp')
save(src,mr,'L_armR.webp')
# --- mắt nhắm ---
cl=src.copy()
em=np.zeros((H,W),np.uint8)
cv2.ellipse(em,(615,265),(29,12),-4,0,360,255,-1);cv2.ellipse(em,(727,253),(28,12),-6,0,360,255,-1)
cl=cv2.cvtColor(cv2.inpaint(cv2.cvtColor(cl,cv2.COLOR_RGB2BGR),em,7,cv2.INPAINT_TELEA),cv2.COLOR_BGR2RGB)
cl=np.where(em[...,None]>0,cv2.GaussianBlur(cl,(0,0),2.2),cl)
lid=Image.fromarray(cl);d=ImageDraw.Draw(lid)
for cx,cy,rx,tilt in [(615,266,26,3),(727,254,25,-2)]:
    pts=[(cx+t*rx, cy+ (1-t*t)*6 + t*tilt) for t in np.linspace(-1,1,24)]
    d.line(pts,fill=(70,42,30),width=4,joint='curve')
    d.line([(x,y+3) for x,y in pts[4:-4]],fill=(150,95,75),width=2)
lid=np.array(lid.filter(ImageFilter.GaussianBlur(.7)))
la=np.zeros((H,W));cv2.ellipse(la,(615,265),(38,19),-4,0,360,1,-1);cv2.ellipse(la,(727,253),(37,19),-6,0,360,1,-1)
la=nd.gaussian_filter(la,4)
EYEBOX=(570,228,775,292)
save(lid,la,'L_lid.webp',EYEBOX)
# --- miệng mở ---
x0,x1=644,720
line={}
for x in range(x0,x1):
    col=luma[354:376,x]; line[x]=354+int(np.argmin(col))
xs=np.array(sorted(line));ys=np.array([line[x] for x in xs],float)
ys=np.convolve(np.pad(ys,4,mode='edge'),np.ones(9)/9,mode='valid')
mo=src.copy().astype(float)
D=np.zeros(W)
for i,x in enumerate(xs):
    t=(x-(x0+x1)/2)/((x1-x0)/2); D[x]=11*max(0,1-t*t)**.8
# kéo môi dưới + râu cằm xuống
mapx,mapy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
shift=np.zeros((H,W),np.float32)
for i,x in enumerate(xs):
    ly=ys[i]; fall=np.clip(1-(np.arange(H)-ly)/38,0,1); fall[np.arange(H)<ly]=0
    shift[:,x]=D[x]*fall
shift=nd.gaussian_filter(shift,(1,2))
warp=cv2.remap(src,mapx,mapy-shift,cv2.INTER_LINEAR).astype(float)
mo=warp.copy()
for i,x in enumerate(xs):
    ly=int(round(ys[i])); d_=D[x]
    for k in range(int(np.ceil(d_))+1):
        y=ly+k
        if k>d_: break
        f=k/max(d_,1)
        c=np.array([62,18,16])*(0.75+0.5*f)
        if k<=2.2 and abs(x-(x0+x1)/2)<(x1-x0)*.34 and d_>5: c=np.array([232,222,210])*(0.9 if k<1 else 1)
        mo[y,x]=c
mo=cv2.GaussianBlur(mo.astype(np.uint8),(0,0),.6)
ma=np.zeros((H,W));cv2.ellipse(ma,(682,372),(50,26),0,0,360,1,-1);ma=nd.gaussian_filter(ma,4)
MOUTHBOX=(622,336,742,410)
save(mo,ma,'L_mouth.webp',MOUTHBOX)
import json
json.dump({"W":W,"H":H,"EYEBOX":EYEBOX,"MOUTHBOX":MOUTHBOX},open(ra('meta.json'),'w'))
print('Đã ghi các lớp ảnh vào', ra(''))
