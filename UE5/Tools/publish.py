"""Make a compact 1080p copy for the repository, with an independent decode check."""
from pathlib import Path
import subprocess as sp
import tempfile,json
root=Path(__file__).resolve().parents[1]
src=root/'Saved/Edit/Tempest-UE5-1080p.mp4'
out=root.parent/'media/tempest-ue5-1080p.mp4'
with tempfile.TemporaryDirectory() as tmp:
    args=['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-i',str(src),'-pix_fmt','yuv420p','-c:v','libx264','-preset','medium','-threads','6','-b:v','5800k','-passlogfile',tmp+'/film']
    sp.run(args+['-pass','1','-an','-f','null','-'],check=True)
    sp.run(args+['-pass','2','-c:a','copy','-movflags','+faststart',str(out)],check=True)
v,a=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(out)]))['streams']
assert (v['width'],v['height'],v['nb_frames'],a['channels'])==(1920,1080,'768',2)
assert abs(float(v['duration'])-32)<.01 and abs(float(a['duration'])-32)<.01
sp.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(out),'-f','null','-'],check=True)
print(out,out.stat().st_size)
