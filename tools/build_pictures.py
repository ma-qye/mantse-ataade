# pictures from the upscaled originals: silk backdrops, looks, scenes, cloth photos
import cv2,numpy as np,glob,os,sys
from PIL import Image
U='/home/claude/up/out/';A='/home/claude/mantse-ataade/a/'
O={os.path.basename(p):p for p in glob.glob('/home/claude/in/ast/**/*.*',recursive=True)}
def src(i):
    p=[v for k,v in O.items() if str(i) in k][0];return cv2.imread(p)
def load(i):
    u=cv2.imread(f'{U}{i}.png')
    if u is None:return None
    o=cv2.resize(src(i),(u.shape[1],u.shape[0]),interpolation=cv2.INTER_CUBIC);return cv2.addWeighted(u,.72,o,.28,0)
def grade(im,con=.10,vig=.0,sat=1.04):
    x=np.arange(256)/255;y=np.clip(x+con*np.sin((x-.5)*2*np.pi)*.5*1.0*(.6),0,1);im=cv2.LUT(im,(y*255).astype(np.uint8))
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);h[:,:,1]=cv2.LUT(h[:,:,1],np.clip(np.arange(256)*sat,0,255).astype(np.uint8));im=cv2.cvtColor(h,cv2.COLOR_HSV2BGR)
    if vig:
        H,W=im.shape[:2];Y,X=np.mgrid[0:H//4,0:W//4];d=((X/(W/4)-.5)**2*1.2+(Y/(H/4)-.46)**2);m=np.clip(1-vig*np.clip(d-.08,0,1)*2.2,0,1);m=cv2.resize((m*255).astype(np.uint8),(W,H));im=cv2.multiply(im,cv2.merge([m]*3),scale=1/255)
    return im
def save(im,p,w,q=82):
    h=round(im.shape[0]*w/im.shape[1]);im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA);Image.fromarray(im[:,:,::-1]).save(A+p,'WEBP',quality=q,method=5);print(p,w,h,os.path.getsize(A+p)//1024,'KB')
E_=dict(kentegown=970357074,boubou=102903580,bridal=196045361,fugu=360380959,kentesuit=433478947,monochrome=519580249,offshoulder=54526869,cream=765809845,midnight=83127415,tunic=864102716,kaba=904202289,threepiece=96653677,atelier=622176581,dressform=642903582,machine=285700934)
SC=dict(arches=108665425,teal=5055194,courtyard=620419317,photostudio=695576302)
C=dict(satin=582822323,velvet=825543053,wax=1053616757,kente=304073278,brocade=83652699,lace=612327704,denim=566393754,linen=580387447,voile=274849906,leather=861164984)
miss=[]
only=sys.argv[1:]
def want(n):return not only or n in only
if want('silk'):
    s=load(C['satin']);g=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY);g=cv2.createCLAHE(1.6,(4,4)).apply(g);g=cv2.normalize(g,None,0,255,cv2.NORM_MINMAX)
    def ramp(st):
        t=np.array([a for a,_ in st])*255;L=np.zeros((256,1,3),np.uint8)
        for k in range(3):L[:,0,k]=np.interp(np.arange(256),t,[c[2-k] for _,c in st])
        return L
    dk=cv2.LUT(cv2.merge([g]*3),ramp([(0,(3,12,16)),(.35,(7,28,36)),(.62,(14,50,61)),(.85,(38,92,102)),(1,(122,160,158))]))
    lt=cv2.addWeighted(cv2.LUT(cv2.merge([g]*3),ramp([(0,(160,136,106)),(.4,(208,190,164)),(.75,(238,228,211)),(1,(255,252,245))])),.62,s,.38,6)
    save(grade(dk,.05,.28),'e/silk_d.webp',1200,84);save(lt,'e/silk_l.webp',1200,84)
for n,i in {**E_,**SC}.items():
    if not want(n):continue
    im=load(i)
    if im is None:miss.append(n);continue
    save(grade(im,.10,.30 if n in SC else .16),f'e/{n}.webp',1200 if n not in('atelier','dressform','machine') else 1100,82)
    if os.path.exists(A+f'e/{n}_s.webp'):save(grade(im,.10,.16),f'e/{n}_s.webp',420,80)
for n,i in C.items():
    if not want(n):continue
    im=load(i)
    if im is None:miss.append(n);continue
    h,w=im.shape[:2];im=im[(h-w)//2:(h+w)//2];save(grade(im,.12,0,1.05),f'c/{n}_p.webp',560,82)
print('MISSING',miss)
