# a plain limewashed studio wall with one soft pool of light, curving into the floor
import cv2,numpy as np
from PIL import Image
H,W=1800,1200;g=np.random.default_rng(4)
def cloud(sx,sy,seed):
    n=np.random.default_rng(seed).random((H//sy+3,W//sx+3),np.float32);return cv2.GaussianBlur(cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC),(0,0),max(3,min(sx,sy)/5))-.5
wall=cloud(300,240,1)*.5+cloud(110,70,2)*.35+cloud(36,22,3)*.16
Y,X=np.mgrid[0:H,0:W].astype(np.float32);u=(X/W-.5);v=Y/H
pool=np.exp(-((u/.42)**2+((v-.27)/.30)**2)*.9);hz=1/(1+np.exp(-(v-.475)/.022));floor=np.exp(-((u/.5)**2+((v-.56)/.10)**2));
def make(name,lo,hi,fl,tex,q):
    L=np.clip(.30+.70*pool,0,1)*(1-hz)+np.clip(.34+.5*floor-.25*np.clip(v-.6,0,1),0,1)*hz;L=np.clip(L+wall*tex*(1-.75*hz)+(g.random((H,W),np.float32)-.5)*.012,0,1)[...,None]
    lo,hi,fl=[np.array(c,np.float32) for c in(lo,hi,fl)];a=lo+(hi-lo)*L;a=a*(1-.35*hz[...,None])+(lo+(fl-lo)*L)*(.35*hz[...,None])
    Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'/home/claude/mantse-ataade/a/e/{name}.webp',quality=96,method=5)
make('wall_l',(176,166,152),(240,234,224),(226,217,203),.20,86)
make('wall_d',(9,20,25),(52,84,92),(40,64,70),.22,86)
