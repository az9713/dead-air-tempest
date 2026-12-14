import sys, threading, functools
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
if len(sys.argv)>1:
 url=sys.argv[1]
else:
 srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory='dist'))
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 url="http://127.0.0.1:%s/"%srv.server_port
with sync_playwright() as pl:
 b=pl.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11'])
 p=b.new_page(viewport=dict(width=1280,height=720))
 errors=[]; images=[]
 p.on('pageerror',lambda e:errors.append(e.stack))
 p.on('response',lambda res:images.append(res.status) if res.url.endswith('webp') else None)
 res=p.goto(url,timeout=90000)
 print(url,res.status,p.title(),flush=True)
 assert res.status==200 and p.title()=='DEAD AIR / TEMPEST'
 p.wait_for_function('window.done===true',timeout=100000)
 p.mouse.click(182,459)
 p.wait_for_function('document.pointerLockElement !== null',timeout=20000)
 p.wait_for_timeout(500)
 p.screenshot(path='hosted-game.jpg')
 print('WebGL initialized, locked mouse',len(images),'images',errors,flush=True)
 assert not errors and images==[200]*13
 b.close()
