import sys, os
from PIL import Image, ImageDraw
names=sys.argv[2:]; out=sys.argv[1]; D=os.path.join(os.path.dirname(__file__),'raw')
cw,ch=300,360; cols=min(6,len(names)); rows=(len(names)+cols-1)//cols
S=Image.new('RGB',(cw*cols,ch*rows),(246,235,217)); dr=ImageDraw.Draw(S)
for i,n in enumerate(names):
    im=Image.open(os.path.join(D,n+'.png')).convert('RGBA'); im.thumbnail((cw-20,ch-40))
    x=(i%cols)*cw+(cw-im.width)//2; y=(i//cols)*ch+10
    S.paste(im,(x,y),im); dr.text(((i%cols)*cw+10,(i//cols)*ch+ch-24),n,fill=(31,42,68))
S.save(out,quality=88)
