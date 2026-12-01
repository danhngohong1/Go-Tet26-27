# Nhạc Tết ngắn tự soạn: giai điệu ngũ cung, tiếng gảy kiểu đàn tranh (Karplus-Strong), trống + phách
import numpy as np, wave
from _chung import ra
SR=44100; BPM=150; B=60/BPM
rng=np.random.default_rng(7)
def note(m): return 440*2**((m-69)/12)
def pluck(f,dur,amp=.5,bright=.996):
    n=int(SR*dur); N=int(SR/f); buf=rng.uniform(-1,1,N); out=np.zeros(n)
    for i in range(n):
        out[i]=buf[i%N]; buf[i%N]=bright*.5*(buf[i%N]+buf[(i+1)%N])
    env=np.minimum(1,np.arange(n)/40)
    return out*env*amp
def drum(dur=.35,f0=110,amp=.9):
    t=np.arange(int(SR*dur))/SR; f=f0*np.exp(-t*9)+45
    ph=2*np.pi*np.cumsum(f)/SR; return np.sin(ph)*np.exp(-t*11)*amp
def clack(amp=.35):
    t=np.arange(int(SR*.06))/SR; return (rng.uniform(-1,1,len(t))*.4+np.sin(2*np.pi*1900*t))*np.exp(-t*90)*amp
def gong(dur=2.2,amp=.25):
    t=np.arange(int(SR*dur))/SR
    s=sum(np.sin(2*np.pi*f*t)*a for f,a in [(392,1),(588,.5),(830,.35),(1170,.2)])
    return s*np.exp(-t*2.2)*amp*np.minimum(1,t*200)
total=int(SR*4.6); mix=np.zeros(total)
def put(sig,beat):
    i=int(beat*B*SR); j=min(total,i+len(sig)); mix[i:j]+=sig[:j-i]
# giai điệu ngũ cung (Đô-Rê-Mi-Sol-La), vui, đi lên rồi kết
C5=72
mel=[(0,C5+7,.5),(.5,C5+9,.5),(1,C5+12,1),(2,C5+9,.5),(2.5,C5+7,.5),(3,C5+4,.5),(3.5,C5+7,.5),
     (4,C5+9,.5),(4.5,C5+12,.5),(5,C5+14,.5),(5.5,C5+12,.5),(6,C5+9,.5),(6.5,C5+12,.5),(7,C5+16,1.5)]
for b,m,d in mel:
    put(pluck(note(m),d*B+.6,.42),b)
    if b in (1,7): put(pluck(note(m-12),1.2,.25),b)   # bè trầm ở phách mạnh
# láy hạt nhanh (đàn tranh vuốt) trước câu kết
for k,m in enumerate([C5+4,C5+7,C5+9,C5+12]): put(pluck(note(m),.5,.22),6.6+k*.1)
# bè đệm
for b,m in [(0,C5-12),(2,C5-5),(4,C5-3),(6,C5-5),(7,C5-12)]: put(pluck(note(m),1.4,.3,.994),b)
for b in [0,2,4,5,6,7]: put(drum(),b)
for b in [1,3,4.5,5.5,6.5]: put(drum(.2,160,.45),b)
for b in np.arange(0,7,.5): put(clack(.18 if b%1 else .28),b)
put(gong(),7)
# reverb nhẹ
d=int(.09*SR); rev=mix.copy()
for k,g in [(1,.28),(2,.16),(3,.09)]: rev[k*d:]+=mix[:-k*d]*g
fade=np.ones(total); fl=int(.5*SR); fade[-fl:]=np.linspace(1,0,fl)
out=rev*fade; out=out/np.max(np.abs(out))*.85
w=wave.open(ra('nhac-tet.wav'),'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
w.writeframes((out*32767).astype('<i2').tobytes());w.close()
