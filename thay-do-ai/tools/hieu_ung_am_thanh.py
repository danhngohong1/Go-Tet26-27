import numpy as np, wave
from _chung import ra
from scipy.signal import butter, sosfilt
SR=44100; rng=np.random.default_rng(3)
def save(x,name):
    x=x/max(1e-9,np.max(np.abs(x)))*.9
    w=wave.open(ra(name),'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],btype='band',fs=SR,output='sos'),x)
def env(n,a,r): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/r)
# A1: giấy mở cuộn sột soạt + cạch trục gỗ
n=int(SR*1.15); t=np.arange(n)/SR
crack=(rng.random(n)<0.004)*rng.uniform(.3,1,n); crack=np.convolve(crack,np.exp(-np.arange(200)/25),'same')
rust=bp(rng.normal(0,1,n),900,6000)*(.35+.65*np.sin(np.pi*np.clip(t/1.0,0,1)))*.5+bp(crack*rng.normal(0,1,n),1500,8000)*1.2
rust*=np.minimum(1,t/.05)*np.clip((1.12-t)/.15,0,1)
k=int(SR*.12);tk=np.arange(k)/SR;clack=(np.sin(2*np.pi*620*tk)*.8+np.sin(2*np.pi*1340*tk)*.4+bp(rng.normal(0,1,k),800,4000)*.6)*np.exp(-tk*45)
unA=np.concatenate([rust,np.zeros(int(SR*.15))]);i=int(SR*.98);unA[i:i+k]+=clack*1.4
save(unA,'unrollA.wav')
# A2: cọ quét xoẹt
n=int(SR*.42);t=np.arange(n)/SR;x=rng.normal(0,1,n)
f=np.linspace(2200,900,n);out=np.zeros(n);blk=512
for s in range(0,n,blk): out[s:s+blk]=bp(x[s:s+blk+blk][:blk] if s+blk<=n else x[s:],max(200,f[s]*.6),f[s]*1.6)[:len(out[s:s+blk])]
sw=out*np.sin(np.pi*np.clip(t/.38,0,1))**1.5
save(sw,'letterA.wav')
# A3: chuông nhỏ khi viết xong
n=int(SR*1.6);t=np.arange(n)/SR
bell=sum(np.sin(2*np.pi*f*t)*a*np.exp(-t*d) for f,a,d in [(1568,1,3),(2350,.5,4),(3920,.25,6),(4700,.12,8)])*np.minimum(1,t/.003)
save(bell,'endA.wav')
# B1: gió vút + chiêng nhẹ
n=int(SR*1.3);t=np.arange(n)/SR;x=rng.normal(0,1,n)
wh=np.zeros(n)
for s in range(0,n,1024):
    c=300+2500*np.sin(np.pi*min(1,s/SR/1.0)); wh[s:s+1024]=bp(x[s:s+1024],c*.7,c*1.3)[:len(wh[s:s+1024])]
wh*=np.sin(np.pi*np.clip(t/1.05,0,1))**2*.7
g=int(SR*2.2);tg=np.arange(g)/SR
gong=sum(np.sin(2*np.pi*f*tg+.3*np.sin(2*np.pi*3*tg))*a for f,a in [(196,1),(294,.6),(415,.35),(587,.2)])*np.exp(-tg*1.8)*np.minimum(1,tg/.01)*.7
unB=np.zeros(int(SR*3.2));unB[:n]+=wh;i=int(SR*.95);unB[i:i+g]+=gong
save(unB,'unrollB.wav')
# B2: nốt đàn tranh cho từng chữ (ngũ cung đi lên)
def pluck(f,dur=1.4,amp=.5):
    n=int(SR*dur);N=int(SR/f);buf=rng.uniform(-1,1,N);o=np.zeros(n)
    for j in range(n): o[j]=buf[j%N];buf[j%N]=.997*.5*(buf[j%N]+buf[(j+1)%N])
    return o*amp
sc=[0,2,4,7,9,12,14,16,19,21]
for i,s_ in enumerate(sc): save(pluck(440*2**((62+s_-69)/12)),f'letterB{i}.wav')
# B3: kết: rải 3 nốt + chuông
n=int(SR*2.2);endB=np.zeros(n)
for j,s_ in enumerate([12,16,19,24]):
    p=pluck(440*2**((62+s_-69)/12),1.6,.45);i=int(SR*.09*j);endB[i:i+len(p)]+=p[:n-i]
save(endB,'endB.wav')
print('ok')
