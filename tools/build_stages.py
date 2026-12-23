# Stage backdrops from the owner's pictures: Real-ESRGAN x4 (tools: spandrel + RealESRGAN_x4plus), blended 18% with the original, then colour versions. Writes a/st/<name>.webp and _s thumbnails.
import numpy as np,os,sys
from PIL import Image,ImageFilter
IN='/home/user/bg/in/';UP='/home/user/bg/up/';OUT='/home/user/bg/st/';os.makedirs(OUT,exist_ok=True)
def L(p):return Image.open(p).convert('RGB')
def base(n,crop=None):
    o=L(IN+n+'.jpeg' if os.path.exists(IN+n+'.jpeg') else IN+n+'.jpg')
    if crop:o=o.crop(crop(o))
    u=UP+n+'.png'
    H=1920;W=round(o.width*H/o.height)
    if os.path.exists(u):
        e=L(u)
        if crop:e=e.crop(tuple(round(v*e.width/L(IN+n+'.jpeg').width) for v in crop(L(IN+n+'.jpeg'))))
        e=e.resize((W,H),Image.LANCZOS);l=o.resize((W,H),Image.LANCZOS)
        return Image.blend(e,l,.18)
    im=o.resize((W,H),Image.LANCZOS) if o.height!=H else o
    return im.filter(ImageFilter.UnsharpMask(1.2,40,2)) if o.height<H else im
def hsv(im):return np.asarray(im.convert('HSV')).astype(np.float32)
def fromhsv(a):return Image.fromarray(np.clip(a,0,255).astype(np.uint8),'HSV').convert('RGB')
def recolor(im,lo,hi,to,sat=1.,val=1.,smin=18):
    a=hsv(im);h=a[...,0];m=((h>=lo)|(h<=hi) if lo>hi else (h>=lo)&(h<=hi))&(a[...,1]>smin)
    mk=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3));w=np.asarray(mk).astype(np.float32)/255
    b=a.copy();b[...,0]=to;b[...,1]=a[...,1]*sat;b[...,2]=a[...,2]*val
    out=fromhsv(b);return Image.composite(out,im,mk)
def tint(im,c,k):
    g=np.asarray(im.convert('L')).astype(np.float32)/255;t=np.stack([g*c[0],g*c[1],g*c[2]],-1)*255
    return Image.blend(im,Image.fromarray(np.clip(t,0,255).astype(np.uint8)),k)
S={}
S['green']=base('video_green');S['blue']=recolor(S['green'],80,140,150,1.05,1.0,8)
S['stone']=base('IMG_7369');S['amber']=tint(S['stone'],(1.12,.86,.52),.62)
S['smoke']=base('IMG_7368');S['goldsmoke']=tint(S['smoke'],(1.1,.88,.58),.55)
S['runway']=base('IMG_7363');S['hall']=base('IMG_7364')
S['halo']=base('IMG_7367',crop=lambda o:(0,0,o.width,round(o.height*.955)))
S['softbox']=base('IMG_7374');S['beige']=base('IMG_7372');S['sun']=base('IMG_7370');S['garden']=base('IMG_7371')
S['curtain']=base('IMG_7365');S['royal']=recolor(S['curtain'],200,20,160,1.9,.46,10);S['goldcurtain']=recolor(S['curtain'],200,20,26,1.45,.82,10)
S['arch']=base('IMG_7366');S['goldarch']=recolor(S['arch'],200,20,26,1.25,.9,12)
only=sys.argv[1:]
for k,im in S.items():
    if only and k not in only:continue
    im.save(OUT+k+'.webp','WEBP',quality=80,method=5)
    t=im.copy();tw,th=96,144;s=max(tw/t.width,th/t.height);t=t.resize((round(t.width*s),round(t.height*s)),Image.LANCZOS);x=(t.width-tw)//2;t=t.crop((x,0,x+tw,th));t.save(OUT+k+'_s.webp','WEBP',quality=72)
    print(k,im.size,os.path.getsize(OUT+k+'.webp')//1024,'KB')
