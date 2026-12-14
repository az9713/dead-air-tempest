"""Dead Air | Original stereo score and effects for the 32-second cut."""
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io.wavfile import write
S=48000
N=32*S
rng=np.random.default_rng(193)
out=np.zeros((N,2)); wet=out.copy()
tau=np.pi*2
def span(d):return np.arange(round(d*S))/S
def send(at,x,pan=0,echo=.14):
 i=round(at*S);n=min(N-i,len(x))
 if n<=0:return
 pair=x[:n,None]*np.sqrt([1-pan,1+pan])
 out[i:i+n]+=pair;wet[i:i+n]+=pair*echo
def hiss(t,lo,hi):
 x=sosfilt(butter(3,[lo,hi],btype='bandpass',fs=S,output='sos'),rng.normal(size=len(t)))
 return x/(x.std()+1e-8)
def note(at,f,d,a,pan=0,osc=1,attack=.03,release=.3,rev=.27):
 t=span(d)
 env=np.minimum(1,t/attack)*np.clip((d-t)/release,0,1)
 z=tau*f*t
 x=np.sin(z+.016*np.sin(t*16))
 if osc>1:
  for k in range(2,osc+1):x+=np.sin(z*k+np.sin(4*t+k)*.36)*(.87/k)
 send(at,x*env*a,pan,rev)
def drums(at,a,low=48):
 t=span(.95);x=np.sin(tau*(low*t+5*(1-np.exp(-t*31))))*np.exp(-6*t)
 send(at,a*(x+.31*hiss(t,100,1650)*np.exp(-36*t)),0,.18)
def boom(at,a):
 t=span(2.4);x=.51*hiss(t,31,142)*np.exp(-2.8*t)+.24*hiss(t,300,3900)*np.exp(-7*t)
 send(at,a*x,0,.48);drums(at,a,36)
def rush(at,d,a,pan=0):
 t=span(d);x=hiss(t,165,1700)*.62+hiss(t,40,155)*.69+hiss(t,1350,7800)*.22
 send(at,a*x*np.sin(t/d*np.pi)**3,pan,.24)
def fire(at):
 t=span(.5);z=np.sin(tau*(63*t+3*(1-np.exp(-63*t))))
 x=(.52*z+.42*hiss(t,130,975))*np.exp(-16*t)+.45*hiss(t,1400,11300)*np.exp(-42*t)+.15*np.sin(92*(1-np.exp(-97*t)))*np.exp(-32*t)
 send(at,x,rng.uniform(-.22,.22),.26)
def enemy(at,pan):
 t=span(.57)
 send(at,.31*np.sin(tau*(61*t+90*(1-np.exp(-3.4*t)))+np.sin(t*552)*1.6)*np.exp(-6*t),pan,.34)
 rush(at+.27,.36,.23,-pan)
for p in [-.83,.83]:
 t=span(32)
 send(0,(.036*hiss(t,63,545)+.01*hiss(t,510,1600))*(.65+.32*np.cos(t*1.21+p)),p,.02)
for at,d,key,ch in [(0,5.8,36.71,[2,3,4,6,9]),(5,3.4,29.135,[2,3,4,5,9]),(8,3.4,36.71,[2,3,4,6,9]),(11,3.2,32.7,[2,3,4,6,9]),(14,4.25,36.71,[2,3,4,6]),(18,2.3,29.135,[2,3,4,5]),(20,2.22,32.7,[2,3,4,6]),(22,2.5,41.2,[2,3,4,6]),(24,2.22,43.65,[2,3,4,6,9]),(27,5,36.71,[2,3,4,6,9])]:
 note(at,key,d,.22,0,4,.16,1)
 for p in [-.66,.66]:
  for j,k in enumerate(ch):
   note(at,key*k*(1+.0035*p),d,.094/(j+1)**.53,p,6,.5,.83,.42)
for at in [1,2.5,4,5,6,7,7.5,27,28.5]:
 note(at,587.33,.12,.079,-.4,1,.012,.05,.64)
 note(at+.16,880,.1,.048,.5,1,.009,.05,.49)
for at in [5,5.14,5.26,5.55,6.51,7.67]:
 t=span(.12);send(at,hiss(t,2100,6300)*.058*np.exp(-14*t),-.23)
for at in [4.36,7.22,10.4,13.38,17.5,19.47,23.49,26.27]:rush(at,1.01,.192)
for at in [.35,5,8,11,14,18,20,24,27]:boom(at,.81)
for j in range(72):
 at=8+j*.25
 if 18<=at<20:continue
 key=36.71 if at<11 or 14<=at<18 else 32.7 if at<22 else 41.2 if at<24 else 43.65
 note(at,key*[4,3,6,3,4,3,8,6][j%8],.22,.134,(-1)**j*.28,6,.015,.18)
 if j%4 in (0,3) or (j%2==0 and at>11):drums(at,.61 if j%4==0 else .39)
 if j%4==2:
  t=span(.47);send(at,.17*hiss(t,300,5800)*np.exp(-11*t),.16,.47)
 if at>=11:
  t=span(.1);send(at+.125,.045*hiss(t,6700,13500)*np.exp(-31*t),(-1)**j*.52)
for at,d in [(8,3),(18,2),(24,1.87)]:
 t=span(d);motor=(np.sin(tau*(97*t+19*t*t/d))+.55*np.sin(tau*(196*t+38*t*t/d))+.6*hiss(t,170,620))*(.66+.34*np.sin(t*105))
 send(at,motor*(.07+.21*t/d)*np.minimum(1,(d-t)*13),-.28,.22)
for j in range(10):drums(11+j*.29,.23,92)
for start,frames,hits in [(14,[14,17,20,25,28,31,56,59,62,70,73,76],[31,76]),(20,[9,12,15,21,24,27,30,51,54,57,60,69,72,75],[30,75]),(24,[2,5,8,11,14,17,27,30,33,36,39,42,45],[45])]:
 for f in frames:fire(start+f/24)
 for f in hits:
  at=start+f/24;boom(at,1.3)
  for j in range(11):note(at+rng.uniform(0,.33),rng.uniform(1500,5500),.11,.043,rng.uniform(-.85,.85),1,.001,.1)
for i,at in enumerate([14.08,15.58,18.87,19.25,20.16,21.72,24.42,24.98]):enemy(at,(-1)**i*.61)
# Rain moving through the stereo field, filtered gusts and rolling thunder.
for side in [-1,1]:
 t=span(32)
 raindrops=hiss(t,1350,9000)*.028+hiss(t,290,2600)*.033
 send(0,raindrops*(.85+.19*np.sin(.87*t+side)+.13*np.sin(t*2.94)),side,.02)
 for j in range(260):
  at=rng.uniform(0,31.9);f=rng.uniform(830,4300)
  t=span(.06);send(at,rng.uniform(.011,.045)*np.sin(tau*(f*t+3200*t*t))*np.exp(-109*t),side,.12)
for t0 in [3.58,7.49,10.66,17.61,24.24,25.95]:
 t=span(3.8);x=hiss(t,29,194)*(.84+.15*np.sin(t*18))+.35*hiss(t,210,1340)*np.exp(-4.8*t)
 send(t0,.29*x*np.minimum(1,27*t)*np.exp(-1.03*t),-.34,.43)
 send(t0+.17,.23*x*np.minimum(1,17*t)*np.exp(-1.35*t),.56,.48)
for i,f in enumerate([293.66,220,196,146.83]):
 note(27+.47*i,f,3.4,.101,(-1)**i*.29,4,.054,2.4,.47)
for ch in range(2):
 t=span(1.85);ir=hiss(t,130,4500)*np.exp(-3.5*t)*np.minimum(1,t*41)
 out[:,ch]+=fftconvolve(wet[:,ch],ir/np.linalg.norm(ir))[:N]
t=span(32);out*=np.minimum(1,t[:,None]*2)*np.minimum(1,(32-t[:,None])*.83)
out=.92*np.tanh(out*1.04)
print('stereo RMS dB',20*np.log10(np.std(out)))
write('mix.wav',S,(out*32767).astype(np.int16))
