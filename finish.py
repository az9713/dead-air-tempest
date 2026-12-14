from pathlib import Path
import json, subprocess as sp, time, sys
def probe(name):
 p=sp.run(['ffprobe','-v','error','-show_streams','-of','json',name],capture_output=True)
 if p.returncode:return []
 return json.loads(p.stdout)['streams']
def count(name):
 return int((probe(name) or [{}])[0].get('nb_frames','0'))
def run(*a):sp.run(['ffmpeg','-hide_banner','-loglevel','error','-y',*a],check=True)
name='Tempest - Official Trailer.mp4'
assert count('silent.mp4')==768
video=['-i','silent.mp4','-i','mix.wav','-map','0:v','-map','1:a','-c:v','copy']
run(*video,'-af','loudnorm=I=-14:LRA=11:TP=-1.7','-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart','-metadata','title=DEAD AIR | TEMPEST','-metadata','comment=Original in-engine cinematic trailer',name)
v,a=probe(name)
print([(s['codec_name'],s['duration'],s['nb_frames']) for s in (v,a)],v['width'],v['height'],v['pix_fmt'],a['channels'],flush=True)
assert count(name)==768 and v['width']==2560 and v['height']==1440 and v['pix_fmt']=='yuv420p' and abs(float(a['duration'])-32)<.05
run('-xerror','-i',name,'-f','null','-')
run('-i',name,'-vf','fps=1/2,scale=384:216,tile=4x4','-frames:v','1','-q:v','2','contact.jpg')
run('-ss','10.71','-i',name,'-frames:v','1','-q:v','2','Poster.jpg')
print('Full decode OK',Path(name).stat().st_size,flush=True)

