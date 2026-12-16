"""Add a two-line headline to a 16:9 thumbnail in the channel style.

Alfa Slab One, ink navy / tomato / mustard / cream, torn-paper scraps:
a small mustard scrap with the first word and an arrow, a big tomato scrap with the second.
Usage: python3 tools/wtayw/thumbnail_headline.py IMAGE "SAND" "GLASS?" OUT.jpg
A landscape image gives a 1920x1080 JPEG (YouTube): text bottom-left, clear of the duration badge.
A portrait image gives a 1080x1350 JPEG (Facebook feed, 4:5): text centred along the bottom.
A tall image (9:16) gives a 1080x1920 JPEG (Instagram Reels cover): text centred, ending inside
the middle 3:4 band that the profile grid shows (y 240-1680 at 1080x1920).
"""
import os, sys, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts')+'/'
NAVY,TOM,MUS,CREAM=(31,42,68),(229,83,61),(242,179,61),(246,235,217)
src=Image.open(sys.argv[1]).convert('RGB')
PORTRAIT=src.height>src.width
TALL=src.height>src.width*1.5
W,H,OUT_SIZE=(2160,3840,(1080,1920)) if TALL else (2160,2700,(1080,1350)) if PORTRAIT else (3840,2160,(1920,1080))
bg=src.resize((W,H),Image.LANCZOS).convert('RGBA')
TOP, BOTTOM, out = sys.argv[2], sys.argv[3], sys.argv[4]
slab=lambda s: ImageFont.truetype(F+'AlfaSlabOne.ttf',s)

def torn(w,h,fill,seed,jag=18,step=34):
    r=random.Random(seed)
    pts=[(x,r.randint(0,jag)) for x in range(0,w+1,step)]+[(w-r.randint(0,jag),y) for y in range(0,h+1,step)]
    pts+=[(x,h-r.randint(0,jag)) for x in range(w,-1,-step)]+[(r.randint(0,jag),y) for y in range(h,-1,-step)]
    im=Image.new('RGBA',(w,h),(0,0,0,0)); ImageDraw.Draw(im).polygon(pts,fill=fill); return im

def word(text,size,fill,stroke=NAVY,sw=None,shadow=True):
    f=slab(size); sw=sw or int(size*0.09)
    l,t,r,b=f.getbbox(text,stroke_width=sw)
    pad=int(size*0.25)
    im=Image.new('RGBA',(r-l+pad*2,b-t+pad*2),(0,0,0,0))
    d=ImageDraw.Draw(im)
    if shadow:
        sh=Image.new('RGBA',im.size,(0,0,0,0))
        ImageDraw.Draw(sh).text((pad-l+int(size*.05),pad-t+int(size*.07)),text,font=f,fill=(15,18,30,200),stroke_width=sw,stroke_fill=(15,18,30,200))
        im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(size*0.02)))
    d.text((pad-l,pad-t),text,font=f,fill=fill,stroke_width=sw,stroke_fill=stroke)
    return im

def shadowed(im,off=(18,24),blur=16,a=120):
    p=blur*3; o=Image.new('RGBA',(im.width+p*2+off[0],im.height+p*2+off[1]),(0,0,0,0))
    s=Image.new('RGBA',im.size,(10,12,25,0)); s.putalpha(im.getchannel('A').point(lambda v:v*a//255))
    o.alpha_composite(s,(p+off[0],p+off[1])); o=o.filter(ImageFilter.GaussianBlur(blur)); o.alpha_composite(im,(p,p)); return o

def arrow(w,h,fill):
    im=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(im)
    sh=int(h*.36); hw=int(w*.42)
    poly=[(0,h//2-sh//2),(w-hw,h//2-sh//2),(w-hw,0),(w,h//2),(w-hw,h),(w-hw,h//2+sh//2),(0,h//2+sh//2)]
    d.polygon(poly,fill=NAVY+(255,))
    inset=[(16,h//2-sh//2+16),(w-hw+16,h//2-sh//2+16),(w-hw+16,46),(w-40,h//2),(w-hw+16,h-46),(w-hw+16,h//2+sh//2-16),(16,h//2+sh//2-16)]
    d.polygon(inset,fill=fill+(255,)); return im

def fit(text,maxw,fill,stroke=NAVY):
    s=600
    while True:
        im=word(text,s,fill,stroke)
        if im.width<=maxw: return im,s
        s-=10
g,gs=fit(BOTTOM,int(W*0.84) if PORTRAIT else 1900,CREAM)
sc2=torn(g.width+40,int(g.height*0.86),TOM+(255,),9,jag=22)
sc2.alpha_composite(g,(20,int(-g.height*0.07)))
sc2=shadowed(sc2.rotate(-3,expand=True,resample=Image.BICUBIC))
s1=word(TOP,int(gs*0.72),NAVY,stroke=MUS,sw=3,shadow=False)
sc1=torn(s1.width+60,int(s1.height*0.82),MUS+(255,),5,jag=18)
sc1.alpha_composite(s1,(30,int(-s1.height*0.08)))
sc1=shadowed(sc1.rotate(4,expand=True,resample=Image.BICUBIC))
y2=(int(H*0.865)-sc2.height) if TALL else H-sc2.height-(90 if PORTRAIT else 10)
y1=y2-sc1.height+150
x2=(W-sc2.width)//2 if PORTRAIT else 40
x1=x2+110
bg.alpha_composite(sc1,(x1,y1))
a=shadowed(arrow(520,300,MUS).rotate(35 if PORTRAIT else -12,expand=True,resample=Image.BICUBIC))
bg.alpha_composite(a,(x1+sc1.width-60,y1+(sc1.height-a.height)//2+30))
bg.alpha_composite(sc2,(x2,y2))
bg.convert('RGB').resize(OUT_SIZE,Image.LANCZOS).save(out,quality=92,optimize=True)
