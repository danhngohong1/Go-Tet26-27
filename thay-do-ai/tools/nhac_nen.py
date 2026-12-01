# Nhạc nền đàn tranh thong thả, ngũ cung, lặp liền mạch (tự soạn).
# KHÔNG còn dùng mặc định: game đang phát thay-do-ai/nhac-nen.mp3 (AudioBay). Giữ lại làm phương án dự phòng không vướng bản quyền.
import numpy as np, wave
from _chung import ra
SR=32000; BPM=72; B=60/BPM
rng=np.random.default_rng(11)
def note(m): return 440*2**((m-69)/12)
def pluck(f,dur,amp=.4,bright=.9965,bend=0):
    n=int(SR*dur); N=int(SR/f); buf=rng.uniform(-1,1,N)*np.hanning(N)**.3; out=np.zeros(n)
    for i in range(n):
        out[i]=buf[i%N]; buf[i%N]=bright*.5*(buf[i%N]+buf[(i+1)%N])
    if bend:  # nhấn/luyến kiểu đàn tranh: cao độ trượt nhẹ
        t=np.arange(n)/SR; r=2**(bend*np.clip((t-.25)/.25,0,1)/12)
        idx=np.cumsum(r); idx=idx[idx<n-1]; out=np.interp(idx,np.arange(n),out); out=np.pad(out,(0,n-len(out)))
    return out*np.minimum(1,np.arange(n)/30)*amp
bars=16; total=int(SR*B*4*bars); mix=np.zeros(total+SR*4)
def put(sig,beat):
    i=int(beat*B*SR); mix[i:i+len(sig)]+=sig[:len(mix)-i]
D4=62  # thang Rê ngũ cung: D E F# A B
sc=[0,2,4,7,9]
def deg(k,base=D4): o,r=divmod(k,5); return base+12*o+sc[r]
# giai điệu 2 câu, mỗi câu 8 nhịp (ô nhịp 4/4)
phr=[(0,5,1.5),(1.5,6,.5),(2,7,1),(3,6,1),(4,5,2),(6,3,1),(7,4,1),
     (8,5,1),(9,7,1),(10,8,1.5),(11.5,7,.5),(12,6,2,1),(14,5,1),(15,3,1),
     (16,2,1.5),(17.5,3,.5),(18,5,1),(19,3,1),(20,2,2),(22,0,1),(23,1,1),
     (24,2,1),(25,3,1),(26,5,1.5),(27.5,3,.5),(28,2,1,-1),(29,1,1),(30,0,2)]
for rep in (0,32):
    for it in phr:
        b,k,d=it[:3]; bend=it[3] if len(it)>3 else 0
        put(pluck(note(deg(k)),d*B+1.6,.34,bend=bend),b+rep)
    # vê hạt (tremolo nhẹ) ở cuối câu
    for j in range(6): put(pluck(note(deg(5)),.4,.12),rep+15+j*.16)
# bè trầm: quãng 5 rải chậm
bass=[0,0,3,3,2,2,0,0]
for i in range(16):
    r=bass[i%8]; put(pluck(note(deg(r,D4-12)),3.2,.26,.995),i*4); put(pluck(note(deg(r+2,D4-12)),2.6,.15,.995),i*4+2)
# chuông nhỏ ở đầu mỗi 4 ô nhịp
t=np.arange(int(SR*2.5))/SR
bell=sum(np.sin(2*np.pi*f*t)*a for f,a in [(note(deg(10)),1),(note(deg(10))*2.76,.3)])*np.exp(-t*2.5)*.08
for i in range(0,64,16): put(bell,i)
# vòng lặp liền: cộng phần đuôi vào đầu
L=total; tail=mix[L:L+SR*4].copy(); mix=mix[:L]; mix[:len(tail)]+=tail
rev=mix.copy(); d=int(.11*SR)
for k,g in [(1,.3),(2,.18),(3,.1),(4,.06)]: rev+=np.roll(mix,k*d)*g
out=rev/np.max(np.abs(rev))*.8
w=wave.open(ra('bg.wav'),'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes());w.close()
print(L/SR)
