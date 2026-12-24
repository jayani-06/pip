# Paints every picture and saves it to public/art. Run: python3 art/render.py
import base64, os, sys
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); out=os.path.join(here,'../public/art'); os.makedirs(out,exist_ok=True)
JOBS={ # name: (w, h, code, quality)
 'willow':(420,680,"X.scale(.66,.66);willow(X)",.88),'fronds':(420,480,"X.scale(.66,.66);fronds(X)",.88),
 'bank':(440,170,"X.scale(.66,.66);X.translate(0,10);bank(X)",.88),'pond':(470,470,"X.scale(.66,.66);X.translate(0,185);pond(X)",.9),
 'waves':(1600,340,"X.scale(.667,.667);waves(X)",.8),'cloud':(420,130,"X.scale(.66,.66);cloud(X)",.8),
 'paper':(320,320,"paper(X,320)",.9),
 'crane':(640,780,"X.translate(300,410);crane(X)",.92),
 'bud':(240,220,"X.translate(120,150);lotus(X,0,{stem:60})",.92),'half':(240,220,"X.translate(120,150);lotus(X,.5,{stem:60})",.92),'bloom':(240,220,"X.translate(120,150);lotus(X,1,{stem:60})",.92),
 'pip-perch':(340,310,"X.translate(190,155);kuruvi(X)",.92),
 'pip-tilt':(440,340,"X.translate(190,175);X.rotate(.14);kuruvi(X,{pose:'tilt'});X.rotate(-.14);twig(X,176,-60,1.15,.1)",.92),
 'pip-happy':(420,420,"X.translate(220,240);kuruvi(X,{pose:'happy'})",.92),
 'pip-fly':(560,470,"X.translate(272,200);X.rotate(-.08);twig(X,-6,166,1.15,.06);kuruvi(X,{pose:'fly'})",.92),
 'pip-fly2':(560,470,"X.translate(272,200);X.rotate(-.08);twig(X,-6,166,1.15,.06);kuruvi(X,{pose:'fly',flap:.75})",.92),
}
for n,c,b,t in (('helped','96,158,132','#cfe9dc',-.35),('much','214,152,66','#fbe3b4',.1),('notme','132,114,184','#e0d9f3',.42)):
    JOBS['feather-'+n]=(260,300,f"X.translate(130,142);feather(X,'{c}','{b}',{t})",.92)
for t in ['day','dusk','night']:
    big=lambda f,h:f"const T=document.createElement('canvas');T.width=2400;T.height={h};{f}(T.getContext('2d'),'{t}');X.drawImage(T,0,0,1600,{h}/1.5)"
    JOBS['far-'+t]=(1600,374,big('far',560),.82); JOBS['near-'+t]=(1600,280,big('near',420),.82)
for k in ['duck','rabbit','fox','panda','cat','hedgehog']:
    JOBS[k]=(320,390,"X.translate(160,250);critter(X,'%s')"%k if k!='duck' else "X.translate(150,285);X.scale(1.1,1.1);duck(X)",.92)
for k in ['duck','rabbit','fox','panda','cat','hedgehog','crane','pip-perch']:
    w,h,c,q=JOBS[k]; JOBS[k+'-blink']=(w,h,'BLINK=true;'+c+';BLINK=false',q)
# The friend's side (friend.js): small things to try, faces for the buttons, and the three needs.
import re
src=open(here+'/friend.js').read()
def names(o): b=src[src.index('const %s = {'%o):]; return re.findall(r'^  (\w+)\(X\) \{',b[:b.index('\n};')],re.M)
for n in names('SCENE'): JOBS['try-'+n]=(640,480,'reseed(%d);SCENE.%s(X)'%(len(n)*31+ord(n[0]),n),.84)
for n in names('FACE'): JOBS['face-'+n]=(240,220,'reseed(%d);FACE.%s(X)'%(len(n)*17+ord(n[0]),n),.88)
for n in names('NEED'): JOBS['need-'+n]=(360,300,'reseed(%d);NEED.%s(X)'%(len(n)*13,n),.88)
only=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); g.on('pageerror',lambda e:print('ERR',e))
    g.set_content('<canvas id=c></canvas>')
    g.add_script_tag(content=open(here+'/brush.js').read()+open(here+'/figures.js').read()+src+';window.run=(w,h,c,q)=>{const C=document.createElement("canvas");C.width=w;C.height=h;const X=C.getContext("2d");eval(c);BLINK=false;if(c.includes("(X)")&&/SCENE|FACE|NEED/.test(c)){const e=w>500?18:9;X.globalCompositeOperation="destination-out";[[0,0,e,0],[w,0,w-e,0],[0,0,0,e],[0,h,0,h-e]].forEach(([a,b,d,f])=>{const g=X.createLinearGradient(a,b,d,f);g.addColorStop(0,"#000");g.addColorStop(1,"rgba(0,0,0,0)");X.fillStyle=g;X.fillRect(0,0,w,h)})}return C.toDataURL("image/webp",q)}')
    for n,(w,h,c,q) in JOBS.items():
        if only and not any(n==o or (o.endswith('-') and n.startswith(o)) for o in only): continue
        d=g.evaluate('([w,h,c,q])=>run(w,h,c,q)',[w,h,c,q]); open(f'{out}/{n}.webp','wb').write(base64.b64decode(d.split(',')[1]))
