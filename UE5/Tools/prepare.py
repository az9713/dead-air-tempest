from pathlib import Path
from PIL import Image, ImageOps
import hashlib,json
root=Path(__file__).resolve().parents[1]
out=root/'Saved'/'Maps'
out.mkdir(exist_ok=True,parents=True)
art=root.parent/'art'
for name,(_,_,sha) in json.loads((art/'sources.json').read_text()).items():
    f=art/name
    assert hashlib.sha256(f.read_bytes()).hexdigest()==sha
    im=Image.open(f).convert('RGB')
    im.thumbnail((4096,2048) if f.stem=='storm' else (2048,2048), Image.Resampling.LANCZOS)
    if f.stem.endswith('N'):
        r,g,b=im.split()
        im=Image.merge('RGB',(r,ImageOps.invert(g),b))
    im.save(out/(f.stem+'.png'),compress_level=1)
