from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,base64,subprocess,time
movie='render' in sys.argv
W,H=(2560,1440) if movie else (1152,648)
with sync_playwright() as pl:
 b=pl.chromium.launch(channel='chromium',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-gpu-watchdog'])
 p=b.new_page(viewport={'width':W,'height':H})
 p.on('pageerror',lambda e: print(e.stack,flush=True))
 p.on('console',lambda m: print(m.text[:2400],flush=True))
 p.goto(Path('Dead Air - Tempest.html').resolve().as_uri()+'?film',timeout=240000)
 p.wait_for_function('window.done===true',timeout=240000)
 t=time.time()
 if movie:
  out=subprocess.Popen('ffmpeg -loglevel error -y -f image2pipe -framerate 24 -vcodec mjpeg -i - -an -pix_fmt yuv420p -c:v libx264 -vf scale=out_range=tv,format=yuv420p -color_range tv -threads 5 -preset veryfast -crf 16 silent.mp4'.split(),stdin=subprocess.PIPE)
 for i in range(24*32) if movie else [float(v) for v in sys.argv[1:]]:
  data=p.evaluate('t=>frame(t)',i/24 if movie else i)
  jpg=base64.b64decode(data.split(',')[1])
  if movie:
   out.stdin.write(jpg)
   if i in (27,97,164,250,260,303,368,437,462,519,626,634,704): Path('still%d.jpg'%i).write_bytes(jpg)
  else:Path('view%g.jpg'%i).write_bytes(jpg)
  if not movie or i%24==0:print(i,round(time.time()-t,2),flush=True)
 if movie:out.stdin.close();assert out.wait()==0
 b.close()

