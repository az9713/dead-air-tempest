"""Compose a 24 fps scope edit from UE screenshots. Source PNGs remain untouched."""
import subprocess as sp,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont

root=Path(__file__).resolve().parents[1]
work=root/'Saved'/'Edit'
work.mkdir(parents=True,exist_ok=True)
def card(file,lines,marks):
    im=Image.new('RGBA',(1920,1080))
    d=ImageDraw.Draw(im)
    for xy in marks:d.rectangle(xy,fill='#efae67')
    for text,x,y,size,spacing,font,color,center in lines:
        face=ImageFont.truetype('C:/Windows/Fonts/'+font+'.ttf',size)
        if center:x-=(sum(face.getlength(c) for c in text)+(len(text)-1)*spacing)/2
        for c in text:
            d.text((x,y),c,font=face,anchor='ls',fill=color,stroke_width=1,stroke_fill='#00000045')
            x+=face.getlength(c)+spacing
    im.save(work/file)
white='#f0f1ec'
amber='#ffba72'
card('place.png',[('R E L A Y   0 7',133,797,50,1,'bahnschrift',white,False),('KALAHARI   /   19:17 LOCAL',136,846,22,4,'consola',amber,False)],[(136,712,197,718)])
card('signal.png',[('SIGNAL LOST',1415,355,43,6,'bahnschrift',white,True),('99.7  MHz   /   NO RESPONSE',1415,402,19,2,'consola',amber,True)],[(1390,300,1440,304)])
card('title.png',[('DEAD AIR',960,532,209,13,'impact',white,True),('TEMPEST',960,638,57,29,'bahnschrift',amber,True),('HOLD THE RELAY     /     UNREAL ENGINE 5',960,758,21,5,'consola',white,True)],[(520,615,687,618),(1233,615,1400,618)])
src=root/'Saved'/'Capture'
for i in range(768):
    with Image.open(src/f'frame{i:04}.png') as frame:
        assert frame.size==(1920,1080),i
base=['ffmpeg','-hide_banner','-loglevel','error','-y','-filter_complex_threads','3','-threads','4','-framerate','24','-i',str(src/'frame%04d.png')]
for name in ('place','signal','title'):base+=['-loop','1','-framerate','24','-i',str(work/(name+'.png'))]
filters="""[0:v]eq=contrast=1.06:saturation=1.14:brightness=0.008,format=gbrp,split[scene][hi];
[hi]lutrgb=r='max(0,val-170)*2.8':g='max(0,val-184)*2.8':b='max(0,val-180)*2.8',gblur=sigma=28:sigmaV=3[glow];
[scene][glow]blend=all_mode=screen:all_opacity=0.42,format=yuv420p,drawbox=x=0:y=0:w=iw:h=138:color=black:t=fill,drawbox=x=0:y=942:w=iw:h=138:color=black:t=fill,drawbox=x=0:y=138:w=iw:h=804:color=black@0.66:t=fill:enable='gte(t,27)'[shot];
[1:v]format=rgba,fade=in:st=0.5:d=0.4:alpha=1,fade=out:st=2.73:d=0.32:alpha=1[a];
[2:v]format=rgba,fade=in:st=5.27:d=0.35:alpha=1,fade=out:st=7.5:d=0.35:alpha=1[b];
[3:v]format=rgba,fade=in:st=27.01:d=0.6:alpha=1[c];
[shot][a]overlay=shortest=1[x];[x][b]overlay=shortest=1[y];[y][c]overlay=shortest=1,fade=in:d=0.57,fade=out:st=26.62:d=0.37:enable='lt(t,27)',fade=out:st=30.9:d=1.08,format=yuv420p[film]"""
out=work/'Tempest-UE5-1080p.mp4'
args=base+['-i',str(work/'storm.wav'),'-filter_complex',filters,'-map','[film]','-map','4:a','-c:v','libx264','-preset','veryfast','-threads','5','-crf','18','-pix_fmt','yuv420p','-af','loudnorm=I=-14:TP=-1.7:LRA=11','-ar','48000','-c:a','aac','-b:a','224k','-t','32','-movflags','+faststart','-metadata','title=Dead Air / Tempest - Unreal Engine 5',str(out)]
sp.run(args,check=True)
streams=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(out)]))['streams']
v,a=streams
assert int(v['nb_frames'])==768 and v['width']==1920 and v['height']==1080 and a['channels']==2
assert all(abs(float(s['duration'])-32)<.01 for s in streams)
sp.run(['ffmpeg','-v','error','-xerror','-i',str(out),'-f','null','-'],check=True)
probe=sp.check_output(['ffmpeg','-v','error','-ss','29','-i',str(out),'-frames:v','1','-vf','scale=320:180,format=gray','-f','rawvideo','-'])
assert sum(x>160 for x in probe)>200,'Missing end title'
print(out,out.stat().st_size,'bytes, full decode passed')
