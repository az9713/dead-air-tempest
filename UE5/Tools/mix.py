"""Build the film mix from the first edition's cue sheet and new storm layers."""
import os, runpy
from pathlib import Path
import numpy as np
from scipy.io.wavfile import read,write
from scipy.signal import butter,sosfilt

root=Path(__file__).resolve().parents[1]
work=root/'Saved'/'Edit'
work.mkdir(exist_ok=True,parents=True)
os.chdir(work)
runpy.run_path(str(root.parent/'score.py'))
sr,x=read('mix.wav')
assert x.shape==(32*48000,2)
x=x.astype(float)/32768
rand=np.random.default_rng(707)
def cue(at,duration,low,high,volume,pan,decay):
    start=round(sr*at)
    count=min(round(sr*duration),len(x)-start)
    t=np.arange(count)/sr
    band=butter(3,[low,high],btype='bandpass',output='sos',fs=sr)
    sound=sosfilt(band,rand.normal(size=count))
    sound/=np.std(sound)
    env=volume*np.minimum(1,t*94)*np.exp(-decay*t)
    x[start:start+count]+=np.outer(sound*env,np.sqrt([(1-pan)*.5,(1+pan)*.5]))
for at in (3.51,7.39,10.57,17.59,24.18,25.875):
    cue(at,3.2,30,82,.157,-.2,1.77)
    cue(at+.145,2.1,91,361,.104,.45,2.15)
for at in (3.12,8,10.86,18,19.76,24,25.875,27):
    cue(at-.21,.58,450,1950,.034,-.74,4.7)
    cue(at,.95,89,574,.054,.74,4)
for at in (5.12,5.19,5.62,6.38,7.1):
    cue(at,.17,2400,7800,.049,.13,31)
for side in (-1,1):
    cue(0,31.6,1900,10400,.016,side,.015)
t=np.arange(len(x))/sr
x*=np.clip(np.minimum(t*2,(32-t)*1.3),0,1)[:,None]
write('storm.wav',sr,(np.tanh(x*1.17)*31000).astype(np.int16))
