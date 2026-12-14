from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess
subprocess.run(['node','build.cjs','qa'],check=True)
with sync_playwright() as pl:
 b=pl.chromium.launch(channel='chromium',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11'])
 p=b.new_page(viewport={'width':980,'height':552})
 p.on('pageerror',lambda e:print(e.stack))
 p.goto(Path('instrumented.html').resolve().as_uri(),timeout=150000)
 p.wait_for_function('window.done',timeout=150000)
 print(p.evaluate('verifyCombat()'),flush=True)
 p.wait_for_timeout(300)
 p.screenshot(path='victory.jpg')
 b.close()
Path('instrumented.html').unlink()
