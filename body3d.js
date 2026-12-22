/* The 3D side: loads the bodies, reshapes them to exact measurements and builds garments from the pattern numbers.
   Everything is in inches once a body is made. Bodies, skins and hair: MakeHuman (CC0). */
const Body3D=(()=>{
const TY={float32:Float32Array,uint16:Uint16Array,int16:Int16Array,int8:Int8Array};
let man,buf,tex={},T=null;
const arr=n=>{const a=man.arrays[n];return a&&new TY[a[0]](buf,a[1],a[2])};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
const pic=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error(u));i.src='a/'+u});
async function load(step){
 const names=['skin_m.jpg','skin_f.jpg','skin_o.jpg','skin_m_c.webp','skin_f_c.webp','skin_o_c.webp','eyes.webp','brow.webp','lash.webp','braid.webp','shoes.jpg'];
 let n=0;const all=names.length+2,tick=x=>{step(++n/all);return x};
 const [m,b,...im]=await Promise.all([fetch('a/bodies.json').then(r=>r.json()).then(tick),fetch('a/bodies.wasm').then(r=>r.arrayBuffer()).then(tick),...names.map(u=>pic(u).then(tick))]);
 man=m;buf=b;names.forEach((u,i)=>tex[u.split('.')[0]]=im[i])}
/* ---- small geometry helpers ---- */
function hull(p){if(p.length<3)return p;p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=q=>{const h=[];for(const v of q){while(h.length>1&&c(h[h.length-2],h[h.length-1],v)<=0)h.pop();h.push(v)}h.pop();return h};return half(p).concat(half(p.reverse()))}
const perim=h=>h.reduce((s,p,i)=>{const q=h[(i+1)%h.length];return s+Math.hypot(p[0]-q[0],p[1]-q[1])},0);
const mid=h=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of h){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}return[(a+b)/2,(c+d)/2]};
/* same number of points at even angles round an outline; angle 0 is the front */
function round(h,N,c=mid(h)){const o=[];for(let i=0;i<N;i++){const t=i/N*Math.PI*2,dx=Math.sin(t),dz=Math.cos(t);let r=0;for(let k=0;k<h.length;k++){const p=h[k],q=h[(k+1)%h.length],ax=p[0]-c[0],az=p[1]-c[1],ex=q[0]-p[0],ez=q[1]-p[1],D=dx*ez-dz*ex;if(Math.abs(D)<1e-9)continue;const u=(ax*ez-az*ex)/D,s=(ax*dz-az*dx)/D;if(u>0&&s>=-1e-6&&s<=1.000001)r=Math.max(r,u)}o.push([dx*r,dz*r])}return{c,o}}
/* cut the torso at a height */
function cutAt(V,y,o={}){const{P,I,a}=V,p=[],lim=o.lim??1e9;for(let t=0;t<I.length;t+=3){const i=I[t],j=I[t+1],k=I[t+2],yi=P[i*3+1],yj=P[j*3+1],yk=P[k*3+1];if((yi<y&&yj<y&&yk<y)||(yi>y&&yj>y&&yk>y))continue;if(!o.arms&&(Math.abs(a[i])>.5||Math.abs(a[j])>.5))continue;if(o.side&&P[i*3]*o.side<0)continue;
 for(const[m,n]of[[i,j],[j,k],[k,i]]){const u=P[m*3+1],v=P[n*3+1];if((u<y)==(v<y))continue;const s=(y-u)/(v-u);let x=lerp(P[m*3],P[n*3],s);if(Math.abs(x)>lim)x=Math.sign(x)*lim;p.push([x,lerp(P[m*3+2],P[n*3+2],s)])}}return hull(p)}
/* cut an arm across its own length, t inches from the shoulder */
function cutArm(V,s,t){const{P,a}=V,A=V.arm[s],p=[];for(let i=0;i<a.length;i++){if(a[i]*A.sg<.35)continue;const x=P[i*3]-A.o[0],y=P[i*3+1]-A.o[1],z=P[i*3+2]-A.o[2],l=x*A.d[0]+y*A.d[1]+z*A.d[2];if(Math.abs(l-t)>.75)continue;p.push([x*A.u[0]+y*A.u[1]+z*A.u[2],x*A.w[0]+y*A.w[1]+z*A.w[2]])}return hull(p)}
function axis(o,e,sg){const d=[e[0]-o[0],e[1]-o[1],e[2]-o[2]],L=Math.hypot(...d);d.forEach((v,i)=>d[i]=v/L);const u=[-d[1]*sg*sg,d[0],0],l=Math.hypot(...u);u.forEach((v,i)=>u[i]=v/l);/* u: outward */ if(u[0]*sg<0)u.forEach((v,i)=>u[i]=-v);const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];if(w[2]<0)w.forEach((v,i)=>w[i]=-v);return{o,d,u,w,L,sg}}
/* ---- reshape a body to exact measurements ---- */
const cache={};
function shape(who,m){const key=who+JSON.stringify(m);if(cache[key])return cache[key];const pr=man.people.find(p=>p.n==who),H=m.h,src=arr(who+'_body'),n=src.length/3,aw=arr('body_a'),a=Float32Array.from(aw,v=>v/127),P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=src[i]/30000*H;
 const I=arr('body_i'),V={P,I,a,H,f:pr.f,hair:pr.hair,who,arm:{}};
 const look=(lo,hi,big)=>{let b=null;for(let y=lo;y<=hi+1e-6;y+=.01){const h=cutAt(V,y*H),c=perim(h);if(!b||(big?c>b.c:c<b.c))b={y,c,z:mid(h)[1]}}return b};
 const L={chest:look(.71,.76,1),waist:pr.f?look(.61,.66,0):{y:.62,...(()=>{const h=cutAt(V,.62*H);return{c:perim(h),z:mid(h)[1]}})()},hip:look(.49,.54,1)};V.L=L;
 const fc=m.chest/L.chest.c,fw=m.waist/L.waist.c,fh=m.hip/L.hip.c,sx=Math.abs(pr.sh.L[0])*H,fs=clamp(m.sh/(2.42*sx),.82,1.28),nk=cutAt(V,.868*H),fn=clamp(m.neck/perim(nk),.75,1.35);
 const K=[[0,1,0],[.05,1,0],[.27,1+(fh-1)*.45,0],[.45,fh,L.hip.z],[L.hip.y,fh,L.hip.z],[L.waist.y,fw,L.waist.z],[L.chest.y,fc,L.chest.z],[.79,lerp(fc,fs,.7),L.chest.z*.7],[.825,fs,0],[.862,fn,mid(nk)[1]],[.885,1+(fn-1)*.4,mid(nk)[1]],[.9,1,0],[2,1,0]];
 const at=y=>{let i=0;while(i<K.length-2&&y>K[i+1][0])i++;const A=K[i],B=K[i+1],t=smooth((y-A[0])/(B[0]-A[0]));return[lerp(A[1],B[1],t),lerp(A[2],B[2],t)]};
 let cx=0,cn=0;for(let i=0;i<n;i++){const y=P[i*3+1]/H;if(y>.2&&y<.3){cx+=Math.abs(P[i*3]);cn++}}cx/=cn;
 const crotch=.455,body=(x,y,z)=>{const[f,zc]=at(y/H);let X=x*f;if(y<crotch*H){const g=Math.sign(x)*smooth(Math.abs(x)/(.012*H)),k=lerp(.3,1,smooth(y/H/crotch));X=x*f+g*cx*(1-f)+g*cx*(fh-1)*k}return[X,y,zc+(z-zc)*f]};
 /* arms move with the shoulders and take their own thickness */
 const arm={};for(const s of['L','R']){const o=pr.sh[s].map(v=>v*H),sg=Math.sign(o[0]),e=[Math.abs(pr.wr[0])*sg*H,pr.wr[1]*H,pr.wr[2]*H];arm[s]=axis(o,e,sg)}
 V.arm=arm;const br=perim(cutArm(V,'L',.3*arm.L.L)),fb=clamp(m.bicep/br,.7,1.6);
 const Q=new Float32Array(n*3),hipW=Math.max(...cutAt(V,L.hip.y*H).map(p=>p[0]))*fh,waW=Math.max(...cutAt(V,.6*H).map(p=>p[0]))*at(.6)[0];
 const A0=arm.L,ox=A0.o[0]*fs,need=Math.max(Math.atan((hipW+2.6-ox)/(A0.o[1]-.52*H)),Math.atan((waW+2.4-ox)/(A0.o[1]-.6*H))),cur=Math.atan2(Math.abs(A0.d[0]),-A0.d[1]),turn=clamp(need-cur,-.12,.35),ct=Math.cos(turn),st=Math.sin(turn);
 const limb=(x,y,z,A)=>{const rx=x-A.o[0],ry=y-A.o[1],rz=z-A.o[2],l=rx*A.d[0]+ry*A.d[1]+rz*A.d[2],g=l>A.L*.8?lerp(fb,1,smooth((l-A.L*.8)/(A.L*.25))):fb;let X=A.d[0]*l+(rx-A.d[0]*l)*g,Y=A.d[1]*l+(ry-A.d[1]*l)*g,Z=A.d[2]*l+(rz-A.d[2]*l)*g;const t=A.sg*st;return[A.o[0]*fs+X*ct-Y*t,A.o[1]+X*t+Y*ct,A.o[2]+Z]};
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],w=Math.abs(a[i]),b=body(x,y,z);if(w>.01){const l=limb(x,y,z,arm[a[i]>0?'L':'R']);for(let k=0;k<3;k++)Q[i*3+k]=lerp(b[k],l[k],w)}else for(let k=0;k<3;k++)Q[i*3+k]=b[k]}
 V.P=Q;V.body=body;for(const s of['L','R']){const A=arm[s],e=limb(A.o[0]+A.d[0]*A.L,A.o[1]+A.d[1]*A.L,A.o[2]+A.d[2]*A.L,A);V.arm[s]=axis([A.o[0]*fs,A.o[1],A.o[2]],e,A.sg)}
 V.land={chest:L.chest.y,waist:L.waist.y,hip:L.hip.y};V.crotch=crotch;const ks=Object.keys(cache);if(ks.length>14)delete cache[ks[0]];return cache[key]=V}
/* ---- meshes ---- */
function mesh(P,uv,I,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}
const texOf=(im,o={})=>{const t=im instanceof HTMLCanvasElement?new THREE.CanvasTexture(im):new THREE.Texture(im);t.needsUpdate=true;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;Object.assign(t,o);return t};
/* rings of points -> cloth. Texture runs in real inches so prints keep their size */
function cloth(R,mat,size,close=true){const N=R[0].length,p=[],uv=[],ix=[];let len=0;const per=r=>r.reduce((s,a,i)=>{const b=r[(i+1)%N];return s+Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])},0),wide=Math.max(1,Math.round(per(R[R.length>>1])/size));
 R.forEach((r,j)=>{if(j)len+=Math.hypot(r[0][0]-R[j-1][0][0],r[0][1]-R[j-1][0][1],r[0][2]-R[j-1][0][2]);for(let i=0;i<=N;i++){const q=r[i%N];p.push(q[0],q[1],q[2]);uv.push(i/N*wide,len/size);if(j&&i<N){const a=j*(N+1)+i,b=a-N-1;ix.push(b,b+1,a,a,b+1,a+1)}}});
 const m=mesh(new Float32Array(p),new Float32Array(uv),ix,mat),n=m.geometry.attributes.normal;for(let j=0;j<R.length;j++){const a=j*(N+1),b=a+N,v=['X','Y','Z'].map(k=>(n['get'+k](a)+n['get'+k](b))/2);n.setXYZ(a,...v);n.setXYZ(b,...v)}return m}
const std=o=>new THREE.MeshStandardMaterial({roughness:.75,side:THREE.DoubleSide,...o});
const TONE=[['color-dodge','#6b5a50'],['color-dodge','#4a3c34'],['color-dodge','#2a211c'],null,['multiply','#b99c92'],['multiply','#7f6a66']];
const skins={};
function skin(k,t){const id=k+t;if(skins[id])return skins[id];const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.drawImage(tex['skin_'+k],0,0,1024,1024);if(TONE[t]){x.globalCompositeOperation=TONE[t][0];x.fillStyle=TONE[t][1];x.fillRect(0,0,1024,1024);x.globalCompositeOperation='source-over'}x.drawImage(tex[`skin_${k}_c`],0,0,1024,1024);const ids=Object.keys(skins);if(ids.length>5)delete skins[ids[0]];return skins[id]=c}
let curl;
function hairNoise(){if(curl)return curl;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='rgba(20,14,12,.2)';x.fillRect(0,0,256,256);x.clearRect(0,0,256,256);let s=11;const R=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<2600;i++){const v=R();x.strokeStyle=`rgba(${20+v*26|0},${14+v*18|0},${12+v*15|0},${.35+R()*.65})`;x.lineWidth=1+R()*1.6;x.beginPath();x.arc(R()*256,R()*256,1.5+R()*3,0,2+R()*4);x.stroke()}return curl=c}
/* natural hair: many thin shells of curls growing out of the scalp */
function afro(V,uv,grow){const I=arr('scalp_i'),use=[...new Set(I)],map=new Map(use.map((v,i)=>[v,i])),n=use.length,SH=16;let c=[0,0,0];use.forEach(v=>{for(let k=0;k<3;k++)c[k]+=V.P[v*3+k]/n});c[1]-=.6;
 const edge=new Float32Array(n).fill(1),cnt={};for(let t=0;t<I.length;t+=3)for(const[a,b]of[[I[t],I[t+1]],[I[t+1],I[t+2]],[I[t+2],I[t]]]){const k=a<b?a+'_'+b:b+'_'+a;cnt[k]=(cnt[k]||0)+1}const at=v=>[0,1,2].map(k=>V.P[v*3+k].toFixed(2)).join(),pc={};for(const k in cnt){const[a,b]=k.split('_').map(v=>at(+v)),q=a<b?a+'|'+b:b+'|'+a;pc[q]=(pc[q]||0)+cnt[k]}for(const k in cnt){const[a,b]=k.split('_').map(v=>at(+v));if(pc[a<b?a+'|'+b:b+'|'+a]==1)k.split('_').forEach(v=>edge[map.get(+v)]=0)}const same={};use.forEach((v,i)=>(same[at(v)]=same[at(v)]||[]).push(i));const tie=()=>{for(const k in same){const g=same[k];if(g.length>1){const m=Math.min(...g.map(i=>edge[i]));g.forEach(i=>edge[i]=m)}}};tie();
 for(let q=0;q<5;q++){const s=new Float32Array(n),w=new Float32Array(n);for(let t=0;t<I.length;t+=3){const a=[0,1,2].map(j=>map.get(I[t+j])),m=(edge[a[0]]+edge[a[1]]+edge[a[2]])/3;a.forEach(v=>{s[v]+=m;w[v]++})}for(let i=0;i<n;i++)edge[i]=Math.min(edge[i],s[i]/w[i]);tie()}
 const p=[],u=[],col=[],ix=[];for(let s=0;s<SH;s++){const f=s/(SH-1);use.forEach((v,i)=>{const P=[0,1,2].map(k=>V.P[v*3+k]),d=P.map((x,k)=>x-c[k]),l=Math.hypot(...d),e=smooth(edge[i]*1.6),far=lerp(l+.06,Math.max(l+grow*.6,lerp(l,4.5,.6)+grow*.75),e*f+.02);for(let k=0;k<3;k++)p.push(c[k]+d[k]/l*far);u.push(uv[v*2]*11+Math.sin(s*1.3)*.035,uv[v*2+1]*11+Math.cos(s*1.7)*.035);col.push(1,1,1,lerp(1.6,.62,f))});for(const v of I)ix.push(map.get(v)+s*n)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,std({map:texOf(hairNoise(),{wrapS:1000,wrapT:1000}),vertexColors:true,alphaTest:.45,roughness:.95,color:0xcfc4bd}));m.castShadow=true;return m}
/* ---- the person, dressed or not ---- */
function setup(canvas){const r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1,20,6000);sc.add(new THREE.HemisphereLight(0xfff4ec,0x3a2a2a,.62));
 const k=new THREE.DirectionalLight(0xffeddc,1.4);k.position.set(-52,112,150);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-46,right:46,top:90,bottom:-12,far:400});k.shadow.bias=-.0006;k.shadow.normalBias=.35;k.shadow.radius=5;sc.add(k);
 const rim=new THREE.DirectionalLight(0xffe3c8,.95);rim.position.set(90,70,-80);sc.add(rim);const cool=new THREE.DirectionalLight(0xbcd2ff,.75);cool.position.set(-90,60,-70);sc.add(cool);
 const pod=new THREE.Mesh(new THREE.CylinderGeometry(19,20,2.2,96),new THREE.MeshStandardMaterial({color:0xe2ddd5,roughness:.9}));pod.position.y=-1.12;pod.receiveShadow=true;sc.add(pod);const ring=new THREE.Mesh(new THREE.TorusGeometry(19.2,.13,12,128),new THREE.MeshBasicMaterial({color:0xa8855f}));ring.rotation.x=Math.PI/2;ring.position.y=-.06;sc.add(ring);
 const root=new THREE.Group();sc.add(root);T={r,sc,cam,root,pod,ring,yaw:-.35,area:null,zoom:1,cy:null,fixH:null};return T}
function clear(){T.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map&&o.material.map.dispose();o.material.dispose()}});T.root.clear();T.tape=null}
function person(who,m,o={}){if(!T)return;clear();const V=shape(who,m),f=V.f,uv=arr('body_uv');T.V=V;const w=o.wear,g=w&&w.g,d=w&&w.d,H=m.h,add=x=>{T.root.add(x);return x};
 const nm=x=>{const s=arr(who+'_'+x),q=new Float32Array(s.length);for(let i=0;i<s.length;i+=3){const b=V.body(s[i]/30000*H,s[i+1]/30000*H,s[i+2]/30000*H);q[i]=b[0];q[i+1]=b[1];q[i+2]=b[2]}return q};
 const top=w?neckY(V,d):0,hem=w?.822*H-d.L:0;
 let I=V.I;if(f){const F=arr('feet_i'),J=new Uint16Array(I.length+F.length);J.set(I);J.set(F,I.length);I=J}
 if(w){const keep=[],P=V.P,len=Math.min(d.sl,V.arm.L.L-.4),hide=v=>{const x=P[v*3],y=P[v*3+1],a=V.a[v];if(Math.abs(a)>.5){const A=V.arm[a>0?'L':'R'];return(x-A.o[0])*A.d[0]+(y-A.o[1])*A.d[1]+(P[v*3+2]-A.o[2])*A.d[2]<len-1.2}const dp=clamp(d.nf-1.6,0,3.2);return y<top-(P[v*3+2]>0?dp*(1-Math.min(1,(x/(d.nw+1.2))**2))+.05:.9)&&y>(g.men?.05*H:Math.max(hem+1.5,.3*H))};const h=new Uint8Array(P.length/3);for(let i=0;i<h.length;i++)h[i]=hide(i)?1:0;for(let t=0;t<I.length;t+=3)if(!(h[I[t]]&&h[I[t+1]]&&h[I[t+2]]))keep.push(I[t],I[t+1],I[t+2]);I=keep}
 const g0=mesh(V.P,uv,I instanceof Uint16Array?new THREE.BufferAttribute(I,1):I,std({map:texOf(skin(who=='Mensah'?'o':f?'f':'m',o.tone??3)),roughness:.52,side:THREE.FrontSide}));add(g0);
 const part=(n,im,x)=>add(mesh(nm(n),arr(n+'_uv'),new THREE.BufferAttribute(arr(n+'_i'),1),std({map:texOf(im),...x})));
 part('eyes',tex.eyes,{alphaTest:.5,roughness:.08});part('brow',tex.brow,{transparent:true,depthWrite:false,opacity:.8,color:0x4a3a34});part('lash',tex.lash,{alphaTest:.3});if(!f)part('shoes',tex.shoes,{roughness:.35});
 if(V.hair=='braid'){const wrap=who=='Akos';part('braid',tex.braid,{alphaTest:.3,roughness:wrap?.62:.5}).material.color.multiplyScalar(wrap?2.6:1)}
 if(V.hair=='afro')add(afro(V,uv,1.35));
 if(w)garment(V,w,top,hem)}
/* the neck opening sits where the body is as wide as the drawn neckline */
function neckY(V,d){const H=V.H;for(let y=.87;y>.8;y-=.002){const h=cutAt(V,y*H,{arms:1});if(h.length&&Math.max(...h.map(p=>p[0]))>=d.nw+.35)return y*H}return .82*H}
function garment(V,w,top,hem){const H=V.H,d=w.d,g=w.g,N=144,R=[],red=[],top0=.822*H,uy=top0-d.ad,wy=top0-d.wy,limX=V.arm.L.o[0]+1.1,seed=x=>Math.sin(x*12.9898)*43758.5453%1;
 let base=null;const out=y=>{return cutAt(V,Math.max(y,V.land.hip*H-.5),{})};
 const M=84;for(let i=0;i<=M;i++){const y=lerp(hem,top,i/M);let h=out(y);const h2=y>uy?cutAt(V,y,{arms:1,lim:limX}):null;if(h.length<3)h=h2;if(!h||h.length<3)continue;const C=perim(h);let{c,o}=round(h,N),q;
  if(y>uy)q=null;else if(y>wy)q=4*lerp(d.ql,d.qc,(y-wy)/Math.max(.1,uy-wy));else q=4*lerp(d.qh,d.ql,(y-hem)/Math.max(.1,wy-hem));
  const up=q==null?smooth((y-uy)/(.795*H-uy)):0,want=q==null?4*d.qc:q,real=y<.785*H&&y>.47*H,tight=real&&want<C+.75,s=Math.max(want,C+1.5)/C,ez=clamp((want-C)/9,0,1.5),low=clamp((uy-y)/(uy-hem),0,1);
  const o2=h2?round(h2,N,c).o:null;R.push(o.map((p,k)=>{if(o2){const a=[p[0]*s,p[1]*s],z=o2[k],l=Math.hypot(z[0],z[1])||1,e=.3;return[c[0]+lerp(a[0],z[0]+z[0]/l*e,up),y,c[1]+lerp(a[1],z[1]+z[1]/l*e,up)]}const t=k/N*Math.PI*2,fold=1+low*ez*.034*(Math.cos(t*7+.6)+.6*Math.sin(t*11+y*.03)+.35*Math.cos(t*17+1.7))+ez*.006*Math.sin(y*.55+t*3)*(1-low*.4),a=.28;const l=Math.hypot(p[0],p[1])||1;return[c[0]+p[0]*s*fold+p[0]/l*a*(q==null?1:0),y+(i==M?.05:0),c[1]+p[1]*s*fold+p[1]/l*a*(q==null?1:0)]}));
  if(tight)red.push(R[R.length-1].map(p=>[c[0]+(p[0]-c[0])*1.012,p[1],c[1]+(p[2]-c[1])*1.012]))}
 /* front of the neck dips to the drawn depth */
 const last=R.length-1,dip=clamp(d.nf-1.6,0,3.2);for(let j=Math.max(0,last-12);j<=last;j++){const u=(j-last+12)/12;R[j]=R[j].map((p,k)=>{const t=k/N*Math.PI*2,fr=Math.max(0,Math.cos(t)),x=Math.abs(p[0])/(d.nw+1.2);return x<1?[p[0],p[1]-dip*u*u*fr*(1-x*x),p[2]+dip*u*u*fr*(1-x*x)*.5]:p})}
 const im=w.tex,tx=()=>texOf(im,{wrapS:1000,wrapT:1000}),mat=()=>std({map:tx(),roughness:w.rough??.85});
 T.root.add(cloth(R,mat(),w.size));if(red.length>1)T.root.add(cloth(red,new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:.62,side:2}),9));
 T.tight=red.length>1;
 /* sleeves hang from the arm: spare cloth falls underneath */
 for(const s of['L','R']){const A=V.arm[s],len=Math.min(d.sl,A.L-.4),S=[],n=26;for(let i=0;i<=n;i++){const t=lerp(len,-.7,i/n),h=cutArm(V,s,Math.max(t,1.2));if(h.length<3)continue;const C=perim(h),{c,o}=round(h,72),wd=2*lerp(d.w,d.sh,clamp((t-d.cap)/Math.max(1,d.sl-d.cap),0,1)),k=lerp((C+1.1)/C*(t<0?.93:1),Math.max(wd,C+1)/C,smooth((t-1.5)/5.5)),ro=C/6.283,ex=(k-1)*ro*.8;
   S.push(o.map((p,j)=>{const a=j/72*6.283,fd=1+.018*Math.sin(t*1.15+a*2)*clamp(t/4,0,1)+.02*Math.cos(a*5+s.charCodeAt(0))*clamp(t/8,0,1),u=c[0]+p[0]*k*fd-ex,v=c[1]+p[1]*k*fd;return[0,1,2].map(q=>A.o[q]+A.d[q]*t+A.u[q]*u+A.w[q]*v)}))}if(S.length>2){const e=S[S.length-1],m=[0,1,2].map(q=>e.reduce((a,p)=>a+p[q],0)/e.length-A.d[q]*.25);S.push(e.map(p=>p.map((v,q)=>lerp(v,m[q],.75))),e.map(()=>m));const x=cloth(S,mat(),w.size);x.castShadow=false;T.root.add(x)}}
 /* neckband and front slit in the trim colour */
 const tr=()=>std({color:lin(w.trim),roughness:.6}),r1=R[last],band=[r1.map(p=>[p[0]*1.012,p[1]-.35,p[2]*1.012+.02]),r1.map(p=>[p[0]*1.01,p[1]+.06,p[2]*1.01]),r1.map(p=>[p[0]*.96,p[1]+(g.men?.55:.12),p[2]*.96+.02])];T.root.add(cloth(band,tr(),9));
 const drop=g.sl?10:g.men?6:0;if(drop){const pl=[],hw=g.sl?.62:.42;let y=r1[0][1]-.45;for(let e=0;e<=22;e++){const Y=y-drop*e/22;let j=0;while(j<R.length-1&&R[j+1][0][1]<Y)j++;const a=R[j],b=R[Math.min(j+1,last)],u=clamp((Y-a[0][1])/((b[0][1]-a[0][1])||1),0,1),z=k=>lerp(a[k][2],b[k][2],u);pl.push([[-hw,Y,z(N-1)+.1],[hw,Y,z(1)+.1]])}const p=[],ix=[];pl.forEach((r,i)=>{p.push(...r[0],...r[1]);if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)});T.root.add(mesh(new Float32Array(p),null,ix,tr()));
  for(let b=0;b<(g.sl?4:2);b++){const j=pl[3+b*5],s=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.1,20),std({color:0xf2efe8,roughness:.3}));s.rotation.x=Math.PI/2;s.position.set(0,j[0][1],(j[0][2]+j[1][2])/2+.05);T.root.add(s)}}
 if(g.men)for(const s of[-1,1]){const L=[];for(let i=0;i<=30;i++){const y=lerp(.035,.475,i/30)*H,h=cutAt(V,Math.max(y,.085*H),{side:s});if(h.length<3)continue;const C=perim(h),{c,o}=round(h,60),th=perim(cutAt(V,.44*H,{side:s})),q=Math.max(C+1.4,lerp(16.5,th+2.2,smooth((y/H-.03)/.4))),k=q/C;L.push(o.map((p,j)=>[c[0]+p[0]*k*(1+.012*Math.cos(j/60*18.8+y*.4)),y,c[1]+p[1]*k]))}T.root.add(cloth(L,std({color:lin('#1f2126'),roughness:.9}),9))}}
const circ=(who,m,fr)=>perim(cutAt(shape(who,m),fr*m.h));
function tape(fr){if(!T)return;if(T.tape){T.root.remove(T.tape);T.tape=null}if(fr==null||!T.V)return;const y=fr*T.V.H,h=cutAt(T.V,y),{c,o}=round(h,120),r=dy=>o.map(p=>{const l=Math.hypot(p[0],p[1]);return[c[0]+p[0]*(1+.16/l),y+dy,c[1]+p[1]*(1+.16/l)]});T.tape=cloth([r(-.42),r(.42)],std({map:texOf(tapeTex(),{wrapS:1000,wrapT:1000}),roughness:.5}),6);T.root.add(T.tape)}
let tt;function tapeTex(){if(tt)return tt;const c=document.createElement('canvas');c.width=192;c.height=192;const x=c.getContext('2d');x.fillStyle='#ffd21f';x.fillRect(0,0,192,192);x.fillStyle='#1b1a10';for(let i=0;i<48;i++)x.fillRect(i*4,0,i%8?1:2,i%8?(i%4?9:14):27);return tt=c}
/* put the model inside a rectangle of the stage */
function draw(){if(!T)return;const c=T.r.domElement,W=c.clientWidth,Hh=c.clientHeight;if(!W||!Hh)return;if(T.w!=W||T.hh!=Hh){T.r.setSize(W,Hh,false);T.w=W;T.hh=Hh}const a=T.area||{x:0,y:0,w:W,h:Hh},H=T.fixH||(T.V?T.V.H:70),z=T.zoom,span=(H+7)/z,wide=(T.wear?46:44)/z,tn=Math.tan(Math.PI/18),dist=Math.max(span/a.h*Hh/2/tn,wide/a.w*Hh/2/tn),cy=T.cy!=null?T.cy*H:T.fixH?H/2:H/2-1.2;T.cam.aspect=W/Hh;T.cam.position.set(0,cy+dist*.045,dist);T.cam.lookAt(0,cy,0);T.cam.setViewOffset(W,Hh,W/2-(a.x+a.w/2),Hh/2-(a.y+a.h/2),W,Hh);T.root.rotation.y=T.yaw;T.r.render(T.sc,T.cam)}
/* where on the body did the finger land? height as a share of the person */
function heightAt(px,py){const c=T.r.domElement.getBoundingClientRect(),v=new THREE.Vector3((px-c.left)/c.width*2-1,1-(py-c.top)/c.height*2,.5).unproject(T.cam).sub(T.cam.position),t=(4-T.cam.position.z)/v.z;return(T.cam.position.y+v.y*t)/T.V.H}
function photo(){draw();const c=T.r.domElement,a=T.area||{x:0,y:0,w:c.clientWidth,h:c.clientHeight},k=c.width/c.clientWidth,o=document.createElement('canvas'),w=Math.min(a.w,a.h*.62);o.width=180;o.height=290;const x=o.getContext('2d'),g=x.createLinearGradient(0,0,0,290);g.addColorStop(0,'#efece7');g.addColorStop(1,'#d9d3ca');x.fillStyle=g;x.fillRect(0,0,180,290);x.drawImage(c,(a.x+a.w/2-w/2)*k,a.y*k,w*k,a.h*k,0,0,180,290);return o.toDataURL('image/jpeg',.72)}
/* the workroom behind: drawn once, then blurred like a photograph */
function room(W,H,paint){const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H,false);r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;const s=new THREE.Scene();s.background=new THREE.Color(0x070607);s.fog=new THREE.Fog(0x070607,260,560);const tall=H>W,cam=new THREE.PerspectiveCamera(tall?60:38,W/H,1,900);cam.position.set(0,60,tall?215:250);cam.lookAt(0,tall?40:52,0);
 s.add(new THREE.HemisphereLight(0xffe4d0,0x120c0c,.28));const lamp=(x,y,z,c,i)=>{const l=new THREE.PointLight(c,i,330,2);l.position.set(x,y,z);s.add(l);const b=new THREE.Mesh(new THREE.SphereGeometry(3.4,20,14),new THREE.MeshBasicMaterial({color:0xffe2ba}));b.position.set(x,y,z);s.add(b);const w=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,120),new THREE.MeshBasicMaterial({color:0x000000}));w.position.set(x,y+63,z);s.add(w);const sh=new THREE.Mesh(new THREE.ConeGeometry(11,9,32,1,true),new THREE.MeshStandardMaterial({color:0x161416,side:2,roughness:.5}));sh.position.set(x,y+4.5,z);s.add(sh)};
 lamp(-92,122,-14,0xffb877,1.5);lamp(78,128,-34,0xffb877,1.4);const red=new THREE.PointLight(0xff4a3d,1.1,260,2);red.position.set(130,30,20);s.add(red);
 const B=(w,h,d,x,y,z,o)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({roughness:.85,...o}));m.position.set(x,y,z);s.add(m);return m};
 B(700,400,4,0,160,-92,{color:0x2a2327});B(700,4,320,0,-2,0,{color:0x1c1614,roughness:.5});
 const cl=['wax','brocade','linen','voile','denim','jersey'];for(let r=0;r<4;r++){B(112,2.4,24,-108,18+r*30,-72,{color:0x3a271c});for(let i=0;i<11;i++){const k=cl[(i*2+r*3)%6],m=new THREE.Mesh(new THREE.CylinderGeometry(4.4,4.4,23,28),new THREE.MeshStandardMaterial({map:texOf(paint(k,(i+r)%3),{wrapS:1000,wrapT:1000}),roughness:.85}));m.rotation.x=Math.PI/2;m.position.set(-158+i*10,23.8+r*30,-70);s.add(m)}}
 B(2,130,24,-164,65,-72,{color:0x3a271c});B(2,130,24,-52,65,-72,{color:0x3a271c});
 for(const x of[62,168])B(1.8,86,1.8,x,43,-64,{color:0x0b0a0b,metalness:.7,roughness:.4});B(108,1.8,1.8,115,86,-64,{color:0x0b0a0b,metalness:.7,roughness:.4});
 for(let i=0;i<11;i++){const k=cl[(i*5+1)%6],m=B(5.6,44+(i%3)*5,20,70+i*9,82-(44+(i%3)*5)/2,-64,{map:texOf(paint(k,i%3),{wrapS:1000,wrapT:1000})});m.rotation.y=.12*Math.sin(i*3)}
 /* industrial machine on its table */
 B(74,3,34,-6+118,30,-14,{color:0x6d6a66,roughness:.4});for(const x of[80,144])B(3,30,26,x,15,-14,{color:0x26272a,metalness:.5});const st={color:0xd9d6cf,roughness:.35};B(34,8,9,112,35.5,-14,st);B(9,20,9,126,46,-14,st);B(36,8,8,111,56,-14,st);B(8,13,8,96,49,-14,st);const wh=new THREE.Mesh(new THREE.CylinderGeometry(6,6,3,30),new THREE.MeshStandardMaterial({color:0x232326,metalness:.6,roughness:.3}));wh.rotation.z=Math.PI/2;wh.position.set(133,53,-14);s.add(wh);
 for(const[x,c]of[[104,0xff4a3d],[112,0xf2efe8],[119,0x1767a8]]){const q=new THREE.Mesh(new THREE.ConeGeometry(2.6,8,20),new THREE.MeshStandardMaterial({color:c}));q.position.set(x,64,-14);s.add(q)}
 r.render(s,cam);const u=r.domElement.toDataURL('image/jpeg',.85);r.dispose();r.forceContextLoss&&r.forceContextLoss();return u}
return{load,setup,person,shape,tape,circ,draw,heightAt,photo,room,get T(){return T},get list(){return man.people}}})();
