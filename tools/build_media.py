"""Turns the photographs in the asset folder into the pictures, cloth tiles, drawings and films the app loads.
usage: build_media.py <folder with the original files>"""
import cv2,numpy as np,glob,os,sys,subprocess
A=sys.argv[1]+'/';O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../a/');only=sys.argv[2:] or['cloth','look','flat','film']
for d in('c','e','d','v'):os.makedirs(O+d,exist_ok=True)
rd=lambda i:cv2.imread(glob.glob(A+i+'_*.JPG')[0]);wr=lambda p,im,q=80:cv2.imwrite(O+p,im,[cv2.IMWRITE_WEBP_QUALITY,q])
def level(im,s,keep=0):
    """take out the light and shade of the photograph so the 3D studio can put its own back"""
    f=im.astype('f4');L=f.mean(-1,keepdims=True);b=cv2.GaussianBlur(L,(0,0),s)[...,None];return f*(L.mean()/np.maximum(b,8))**(1-keep)
def tile(f,n=512):
    f=cv2.resize(f,(n,n),interpolation=cv2.INTER_AREA);f=np.concatenate([f,f[:,::-1]],1);return np.concatenate([f,f[::-1]],0).clip(0,255).astype('u1')
def turn(im,a,z=1):h,w=im.shape[:2];return cv2.warpAffine(im,cv2.getRotationMatrix2D((w/2,h/2),a,z),(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
if'cloth'in only:
    C={'wax':('1053616757',(60,430,560,560),50,0,.15),'kente':('304073278',(120,420,480,480),60,-17,.1),'denim':('566393754',(150,420,420,420),40,0,.0),'linen':('580387447',(70,80,260,260),30,0,.0),'lace':('612327704',(30,40,330,330),40,0,.05),'brocade':('83652699',(20,40,560,560),45,0,.1)}
    for k,(i,(x,y,w,h),s,a,kp) in C.items():
        im=rd(i);wr(f'c/{k}_p.webp',cv2.resize(im[300:1056],(420,420),interpolation=cv2.INTER_AREA),78);im=turn(im,a) if a else im;wr(f'c/{k}.webp',tile(level(im[y:y+h,x:x+w],s,kp)),82)
    rng=np.random.default_rng(4)
    for k,i,col,st in(('satin','582822323',None,3),('velvet','825543053',None,7),('voile','274849906',None,5)):
        im=rd(i);wr(f'c/{k}_p.webp',cv2.resize(im[300:1056],(420,420),interpolation=cv2.INTER_AREA),78);c=np.percentile(im[:,380:].reshape(-1,3) if k=='voile' else im.reshape(-1,3),62 if k!='velvet' else 72,axis=0);n=rng.normal(0,1,(256,256));n=(cv2.blur(n,(1,5))+cv2.blur(n,(5,1)))*2;wr(f'c/{k}.webp',tile(c+(n*st)[...,None],256),84)
if'look'in only:
    E={'boubou':'102903580','bridal':'196045361','fugu':'360380959','kentesuit':'433478947','monochrome':'519580249','offshoulder':'54526869','cream':'765809845','midnight':'83127415','tunic':'864102716','kaba':'904202289','threepiece':'96653677','kentegown':'970357074','arches':'108665425','teal':'5055194','courtyard':'620419317','photostudio':'695576302','atelier':'622176581','dressform':'642903582','machine':'285700934','leather':'861164984','accessories':'984449047'}
    for n,i in E.items():im=rd(i);wr(f'e/{n}.webp',im,79);wr(f'e/{n}_s.webp',cv2.resize(im,(378,672),interpolation=cv2.INTER_AREA),74)
    wr('e/views.webp',cv2.resize(rd('189032113'),(500,889),interpolation=cv2.INTER_AREA),76);wr('e/turnaround.webp',rd('42233970')[420:1010],78)
def cells(im,boxes,n):
    H,W=im.shape[:2]
    for nm,(x0,y0,x1,y1) in boxes.items():
        c=im[int(y0*H):int(y1*H),int(x0*W):int(x1*W)];g=c.min(-1)<200;ys,xs=np.where(g);c=c[max(0,ys.min()-6):ys.max()+7,max(0,xs.min()-6):xs.max()+7];h,w=c.shape[:2];s=max(h,w);q=np.full((s,s,3),255,'u1');q[(s-h)//2:(s-h)//2+h,(s-w)//2:(s-w)//2+w]=c;q=cv2.resize(q,(360,360),interpolation=cv2.INTER_AREA if s>360 else cv2.INTER_CUBIC)
        a=(255-q.min(-1).astype(int)).clip(0,255);o=np.zeros((360,360,4),'u1');o[...,:3]=(68,52,15);o[...,3]=a;wr(f'd/{n}_{nm}.webp',o,80)
if'flat'in only:
    g=lambda c,r,names,x0=0,x1=1,y0=0,y1=1:{k:(x0+(x1-x0)*(i%c)/c,y0+(y1-y0)*(i//c)/r,x0+(x1-x0)*(i%c+1)/c,y0+(y1-y0)*(i//c+1)/r) for i,k in enumerate(names)}
    cells(rd('309753338'),g(2,4,['round','v','square','sweet','boat','cowl','halter','one'],y0=.045,y1=.96),'n')
    S=g(2,3,['long','puff','bishop','bell','cap','raglan'],y0=.04,y1=.74);S['batwing']=(.2,.745,.9,.96);cells(rd('386565537'),S,'s')
    cells(rd('658389644'),g(2,4,['pencil','tulip','aline','flare','pleat','gather','wrap','mermaid'],y0=.03,y1=.985),'k')
    im=rd('728602349');D=g(3,4,['dart','pleat','gather','pintuck','princess','bound','piping','facing','lining','zip','button','buttonhole'],y0=.018,y1=.982,x0=.02,x1=.98);H,W=im.shape[:2];fr={}
    for k,(a,b,c,d) in D.items():m=.022;fr[k]=(a+m,b+m*.75,c-m,d-m*.75)
    cells(im,fr,'t')
if'film'in only:
    V={'abena':'218098453','yaw':'301232240','kofi':'11956698','adwoa':'817427415','akos':'679422046','mensah':'816678925','naa':'957265358','nii':'677016151','kwame':'635454166','kojo':'568400309','mei':'61569125','efua':'423594255'}
    for n,i in V.items():
        f=glob.glob(A+i+'_*.MP4')[0];subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-an','-vf','scale=540:-2','-c:v','libx264','-profile:v','main','-pix_fmt','yuv420p','-crf','27','-preset','slow','-movflags','+faststart',O+f'v/{n}.mp4'],check=True);subprocess.run(['ffmpeg','-v','error','-y','-ss','0.1','-i',f,'-frames:v','1','-vf','scale=360:-2','-quality','76',O+f'v/{n}.webp'],check=True)
