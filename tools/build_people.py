"""Builds a/p/*.wasm (one file per person), a/core.wasm + a/people.json and the skins in a/s/.
Source: MakeHuman base mesh, targets, hair and skins (CC0), from the ara3d-data npm package.
Every person is a separate mix of body, frame and face targets. Nobody is a stretched copy of somebody else.
The .wasm ending is only a file type the host serves as plain binary; these are number arrays."""
import gzip,struct,json,numpy as np,cv2,os,sys
from PIL import Image
A=os.environ.get('MH','/home/claude/mh/pk/ara3d-data/package/assets/');O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../a/')
for d in('p','s','h'):os.makedirs(O+d,exist_ok=True)
T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Int16Array':'<i2','Uint16Array':'<u2'}
def pack(f):
    b=gzip.decompress(open(A+f,'rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);d=b[8+n:]
    return h['meta'],{a['name']:np.frombuffer(d,T[a['type']],a['length'],a['offset']) for a in h['arrays']}
BM,B=pack('base.pack');TM,TT=pack('targets.pack');tn=TM['targets'];base=B['positions'].reshape(-1,3).astype('f8');NV=len(base)
RAW=[TT[a+'lo'].astype('u2')|(TT[a+'hi'].astype('u2')<<8) for a in 'xyz'];memo={}
def tgt(n):
    if n in memo:return memo[n]
    s,c,sc=tn[n];i=np.cumsum(TT['idx'][s:s+c].astype(int));d=np.stack([np.cumsum(r[s:s+c].astype('i8')).astype('u2').view('<i2') for r in RAW],1)*sc
    o=np.zeros((NV,3));np.add.at(o,i,d);memo[n]=o;return o
mix=lambda a,l,m,h:{l:max(0,1-2*a),m:1-abs(2*a-1),h:max(0,2*a-1)}
def body(g,old,mus,wt,ht,eth='african',cup=.5,firm=.6,ideal=.5,ex=None):
    v=base.copy()
    for ag,wa in(('young',1-old),('old',old)):
        if not wa:continue
        E=eth if isinstance(eth,dict) else {eth:1}
        for e,we in E.items():v+=wa*we*tgt(f'macrodetails/{e}-{g}-{ag}')
        for m,wm in mix(mus,'min','average','max').items():
            for k,wk in mix(wt,'min','average','max').items():
                w=wa*wm*wk;s=f'{g}-{ag}-{m}muscle-{k}weight'
                if w<=0:continue
                v+=w*tgt('macrodetails/universal-'+s)
                if ht!=.5:v+=w*abs(2*ht-1)*tgt(f"macrodetails/height/{s}-{'max' if ht>.5 else 'min'}height")
                if ideal!=.5:v+=w*abs(2*ideal-1)*tgt(f"macrodetails/proportions/{s}-{'ideal' if ideal>.5 else 'uncommon'}proportions")
                if g=='female':
                    c,f=mix(cup,'min','average','max'),mix(firm,'min','average','max')
                    for a,x in c.items():
                        for b,y in f.items():
                            n=f'breast/female-{ag}-{m}muscle-{k}weight-{a}cup-{b}firmness'
                            if x*y>0 and n in tn:v+=w*x*y*tgt(n)
    for n,w in(ex or {}).items():
        for q in([n] if not n.startswith('LR/') else ['armslegs/l-'+n[3:],'armslegs/r-'+n[3:]]):v+=w*tgt(q)
    return v
# ---------- bones: many small ones folded into 23 useful ones ----------
bones=[b['name'] for b in BM['bones']];par={b['name']:b['parent'] for b in BM['bones']};J=BM['joints'];jp=lambda v,n:v[J[n]].mean(0)
GN=['hips','spine','chest','neck','head','clavL','clavR','armL','armR','foreL','foreR','handL','handR','fingL','fingR','tipL','tipR','thighL','thighR','shinL','shinR','footL','footR']
GP=[-1,0,1,2,3,2,2,5,6,7,8,9,10,11,12,13,14,0,0,17,18,19,20]
def group(b):
    s=b[-1] if b[-2:] in('.L','.R') else ''
    if b in('root','spine05') or b.startswith('pelvis'):return'hips'
    if b in('spine04','spine03'):return'spine'
    if b in('spine02','spine01') or b.startswith('breast'):return'chest'
    if b.startswith('neck'):return'neck'
    for k,g in(('clavicle','clav'),('shoulder01','clav'),('upperarm','arm'),('lowerarm','fore'),('wrist','hand'),('metacarpal','hand'),('finger1','hand'),('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toe','foot')):
        if b.startswith(k):return g+s
    if b.startswith('finger'):return('fing' if '-1.' in b else 'tip')+s
    return'head'
HEADJ={'hips':'root','spine':'spine04','chest':'spine02','neck':'neck01','head':'head'}
for s in'LR':HEADJ.update({'clav'+s:'clavicle.'+s,'arm'+s:'upperarm01.'+s,'fore'+s:'lowerarm01.'+s,'hand'+s:'wrist.'+s,'fing'+s:'finger3-1.'+s,'tip'+s:'finger3-2.'+s,'thigh'+s:'upperleg01.'+s,'shin'+s:'lowerleg01.'+s,'foot'+s:'foot.'+s})
cnt=np.diff(B['wOff']);vi=np.repeat(np.arange(NV),cnt);W=np.zeros((NV,23));gi=np.array([GN.index(group(b)) for b in bones]);np.add.at(W,(vi,gi[B['wBone']]),B['wVal']);W/=np.maximum(W.sum(1),1e-9)[:,None]
arm=lambda s:np.clip(W[:,[GN.index(k+s) for k in('arm','fore','hand','fing','tip')]].sum(1)+.45*W[:,GN.index('clav'+s)],0,1)
aL,aR=arm('L'),arm('R')
fv=B['faceVerts'].reshape(-1,4).astype(int);fu=B['faceUVs'].reshape(-1,4).astype(int);UV=B['uvs'].reshape(-1,2);used=np.unique(fv)
ed=np.concatenate([fv[:,[0,1]],fv[:,[1,2]],fv[:,[2,3]],fv[:,[3,0]]]);ed=ed[ed[:,0]!=ed[:,1]];ed=np.concatenate([ed,ed[:,::-1]]);deg=np.bincount(ed[:,0],minlength=NV).clip(1)
def tri(f):f=np.asarray(f);t=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]);return t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
def nrm(v):
    n=np.zeros_like(v);a=np.cross(v[fv[:,2]]-v[fv[:,0]],v[fv[:,3]]-v[fv[:,1]])
    for k in range(4):np.add.at(n,fv[:,k],a)
    return n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
def unit(v):y0=v[used,1].min();h=v[used,1].max()-y0;return(v-[0,y0,0])/h
def cover(p,a):x,y=np.abs(p[...,0]),p[...,1];neck=.772+.075*np.clip(x/.062,0,1)**2.5;return(y>.592)&(y<neck)&(a<.46)&(x<.104),(y>.375)&(y<=.592)&(a<.5)
def modest(v,g):
    """a close vest and shorts: relax the skin under them so the surface reads as cloth or a shop mannequin"""
    p=unit(v);t,s=cover(p,aL+aR);soft=(t|s).astype(float)
    for _ in range(3):soft=np.minimum(soft,np.bincount(ed[:,0],soft[ed[:,1]],NV)/deg)
    o=v.copy()
    for _ in range(48 if g=='female' else 26):
        av=np.stack([np.bincount(ed[:,0],o[ed[:,1],k],NV)/deg for k in range(3)],1);o+=(soft*.6)[:,None]*(av-o)
    n=nrm(o);d=((v-o)*n).sum(1).clip(0,.16)
    for _ in range(32):d=np.bincount(ed[:,0],d[ed[:,1]],NV)/deg
    return o+n*(soft*(d*.9+.02))[:,None]
def proxy(f,v):
    m,a=pack('proxies/'+f);sc=np.array([abs(v[i,k]-v[j,k])/d for k,(i,j,d) in enumerate(m['scale'])]);r=a['refs'].reshape(-1,3).astype(int);w=a['weights'].reshape(-1,3);return(v[r]*w[:,:,None]).sum(1)+a['offsets'].reshape(-1,3)*sc,a
def weld(a,b):key=np.stack([a.ravel(),b.ravel()],1);u,inv=np.unique(key,axis=0,return_inverse=True);return u[:,0],u[:,1],inv.reshape(-1,4)
# ---------- the library ----------
smile={'expression/units/african/mouth-corner-puller':.4,'expression/units/african/eye-left-slit':.3,'expression/units/african/eye-right-slit':.3}
F,M='female','male'
P=[ # id, name, line, sex, body, hair, skin, tone, shoes
('Efua','Efua','Petite',F,dict(old=0,mus=.45,wt=.4,ht=.35,cup=.38,ideal=.6,ex={'head/head-round':.5,'nose/nose-scale-horiz-decr':.3,'mouth/mouth-scale-horiz-decr':.3}),'bun','f_af',1),
('Naa','Naa','Slim',F,dict(old=0,mus=.5,wt=.2,ht=.53,cup=.3,ideal=.8,ex={'head/head-oval':.8,'cheek/l-cheek-bones-incr':.5,'cheek/r-cheek-bones-incr':.5,'neck/neck-scale-vert-incr':.35}),'crop','f_af',3),
('Abena','Abena','Average build',F,dict(old=.05,mus=.45,wt=.52,ht=.47,cup=.52,ideal=.55,ex={'head/head-square':.35,'nose/nose-volume-incr':.3}),'bob','f_af',2),
('Zuri','Zuri','Athletic',F,dict(old=0,mus=.86,wt=.44,ht=.52,cup=.34,firm=.8,ideal=.7,ex={'head/head-diamond':.6,'torso/torso-vshape-incr':.35,'chin/chin-prominent-incr':.3}),'pony','f_af',2),
('Adwoa','Adwoa','Curvy, full hips',F,dict(old=0,mus=.45,wt=.66,ht=.47,cup=.7,ideal=.6,ex={'hip/hip-scale-horiz-incr':.8,'buttocks/buttocks-volume-incr':.8,'LR/upperleg-fat-incr':.35,'stomach/stomach-tone-incr':.35,'head/head-oval':.4,'mouth/mouth-lowerlip-volume-incr':.4}),'afro','f_af',2),
('Akos','Auntie Akos','Plus size',F,dict(old=.32,mus=.4,wt=1,ht=.45,cup=.68,firm=.5,ex={'head/head-round':.6,'head/head-fat-incr':.35}),'bun','f_mid',3),
('Serwaa','Serwaa','Tall',F,dict(old=0,mus=.5,wt=.42,ht=.6,cup=.44,ideal=.75,ex={'head/head-rectangular':.4,'nose/nose-scale-vert-incr':.3,'LR/upperleg-scale-vert-incr':.25}),'long','f_af',1),
('Mei','Mei','Slim, narrow shoulders',F,dict(old=0,mus=.42,wt=.36,ht=.52,eth='asian',cup=.36,ideal=.6,ex={'head/head-oval':.4}),'long','f_as',4),
('Clara','Clara','Average, longer torso',F,dict(old=.12,mus=.45,wt=.54,ht=.5,eth='caucasian',cup=.55,ex={'torso/torso-scale-vert-incr':.35,'head/head-rectangular':.3}),'bob','f_ca',4),
('Kojo','Kojo','Tall and slim',M,dict(old=0,mus=.5,wt=.32,ht=.55,ideal=.6,ex={'head/head-oval':.5}),'none','m_af',3),
('Kwame','Kwame','Petite',M,dict(old=0,mus=.5,wt=.42,ht=.3,ideal=.55,ex={'head/head-round':.4,'nose/nose-scale-horiz-incr':.3}),'none','m_af',2),
('Yaw','Yaw','Average build',M,dict(old=.1,mus=.52,wt=.52,ht=.46,ex={'head/head-square':.45,'mouth/mouth-scale-horiz-incr':.3}),'none','m_af',2),
('Nii','Nii','Athletic, broad chest',M,dict(old=.04,mus=.88,wt=.5,ht=.5,ideal=.7,ex={'torso/torso-vshape-incr':.3,'head/head-rectangular':.5,'chin/chin-width-incr':.4}),'none','m_af',3),
('Mensah','Mr Mensah','Full belly',M,dict(old=.42,mus=.42,wt=.92,ht=.43,ex={'stomach/stomach-pregnant-incr':.4,'head/head-round':.4,'head/head-fat-incr':.3}),'none','m_old',3),
('Kofi','Kofi','Big and tall',M,dict(old=.1,mus=.7,wt=.95,ht=.56,ex={'head/head-square':.5,'neck/neck-scale-horiz-incr':.3}),'none','m_af',1),
('Kenji','Kenji','Slim, average height',M,dict(old=0,mus=.5,wt=.4,ht=.52,eth='asian',ideal=.6,ex={'head/head-oval':.3}),'short1','m_as',4),
('Daniel','Daniel','Average, long legs',M,dict(old=.15,mus=.56,wt=.48,ht=.51,eth='caucasian',ideal=.6,ex={'head/head-rectangular':.3,'LR/lowerleg-scale-vert-incr':0} if 0 else {'head/head-rectangular':.3,'armslegs/upperlegs-height-incr':.3} if 'armslegs/upperlegs-height-incr' in tn else {'head/head-rectangular':.3,'LR/upperleg-scale-vert-incr':.3}),'short2','m_ca',4)]
HAIR={'bun':('hair_elvs_reverse_french_braid_bun',),'bob':('hair_toigo_blunt_bob',),'pony':('hair_ponytail01',),'long':('hair_long01',),'short1':('hair_short02',),'short2':('hair_short01',)}
SHOE={F:'shoes_shoes02',M:'shoes_shoes03'}
SK={'f_af':'young_african_female','f_mid':'middleage_african_female','f_as':'young_asian_female','f_ca':'young_caucasian_female','m_af':'young_african_male','m_old':'old_african_male','m_as':'young_asian_male','m_ca':'young_caucasian_male'}
class Bin:
    def __init__(s):s.b=bytearray();s.a={}
    def put(s,n,x):
        while len(s.b)%4:s.b.append(0)
        s.a[n]=[str(x.dtype),len(s.b),int(x.size)];s.b.extend(x.tobytes())
if __name__=='__main__':
    C=Bin();man={'gn':GN,'gp':GP,'people':[]}
    bv,bu,bf=weld(fv,fu);C.put('body_i',tri(bf).astype('<u2'));C.put('body_uv',UV[bu].astype('<f4'))
    top=np.argsort(-W[bv],1)[:,:4];tw=np.take_along_axis(W[bv],top,1);tw/=tw.sum(1)[:,None];q=np.round(tw*255).astype(int);q[:,0]+=255-q.sum(1)
    C.put('skin_b',top.astype('u1').ravel());C.put('skin_w',q.astype('u1').ravel());C.put('body_a',(np.clip(aL-aR,-1,1)[bv]*127).astype('i1'))
    # verts that are the same point on the body but split by the texture seam
    _,same=np.unique(bv,return_inverse=True);C.put('weld',same.astype('<u2'))
    for s,k in((F,'shoe_f'),(M,'shoe_m')):
        dv=pack('proxies/'+SHOE[s]+'.pack')[1]['deleteVerts'].astype(int);z=np.zeros(NV,'u1');z[dv]=1;C.put(k,z[bv])
    # scalp, for close-cropped and natural hair
    im=cv2.imread(A+'textures/skin_young_african_female.jpg').mean(-1);im=cv2.blur(im,(25,25));n=im.shape[0]-1;u=UV[bu];lum=im[((1-u[:,1])*n).clip(0,n).astype(int),(u[:,0]*n).clip(0,n).astype(int)];b0=unit(base)[bv];zm=b0[b0[:,1]>.92,2];zc=(zm.max()+zm.min())/2;zh=(zm.max()-zm.min())/2
    sc=(lum<60)&(u[:,0]>.62)&((b0[:,2]<zc+.12*zh)|(b0[:,1]>.955))&(b0[:,1]>.895+.02*(b0[:,2]>zc-.3*zh));st=tri(bf);C.put('scalp_i',st[sc[st].all(1)].astype('<u2'))
    # ---------- one lever per measurement: real gain and loss of the body, limited to its own region ----------
    sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
    man['lev']={}
    for g,k in((F,'f'),(M,'m')):
        lo,hi=body(g,0,.45,.5,.5),body(g,0,.45,1,.5);D=modest(hi,g)-modest(lo,g);p=unit(lo);y=p[:,1];ar=aL+aR;D-=0
        D[:,1]*=.25;to=1-ar;tail=lambda a,b,c,d:sm(y,a,b)*(1-sm(y,c,d))
        R={'chest':to*tail(.66,.73,.79,.83),'waist':to*tail(.55,.61,.655,.71),'hip':to*tail(.40,.49,.55,.60),'thigh':to*tail(.24,.34,.42,.50)*.9,'bicep':np.clip(ar*1.1,0,1)*(1-sm(np.abs(p[:,0]),.24,.30)),'neck':to*tail(.82,.845,.87,.89)}
        if g==F:
            cu=modest(body(g,0,.45,.5,.5,cup=.95),g)-modest(body(g,0,.45,.5,.5,cup=.4),g);R['chest']=R['chest'][:,None];d=D*R['chest']*.95+cu*.2;R['chest']=d
        # belly: a waist change should show mostly in front
        for n,r in R.items():
            d=r if r.ndim==2 else D*r[:,None]
            if n=='neck':
                c=lo[(y>.83)&(y<.87)&(ar<.1)].mean(0);q0=lo-c;q0[:,1]=0;d=q0*.35*r[:,None]
            if n=='bicep':
                for s,a in(('L',aL),('R',aR)):
                    h,e=jp(lo,'upperarm01.'+s+'____head'),jp(lo,'lowerarm01.'+s+'____head');ax=(e-h)/np.linalg.norm(e-h);r0=lo-h;t=r0@ax;rad=r0-t[:,None]*ax;L=np.linalg.norm(e-h);w=np.clip(a*1.2-.2,0,1)*sm(t/L,.05,.3)*(1-sm(t/L,1.5,2.1))*(1-.35*sm(t/L,.8,1.2));d=(d if s=='R' else 0)+rad*.35*w[:,None]
            for _ in range(2):d=.5*d+.5*np.stack([np.bincount(ed[:,0],d[ed[:,1],i],NV)/deg for i in range(3)],1)
            d=d[bv];mx=np.abs(d).max();C.put(f'{k}_{n}',np.round(d/mx*32000).astype('<i2').ravel());man['lev'][f'{k}_{n}']=float(mx/32000)
    # small parts shared by everyone
    pw={}
    def part(n,f):
        a=pack('proxies/'+f+'.pack')[1];pv,pu,pf=weld(a['faceVerts'].reshape(-1,4),a['faceUVs'].reshape(-1,4));pw[n]=(f,pv);return tri(pf).astype('<u2'),a['uvs'].reshape(-1,2)[pu].astype('<f4')
    for n,f in dict(eyes='eyes_high-poly',brow_f='eyebrows_eyebrow012',brow_m='eyebrows_eyebrow001',lash='eyelashes_eyelashes01',shoe_f=SHOE[F],shoe_m=SHOE[M]).items():
        i,v=part(n,f);C.put(n+'_i',i);C.put(n+'_uv',v)
    for h,(f,) in HAIR.items():
        i,v=part(h,f);b=Bin();b.put('i',i);b.put('uv',v);open(O+f'h/{h}.wasm','wb').write(b.b);man.setdefault('hair',{})[h]=b.a
        e=np.array(Image.open(A+f'textures/{f}.png').convert('RGBA').resize((1024,1024) if h in('bun','long','pony') else (512,512),Image.LANCZOS));Image.fromarray(e).save(O+f'h/{h}.webp',quality=72)
    only=sys.argv[1:] 
    for(i,n,t,g,kw,hair,sk,tone)in P:
        kw['ex']={**smile,**kw.get('ex',{})};kw['ex']={k:w for k,w in kw['ex'].items() if k in tn or k.startswith('LR/')};v0=body(g,**kw);v=modest(v0,g);y0=v[used,1].min();H=v[used,1].max()-y0;k='f' if g==F else 'm';b=Bin();sc=30000/H
        Q=lambda p:np.round((p-[0,y0,0])*sc).clip(-32767,32767).astype('<i2').ravel()
        b.put('body',Q(v[bv]))
        for q_,nm in(('eyes','eyes'),('brow','brow_'+k),('lash','lash'))+((('shoe','shoe_'+k),) if g==M else ())+((('hair',hair),) if hair in HAIR else ()):
            f,pv=pw[nm];b.put(q_,Q(proxy(f+'.pack',v0 if q_!='shoe' else v)[0][pv]))
        J_=[((jp(v,HEADJ[x]+'____head')-[0,y0,0])/H).round(5).tolist() for x in GN]
        open(O+f'p/{i}.wasm','wb').write(b.b);man['people'].append(dict(id=i,n=n,t=t,f=int(g==F),hair=hair,skin=sk,tone=tone,dm=round(float(H),3),a=b.a,j=J_));print(i,'height in',round(H*3.937,1),len(b.b)//1024,'KB')
    man['core']=C.a;open(O+'core.wasm','wb').write(C.b);json.dump(man,open(O+'people.json','w'),separators=(',',':'));print('core',len(C.b)//1024,'KB')
    # ---------- skins ----------
    S=1024;done={}
    for(i,n,t,g,kw,hair,sk,tone)in P:
        if sk in done:continue
        done[sk]=1;im=cv2.resize(cv2.imread(A+f'textures/skin_{SK[sk]}.jpg'),(S,S),interpolation=cv2.INTER_AREA);p=unit(modest(body(g,**kw),g));ar=aL+aR;att=np.zeros((S,S,4),'f4');hit=np.zeros((S,S),'u1')
        for idx in([0,1,2],[0,2,3]):
            for f,u in zip(fv[:,idx],fu[:,idx]):
                if p[f,1].max()<.35:continue
                X_=UV[u]*[S,-S]+[0,S];a0=np.floor(X_.min(0)).astype(int).clip(0,S-1);b1=np.ceil(X_.max(0)).astype(int).clip(0,S-1);X,Y=np.meshgrid(np.arange(a0[0],b1[0]+1),np.arange(a0[1],b1[1]+1));d=(X_[1,1]-X_[2,1])*(X_[0,0]-X_[2,0])+(X_[2,0]-X_[1,0])*(X_[0,1]-X_[2,1])
                if abs(d)<1e-9:continue
                l0=((X_[1,1]-X_[2,1])*(X-X_[2,0])+(X_[2,0]-X_[1,0])*(Y-X_[2,1]))/d;l1=((X_[2,1]-X_[0,1])*(X-X_[2,0])+(X_[0,0]-X_[2,0])*(Y-X_[2,1]))/d;l2=1-l0-l1;m=(l0>=-.02)&(l1>=-.02)&(l2>=-.02);val=np.concatenate([p[f],ar[f][:,None]],1);z=l0[...,None]*val[0]+l1[...,None]*val[1]+l2[...,None]*val[2];att[Y[m],X[m]]=z[m];hit[Y[m],X[m]]=1
        tp,sh=cover(att[...,:3],att[...,3]);tp&=hit>0;sh&=hit>0;un=hit==0;al=np.zeros((S,S,4),'u1')
        for mk in(tp,sh):g_=cv2.dilate(mk.astype('u1'),np.ones((9,9),'u1'))>0;g_=mk|(g_&un);al[g_]=(52,46,40,255)
        cv2.imwrite(O+f's/{sk}.jpg',im,[1,84]);al[...,3]=cv2.GaussianBlur(al[...,3],(3,3),0);al[...,:3]=(52,46,40);cv2.imwrite(O+f's/{sk}_c.webp',cv2.resize(al,(512,512),interpolation=cv2.INTER_AREA),[64,80]);print('skin',sk)
    d=A+'textures/'
    Image.open(d+'eyes_darkbrown.png').convert('RGBA').resize((256,256),Image.LANCZOS).save(O+'s/eyes.webp',quality=90)
    for s,o,z in(('eyebrows_eyebrow012.png','brow_f',256),('eyebrows_eyebrow001.png','brow_m',256),('eyelashes_eyelashes01.png','lash',256)):Image.open(d+s).convert('RGBA').resize((z,z),Image.LANCZOS).save(O+f's/{o}.webp',quality=75)
    for g,k in((F,'f'),(M,'m')):Image.open(d+f'outfit_{SHOE[g][6:]}.jpg').convert('RGB').resize((512,512)).save(O+f's/shoe_{k}.jpg',quality=82)
