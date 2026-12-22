import gzip,struct,json,numpy as np,cv2,os
A='/home/claude/mh/pk/ara3d-data/package/assets/'
O='/home/claude/studio/a/';os.makedirs(O,exist_ok=True)
T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Int16Array':'<i2','Uint16Array':'<u2'}
def pack(f):
    b=gzip.decompress(open(A+f,'rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);d=b[8+n:]
    return h['meta'],{a['name']:np.frombuffer(d,T[a['type']],a['length'],a['offset']) for a in h['arrays']}
BM,B=pack('base.pack');TM,TT=pack('targets.pack')
tn=TM['targets']
base=B['positions'].reshape(-1,3).astype('f8');NV=len(base)
dec=lambda lo,hi:(lo.astype('u2')|(hi.astype('u2')<<8))
RAW=[dec(TT[a+'lo'],TT[a+'hi']) for a in 'xyz']
def tgt(n):
    s,c,sc=tn[n];i=np.cumsum(TT['idx'][s:s+c].astype(int));d=np.stack([np.cumsum(r[s:s+c].astype('i8')).astype('u2').view('<i2') for r in RAW],1)*sc
    o=np.zeros((NV,3));np.add.at(o,i,d);return o
def mix(a,lo,mid,hi): # a in 0..1
    return {lo:max(0,1-2*a),mid:1-abs(2*a-1),hi:max(0,2*a-1)}
def body(g,old,mus,wt,ht,extra=None,cup=.6):
    v=base.copy()
    for ag,wa in (('young',1-old),('old',old)):
        if not wa: continue
        v+=wa*tgt(f'macrodetails/african-{g}-{ag}')
        for m,wm in mix(mus,'min','average','max').items():
            for k,wk in mix(wt,'min','average','max').items():
                w=wa*wm*wk
                if w<=0: continue
                v+=w*tgt(f'macrodetails/universal-{g}-{ag}-{m}muscle-{k}weight')
                if ht!=.5:
                    v+=w*abs(2*ht-1)*tgt(f"macrodetails/height/{g}-{ag}-{m}muscle-{k}weight-{'max' if ht>.5 else 'min'}height")
                if g=='female':
                    n=f"breast/female-{ag}-{m}muscle-{k}weight-{'max' if cup>.5 else 'min'}cup-averagefirmness"
                    if n in tn: v+=w*abs(2*cup-1)*tgt(n)
    for n,w in (extra or {}).items(): v+=w*tgt(n)
    return v
J=BM['joints'];jp=lambda v,n:v[J[n]].mean(0)
bones=BM['bones'];bn=[b['name'] if isinstance(b,dict) else b for b in bones]
cnt=np.diff(B['wOff']);vi=np.repeat(np.arange(NV),cnt)
W=np.zeros((NV,len(bn)));W[vi,B['wBone']]=B['wVal']
def grp(side):
    a=[i for i,b in enumerate(bn) if b.endswith('.'+side) and any(k in b for k in('upperarm','lowerarm','wrist','finger','metacarpal','hand'))]
    s=[i for i,b in enumerate(bn) if b=='shoulder01.'+side]
    return np.clip(W[:,a].sum(1)+.45*W[:,s].sum(1),0,1)
aL,aR=grp('L'),grp('R')
fv=B['faceVerts'].reshape(-1,4).astype(int);fu=B['faceUVs'].reshape(-1,4).astype(int);UV=B['uvs'].reshape(-1,2)
print('tail joint',jp(base,'upperarm01.L____head'),'verts in faces',fv.max(),'aL side x',base[aL>.9,0].mean())
def rotz(p,c,t): 
    q=p-c;co,s=np.cos(t),np.sin(t);return np.stack([q[:,0]*co-q[:,1]*s,q[:,0]*s+q[:,1]*co,q[:,2]],1)+c
def pose(v,deg):
    o=v.copy();ax={}
    for sd,a in(('L',aL),('R',aR)):
        h=jp(v,f'upperarm01.{sd}____head');e=jp(v,f'wrist.{sd}____head');d=e-h;sg=np.sign(d[0])
        cur=np.arctan2(abs(d[0]),-d[1]);t=(cur-np.radians(deg))*-sg
        o+=a[:,None]*(rotz(v,h,t)-v)
        # bring the hand slightly forward
        ax[sd]=(h,sg)
    y0=v[used,1].min();h=v[used,1].max()-y0;yc=y0+.47*h;low=np.clip(yc-o[:,1],0,None)*(1-aL-aR)
    o[:,0]-=np.sign(o[:,0])*low*.085*np.clip(np.abs(o[:,0])/(.02*h),0,1);return o,ax
def nrm(v,f):
    n=np.zeros_like(v);a=np.cross(v[f[:,2]]-v[f[:,0]],v[f[:,3]]-v[f[:,1]])
    for k in range(4): np.add.at(n,f[:,k],a)
    return n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
used=np.unique(fv)
ed=np.concatenate([fv[:,[0,1]],fv[:,[1,2]],fv[:,[2,3]],fv[:,[3,0]]]);ed=ed[ed[:,0]!=ed[:,1]];ed=np.concatenate([ed,ed[:,::-1]])
deg=np.bincount(ed[:,0],minlength=NV).clip(1)
def norm01(v):
    y0=v[used,1].min();h=v[used,1].max()-y0;return (v-[0,y0,0])/h,h
def cover(p,a): # p in unit height, a arm weight -> (top,shorts)
    x,y=np.abs(p[...,0]),p[...,1]
    neck=.762+.13*np.clip(x/.058,0,1)**3
    top=(y>.592)&(y<neck)&(a<.30)&(x<.118);sh=(y>.375)&(y<=.592)&(a<.5);return top,sh
def dress(v,g='male'):
    p,_=norm01(v);t,s=cover(p,aL+aR);c=(t|s);soft=c.astype(float)
    for _ in range(3): soft=np.minimum(soft,np.bincount(ed[:,0],soft[ed[:,1]],NV)/deg)
    o=v.copy()
    # drape the front of the vest: read depth on a grid, blur it, put the cloth on that smooth surface
    front=(p[:,1]>.6)&(p[:,1]<.83)&(aL+aR<.35);n0=nrm(v,fv);fr=front&(n0[:,2]>0);N=400
    gx=((p[:,0]+.15)/.3*N).clip(0,N-1);gy=((p[:,1]-.55)/.3*N).clip(0,N-1);tf=tri(fv);tf=tf[fr[tf].all(1)]
    Z=np.zeros((N,N));Wt=np.zeros((N,N))
    for t in tf:
        for l0 in np.linspace(0,1,7):
            for l1 in np.linspace(0,1-l0,7):
                w=np.array([l0,l1,1-l0-l1]);a,b=int(w@gy[t]),int(w@gx[t]);z=w@v[t,2];
                if not Wt[a,b] or z>Z[a,b]: Z[a,b]=z
                Wt[a,b]=1
    sg=N*(.055 if g=='female' else .045);zb=cv2.GaussianBlur(Z,(0,0),sg)/np.maximum(cv2.GaussianBlur(Wt,(0,0),sg),1e-6)
    m=fr*np.clip((n0[:,2]-.12)/.4,0,1)*np.clip((p[:,1]-.62)/.04,0,1)*np.clip((.79-p[:,1])/.035,0,1)*np.clip(soft*1.6,0,1)
    zz=cv2.remap(zb.astype('f4'),gx.astype('f4'),gy.astype('f4'),cv2.INTER_LINEAR)[:,0]
    o[:,2]+=m*(zz-o[:,2])
    for _ in range(12):
        av=np.stack([np.bincount(ed[:,0],o[ed[:,1],k],NV)/deg for k in range(3)],1);o+=(soft*.55)[:,None]*(av-o)
    keep=v+nrm(v,fv)*0
    n=nrm(o,fv);return o+n*(soft*.035)[:,None]
def proxy(f,v,b0=None):
    m,a=pack('proxies/'+f);sc=np.array([abs(v[i,k]-v[j,k])/d for k,(i,j,d) in enumerate(m['scale'])])
    r=a['refs'].reshape(-1,3).astype(int);w=a['weights'].reshape(-1,3);o=a['offsets'].reshape(-1,3)
    return (v[r]*w[:,:,None]).sum(1)+o*sc,a
CL=[('Kojo',dict(g='male',old=0,mus=.45,wt=.38,ht=.72),14,'none'),('Nii',dict(g='male',old=.08,mus=.95,wt=.5,ht=.6),17,'none'),
('Mensah',dict(g='male',old=.4,mus=.4,wt=.95,ht=.5,extra={'stomach/stomach-pregnant-incr':.45}),20,'none'),
('Adwoa',dict(g='female',old=0,mus=.45,wt=.62,ht=.5,cup=.68),19,'afro'),('Efua',dict(g='female',old=0,mus=.45,wt=.4,ht=.35,cup=.55),14,'braid'),
('Akos',dict(g='female',old=.35,mus=.35,wt=1,ht=.5,cup=.75),22,'braid')]
def tri(f): 
    f=np.asarray(f);t=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]);ok=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]);return t[ok]
def weld(fvx,fux):
    key=np.stack([fvx.ravel(),fux.ravel()],1);u,inv=np.unique(key,axis=0,return_inverse=True);return u[:,0],u[:,1],inv.reshape(-1,4)
bin_=bytearray();man={'arrays':{}}
def put(n,a):
    while len(bin_)%4: bin_.append(0)
    man['arrays'][n]=[str(a.dtype),len(bin_),int(a.size)];bin_.extend(a.tobytes())
PF={'eyes':'eyes_high-poly.pack','brow':'eyebrows_eyebrow012.pack','lash':'eyelashes_eyelashes01.pack','shoes':'shoes_shoes03.pack','braid':'hair_elvs_reverse_french_braid_bun.pack'}
if __name__=='__main__':
    sd=pack('proxies/'+PF['shoes'])[1]['deleteVerts'];kill=np.zeros(NV,bool);kill[sd.astype(int)]=1
    keepf=~kill[fv].all(1);fvk,fuk=fv[keepf],fu[keepf]
    bv,bu,bf=weld(fv,fu);put('body_i',tri(bf[keepf]).astype('<u2'));put('feet_i',tri(bf[~keepf]).astype('<u2'));put('body_uv',UV[bu].astype('<f4'));put('body_v',bv.astype('<u2'));put('body_a',(np.clip(aL-aR,-1,1)[bv]*127).astype('i1'))
    sk=cv2.imread(A+'textures/skin_young_african_female.jpg').mean(-1);sk=cv2.blur(sk,(25,25));u=UV[bu];lum=sk[((1-u[:,1])*2047).clip(0,2047).astype(int),(u[:,0]*2047).clip(0,2047).astype(int)]
    hd=norm01(base)[0][bv,1]>.86;bq=norm01(base)[0][bv];zm=bq[bq[:,1]>.92,2];zc=(zm.max()+zm.min())/2;zh=(zm.max()-zm.min())/2;sc=(lum<60)&hd&(u[:,0]>.62)&((bq[:,2]<zc+.12*zh)|(bq[:,1]>.955))&(bq[:,1]>.895+.02*(bq[:,2]>zc-.3*zh));st=tri(bf);st=st[sc[st].all(1)];put('scalp_i',st.astype('<u2'));print('scalp',len(st))
    print('body',len(bv),len(tri(bf)))
    pw={}
    for n,f in PF.items():
        _,a=pack('proxies/'+f);fs=a['faceVerts'].reshape(-1,4);uvf=a['faceUVs'].reshape(-1,4);pv,pu,pf=weld(fs,uvf);pw[n]=pv
        put(n+'_i',tri(pf).astype('<u2'));put(n+'_uv',a['uvs'].reshape(-1,2)[pu].astype('<f4'));print(n,len(pv),len(tri(pf)))
    man['people']=[];cano={}
    for nm,kw,dg,hair in CL:
        kw['extra']={**kw.get('extra',{}),**{'expression/units/african/'+k:w for k,w in {'mouth-corner-puller':.62,'mouth-elevation':.0001,'eyebrows-left-inner-up':.55,'eyebrows-right-inner-up':.55,'eyebrows-left-up':.45,'eyebrows-right-up':.45,'eye-left-slit':.18,'eye-right-slit':.18}.items()}}
        v=dress(body(**kw),kw['g']);pv0=v
        if nm in('Kojo','Adwoa','Mensah'): cano[nm]=norm01(v)[0]
        o,ax=pose(v,dg);px={n:proxy(PF[n],o)[0][pw[n]] for n in('eyes','brow','lash')+(('shoes',) if kw['g']=='male' else ())+((hair,) if hair=='braid' else ())}
        y0=px['shoes'][:,1].min() if 'shoes' in px else o[used,1].min();H=o[used,1].max()-y0
        q=lambda p:np.round((p-[0,y0,0])/H*30000).clip(-32767,32767).astype('<i2')
        put(nm+'_body',q(o[bv]))
        for n,p in px.items(): put(nm+'_'+n,q(p))
        man['people'].append(dict(n=nm,f=int(kw['g']=='female'),hair=hair,deg=dg,sh={s:((h-[0,y0,0])/H).round(5).tolist() for s,(h,_) in ax.items()},wr=((jp(pose(v,dg)[0],'wrist.L____head')-[0,y0,0])/H).round(5).tolist()))
        print(nm,'H',H)
    open(O+'bodies.wasm','wb').write(bin_);json.dump(man,open(O+'bodies.json','w'));print(len(bin_)/1e6,'MB')
    # skins with the vest and shorts painted in
    S=1536
    for nm,src,out in(('Kojo','skin_young_african_male.jpg','skin_m'),('Adwoa','skin_young_african_female.jpg','skin_f'),('Mensah','skin_old_african_male.jpg','skin_o')):
        im=cv2.resize(cv2.imread(A+'textures/'+src),(S,S),interpolation=cv2.INTER_AREA);p=cano[nm];ar=aL+aR
        attr=np.zeros((S,S,4),'f4');hit=np.zeros((S,S),'u1')
        for t in range(2):
            idx=[[0,1,2],[0,2,3]][t]
            for f,u in zip(fv[:,idx],fu[:,idx]):
                P=UV[u]*[S,-S]+[0,S];a0=np.floor(P.min(0)).astype(int).clip(0,S-1);b0=np.ceil(P.max(0)).astype(int).clip(0,S-1)
                if p[f,1].max()<.35: continue
                X,Y=np.meshgrid(np.arange(a0[0],b0[0]+1),np.arange(a0[1],b0[1]+1));d=(P[1,1]-P[2,1])*(P[0,0]-P[2,0])+(P[2,0]-P[1,0])*(P[0,1]-P[2,1])
                if abs(d)<1e-9: continue
                l0=((P[1,1]-P[2,1])*(X-P[2,0])+(P[2,0]-P[1,0])*(Y-P[2,1]))/d;l1=((P[2,1]-P[0,1])*(X-P[2,0])+(P[0,0]-P[2,0])*(Y-P[2,1]))/d;l2=1-l0-l1
                m=(l0>=-.02)&(l1>=-.02)&(l2>=-.02)
                val=np.concatenate([p[f],ar[f][:,None]],1);z=l0[...,None]*val[0]+l1[...,None]*val[1]+l2[...,None]*val[2]
                attr[Y[m],X[m]]=z[m];hit[Y[m],X[m]]=1
        top,sh=cover(attr[...,:3],attr[...,3]);top&=hit>0;sh&=hit>0
        un=hit==0;ker=np.ones((9,9),'u1')
        al=np.zeros((S,S,4),'u1')
        for mk,col in((top,(222,228,230)),(sh,(44,38,35))):
            g=cv2.dilate(mk.astype('u1'),ker)>0;g=mk|(g&un);al[g]=(*col,255)
        a=cv2.GaussianBlur(al[...,3],(3,3),0)[...,None]/255.
        im=(im*(1-a)+al[...,:3]*a).astype('u1')
        cv2.imwrite(O+out+'.jpg',im,[1,86]);
        # cloth mask for tinting: white where skin
        al[...,3]=(a[...,0]*255).astype('u1');cv2.imwrite(O+out+'_c.webp',cv2.resize(al,(1024,1024),interpolation=cv2.INTER_AREA),[64,80])
    from PIL import Image
    d=A+'textures/'
    e=np.array(Image.open(d+'eyes_brown.png').convert('RGBA').resize((512,512))).astype(float);sat=np.clip((e[...,0]-e[...,1])/60,0,1)[...,None];lu=e[...,:3].mean(-1,keepdims=True)
    e[...,:3]=e[...,:3]*(1-sat)+sat*(lu*np.array([1.05,.66,.42])*.95+6);e[...,:3]*=np.where(sat>.3,1,.93);Image.fromarray(e.clip(0,255).astype('u1')).save(O+'eyes.webp',quality=90)
    for s,o,z in(('eyebrows_eyebrow012.png','brow',512),('eyelashes_eyelashes01.png','lash',256),('hair_elvs_reverse_french_braid_bun.png','braid',1024)):
        im2=np.array(Image.open(d+s).convert('RGBA').resize((z,z),Image.LANCZOS));g=im2[...,:3].mean(-1,keepdims=True);im2[...,:3]=(np.clip((g-128)*1.0+128,0,255) if o=='braid' else im2[...,:3]);Image.fromarray(im2).save(O+o+'.webp',quality=70)

    Image.open(d+'outfit_shoes03.jpg').convert('RGB').resize((512,512)).save(O+'shoes.jpg',quality=85)
