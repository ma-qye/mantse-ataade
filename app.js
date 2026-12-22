{
const $=i=>document.getElementById(i),P=$('panel'),app=$('app'),gl=$('gl'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const BRAND='Mantsɛ Ataade';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const IC={thread:'<path d="M7 3h10M7 21h10M8 3v18M16 3v18M8 8l8-3M8 13l8-3M8 18l8-3"/>',back:'<path d="M15 5l-7 7 7 7"/>',go:'<path d="M7 17 17 7M8 7h9v9"/>',cap:'<path d="M12 5 2 10l10 5 10-5zM6 12.5V17c3 2.6 9 2.6 12 0v-4.5"/>',cut:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.8 20 18M8.5 16.2 20 6"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',book:'<path d="M12 7a2.2 2.2 0 1 1 2-3M12 7 3 14.5c-1 1-.4 2.5 1 2.5h16c1.4 0 2-1.500 1-2.500z"/>',next:'<path d="M9 5l7 7-7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',home:'<path d="M4 21V10l8-6 8 6v11M9 21v-6h6v6"/>',bag:'<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>'},ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
/* ---------- clients, garments and cloth: edit these lists to add more ---------- */
const PEOPLE=[
{id:'Kojo',n:'Kojo',t:'Tall and slim',f:0,g:'kaftan',skin:3,m:{h:73,neck:14.5,sh:17,chest:36,waist:30,hip:36,bicep:11.5},want:'It’s my son’s naming ceremony. I want a kaftan that looks crisp and formal.',good:{brocade:2,wax:1,linen:1}},
{id:'Nii',n:'Nii',t:'Broad chest',f:0,g:'top',skin:4,m:{h:70,neck:16.5,sh:19.5,chest:44,waist:34,hip:40,bicep:15.5},want:'I need a cool, easy top for hot weekends. Don’t squeeze my chest.',good:{linen:2,voile:1,wax:1,jersey:1}},
{id:'Mensah',n:'Mr Mensah',t:'Full belly',f:0,g:'kaftan',skin:4,m:{h:68,neck:17,sh:18.5,chest:44,waist:49,hip:45,bicep:14.5},want:'A kaftan for a wedding, please. The last one pulled across my stomach.',good:{brocade:2,wax:1,linen:1}},
{id:'Adwoa',n:'Adwoa',t:'Full hips',f:1,g:'dress',skin:3,m:{h:65,neck:13.5,sh:15.5,chest:38,waist:31,hip:46,bicep:12.5},want:'A bright dress for thanksgiving service. It must pass my hips.',good:{wax:2,brocade:1,linen:1}},
{id:'Efua',n:'Efua',t:'Petite',f:1,g:'dress',skin:2,m:{h:60,neck:12.5,sh:14,chest:32,waist:26,hip:35,bicep:10},want:'Something light and floaty for the beach. I’m small, so don’t drown me.',good:{voile:2,linen:1,jersey:1}},
{id:'Akos',n:'Auntie Akos',t:'Plus size',f:1,g:'dress',skin:4,m:{h:64,neck:15,sh:16.5,chest:50,waist:46,hip:53,bicep:16.5},want:'A smart dress for church with some body to it. I like to sit in comfort.',good:{brocade:2,wax:2,linen:1}}];
const GAR={kaftan:{n:'Kaftan',len:.53,ease:[8,12],flare:.75,sl:1,men:1,cap:4.5,hem:1.5},top:{n:'Short-sleeve top',len:.4,ease:[4,7],flare:0,sl:0,men:1,cap:4.5,hem:1},dress:{n:'Loose dress',len:.56,ease:[5,8],flare:1.5,sl:0,men:0,cap:5,hem:1.5}};
const CLOTH={
wax:{n:'Wax print cotton',d:'Bright, firm, easy to sew',c:[['#e8a417','#7a1f2b'],['#1767a8','#f4e9d0'],['#c8371f','#1f2a5a']],needle:'90/14',seam:'over',r:.82},
brocade:{n:'Cotton brocade',d:'Shiny, stiff, formal',c:[['#16508f','#3a75b5'],['#f1f0ea','#d2cfc0'],['#5d2a70','#7a4390']],needle:'90/14',seam:'over',r:.52},
linen:{n:'Linen',d:'Cool, breathes, creases',c:[['#d9c9a8','#c4b28d'],['#7f9aa6','#6c8894'],['#f3efe4','#dfd9c8']],needle:'90/14',seam:'over',r:.95},
voile:{n:'Cotton voile',d:'Very light and floaty',c:[['#f7b9b0','#fbd9d3'],['#bfe3ea','#e2f4f7'],['#fff6d8','#f3e3a5']],needle:'70/10',seam:'french',r:.9},
denim:{n:'Denim',d:'Heavy and hard-wearing',c:[['#2f4d78','#4c6a94'],['#20242e','#3a4050'],['#7793b8','#93acca']],needle:'100/16',seam:'felled',r:.95},
jersey:{n:'Jersey',d:'Stretchy T-shirt knit',c:[['#26313a','#e9edf0'],['#a32638','#f3dede'],['#e8e8e4','#5b6b73']],needle:'75/11 ballpoint',seam:'stretch',r:.95}};
const NEED={'70/10':'Fine cloth','75/11 ballpoint':'Knits: slides between the loops','90/14':'Medium woven cloth','100/16':'Heavy cloth'};
const SEAM={over:['Plain seam, overlocked','Quick, flat, strong on medium cloth'],french:['French seam','Hides raw edges on light, see-through cloth'],felled:['Flat-felled seam','Two rows of stitching, for heavy cloth'],stretch:['Overlock or stretch stitch','Gives when the cloth stretches']};
const ORDER=[['Join the shoulders','Front to back, right sides together'],['Finish the neck','Easier now, while the garment is flat'],['Set in the sleeves','Middle of the sleeve meets the shoulder seam'],['Close the sides','One long seam: hem, underarm, then sleeve'],['Turn up the hems','Bottom and sleeves, last of all']];
const LESSON=[{t:'Take a measurement',d:'Where the tape sits for chest, waist and hips',s:1,u:0},{t:'Follow the grain',d:'Lay the pieces so the garment hangs straight',s:3,u:2},{t:'Cut a curve',d:'Steady scissors round an armhole',s:3,u:3},{t:'Sew in the right order',d:'What to join first, and what waits',s:4,u:0},{t:'Steer the machine',d:'Keep a straight seam at speed',s:4,u:3}];
const SKIN=['#dba57c','#bd8258','#99613d','#7a4a30','#5b3625','#42271c'];
/* ---------- numbers ---------- */
let unit='in';
const fmt=v=>{if(unit=='cm')return(Math.round(v*2.54*2)/2)+' cm';const e=Math.round(v*8),w=Math.floor(e/8),r=e%8,f={0:'',1:'⅛',2:'¼',3:'⅜',4:'½',5:'⅝',6:'¾',7:'⅞'}[r];return(w||!r?w:'')+f+' in'};
const bez=(p,a,b,q,n=24)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*u*p[k]+3*u*u*t*a[k]+3*u*t*t*b[k]+t*t*t*q[k])});
const plen=a=>a.reduce((s,p,i)=>i?s+Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1]):0,0);
const MK=['chest','waist','hip'],widest=m=>MK.reduce((a,k)=>m[k]>m[a]?k:a,'chest');
/* Half-pattern on the fold. x runs out from the fold, y runs down from the neck point. Inches. */
function draft(gk,m,base,ease){
 const g=GAR[gk],L=g.len*m.h,ad=m.chest/8+4.5,wide=gk=='dress'?.75:0,nw=m.neck/6+wide,nf=m.neck/6+.5+wide,nb=1,s=m.sh/2+.25,dr=1.6;
 const qc=(m.chest+ease)/4,ql=Math.max(qc,(m[base]+ease)/4),wy=(base=='waist'?.21:.32)*m.h,qh=ql+g.flare;
 const arm=bez([s,dr],[s-.9,dr+(ad-dr)*.5],[Math.min(s-.6,qc-.5),ad],[qc,ad]),nk=d=>bez([nw,0],[nw,d*.6],[nw*.55,d],[0,d]);
 const al=plen(arm);let cap=g.cap,w=8;
 for(;cap>1.5;cap-=.25){let a=1,b=al+1;for(let i=0;i<30;i++){w=(a+b)/2;plen(bez([0,0],[w*.4,0],[w*.55,cap],[w,cap]))>al+.15?b=w:a=w}if(2*w>=m.bicep+2)break}
 const sl=g.sl?.33*m.h:9,sh=g.sl?Math.max(w*.62,4.5):w*.88,half=bez([0,0],[w*.4,0],[w*.55,cap],[w,cap]);
 const body=d=>[...nk(d).reverse(),...arm,[ql,wy],[qh,L],[0,L]];
 return{L,ad,nw,nf,nb,s,dr,qc,ql,wy,qh,arm,nk,al,cap,w,sl,sh,front:body(nf),back:body(nb),sleeve:[...half.map(p=>[-p[0],p[1]]).reverse(),...half,[sh,sl],[-sh,sl]]};
}
function yards(d,g,sa,width){const half=width/2,L=d.L+sa+g.hem,beside=half-d.qh-sa>=2*(d.w+sa);return Math.ceil(((L*2+(beside?0:d.sl+sa+g.hem))/36+.12)*4)/4}
const yd=v=>unit=='cm'?(Math.ceil(v*.9144*10)/10)+' metres':({.25:'¼',.5:'½',.75:'¾'}[v%1]?(Math.floor(v)||'')+{.25:'¼',.5:'½',.75:'¾'}[v%1]:v)+' yards';
/* ---------- state ---------- */
const fresh=i=>({step:0,person:i,gar:PEOPLE[i].g,skin:PEOPLE[i].skin,more:0,mi:0,tape:.66,read:null,mpts:[],cloth:null,col:0,base:null,ease:2,sa:0,sub:0,rot:[1,0,1],cut:null,ord:[],miss:0,mix:[3,0,4,2,1],needle:null,seam:null,sew:null,saved:0,lesson:-1});
let S=fresh(3),view='house',rail=[],best={},real={gar:'kaftan',f:0,base:'hip',m:{h:69,neck:16,sh:18,chest:41,waist:38,hip:42,bicep:13.5},ease:9,sa:.5,width:45,i:-1},price={yards:3,yard:60,trims:25,sewer:80,hours:2,rate:30,trip:20,profit:35,item:'Kaftan',who:''},own=null,ready=0;
try{const j=JSON.parse(localStorage.getItem('sewstudio1')||'{}');rail=j.rail||[];best=j.best||{};if(j.real)real={...real,...j.real};if(j.price)price={...price,...j.price};if(j.unit)unit=j.unit}catch(e){}
const keep=()=>{try{localStorage.setItem('sewstudio1',JSON.stringify({rail,best,real,price,unit}))}catch(e){}};
const who=()=>PEOPLE[S.person],G=()=>GAR[S.gar],T=()=>Body3D.T;
/* ---------- cloth textures ---------- */
const tc={};
function paint(k,ci){const id=k+ci;if(k=='own')return own;if(tc[id])return tc[id];const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),[a,b]=CLOTH[k].c[ci];x.fillStyle=a;x.fillRect(0,0,512,512);x.save();x.scale(2,2);let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;x.fillStyle=x.strokeStyle=b;
 if(k=='wax'){const ro=(X,Y)=>{for(let r=52;r>8;r-=15){x.lineWidth=6;x.beginPath();x.arc(X,Y,r,0,7);x.stroke()}for(let i=0;i<12;i++){x.save();x.translate(X,Y);x.rotate(i*Math.PI/6);x.beginPath();x.ellipse(0,-66,5,9,0,0,7);x.fill();x.restore()}};[[64,64],[192,192]].forEach(p=>ro(...p));[[192,64],[64,192]].forEach(([X,Y])=>{for(let i=0;i<4;i++){x.save();x.translate(X,Y);x.rotate(i*Math.PI/2+.78);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(22,-26,0,-54);x.quadraticCurveTo(-22,-26,0,0);x.fill();x.restore()}})}
 if(k=='brocade')for(const[X,Y]of[[64,64],[192,192],[192,64],[64,192]]){for(let i=0;i<8;i++){x.save();x.translate(X,Y);x.rotate(i*Math.PI/4);x.beginPath();x.ellipse(0,-30,8,20,0,0,7);x.fill();x.restore()}x.beginPath();x.arc(X+64,Y,5,0,7);x.arc(X,Y+64,5,0,7);x.fill()}
 if(k=='linen')for(let i=0;i<256;i+=3){x.globalAlpha=.15+R()*.5;x.fillRect(0,i,256,1.5);x.fillRect(i,0,1.5,256)}
 if(k=='voile')for(let i=0;i<256;i+=32)x.fillRect(i,0,10,256);
 if(k=='denim'){x.lineWidth=2;for(let i=-256;i<256;i+=8){x.beginPath();x.moveTo(i,256);x.lineTo(i+256,0);x.stroke()}}
 if(k=='jersey')for(let i=0;i<256;i+=64)x.fillRect(0,i,256,12);
 x.restore();x.globalAlpha=.05;for(let i=0;i<512;i+=2){x.fillStyle=i%4?'#000':'#fff';x.fillRect(0,i,512,1);x.fillRect(i,0,1,512)}
 return tc[id]=c}
const colour=(k,ci)=>k=='own'?'#8a8f94':CLOTH[k].c[ci][0],sizeOf=k=>k=='linen'||k=='denim'?6:k=='own'?20:8.5;
/* ---------- the model on stage ---------- */
let last='';
function dress(w,p=who(),tone=S.skin){if(!ready||!T())return;const key=JSON.stringify([w&&[w.g,w.k,w.c,w.d],p.id,p.m,tone]);if(key==last&&w?.k!='own')return;last=key;
 if(w)w={g:GAR[w.g],d:w.d,tex:paint(w.k,w.c),size:sizeOf(w.k),rough:w.k=='own'?.85:CLOTH[w.k].r,col:colour(w.k,w.c),trim:w.k=='own'?'#1c1d22':CLOTH[w.k].c[w.c][1]};
 Body3D.person(p.id,p.m,{tone,wear:w});T().wear=!!w}
const wearing=(ease,base)=>({g:S.gar,k:S.cloth,c:S.col,d:draft(S.gar,who().m,base||widest(who().m),ease)});
const show3=()=>{if(ready)Body3D.draw()};
/* keep the model in the free space above (or beside) the card */
function area(){const a=app.getBoundingClientRect(),p=P.getBoundingClientRect(),wide=innerWidth>=900,pg=P.classList.contains('page'),top=wide?(view=='home'&&!S.step?70:110):(view=='home'&&!S.step?84:92+($('tag').hidden?0:36));
 const r=pg||P.hidden?{x:0,y:top,w:a.width,h:a.height-top-20}:wide?{x:110,y:top,w:p.left-a.left-120,h:a.height-top-16}:{x:0,y:top,w:a.width,h:p.top-a.top-top+(view=='home'&&!S.step?6:-6)};
 if(T())T().area=r;const w=$('work');w.style.width=(wide?p.left-a.left-28:a.width)+'px';w.style.height=(wide?a.height:p.top-a.top+30)+'px';return r}
let spin=0,spinV=0,resurf=null;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
{let dn=null;gl.onpointerdown=e=>{spin=0;spinV=0;if(!T())return;dn=[e.clientX,T().yaw,e.clientY,e.clientX,performance.now(),0];try{gl.setPointerCapture(e.pointerId)}catch(_){}if(gl.classList.contains('tap'))setTape(Body3D.heightAt(e.clientX,e.clientY))};
gl.onpointermove=e=>{if(!dn||!T())return;const now=performance.now(),dt=Math.max(1,now-dn[4]);dn[5]=dn[5]*.4+.6*((e.clientX-dn[3])*.012/dt*16.7);dn[3]=e.clientX;dn[4]=now;T().yaw=dn[1]+(e.clientX-dn[0])*.012;if(gl.classList.contains('tap')&&Math.abs(e.clientY-dn[2])>5)setTape(Body3D.heightAt(e.clientX,e.clientY));show3()};
gl.onpointerup=gl.onpointercancel=()=>{if(dn&&performance.now()-dn[4]<90&&!gl.classList.contains('tap'))spinV=clamp(dn[5],-.25,.25);dn=null};
gl.onkeydown=e=>{if(T()&&(e.key=='ArrowLeft'||e.key=='ArrowRight')){T().yaw+=e.key=='ArrowLeft'?-.2:.2;show3();e.preventDefault()}}}
/* ---------- drawing patterns ---------- */
const pts=a=>a.map(p=>p.map(v=>v.toFixed(2)).join()).join(' ');
function allow(poly,sa,hem,sleeve){const n=poly.length,ar=poly.reduce((s,p,i)=>{const q=poly[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0),dir=ar>0?1:-1,L=Math.max(...poly.map(p=>p[1]));
 return poly.map((p,i)=>{const a=poly[(i-1+n)%n],b=poly[(i+1)%n],nor=(u,v)=>{const dx=v[0]-u[0],dy=v[1]-u[1],l=Math.hypot(dx,dy)||1;return[dy/l*dir,-dx/l*dir]};
  const w=(u,v)=>!sleeve&&u[0]==0&&v[0]==0?0:Math.abs(u[1]-L)<.01&&Math.abs(v[1]-L)<.01?hem:sa;
  const n1=nor(a,p),n2=nor(p,b),d1=w(a,p),d2=w(p,b),cr=n1[0]*n2[1]-n1[1]*n2[0];
  if(Math.abs(cr)<.25)return[p[0]+(n1[0]*d1+n2[0]*d2)/2,p[1]+(n1[1]*d1+n2[1]*d2)/2];
  return[p[0]+(d1*n2[1]-d2*n1[1])/cr,p[1]+(n1[0]*d2-n2[0]*d1)/cr]})}
function sheet(d,g,sa,hi,piece='front'){const sl=piece=='sleeve',po=sl?d.sleeve:piece=='back'?d.back:d.front,out=allow(po,sa,g.hem,sl),x0=sl?-d.w-5:-3,W=sl?2*d.w+10:d.qh+9,H=(sl?d.sl:d.L)+5,f=H/28+.35,on=k=>hi==k||(Array.isArray(hi)&&hi.includes(k)),red='#d92316';
 const ln=(k,a)=>`<polyline points="${pts(a)}" fill="none" stroke="${on(k)?red:'currentColor'}" stroke-width="${on(k)?.42:.14}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const tx=(x,y,t,a='start')=>`<text x="${x}" y="${y}" font-size="${f}" text-anchor="${a}" fill="${red}" stroke="#fff" stroke-width="${f/4}" paint-order="stroke" font-weight="600">${t}</text>`;let s='';
 s+=`<polygon points="${pts(out)}" fill="${on('sa')?'#ffd21f':'none'}" fill-opacity=".6" stroke="currentColor" stroke-width=".12" stroke-dasharray=".6 .4"/><polygon points="${pts(po)}" fill="#fff"/>`;
 if(sl){const hf=d.sleeve;s+=ln('cap',hf.slice(0,-2))+ln('under',[hf[hf.length-3],[d.sh,d.sl]])+ln('under',[hf[0],[-d.sh,d.sl]])+ln('shem',[[-d.sh,d.sl],[d.sh,d.sl]])+`<path d="M0 ${d.cap+1}V${d.sl-1}" stroke="currentColor" stroke-width=".1" stroke-dasharray=".4 .4"/>`;if(on('swid'))s+=ln('swid',[[-d.w,d.cap],[d.w,d.cap]])+tx(.7,d.cap-.4,fmt(2*d.w));if(on('cap'))s+=ln('cap',[[0,0],[0,d.cap]])+tx(.5,d.cap*.7,fmt(d.cap));if(on('slen'))s+=ln('slen',[[0,0],[0,d.sl]])+tx(.5,d.sl*.6,fmt(d.sl));if(on('shem'))s+=tx(0,d.sl-.5,fmt(2*d.sh),'middle')}
 else{const nd=piece=='back'?d.nb:d.nf;s+=ln('len',[[0,nd],[0,d.L]])+ln('neck',d.nk(nd))+ln('sho',[[d.nw,0],[d.s,d.dr]])+ln('arm',d.arm)+ln('side',[[d.qc,d.ad],[d.ql,d.wy],[d.qh,d.L]])+ln('hem',[[0,d.L],[d.qh,d.L]])+`<text transform="translate(-1 ${d.L*.6}) rotate(-90)" font-size="${f*.85}" text-anchor="middle" fill="currentColor">Fold of the cloth</text>`;
  if(on('len'))s+=ln('len',[[0,0],[0,d.L]])+tx(.6,d.L*.72,fmt(d.L));if(on('chest'))s+=ln('chest',[[0,d.ad],[d.qc,d.ad]])+tx(.6,d.ad-.5,fmt(d.qc)+' out')+tx(.6,d.ad+f,fmt(d.ad)+' down');
  if(on('neck'))s+=tx(d.nw+.4,-.3,fmt(d.nw)+' out')+tx(.6,nd+f,fmt(nd)+' down');if(on('sho'))s+=tx(d.s+.6,d.dr,fmt(d.s)+' out')+tx(d.s+.6,d.dr+f,fmt(d.dr)+' down');
  if(on('side'))s+=ln('side',[[0,d.wy],[d.ql,d.wy]])+tx(.6,d.wy-.5,fmt(d.ql)+' out');if(on('hem'))s+=tx(.6,d.L-.6,fmt(d.qh))}
 return`<div class="sheet"><svg viewBox="${x0} -2.5 ${W} ${H}" role="img" aria-label="${piece} pattern piece">${s}</svg></div>`}
/* ---------- screens ---------- */
const btn=(id,t,c='go',x='')=>`<button id="${id}" class="${c}" ${x}>${t}</button>`,on=(id,f)=>{const e=$(id);if(e)e.onclick=f},each=(q,f)=>P.querySelectorAll(q).forEach((e,i)=>e.onclick=()=>f(e.dataset.k??i,e));
const stars=n=>`<span class="stars" aria-label="${n} out of 5 stars">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 24 24" class="${i>n?'e':''}" aria-hidden="true"><path d="m12 2 3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.800 5.700 21.400l1.500-7.100L1.800 9.400 9 8.600z"/></svg>`).join('')}</span>`;
const say=t=>{$('tag').textContent=t;$('tag').hidden=!t};
function stage(mode,tag,tap){gl.hidden=mode!='3d';$('work').hidden=mode!='work';$('house').hidden=mode!='house';$('still').hidden=mode!='still';if(mode!='still')$('still').innerHTML='';say(tag);gl.classList.toggle('tap',!!tap);P.className=mode=='page'?'page':'';$('mark').hidden=!(view=='house'||view=='look'||(view=='home'&&!S.step&&S.lesson<0))}
function html(h,c){P.innerHTML=h;if(c)P.classList.add(c)}
function go(s,sub=0){S.step=s;S.sub=sub;show()}
let stop=()=>{};
let lastKey='',pend=0,err3=0;
const need3d=()=>view=='home'||(view=='real'&&real.i<0)||(view=='look'&&look3d);
const TT={house:[BRAND,'The house'],home:['Practise','A client is waiting'],look:['The look','Sample look'],learn:['Learn','One skill at a time'],real:['Cut for real','From real measurements'],biz:['Business','Orders, collection and prices'],read:['Read a garment','With Claude']};
function show(){stop();stop=()=>{};spin=0;spinV=0;resurf=null;T()&&(T().zoom=1,T().cy=null,T().fixH=null);
 const play=view=='home'&&S.step>0,guide=view=='real'&&real.i>=0,les=S.lesson>=0,top=!(play||guide||view=='look'||view=='read');P.hidden=false;
 const key=[view,S.step,S.sub,real.i>=0?real.i:-1,biz.tab,biz.edit,biz.piece,biz.pedit,S.lesson,lookSel].join('|'),moved=key!=lastKey;lastKey=key;if(moved)P.scrollTop=0;
 $('unit').textContent=unit;$('unit').hidden=view=='house'||view=='look';$('back').hidden=view=='house';$('back').innerHTML=ic('back');$('back').setAttribute('aria-label','Back');$('crumb').classList.toggle('brand',view=='house');
 $('prog').hidden=!play||les;$('prog').innerHTML=[1,2,3,4,5].map(i=>`<i class="${i<S.step?'d':i==S.step?'o':''}"></i>`).join('');
 $('nav').hidden=!top;app.classList.toggle('navon',top);
 const tt=TT[view]||TT.house;$('t1').textContent=play?(les?LESSON[S.lesson].t:who().n):guide?GAR[real.gar].n:view=='look'?(LOOKS.find(l=>l.id==lookSel)||{n:'The look'}).n:tt[0];
 $('t2').textContent=play?(les?'Lesson':G().n+', '+['','measuring','cloth','cutting','sewing','fitting'][S.step]):guide?`Step ${real.i+1} of 14`:tt[1];
 const nv={look:'house',read:'learn'}[view]||view;document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v==nv?'page':'false'));
 if(!ready&&need3d()&&!(view=='look')){stage('page');pend=1;html(`<div class="card wait">${err3?'<h3>The 3D studio couldn’t open</h3><p class="soft">Check the connection and open the page again. The house, lessons and business still work.</p>':'<div class="spin"></div><h3>Setting up the studio</h3><p class="soft">The 3D clients are loading. It happens once, then it’s quick.</p>'}</div>`);P.classList.add('rise');return}
 if(view=='look'&&look3d&&!ready)pend=1;
 if(view=='house')house();else if(view=='home')[client,measure,cloth,cut,sew,fitting][S.step]();else({look:lookView,learn,real:realCut,biz:bizView,read:readerView,price:prices,rail:journal})[view]();
 if(moved&&!P.hidden&&!calm){P.classList.remove('rise');void P.offsetWidth;P.classList.add('rise')}
 area();resurf&&resurf();show3()}
function nav(v){const run=()=>{view=v;show()};if(document.startViewTransition&&!calm)try{document.startViewTransition(run);return}catch(e){}run()}
/* pick a client */
function client(){stage('3d');const p=who();dress(clientLook());spin=calm?0:1;
 html(`<div class="names" role="group" aria-label="Clients">${PEOPLE.map((q,i)=>`<button data-k="${i}" aria-pressed="${i==S.person}">${q.n}</button>`).join('')}</div>
 <div class="txt"><h2>${p.t}, wants a ${G().n.toLowerCase()}</h2></div>${btn('start',ic('go'),'rd red go1',`aria-label="Start sewing for ${p.n}"`)}<p class="soft">“${p.want}”</p>
 ${S.more?`<div class="row">${Object.entries(GAR).filter(([k,g])=>p.f?!g.sl||1:g.men).map(([k,g])=>`<button class="alt gk" data-k="${k}" aria-pressed="${k==S.gar}">${g.n}</button>`).join('')}</div><div class="sw">${SKIN.map((c,i)=>`<button data-k="${i}" style="background:${c}" aria-label="Skin tone ${i+1}" aria-pressed="${i==S.skin}"></button>`).join('')}</div>`:btn('more','Change garment or skin tone','alt')}`,'home');
 each('.names button',k=>{const l=P.querySelector('.names').scrollLeft;S=fresh(+k);show();P.querySelector('.names').scrollLeft=l});{const n=P.querySelector('.names'),b=n.querySelector('[aria-pressed=true]');n.scrollLeft=b.offsetLeft-(n.clientWidth-b.clientWidth)/2}
 each('.gk',k=>{S.gar=k;show()});each('.sw button',k=>{S.skin=+k;show()});on('more',()=>{S.more=1;show()});on('start',()=>go(1))}
/* on the first screen people wear what a good result could look like */
function clientLook(){const p=who(),k=Object.keys(p.good).find(k=>p.good[k]==2),e=G().ease;return{g:S.gar,k,c:0,d:draft(S.gar,p.m,widest(p.m),(e[0]+e[1])/2)}}
/* measure */
const mname=k=>k=='chest'&&who().f?'bust':k=='hip'?'hips':k,MTIP={chest:'round the fullest part, under the arms',waist:'where the body bends, about level with the elbow',hip:'round the fullest part of the seat'};
const land=k=>Body3D.shape(who().id,who().m).land[k];
function setTape(f){if(S.read||S.step!=1)return;S.tape=clamp(f,.47,.79);Body3D.tape(S.tape);const o=$('reads');if(o)o.textContent=fmt(Body3D.circ(who().id,who().m,S.tape));show3()}
function measure(){const k=MK[S.mi],r=S.read;stage('3d',r?'':'Touch the body to move the tape',!r);dress();if(T()){T().yaw=-.25;T().zoom=1.45;T().cy=.69;Body3D.tape(S.tape)}
 html(r?`<h2 class="${r.p>=.6?'ok':'no'}">${r.p==1?'Right on it':r.p?'Close enough to learn from':'Not quite there'}</h2><p>The ${mname(k)} goes ${MTIP[k]}. ${who().n} measures <b>${fmt(who().m[k])}</b>.</p>${btn('next',S.mi<2?'Next measurement':S.lesson>=0?'See your score':'Choose the cloth')}`
 :`<h2>Measure the ${mname(k)}</h2><p>The tape reads <b id="reads">${fmt(Body3D.circ(who().id,who().m,S.tape))}</b> here.</p><div class="row">${btn('up','Move up','alt')}${btn('down','Move down','alt')}</div>${btn('read','Take the measurement')}`);
 on('up',()=>setTape(S.tape+.01));on('down',()=>setTape(S.tape-.01));
 on('read',()=>{const e=Math.abs(S.tape-land(k))*who().m.h,p=e<1.6?1:e<3.2?.6:0;S.mpts.push(p);S.read={p};S.tape=land(k);show()});
 on('next',()=>{S.read=null;if(S.mi<2){S.mi++;S.tape=[.66,.7,.57][S.mi];show()}else if(!lessonEnd(S.mpts.reduce((a,b)=>a+b)/3,'Keep the tape level all the way round, and don’t pull it tight.'))go(2)})}
/* cloth */
function cloth(){if(!S.cloth)S.cloth='wax';const t=G().ease;stage('3d');dress(wearing((t[0]+t[1])/2));const c=S.cloth=='own'?null:CLOTH[S.cloth];
 html(`<h2>Choose the cloth</h2><p class="soft">“${who().want}”</p><div class="cloths">${Object.entries(CLOTH).map(([k,c])=>`<button data-k="${k}" aria-pressed="${k==S.cloth}"><canvas width="236" height="168" data-c="${k}"></canvas>${c.n}</button>`).join('')}</div>
 ${c?`<div class="row" style="align-items:center"><p>${c.d}</p><div class="sw" style="justify-content:flex-end">${c.c.map((q,i)=>`<button data-k="${i}" aria-label="Colour ${i+1}" aria-pressed="${i==S.col}" style="background:linear-gradient(135deg,${q[0]} 60%,${q[1]} 60%)"></button>`).join('')}</div></div>`:'<p>Your own cloth is on the model.</p>'}
 ${btn('use','Use this cloth')}<label class="alt" style="display:grid;place-content:center;cursor:pointer">Try a photo of my own cloth<input id="photo" type="file" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label>`);
 P.querySelectorAll('canvas').forEach(c=>{const x=c.getContext('2d');x.drawImage(paint(c.dataset.c,c.dataset.c==S.cloth?S.col:0),0,0,350,250,0,0,236,168)});
 const at=()=>P.querySelector('.cloths').scrollLeft;each('.cloths button',k=>{const l=at(),y=P.scrollTop;S.cloth=k;S.col=0;show();P.querySelector('.cloths').scrollLeft=l;P.scrollTop=y});each('.sw button',k=>{const l=at(),y=P.scrollTop;S.col=+k;show();P.querySelector('.cloths').scrollLeft=l;P.scrollTop=y});on('use',()=>go(3));
 $('photo').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=512;const q=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-q)/2,(im.height-q)/2,q,q,0,0,512,512);URL.revokeObjectURL(im.src);own=c;S.cloth='own';last='';show()};im.src=URL.createObjectURL(f)}}
const ct=()=>S.cloth=='own'?CLOTH.wax:CLOTH[S.cloth];
/* cut */
function cut(){const m=who().m,g=G();
 if(S.sub==0){stage('3d');dress();if(T()){T().zoom=1.6;T().cy=.62}html(`<h2>Where does ${who().n} need the most room?</h2><p class="soft">The cloth must clear the widest part of the body.</p><div class="pick">${MK.map(k=>`<button data-k="${k}"><b style="flex:1">${mname(k)[0].toUpperCase()+mname(k).slice(1)}</b><b>${fmt(m[k])}</b></button>`).join('')}</div><div id="fb"></div>`);
  const mark=k=>{const w=m[widest(m)],ok=m[k]==w;P.querySelectorAll('.pick button').forEach(b=>{b.disabled=true;if(m[b.dataset.k]==w)b.classList.add('right');else if(b.dataset.k==k)b.classList.add('wrong')});$('fb').innerHTML=`<p class="${ok?'ok':'no'}" style="margin-bottom:14px">${ok?'Yes. Cut for that and the rest will fit.':'That can pull. '+who().n+' is widest at the '+mname(widest(m))+'. We’ll sew it your way, so you can see what happens.'}</p>${btn('n1','Draw the pattern')}`;on('n1',()=>go(3,1));area();show3()};
  if(S.base)mark(S.base);each('.pick button',k=>{S.base=k;mark(k)})}
 else if(S.sub==1){stage('3d','Red means it is too tight');if(T()){T().zoom=1.25;T().cy=.58}let q=0;const up=()=>{$('oe').textContent=fmt(S.ease);$('os').textContent=fmt(S.sa);$('pat').innerHTML=sheet(draft(S.gar,m,S.base,S.ease),g,S.sa,S.sa?'sa':null);if(!q)q=requestAnimationFrame(()=>{q=0;dress(wearing(S.ease,S.base));show3()})};
  html(`<h2>Give it room</h2><div class="sl"><label for="ease">Room to move, all round <output id="oe"></output></label><input id="ease" type="range" min="0" max="16" step=".5" value="${S.ease}"></div><div class="sl"><label for="sa">Extra cloth for the seams <output id="os"></output></label><input id="sa" type="range" min="0" max="1.5" step=".125" value="${S.sa}"></div>${btn('n2','Lay it on the cloth')}<div id="pat"></div>`,'low');
  $('ease').oninput=e=>{S.ease=+e.target.value;up()};$('sa').oninput=e=>{S.sa=+e.target.value;up()};up();on('n2',()=>go(3,2))}
 else if(S.sub==2)lay();else trace()}
function fit(w,h,poly,pad){const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys),k=Math.min((w-2*pad)/(b-a),(h-2*pad)/(d-c));return{k,x:(w-(a+b)*k)/2,y:(h-(c+d)*k)/2}}
function surf(){const c=$('work'),w=c.clientWidth,h=c.clientHeight,r=Math.min(devicePixelRatio,2);c.width=w*r;c.height=h*r;const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);return{c,w,h,x,top:innerWidth>=900?100:134,bot:innerWidth>=900?30:44}}
function pat(x,s,dx=0,dy=0){const p=x.createPattern(paint(S.cloth,S.col),'repeat');p.setTransform&&p.setTransform(new DOMMatrix().translate(dx,dy).scale(s));return p}
/* the cutting table: dark mat with a grid, cloth on top under a warm lamp */
function table(x,w,h){x.fillStyle='#17181b';x.fillRect(0,0,w,h);x.strokeStyle='#ffffff12';x.lineWidth=1;x.beginPath();for(let i=20;i<w;i+=32){x.moveTo(i,0);x.lineTo(i,h)}for(let i=12;i<h;i+=32){x.moveTo(0,i);x.lineTo(w,i)}x.stroke();const e=w>640?w*.12:16;x.save();x.shadowColor='#000c';x.shadowBlur=26;x.fillStyle=pat(x,.17);x.fillRect(e,-20,w-2*e,h+40);x.restore();x.fillStyle='#0004';x.fillRect(e,0,w-2*e,h);x.fillStyle='#fffc';x.fillRect(e,0,6,h);x.fillRect(w-e-6,0,6,h);light(x,w,h)}
function light(x,w,h){const g=x.createRadialGradient(w*.4,h*.42,40,w/2,h/2,Math.max(w,h)*.75);g.addColorStop(0,'#ffdfb426');g.addColorStop(1,'#050405c4');x.fillStyle=g;x.fillRect(0,0,w,h)}
const pathOf=(x,a,close)=>{x.beginPath();a.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));close&&x.closePath()};
function paper(x,close,a){x.save();x.shadowColor='#000a';x.shadowBlur=16;x.shadowOffsetY=5;x.fillStyle='#f6efdf';pathOf(x,a,close);x.fill();x.restore()}
function lay(){stage('work','Touch a piece to turn it');const d=draft(S.gar,who().m,S.base,S.ease),g=G(),pc=[['Front',allow(d.front,S.sa,g.hem)],['Back',allow(d.back,S.sa,g.hem)],['Sleeve',allow(d.sleeve,S.sa,g.hem,1)]];
 html(`<h2>Follow the grain</h2><p>Turn each piece until its arrow runs the same way as the white edges of the cloth. Then the garment hangs straight.</p>${btn('n3',S.lesson>=0?'Check it':'Pick up the scissors')}`);
 const draw=()=>{const{w,h,x,top,bot}=surf();table(x,w,h);const E=w>640?w*.12+20:30,cw=(w-2*E)/3,ch=h-top-bot-26;pc.forEach(([n,po],i)=>{const cx=E+cw*(i+.5),cy=top+ch/2,xs=po.map(p=>p[0]),ys=po.map(p=>p[1]),W=Math.max(...xs)-Math.min(...xs),H=Math.max(...ys)-Math.min(...ys),k=Math.min(ch*.94/H,(cw-10)/Math.max(W,S.rot[i]?H:0)),mx=(Math.max(...xs)+Math.min(...xs))/2,my=(Math.max(...ys)+Math.min(...ys))/2;
   x.save();x.translate(cx,cy);x.rotate(S.rot[i]*Math.PI/2);const q=po.map(p=>[(p[0]-mx)*k,(p[1]-my)*k]);paper(x,1,q);x.strokeStyle=x.fillStyle=S.rot[i]?'#d92316':'#136b47';x.lineWidth=3.5;const a=H*k*.3;x.beginPath();x.moveTo(0,-a);x.lineTo(0,a);x.stroke();for(const s of[-1,1]){x.beginPath();x.moveTo(0,s*(a+9));x.lineTo(-7,s*(a-4));x.lineTo(7,s*(a-4));x.fill()}x.restore();x.font='500 17px Outfit,sans-serif';x.textAlign='center';x.fillStyle='#fff';x.shadowColor='#000';x.shadowBlur=6;x.fillText(n,cx,top+ch+22);x.shadowBlur=0})};resurf=draw;
 $('work').onpointerdown=e=>{const r=$('work').getBoundingClientRect(),i=clamp(Math.floor((e.clientX-r.left)/r.width*3),0,2);S.rot[i]=S.rot[i]?0:1;draw()};on('n3',()=>{if(!lessonEnd(S.rot.filter(r=>!r).length/3,'The arrow is the lengthwise thread. Keep it level with the selvedge on every piece.'))go(3,3)});stop=()=>$('work').onpointerdown=null}
function trace(){stage('work','Slide a finger to cut');html(`<h2>Cut the front</h2><p id="ct">From the hem, up the side, round the armhole, into the neck. Rest your finger anywhere: the scissors move with it.</p>${btn('n4',S.lesson>=0?'See your score':'Now sew it','go','hidden')}${btn('auto','Cut it for me','alt')}`);
 const d=draft(S.gar,who().m,S.base,S.ease),raw=allow(d.front,S.sa,G().hem).slice().reverse();let Z,line,at=0,sx,sy,done=[],dev=[],nick=0,fin=0,lp=null;
 const set=()=>{Z=surf();const f=fit(Z.w,Z.h-Z.top-Z.bot,raw,6),p=raw.map(q=>[q[0]*f.k+f.x,q[1]*f.k+f.y+Z.top]);line=[];for(let i=1;i<p.length;i++){const n=Math.max(1,Math.round(Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])/3));for(let j=0;j<n;j++)line.push([lerp(p[i-1][0],p[i][0],j/n),lerp(p[i-1][1],p[i][1],j/n)])}line.push(p[p.length-1]);at=0;done=[];dev=[];nick=0;[sx,sy]=line[0]};
 const pic=()=>{const{x,w,h}=Z;table(x,w,h);paper(x,1,line);if(fin){x.fillStyle=pat(x,.17);pathOf(x,line,1);x.fill()}x.setLineDash([9,7]);x.lineWidth=2.5;x.strokeStyle='#17161a';pathOf(x,line);x.stroke();x.setLineDash([]);if(done.length>1){x.strokeStyle='#ff4a3d';x.lineWidth=5;x.lineJoin=x.lineCap='round';pathOf(x,done);x.stroke()}
  if(!fin){const q=line[Math.min(at+6,line.length-1)],an=Math.atan2(q[1]-sy,q[0]-sx);x.save();x.translate(sx,sy);x.rotate(an);x.shadowColor='#0009';x.shadowBlur=8;x.shadowOffsetY=4;const o=.2+.17*Math.sin(at*.4);for(const s of[-1,1]){x.save();x.rotate(o*s);const g=x.createLinearGradient(0,-4,0,4);g.addColorStop(0,'#f4f6f7');g.addColorStop(1,'#8d959b');x.fillStyle=g;x.beginPath();x.moveTo(26,0);x.quadraticCurveTo(6,-7*s,-22,-4*s);x.lineTo(-22,2*s);x.closePath();x.fill();x.restore();x.strokeStyle='#ff4a3d';x.lineWidth=6;x.beginPath();x.ellipse(-37,-11*s,14,9,-.25*s,0,7);x.stroke()}x.fillStyle='#33353a';x.beginPath();x.arc(-16,0,3.4,0,7);x.fill();x.restore()}};
 const end=p=>{fin=1;S.cut=p;$('n4').hidden=false;$('auto').hidden=true;say(p>=.85?'Clean cut':p>=.6?'Good enough to sew':'A bit rough');$('ct').textContent=p>=.85?'That edge will sew together without a fight.':'Go slower on the armhole curve next time: turn the cloth with your other hand, not the scissors.';pic()};
 const move=(dx,dy)=>{if(fin)return;sx+=dx;sy+=dy;let b=1e9,bi=at;for(let i=at;i<Math.min(at+22,line.length);i++){const e=Math.hypot(line[i][0]-sx,line[i][1]-sy);if(e<b){b=e;bi=i}}if(b>32){nick++;[sx,sy]=line[at];lp=null;say('Slipped off. Try again from here')}else{if(bi>at){at=bi;done.push([sx,sy]);dev.push(b)}if(at>=line.length-3){const a=dev.reduce((s,v)=>s+v,0)/dev.length;end(clamp(1.08-a*.035-nick*.06,.3,1));return}}pic()};
 resurf=()=>{set();if(S.cut!=null)fin=1;pic()};if(S.cut!=null){set();end(S.cut)}const c=$('work');c.onpointerdown=e=>{lp=[e.clientX,e.clientY];try{c.setPointerCapture(e.pointerId)}catch(_){}};c.onpointermove=e=>{if(!lp)return;const l=lp;lp=[e.clientX,e.clientY];const n=Math.ceil(Math.hypot(lp[0]-l[0],lp[1]-l[1])/12)||1;for(let i=0;i<n&&lp;i++)move((e.clientX-l[0])/n,(e.clientY-l[1])/n)};c.onpointerup=c.onpointercancel=()=>lp=null;
 on('auto',()=>end(.6));on('n4',()=>{if(!lessonEnd(S.cut,'Long, slow strokes. Keep your eye just ahead of the blades.'))go(4)});stop=()=>c.onpointerdown=c.onpointermove=c.onpointerup=c.onpointercancel=null}
/* sew */
const wave=s=>Math.sin(s*.0062)*46*clamp(s/250,0,1)+Math.sin(s*.0137+1)*16*clamp(s/250,0,1);
function machine({x,w,h,top,bot},s,shift,st,nd=0){const nx=w/2,ny=top+(h-top-bot)*.34;x.fillStyle='#26272b';x.fillRect(0,0,w,h);const ed=y=>nx+shift+wave(s+y-ny)+44;x.save();x.shadowColor='#000b';x.shadowBlur=18;x.fillStyle=pat(x,.24,shift,-s);x.beginPath();x.moveTo(-30,-30);for(let y=-30;y<=h+30;y+=6)x.lineTo(ed(y),y);x.lineTo(-30,h+30);x.fill();x.restore();
 x.setLineDash([12,9]);for(const[c,l]of[['#17161a',7],['#fff',3.5]]){x.strokeStyle=c;x.lineWidth=l;x.beginPath();for(let y=ny;y<=h+6;y+=6)x.lineTo(nx+shift+wave(s+y-ny),y);x.stroke()}x.setLineDash([9,4]);
 for(const[c,l]of[['#17161a99',7],['#ff4a3d',4.5]]){x.strokeStyle=c;x.lineWidth=l;x.beginPath();st.forEach(q=>{const y=ny+q[0]-s;if(y>-9)x.lineTo(nx+shift+q[1],y)});x.stroke()}x.setLineDash([]);
 light(x,w,h);const hb=ny-78,g=x.createLinearGradient(0,hb-150,0,hb);g.addColorStop(0,'#cfccc5');g.addColorStop(.6,'#f1efe9');g.addColorStop(1,'#a8a59f');
 x.save();x.shadowColor='#000d';x.shadowBlur=26;x.shadowOffsetY=12;x.fillStyle=g;x.beginPath();x.moveTo(nx-40,-40);x.lineTo(nx-40,hb-18);x.quadraticCurveTo(nx-40,hb,nx-22,hb);x.lineTo(nx+40,hb);x.quadraticCurveTo(nx+52,hb,nx+54,hb-22);x.lineTo(w+40,hb-34);x.lineTo(w+40,-40);x.fill();x.restore();
 x.fillStyle='#a8855f';x.fillRect(nx+70,hb-74,w,5);x.fillStyle='#8a8781';x.beginPath();x.arc(nx+6,hb-52,13,0,7);x.fill();x.fillStyle='#d9d6cf';x.beginPath();x.arc(nx+6,hb-54,9,0,7);x.fill();
 const m=(X,a,b,W)=>{const q=x.createLinearGradient(X,0,X+W,0);q.addColorStop(0,'#6e7378');q.addColorStop(.45,'#f2f4f5');q.addColorStop(1,'#7c8186');x.fillStyle=q;x.fillRect(X,a,W,b-a)};m(nx+12,hb,ny-14,8);m(nx-6,hb,ny-34+nd*9,12);
 x.save();x.shadowColor='#000c';x.shadowBlur=8;x.shadowOffsetY=5;x.fillStyle='#b9bec2';x.beginPath();x.moveTo(nx-17,ny-16);x.lineTo(nx+20,ny-16);x.lineTo(nx+20,ny+14);x.quadraticCurveTo(nx+17,ny+26,nx+11,ny+20);x.lineTo(nx+6,ny-2);x.lineTo(nx-6,ny-2);x.lineTo(nx-9,ny+20);x.quadraticCurveTo(nx-15,ny+26,nx-17,ny+14);x.fill();x.restore();
 x.strokeStyle='#eef1f2';x.lineWidth=3.2;x.lineCap='round';x.beginPath();x.moveTo(nx,ny-34+nd*9);x.lineTo(nx,ny-6+nd*9);x.stroke();x.strokeStyle='#ff4a3d';x.lineWidth=1.8;x.beginPath();x.moveTo(nx+6,hb-52);x.quadraticCurveTo(nx-14,hb+10,nx,ny-12+nd*9);x.stroke();x.lineCap='butt'}
function sew(){const still=()=>{resurf=()=>machine(surf(),0,0,[])};
 if(S.sub==0){stage('work');still();html(`<h2>What do you sew first?</h2><div class="pick">${S.mix.map(i=>{const n=S.ord.indexOf(i);return`<button data-k="${i}" ${n>=0?'class="right" disabled':''}><i>${n>=0?n+1:''}</i><span><b>${ORDER[i][0]}</b>${n>=0?`<small>${ORDER[i][1]}</small>`:''}</span></button>`}).join('')}</div><div id="fb" class="no"></div>${S.ord.length==5?btn('m1',S.lesson>=0?'See your score':'Set up the machine'):''}`);
  each('.pick button',k=>{k=+k;if(k==S.ord.length){const y=P.scrollTop;S.ord.push(k);show();P.scrollTop=S.ord.length==5?1e4:y}else{S.miss++;$('fb').textContent=`Not yet. Something else comes before you ${ORDER[k][0].toLowerCase()}.`;$('fb').scrollIntoView({block:'nearest'})}});on('m1',()=>{if(!lessonEnd(Math.max(0,1-S.miss*.15),'Sew everything you can while the garment is flat. Close the sides late, turn hems last.'))go(4,1)})}
 else if(S.sub==1||S.sub==2){const nd=S.sub==1,key=nd?'needle':'seam',right=ct()[key],opt=nd?Object.entries(NEED):Object.entries(SEAM).map(([k,v])=>[k,...v]);stage('work');still();
  html(`<h2>${nd?'Which needle?':'Which seam for the sides?'}</h2><p class="soft">You’re sewing ${S.cloth=='own'?'your own cloth. We’ll treat it as medium cotton':CLOTH[S.cloth].n.toLowerCase()}.</p><div class="pick">${opt.map(o=>`<button data-k="${o[0]}"><span><b>${nd?o[0]:o[1]}</b><small>${nd?o[1]:o[2]}</small></span></button>`).join('')}</div><div id="fb"></div>`);
  const mark=k=>{P.querySelectorAll('.pick button').forEach(b=>{b.disabled=true;if(b.dataset.k==right)b.classList.add('right');else if(b.dataset.k==k)b.classList.add('wrong')});$('fb').innerHTML=`<p class="${k==right?'ok':'no'}" style="margin-bottom:14px">${k==right?'Right choice.':nd?'Use '+right+'. The wrong needle skips stitches or marks the cloth.':SEAM[right][0]+' is better here. '+SEAM[right][1]+'.'}</p>${btn('m2',nd?'Choose the seam':'Sit at the machine')}`;on('m2',()=>go(4,S.sub+1));P.scrollTop=1e4};if(S[key])mark(S[key]);each('.pick button',k=>{S[key]=k;mark(k)})}
 else run()}
function run(){stage('work','Hold to sew, slide to steer');html(`<h2>Sew the side seam</h2><p id="ct">Hold a finger on the cloth and the machine runs. Slide left or right to keep the white line under the needle. Lift to stop.</p>${btn('fin',S.lesson>=0?'See your score':'Try it on '+who().n,'go','hidden')}${btn('auto','Sew it for me','alt')}`);
 const len=1500;let Z,s=0,sh=0,st=[],dev=[],dn=null,kx=0,held=0,over=0,raf,t0=0;const c=$('work');c.tabIndex=0;resurf=()=>Z=surf();resurf();
 const end=p=>{over=1;S.sew=p;$('fin').hidden=false;$('auto').hidden=true;say(p>=.85?'Straight seam':p>=.6?'It will hold':'A wandering seam');$('ct').textContent=p>=.85?'Even pressure, good steering. That’s a seam to be proud of.':'Watch the line ahead of the needle, not the needle itself. Your hands will follow.';area();resurf()};
 const tick=t=>{const dt=Math.min(40,t-(t0||t));t0=t;if(!over&&(dn!=null||held)){s+=dt*.12;sh+=kx*dt*.14;const e=wave(s)+sh;st.push([s,-sh]);if(s>60)dev.push(Math.abs(e));say(Math.abs(e)>26?(e>0?'Slide left':'Slide right'):Math.round(s/len*100)+'% sewn');if(s>=len)end(clamp(1.1-dev.reduce((a,b)=>a+b,0)/dev.length*.026,.3,1))}
  machine(Z,s,sh,st,(dn!=null||held)&&!over?Math.sin(t*.06):-.5);raf=requestAnimationFrame(tick)};
 if(S.sew!=null)end(S.sew);raf=requestAnimationFrame(tick);
 c.onpointerdown=e=>{dn=e.clientX;try{c.setPointerCapture(e.pointerId)}catch(_){}};c.onpointermove=e=>{if(dn==null||over)return;sh+=e.clientX-dn;dn=e.clientX};c.onpointerup=c.onpointercancel=()=>dn=null;
 c.onkeydown=e=>{if(e.key==' '){held=1;e.preventDefault()}if(e.key=='ArrowLeft')kx=-1;if(e.key=='ArrowRight')kx=1};c.onkeyup=e=>{if(e.key==' ')held=0;else kx=0};
 on('auto',()=>end(.6));on('fin',()=>{if(!lessonEnd(S.sew,'Look at the line ahead of the needle and let your hands follow.'))go(5)});stop=()=>{cancelAnimationFrame(raf);c.onpointerdown=c.onpointermove=c.onpointerup=c.onpointercancel=c.onkeydown=c.onkeyup=null}}
/* score and fitting */
function marks(){const m=who().m,[a,b]=G().ease,e=S.ease,avg=S.mpts.reduce((x,y)=>x+y,0)/3,ck=S.cloth=='own'?.75:(who().good[S.cloth]||0)/2,eo=e<a?clamp(1-(a-e)/5,0,1):e>b?clamp(1-(e-b)/6,0,1):1,so=S.sa>=.5&&S.sa<=.75?1:S.sa>=.375&&S.sa<=1?.6:0,bo=m[S.base]==m[widest(m)]?1:0,gr=S.rot.filter(r=>!r).length/3;
 const plan=bo*.35+eo*.35+so*.15+gr*.15,sw=Math.max(0,1-S.miss*.15)*.3+(S.needle==ct().needle)*.15+(S.seam==ct().seam)*.15+S.sew*.4;
 const r=[['Measuring',20,avg],['Cloth',15,ck],['Pattern',25,plan],['Cutting',15,S.cut],['Sewing',25,sw]].map(x=>[x[0],x[1],Math.round(x[1]*x[2])]),tips=[];
 if(!bo)tips.push([8.7,`Cut for the widest part. ${who().n} needed ${fmt(m[widest(m)])} at the ${mname(widest(m))}, and you cut for the ${mname(S.base)}.`]);if(eo<1)tips.push([(1-eo)*9,e<a?`Add more room. A ${G().n.toLowerCase()} like this wants ${fmt(a)} to ${fmt(b)} on top of the body.`:`Take some room out. ${fmt(b)} is plenty for this ${G().n.toLowerCase()}, or it starts to look borrowed.`]);if(so<1)tips.push([(1-so)*8,`Leave ${fmt(.5)} to ${fmt(.75)} for the seams. With ${fmt(S.sa)}, ${S.sa<.5?'there’s little to sew or let out later':'the seams turn bulky'}.`]);if(gr<1)tips.push([(1-gr)*5,'Keep every arrow in line with the selvedge, or the garment twists after washing.']);if(avg<1)tips.push([(1-avg)*20,'Check the tape is level and on the fullest part before you read it.']);if(ck<.7&&S.cloth!='own'){const bk=Object.keys(who().good).find(k=>who().good[k]==2);tips.push([(1-ck)*15,`${CLOTH[bk].n} suits what ${who().n} asked for: ${CLOTH[bk].d.toLowerCase()}.`])}if(S.sew<.85)tips.push([(1-S.sew)*10,'On the machine, look at the line ahead and let your hands follow.']);if(S.cut<.85)tips.push([(1-S.cut)*15,'Use long, slow scissor strokes, and go gently on the curves.']);if(S.miss)tips.push([S.miss,'Do the neck and sleeves while the garment is flat, before you close the sides.']);
 return{r,tot:r.reduce((a,x)=>a+x[2],0),tips:tips.sort((a,b)=>b[0]-a[0]).slice(0,2).map(x=>x[1])}}
function fitting(){const k=marks(),m=who().m,dd=draft(S.gar,m,S.base,S.ease),spare=Math.min(4*dd.qc-m.chest,4*dd.ql-m[widest(m)]),tight=spare<1,snug=!tight&&spare<G().ease[0]-1.5,n=Math.max(1,Math.round(k.tot/20));stage('3d',tight?'Red shows where it pulls':'');dress(wearing(S.ease,S.base));spin=calm?0:1;
 const q=tight?'I can’t breathe in this. Can you let it out?':snug?'It goes on, but it’s close. I couldn’t eat at a party in this.':S.ease>G().ease[1]+3?'There’s room in here for two of us.':k.tot>=85?'Ei! This fits me well. I’m telling everyone.':k.tot>=65?'I like it. Small finishing and it’s ready.':'It’s coming. Let’s try it once more.';
 html(`<div class="score"><b>${k.tot}</b><div>${stars(n)}<p>${who().n}: “${q}”</p></div></div>${btn('nx','Next client')}${k.r.map(r=>`<div class="bar"><span>${r[0]}</span><div><i style="width:${r[2]/r[1]*100}%"></i></div><span>${r[2]}/${r[1]}</span></div>`).join('')}
 ${k.tips.length?`<h3>To score higher</h3>${k.tips.map(t=>`<p>${t}</p>`).join('')}`:'<p class="ok">Nothing to correct. That’s master work.</p>'}<div class="row">${btn('ag','Try again','alt')}${btn('rl','Cut one for real','alt')}</div>`,'low');
 if(!S.saved){S.saved=1;const y=T()?T().yaw:0;area();if(T())T().yaw=-.3;let img='';try{img=Body3D.photo()}catch(e){}if(T())T().yaw=y;rail.unshift({n:who().n,g:S.gar,c:colour(S.cloth,S.col),s:k.tot,img,k:k.r.map(r=>r[2]/r[1])});rail=rail.slice(0,30);rail.forEach((r,i)=>{if(i>11)r.img=''});keep()}
 on('nx',()=>{S=fresh((S.person+1)%PEOPLE.length);go(0)});on('ag',()=>{const g=S.gar,s=S.skin;S=fresh(S.person);S.gar=g;S.skin=s;go(1)});on('rl',()=>{real.gar=S.gar;real.f=who().f;real.ease=(G().ease[0]+G().ease[1])/2;real.i=-1;S=fresh(S.person);view='real';show()})}
/* ---------- lessons ---------- */
function learn(){stage('page');html(`<h2>Learn one thing</h2><p class="soft">Two minutes each, with a score at the end.</p><div class="pages2"><button class="card les" id="rdr"><h3>Read a garment</h3><span class="soft">Show Claude a photograph. It names the pieces, seams and sewing order it can see.</span><span class="rd br">${ic('spark')}</span></button>${LESSON.map((l,i)=>`<button class="card les" data-k="${i}"><h3>${l.t}</h3><span class="soft">${best[i]!=null?'Best score '+best[i]+'. ':''}${l.d}</span><span class="rd ${best[i]>=85?'red':'ink'}">${best[i]!=null?best[i]:ic('go')}</span></button>`).join('')}</div>`);
 P.insertAdjacentHTML('beforeend',journalHTML());each('.les[data-k]',k=>startLesson(+k));on('rdr',()=>{if(reader.url&&reader.file)URL.revokeObjectURL(reader.url);reader={ref:'',url:'',file:null,piece:null,out:null,err:'',busy:0};nav('read')});on('st',()=>{S=fresh(S.person);nav('home')})}
function startLesson(k){const p=Math.floor(Math.random()*6);S=fresh(p);const c=Object.keys(who().good).find(x=>who().good[x]==2);Object.assign(S,{lesson:k,cloth:c,base:widest(who().m),ease:G().ease[0]+1,sa:.5,rot:[1,1,1].map(()=>+(Math.random()<.7))});if(LESSON[k].u==2&&!S.rot.some(x=>x))S.rot[0]=1;if(LESSON[k].u==3)S.rot=[0,0,0];view='home';go(LESSON[k].s,LESSON[k].u)}
function lessonEnd(p,tip){if(S.lesson<0)return 0;const i=S.lesson,s=Math.round(p*100);best[i]=Math.max(best[i]??0,s);keep();stop();stop=()=>{};stage('page');html(`<div class="card"><div class="score"><b>${s}</b><div>${stars(Math.max(1,Math.round(s/20)))}<p>${LESSON[i].t}</p></div></div><p>${s>=85?'You have this one. Try it on a client now.':tip}</p>${btn('la',s>=85&&i<4?'Next lesson':'Do it again')}<div class="row">${btn('lb','All lessons','alt')}${btn('lc','Sew for a client','alt')}</div></div>`);
 area();on('la',()=>startLesson(s>=85&&i<4?i+1:i));on('lb',()=>{S=fresh(S.person);view='learn';show()});on('lc',()=>{S=fresh(S.person);view='home';show()});return 1}
/* ---------- real cutting guide ---------- */
const LAB={h:'Height',neck:'Neck',sh:'Shoulder to shoulder',chest:'Chest or bust',waist:'Waist or belly',hip:'Hips',bicep:'Upper arm'},LIM={h:[48,84],neck:[10,24],sh:[11,26],chest:[26,70],waist:[20,70],hip:[28,72],bicep:[7,26]};
function chalk(d,g,sa){return[
['Fold the cloth','front',['len'],`Fold it longways, right sides together, with the fold beside you. You need about <b>${yd(yards(d,g,sa,real.width))}</b> of ${real.width}-inch wide cloth.`],
['Mark the length','front',['len'],`Leave ${fmt(sa)} at the top. From there, measure <b>${fmt(d.L)}</b> down the fold. Mark both ends.`],
['Mark the chest line','front',['chest'],`From the top mark, go <b>${fmt(d.ad)}</b> down the fold, then <b>${fmt(d.qc)}</b> straight out.`],
['Draw the front neck','front',['neck'],`From the top mark, go <b>${fmt(d.nw)}</b> out and <b>${fmt(d.nf)}</b> down. Join them with a curve.`],
['Draw the shoulder','front',['sho'],`From the top mark, go <b>${fmt(d.s)}</b> out and <b>${fmt(d.dr)}</b> down. Join that point to the neck.`],
['Draw the armhole','front',['arm'],'Curve from the end of the shoulder down to the end of the chest line. Hollow it in slightly.'],
['Draw the side','front',['side'],`At <b>${fmt(d.wy)}</b> down, mark <b>${fmt(d.ql)}</b> out. Join the armhole to this mark, then carry on to the hem.`],
['Draw the hem','front',['hem'],`At the bottom, go <b>${fmt(d.qh)}</b> out from the fold and join up.`],
['Add extra cloth, then cut','front',['sa'],`Draw a second line <b>${fmt(sa)}</b> outside the first, and <b>${fmt(g.hem)}</b> below the hem. No extra on the fold. Cut on this outer line.`],
['Cut the back','back',['neck'],`Fold fresh cloth and lay the front on it. Copy everything except the neck: only <b>${fmt(d.nb)}</b> deep at the back.`],
['Mark the sleeve','sleeve',['swid','slen'],`Mark a centre line <b>${fmt(d.sl)}</b> long. At <b>${fmt(d.cap)}</b> down, draw a line <b>${fmt(2*d.w)}</b> wide, half on each side.`],
['Shape the sleeve','sleeve',['cap','shem','under'],`Curve from the top of the centre line to each end of the wide line. Make the bottom <b>${fmt(2*d.sh)}</b> wide and join the sides.`],
['Cut two sleeves','sleeve',['sa'],`Add <b>${fmt(sa)}</b> all round and <b>${fmt(g.hem)}</b> at the bottom. Before sewing, check the curve matches the armholes: it should be about <b>${fmt(d.al*2+.3)}</b> long.`],
['Open the neck','front',['neck'],`Cut a slit about <b>${fmt(6)}</b> down the centre front so the head goes through. Face it, then use leftover cloth to finish the neck.`]]}
/* the ready-made body nearest to these measurements, then reshaped to match */
function nearest(){const m=real.m,L=v=>Math.log(v);return PEOPLE.filter(p=>p.f==real.f).map(p=>[p,Math.abs(L(m.waist/m.h)-L(p.m.waist/p.m.h))+Math.abs(L(m.chest/m.h)-L(p.m.chest/p.m.h))+Math.abs(L(m.hip/m.h)-L(p.m.hip/p.m.h))]).sort((a,b)=>a[1]-b[1])[0][0]}
function realCut(){const g=GAR[real.gar],d=draft(real.gar,real.m,widest(real.m),real.ease);
 if(real.i<0){const put=()=>{const p=nearest();dress({g:real.gar,k:real.f?'wax':'brocade',c:real.f?2:0,d:draft(real.gar,real.m,widest(real.m),real.ease)},{...p,m:{...real.m}},p.skin);show3()};stage('3d');put();const u=v=>unit=='cm'?Math.round(v*2.54*2)/2:v;
  html(`<h2>Who is it for?</h2><p class="soft">Type their measurements in ${unit=='cm'?'centimetres':'inches'}. The model changes shape to match.</p><div class="row">${Object.entries(GAR).map(([k,x])=>`<button class="alt gk" data-k="${k}" aria-pressed="${k==real.gar}">${x.n}</button>`).join('')}</div><div class="row"><button class="alt fx" data-k="0" aria-pressed="${!real.f}">Man</button><button class="alt fx" data-k="1" aria-pressed="${!!real.f}">Woman</button></div>
  <div class="fields">${Object.entries(LAB).map(([k,l])=>`<label for="r-${k}">${l}<input id="r-${k}" type="number" inputmode="decimal" step="any" value="${u(real.m[k])}"></label>`).join('')}<label for="r-width">Cloth width<select id="r-width"><option value="45">45 inches</option><option value="60">60 inches</option></select></label></div><p id="err" class="no" hidden></p>
  <div class="sl"><label for="r-ease">Room to move <output id="oe">${fmt(real.ease)}</output></label><input id="r-ease" type="range" min="2" max="16" step=".5" value="${real.ease}"></div>${btn('rg','Show me how to cut it')}<p class="soft">A loose pattern with no darts. Cut it in cheap calico first and try it on before you touch good cloth.</p>`,'low');
  $('r-width').value=real.width;
  const check=()=>{let bad='';for(const k in LAB){const v=parseFloat($('r-'+k).value)/(unit=='cm'?2.54:1),[a,z]=LIM[k];if(!(v>=a&&v<=z))bad=bad||`Check the ${LAB[k].toLowerCase()}. It should be between ${fmt(a)} and ${fmt(z)}.`;else real.m[k]=v}if(!bad&&draft(real.gar,real.m,widest(real.m),real.ease).qh+real.sa>+$('r-width').value/2)bad='This cloth is too narrow for that size. Choose 60-inch cloth or give a little less room.';$('err').hidden=!bad;$('err').textContent=bad;$('rg').disabled=!!bad;if(!bad){put();keep()}};
  for(const k in LAB)$('r-'+k).onchange=check;$('r-width').onchange=e=>{real.width=+e.target.value;check()};$('r-ease').oninput=e=>{real.ease=+e.target.value;$('oe').textContent=fmt(real.ease);check()};
  each('.gk',k=>{real.gar=k;real.ease=(GAR[k].ease[0]+GAR[k].ease[1])/2;keep();show()});each('.fx',k=>{real.f=+k;keep();show()});on('rg',()=>{check();if(!$('rg').disabled){real.i=0;keep();show()}})}
 else{stage('page');const c=chalk(d,g,real.sa),s=c[Math.min(real.i,13)];html(`<div class="card"><h3 style="font-size:28px">${s[0]}</h3><p style="font-size:20px;line-height:1.45">${s[3]}</p>${sheet(d,g,real.sa,s[2],s[1])}${btn('say','Read it aloud','alt')}<div class="row">${btn('pv','Before','alt',real.i?'':'disabled')}${btn('nxs',real.i<13?'Done, next':'All cut')}</div></div>`);
  on('say',()=>sayStep(s[0]+'. '+speakable(s[3]).replace(/([0-9½¼¾⅛⅜⅝⅞]) in\b/g,'$1 inches'),$('say')));on('pv',()=>{real.i--;keep();show()});on('nxs',()=>{if(real.i<13)real.i++;else{real.i=-1;price.yards=yards(d,g,real.sa,real.width);price.item=g.n}keep();show()})}}
/* ---------- prices ---------- */
const PF=[['yards','Yards of cloth'],['yard','Price per yard'],['trims','Thread, buttons, lining'],['sewer','Pay for the sewer'],['hours','Your own hours'],['rate','What your hour is worth'],['trip','Transport'],['profit','Profit on top, %']];
function prices(){stage('page');html(`${bizHead()}<h3 style="font-size:30px">Name your price</h3><p class="soft">These are example amounts in cedis. Put in your own.</p><div class="pages2"><div class="card"><label>What is it?<input id="p-item" type="text" value="${esc(price.item)}"></label><label>Who is it for?<input id="p-who" type="text" value="${esc(price.who)}" placeholder="Customer’s name"></label><div class="fields">${PF.map(([k,l])=>`<label for="p-${k}">${l}<input id="p-${k}" type="number" inputmode="decimal" min="0" step="any" value="${price[k]}"></label>`).join('')}</div></div><div class="card"><div class="score"><b id="pt"></b></div><p id="pn"></p><h3>Message for the customer</h3><pre id="msg"></pre>${btn('cp','Copy the message')}</div></div>`);
 bindHead();const n=v=>'GH₵ '+Math.round(v).toLocaleString('en-GB'),calc=()=>{const c=price.yards*price.yard+ +price.trims+ +price.sewer+price.hours*price.rate+ +price.trip,t=Math.ceil(c*(1+price.profit/100)/10)*10;$('pt').textContent=n(t);$('pt').style.fontSize='56px';$('pn').innerHTML=`It costs you ${n(c)} to make, so you keep <b>${n(t-c)}</b> on top.`;$('msg').textContent=`Hello${price.who.trim()?' '+price.who.trim():''},\nYour ${price.item.trim().toLowerCase()||'garment'} comes to ${n(t)}, cloth and sewing included. Half is paid before I cut (${n(t/2)}) and the rest when you collect.\nShall I start?`};
 for(const[k]of PF)$('p-'+k).oninput=e=>{price[k]=Math.max(0,parseFloat(e.target.value)||0);calc();keep()};for(const k of['item','who'])$('p-'+k).oninput=e=>{price[k]=e.target.value;calc();keep()};calc();
 on('cp',async()=>{try{await navigator.clipboard.writeText($('msg').textContent);$('cp').textContent='Copied. Paste it in WhatsApp'}catch(e){const r=document.createRange();r.selectNodeContents($('msg'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('cp').textContent='Press and hold the message to copy it'}})}
/* ---------- journal ---------- */
function journal(){stage('page');html(journalHTML());on('st',()=>{view='home';show()})}
function journalHTML(){const n=rail.length,sk=['Measuring','Cloth','Pattern','Cutting','Sewing'],rec=rail.filter(r=>r.k).slice(0,8),av=sk.map((s,i)=>rec.length?rec.reduce((a,r)=>a+r.k[i],0)/rec.length:0),low=av.indexOf(Math.min(...av));
 return(n?`<h2 style="margin-top:14px">Your work: ${n} finished</h2>${rec.length?`<div class="card d"><h3>Your skills</h3>${sk.map((s,i)=>`<div class="bar"><span>${s}</span><div><i style="width:${av[i]*100}%"></i></div><span>${Math.round(av[i]*100)}</span></div>`).join('')}${av[low]<.85?`<p>${sk[low]} needs the most practice.</p>`:''}</div>`:''}<div class="rail">${rail.map(r=>`<figure>${r.img?`<img src="${esc(r.img)}" alt="">`:`<svg viewBox="0 0 180 290" aria-hidden="true"><path d="M66 78q24 16 48 0l34 20 18 84-20 6-20-52 6 86H48l6-86-20 52-20-6 18-84z" fill="${esc(r.c)}"/></svg>`}<strong>${+r.s}</strong><figcaption>${esc(r.n)}<small>${GAR[r.g]?.n||''}</small></figcaption></figure>`).join('')}</div>`:`<div class="card"><h3>Your work</h3><p class="soft">Finish a practice garment and its picture hangs here with the score.</p>${btn('st','Sew the first one')}</div>`)}
/* ================= Mantsɛ Ataade: the house, the looks, the business, the garment reader ================= */
/* Sample looks. Each is the 3D studio's own model, rendered once and shipped as a picture (a/looks/*.webp) so the runway opens at once. */
const LOOKS=[
{id:'l1',p:0,g:'kaftan',k:'brocade',c:0,n:'Naming-day kaftan',d:'Crisp blue brocade with long sleeves and a straight fall.'},
{id:'l2',p:3,g:'dress',k:'wax',c:0,n:'Thanksgiving dress',d:'Gold and wine wax print, with room through the hips.'},
{id:'l3',p:2,g:'kaftan',k:'brocade',c:1,n:'Wedding-guest kaftan',d:'White brocade, cut for a full belly so it never pulls.'},
{id:'l4',p:4,g:'dress',k:'voile',c:0,n:'Beach voile',d:'Light pink voile that moves in the breeze.'},
{id:'l5',p:1,g:'top',k:'linen',c:1,n:'Weekend linen top',d:'Cool blue-grey linen with room across the chest.'},
{id:'l6',p:5,g:'dress',k:'brocade',c:2,n:'Sunday brocade',d:'Plum brocade with body, made to sit in comfort.'},
{id:'l7',p:0,g:'top',k:'linen',c:2,n:'Ivory linen top',d:'A plain ivory top that goes with everything.'},
{id:'l8',p:1,g:'kaftan',k:'wax',c:2,n:'Red and navy kaftan',d:'Bold wax print for a celebration.'}];
const lookWear=l=>{const p=PEOPLE[l.p],g=GAR[l.g];return{g:l.g,k:l.k,c:l.c,d:draft(l.g,p.m,widest(p.m),(g.ease[0]+g.ease[1])/2)}};
const CNAMES={wax:['gold and wine','blue and cream','red and navy'],brocade:['blue','white','plum'],linen:['sand','blue-grey','ivory'],voile:['pink','sky','lemon'],denim:['mid blue','black','light blue'],jersey:['charcoal','red','grey']};
const cname=(k,c)=>CLOTH[k].n+(CNAMES[k]&&CNAMES[k][c]?', '+CNAMES[k][c]:'');
const cedi=v=>'GH₵ '+Math.round(+v||0).toLocaleString('en-GB');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const nice=s=>{if(!s)return'';const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})};
const days=s=>{if(!s)return 1e9;const[y,m,d]=s.split('-').map(Number),t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(y,m-1,d)-t)/864e5)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- where his own things are kept ----------
   With a Claude account: his private rows in the page's database (the same on phone and laptop), photos as uploads.
   Without one: this browser only (localStorage for the rows, IndexedDB for the photos). */
const Store=(()=>{const L={orders:[],pieces:[]},subs=new Set(),urls={};let mode='local',db=null,assets=null,me=null,idb=null;
 try{const j=JSON.parse(localStorage.getItem('mants3-store')||'{}');L.orders=j.orders||[];L.pieces=j.pieces||[]}catch(e){}
 const saveLocal=()=>{try{localStorage.setItem('mants3-store',JSON.stringify(L))}catch(e){}};
 const ping=()=>subs.forEach(f=>{try{f()}catch(e){console.error(e)}});
 const open=()=>idb||(idb=new Promise((ok,no)=>{try{const r=indexedDB.open('mants3',1);r.onupgradeneeded=()=>r.result.createObjectStore('ph');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}));
 const tx=async(m,f)=>{const d=await open();return new Promise((ok,no)=>{const t=d.transaction('ph',m),q=f(t.objectStore('ph'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)})};
 const col=k=>db.doc('data/users/'+me+'/lists/'+k).collection('items');
 async function cloud(){try{const C=window.claude;if(!C||!C.use)return;const[d,u]=await Promise.all([C.use('db'),C.use('user')]);if(!d||!u)return;const id=await u.id();if(!id)return;db=d;me=id;assets=await C.use('assets').catch(()=>null);
  for(const k of['orders','pieces']){let first=1;col(k).onSnapshot(s=>{const rows=s.docs.map(x=>({...x.data(),id:x.id}));if(first&&!s.metadata.fromCache){first=0;const have=new Set(rows.map(r=>r.id)),mine=L[k].filter(r=>!have.has(r.id));mine.reduce((p,r)=>p.then(()=>put(k,r).catch(()=>{})),Promise.resolve())}
   mode='cloud';L[k]=rows.concat(L[k].filter(r=>!rows.some(x=>x.id==r.id)&&first));ping()},e=>{console.warn('db',e&&e.code)})}}catch(e){console.warn(e)}}
 async function put(k,r){r={...r,at:Date.now()};const i=L[k].findIndex(x=>x.id==r.id);if(i<0)L[k].unshift(r);else L[k][i]=r;saveLocal();ping();if(db){const b={...r};delete b.id;try{await col(k).doc(r.id).set(JSON.parse(JSON.stringify(b)))}catch(e){if(e&&(e.code=='invalid_argument'||e.code=='revoked'||e.code=='not_granted')){db=null;mode='local';ping()}else throw e}}return r}
 async function del(k,id){L[k]=L[k].filter(x=>x.id!=id);saveLocal();ping();if(db)try{await col(k).doc(id).delete()}catch(e){if(e&&e.code=='invalid_argument'){db=null;mode='local';ping()}else throw e}}
 /* photos: shrink on the phone first, so they load fast and fit */
 async function shrink(file,max=1600){const u=URL.createObjectURL(file);try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return await new Promise(ok=>c.toBlob(ok,'image/jpeg',.86))}finally{URL.revokeObjectURL(u)}}
 async function addPhoto(file){const b=await shrink(file);if(assets){try{const a=await assets.upload(b);return'a:'+a.id}catch(e){console.warn('upload',e)}}const id=uid();await tx('readwrite',s=>s.put(b,id));urls['l:'+id]=URL.createObjectURL(b);return'l:'+id}
 async function url(ref){if(!ref)return'';if(urls[ref])return urls[ref];if(ref.startsWith('a:'))return urls[ref]='/_blob/'+ref.slice(2);try{const b=await tx('readonly',s=>s.get(ref.slice(2)));if(b)return urls[ref]=URL.createObjectURL(b)}catch(e){}return''}
 async function blob(ref){if(ref.startsWith('l:'))return tx('readonly',s=>s.get(ref.slice(2)));const r=await fetch(await url(ref));return r.blob()}
 async function dropPhoto(ref){try{if(ref.startsWith('l:'))await tx('readwrite',s=>s.delete(ref.slice(2)));else if(assets)await assets.delete(ref.slice(2))}catch(e){}}
 setTimeout(cloud,0);
 return{list:k=>L[k].slice(),get:(k,id)=>L[k].find(x=>x.id==id),put,del,addPhoto,url,blob,dropPhoto,on:f=>subs.add(f),get mode(){return mode}}})();
/* fill <img data-ref> once the photo is found */
function hydrate(root=document){root.querySelectorAll('img[data-ref]').forEach(async im=>{const u=await Store.url(im.dataset.ref);if(u)im.src=u;else im.replaceWith(Object.assign(document.createElement('div'),{className:'ph0'}))})}

/* ---------- the house: a runway of looks ---------- */
let lookAt=0,lookSel=null,look3d=0,houseFx=null;
function lineup(){const mine=Store.list('pieces').filter(p=>p.house&&p.ph&&p.ph.length).map(p=>({mine:1,id:p.id,n:p.name||'Untitled piece',d:[p.cloth,p.price?cedi(p.price):''].filter(Boolean).join(', '),src:p.ph[0]}));return[...mine,...LOOKS.map(l=>({...l,src:'a/looks/'+l.id+'.webp'}))]}
function house(){stage('house');P.hidden=true;const L=lineup(),h=$('house');lookAt=clamp(lookAt,0,L.length-1);
 h.innerHTML=`<div id="lu" role="list" aria-label="Looks" tabindex="0">${L.map((l,i)=>`<figure class="lk${l.mine?' ph':''}" role="listitem" data-k="${i}" style="--i:${Math.abs(i-lookAt)}"><img ${l.mine?`data-ref="${esc(l.src)}"`:`src="${esc(l.src)}"`} alt="${esc(l.n)}" decoding="async" draggable="false">${l.mine?'<span class="new">Your piece</span>':''}</figure>`).join('')}</div>
 <div class="arrows"><button class="rd" id="lp" aria-label="Previous look">${ic('back')}</button><button class="rd" id="ln" aria-label="Next look">${ic('next')}</button></div>
 <div id="cap"><span class="n t"><span id="cn"></span><span id="cs"></span></span><h2 class="t" id="ch"></h2><p class="t" id="cp"></p><button class="rd red" id="cv" aria-label="Open this look">${ic('go')}<span class="dk">Open this look</span></button></div>`;
 hydrate(h);const lu=$('lu'),figs=[...lu.children];let mids=[],raf=0,cur=-1,tmr=0;
 const measure=()=>{mids=figs.map(f=>f.offsetLeft+f.offsetWidth/2)};
 const cap=i=>{const l=L[i];$('cap').classList.add('sw');clearTimeout(tmr);tmr=setTimeout(()=>{$('cn').textContent=String(i+1).padStart(2,'0')+' / '+String(L.length).padStart(2,'0');$('cs').textContent=l.mine?'Your own piece':'Sample look, made in 3D';$('ch').textContent=l.n;$('cp').textContent=l.mine?(l.d||'From his collection'):PEOPLE[l.p].t+' · '+cname(l.k,l.c);$('cap').classList.remove('sw')},cur<0?0:130)};
 const off=()=>parseFloat(getComputedStyle(lu).getPropertyValue('--off'))||0,ctr=()=>lu.clientWidth/2-off();
 const fx=()=>{raf=0;const c=lu.scrollLeft+ctr(),w=figs[0].offsetWidth||1;let best=0,bd=1e9;figs.forEach((f,i)=>{const d=(mids[i]-c)/w,a=Math.abs(d);f.style.transform=`translateX(${(-d*16).toFixed(2)}%) scale(${(1-.2*Math.min(a,1)-.07*Math.min(Math.max(a-1,0),2)).toFixed(3)})`;f.style.opacity=(1-.45*Math.min(a,1.5)).toFixed(3);f.style.zIndex=10-Math.round(a);if(a<bd){bd=a;best=i}});if(best!=cur){cap(best);cur=best;lookAt=best}};
 const go=i=>{i=clamp(i,0,L.length-1);lu.scrollTo({left:mids[i]-ctr(),behavior:calm?'auto':'smooth'})};
 measure();lu.scrollLeft=mids[lookAt]-ctr();fx();
 lu.onscroll=()=>{if(!raf)raf=requestAnimationFrame(fx)};
 houseFx=()=>{measure();lu.scrollLeft=mids[lookAt]-ctr();fx()};resurf=houseFx;
 lu.onclick=e=>{const f=e.target.closest('.lk');if(!f)return;const i=+f.dataset.k;if(i==cur)openLook(L[i]);else go(i)};
 lu.onkeydown=e=>{if(e.key=='ArrowRight'){go(cur+1);e.preventDefault()}if(e.key=='ArrowLeft'){go(cur-1);e.preventDefault()}if(e.key=='Enter')openLook(L[cur])};
 on('lp',()=>go(cur-1));on('ln',()=>go(cur+1));on('cv',()=>openLook(L[cur]))}
function openLook(l){if(l.mine){biz.tab='pieces';biz.piece=l.id;biz.edit=null;nav('biz');return}lookSel=l.id;look3d=0;nav('look')}
/* one look, close up: the picture first, the live 3D model on request */
function lookView(){const l=LOOKS.find(x=>x.id==lookSel);if(!l){view='house';return house()}const p=PEOPLE[l.p],g=GAR[l.g],c=CLOTH[l.k];
 if(look3d&&ready){stage('3d','Drag to turn');dress(lookWear(l),p,p.skin);if(T()){T().yaw=-.3}spin=calm?0:1}
 else{stage('still');$('still').innerHTML=`<img src="a/looks/${l.id}.webp" alt="${esc(l.n)}">`;resurf=placeStill}
 html(`<div><div class="small" style="color:var(--bronze);font-weight:700">Sample look, made in 3D</div><h2>${esc(l.n)}</h2></div><p class="soft">${esc(l.d)}</p>
 <div class="row">${btn('l3d',look3d?'Show the picture':ready?'Turn it in 3D':'Turn it in 3D (getting ready)','alt')}${btn('lord','Take an order')}</div>
 <div class="swatch"><canvas id="lsw" width="104" height="104"></canvas><div><b>${cname(l.k,l.c)}</b><div class="small">${c.d}. Needle ${c.needle}.</div></div></div>
 <div class="facts"><div><b>${fmt(p.m.chest)}</b><small>${p.f?'Bust':'Chest'}</small></div><div><b>${fmt(p.m.waist)}</b><small>Waist</small></div><div><b>${fmt(p.m.hip)}</b><small>Hips</small></div></div>
 <p class="small">Made for ${p.n}, ${p.t.toLowerCase()}, ${fmt(p.m.h)} tall. Cloth: about ${yd(yards(lookWear(l).d,g,.5,60))} of 60-inch.</p>
 <div class="row">${btn('lpr','Practise it','alt')}${btn('lcut','Cut it for real','alt')}</div>`,'low');
 {const x=$('lsw').getContext('2d');x.drawImage(paint(l.k,l.c),0,0,300,300,0,0,104,104);$('lsw').style.borderRadius='14px'}
 on('l3d',()=>{look3d=look3d?0:1;show()});
 on('lpr',()=>{S=fresh(l.p);S.gar=l.g;S.cloth=l.k;S.col=l.c;nav('home')});
 on('lcut',()=>{real.gar=l.g;real.f=p.f;real.m={...p.m};real.ease=(g.ease[0]+g.ease[1])/2;real.i=-1;keep();nav('real')});
 on('lord',()=>{biz.tab='orders';biz.piece=null;biz.edit='new';biz.draft={...blankOrder(),gar:l.g,cloth:cname(l.k,l.c),look:l.n};nav('biz')})}
function placeStill(){const im=$('still').querySelector('img');if(!im)return;const r=area();Object.assign(im.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'})}

/* ---------- business: orders, his collection, prices ---------- */
const STATUS=['Taken','Cutting','Sewing','Ready','Collected'];
let biz={tab:'orders',edit:null,piece:null,pedit:null,draft:null,pdraft:null};
const blankOrder=()=>({id:'',name:'',phone:'',gar:'kaftan',cloth:'',look:'',due:'',price:'',paid:'',s:0,notes:'',m:{...real.m},f:real.f});
let desk=null;
function bizHead(){return`<div style="display:grid;gap:12px"><div class="row" style="align-items:end;justify-content:space-between"><h2 style="flex:0 1 auto">Business</h2><span class="sync ${Store.mode=='cloud'?'on':''}" style="flex:0 1 auto"><i></i>${Store.mode=='cloud'?'Saved to your Claude account, so phone and laptop match':'Saved on this device only'}</span></div>
 <div class="seg" role="tablist">${[['orders','Orders'],['pieces','Collection'],['price','Prices']].map(([k,t])=>`<button role="tab" data-t="${k}" aria-pressed="${biz.tab==k}">${t}</button>`).join('')}</div><button id="inst" class="alt" hidden>Install ${BRAND} on this computer</button></div>`}
function bindHead(){P.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{biz.tab=b.dataset.t;biz.edit=biz.piece=biz.pedit=null;show()});
 const ib=$('inst');(async()=>{try{desk=desk||await window.claude?.use?.('desktop');const st=await desk?.install?.state();if(st=='available'&&ib){ib.hidden=false;ib.onclick=async()=>{const r=await desk.install.request().catch(()=>'failed');ib.textContent=r=='installed'?'Installed. Open it from your apps':r=='cancelled'?`Install ${BRAND} on this computer`:'Could not install here';if(r=='installed')ib.disabled=true}}}catch(e){}})()}
function bizView(){stage('page');if(biz.tab=='price')return prices();if(biz.tab=='pieces')return biz.pedit?pieceEdit():biz.piece?pieceView():pieces();return biz.edit?orderEdit():orders()}
function orders(){const O=Store.list('orders').sort((a,b)=>(a.s>=4)-(b.s>=4)||days(a.due)-days(b.due)),open=O.filter(o=>o.s<4),week=open.filter(o=>days(o.due)<=7),owe=open.reduce((t,o)=>t+Math.max(0,(+o.price||0)-(+o.paid||0)),0);
 html(`${bizHead()}<div class="facts"><div><b>${open.length}</b><small>Open orders</small></div><div><b>${week.length}</b><small>Due within 7 days</small></div><div><b style="font-size:17px;line-height:1.6">${cedi(owe)}</b><small>Still to collect</small></div></div>
 ${btn('no','New order')}
 ${O.length?`<div class="pages2">${O.map(o=>{const d=days(o.due),late=o.s<4&&d<0;return`<button class="card ord" data-k="${esc(o.id)}"><div><h3>${esc(o.name||'No name')}</h3><p class="soft">${esc(GAR[o.gar]?.n||o.gar||'Garment')}${o.due?' · '+(o.s>=4?'collected':d==0?'due today':d==1?'due tomorrow':late?'was due '+nice(o.due):'due '+nice(o.due)):''}</p></div><span class="st pill ${late?'late':'s'+o.s}">${STATUS[o.s]}</span><div class="steps" style="grid-column:1/-1">${STATUS.map((_,i)=>`<i class="${i<=o.s?'on':''}"></i>`).join('')}</div></button>`}).join('')}</div>`
 :`<div class="card"><h3>No orders yet</h3><p class="soft">When a customer orders, put them here: their measurements, the date it’s due and the money paid. Then you can cut from their numbers in one tap.</p></div>`}`);
 bindHead();on('no',()=>{biz.edit='new';biz.draft=blankOrder();show()});P.querySelectorAll('.ord').forEach(b=>b.onclick=()=>{biz.edit=b.dataset.k;biz.draft=null;show()})}
const msgFor=o=>{const n=(o.name||'').trim().split(' ')[0],g=(GAR[o.gar]?.n||o.gar||'garment').toLowerCase(),bal=Math.max(0,(+o.price||0)-(+o.paid||0)),hi=`Hello${n?' '+n:''},`;
 return[`${hi} thank you for your order. I have your measurements for the ${g}${o.due?`, and it will be ready by ${nice(o.due)}`:''}.${+o.price?` The price is ${cedi(o.price)}; you have paid ${cedi(o.paid)}.`:''}`,`${hi} I have started cutting your ${g}.`,`${hi} your ${g} is being sewn now${o.due?` and is on track for ${nice(o.due)}`:''}.`,`${hi} your ${g} is ready for collection.${bal?` The balance is ${cedi(bal)}.`:''}`,`${hi} thank you for collecting your ${g}. I hope you wear it well.`][o.s]+`\n${BRAND}`};
const wa=(ph,t)=>{let d=String(ph||'').replace(/\D/g,'');if(d.startsWith('0'))d='233'+d.slice(1);return d.length>=10?'https://wa.me/'+d+'?text='+encodeURIComponent(t):''};
function orderEdit(){const isNew=biz.edit=='new',o=biz.draft||(biz.draft={...blankOrder(),...Store.get('orders',biz.edit),m:{...real.m,...(Store.get('orders',biz.edit)||{}).m}});const u=v=>unit=='cm'?Math.round(v*2.54*2)/2:v;
 html(`${bizHead()}<div class="pages2"><div class="card"><h3>${isNew?'New order':esc(o.name||'Order')}</h3>
 <label class="f">Customer’s name<input id="o-name" type="text" value="${esc(o.name)}" autocomplete="off"></label>
 <label class="f">Phone, for WhatsApp<input id="o-phone" type="tel" inputmode="tel" value="${esc(o.phone)}" placeholder="024 000 0000"></label>
 <div class="fields"><label>Garment<select id="o-gar">${[...Object.entries(GAR).map(([k,g])=>[k,g.n]),['shirt','Shirt'],['trousers','Trousers'],['other','Something else']].map(([k,n])=>`<option value="${k}" ${k==o.gar?'selected':''}>${n}</option>`).join('')}</select></label><label>Due on<input id="o-due" type="date" value="${esc(o.due)}" min="2020-01-01"></label>
 <label>Price agreed (GH₵)<input id="o-price" type="number" inputmode="decimal" min="0" value="${esc(o.price)}"></label><label>Paid so far (GH₵)<input id="o-paid" type="number" inputmode="decimal" min="0" value="${esc(o.paid)}"></label></div>
 <label class="f">Cloth<input id="o-cloth" type="text" value="${esc(o.cloth)}" placeholder="For example, blue brocade, 4 yards"></label>
 <div class="f">Where it stands<div class="seg" id="o-s">${STATUS.map((t,i)=>`<button data-k="${i}" aria-pressed="${i==o.s}">${t}</button>`).join('')}</div></div></div>
 <div class="card"><h3>Measurements, in ${unit=='cm'?'centimetres':'inches'}</h3><div class="row"><button class="alt ofx" data-k="0" aria-pressed="${!o.f}">Man</button><button class="alt ofx" data-k="1" aria-pressed="${!!o.f}">Woman</button></div>
 <div class="fields">${Object.entries(LAB).map(([k,l])=>`<label for="o-m-${k}">${l}<input id="o-m-${k}" type="number" inputmode="decimal" step="any" value="${u(o.m[k])}"></label>`).join('')}</div>
 <label class="f">Notes<textarea id="o-notes" placeholder="Style, lining, buttons, anything to remember">${esc(o.notes)}</textarea></label></div>
 ${isNew?'':`<div class="card"><h3>Message for ${esc((o.name||'the customer').split(' ')[0])}</h3><pre class="msg" id="o-msg"></pre><div class="row">${btn('o-copy','Copy the message','alt')}<a id="o-wa" class="alt" style="display:grid;place-content:center;text-decoration:none;color:inherit" target="_blank" rel="noopener">Open in WhatsApp</a></div><p class="small">WhatsApp opens with the message written. You press send yourself.</p></div>`}</div>
 <p id="o-err" class="no" hidden></p><div class="row">${btn('o-save',isNew?'Save the order':'Save changes')}${isNew?'':btn('o-cut','Cut it for real','alt')}</div><div class="row">${btn('o-back','Back to orders','alt')}${isNew?'':btn('o-del','Delete this order','alt','style="color:var(--bad)"')}</div>`);
 bindHead();
 const read=()=>{for(const k of['name','phone','due','price','paid','cloth','notes'])o[k]=$('o-'+k).value;o.gar=$('o-gar').value;for(const k in LAB){const v=parseFloat($('o-m-'+k).value);if(v>0)o.m[k]=v/(unit=='cm'?2.54:1)}const mm=$('o-msg');if(mm){mm.textContent=msgFor(o);const l=wa(o.phone,msgFor(o));$('o-wa').hidden=!l;if(l)$('o-wa').href=l}};
 P.querySelectorAll('input,select,textarea').forEach(e=>e.addEventListener('input',read));read();
 P.querySelectorAll('#o-s button').forEach(b=>b.onclick=()=>{o.s=+b.dataset.k;P.querySelectorAll('#o-s button').forEach(x=>x.setAttribute('aria-pressed',x==b));read()});
 P.querySelectorAll('.ofx').forEach(b=>b.onclick=()=>{o.f=+b.dataset.k;P.querySelectorAll('.ofx').forEach(x=>x.setAttribute('aria-pressed',x==b))});
 on('o-copy',()=>copy($('o-msg').textContent,$('o-copy')));
 on('o-save',async()=>{read();if(!o.name.trim()){$('o-err').hidden=false;$('o-err').textContent='Add the customer’s name first.';$('o-name').focus();return}$('o-save').disabled=true;try{await Store.put('orders',{...o,id:o.id||uid()});biz.edit=null;biz.draft=null;show()}catch(e){$('o-save').disabled=false;$('o-err').hidden=false;$('o-err').textContent='It didn’t save. Check the connection and press save again.'}});
 on('o-cut',()=>{read();if(GAR[o.gar]){real.gar=o.gar;real.f=o.f;real.m={...o.m};real.ease=(GAR[o.gar].ease[0]+GAR[o.gar].ease[1])/2;real.i=-1;keep();nav('real')}else{$('o-err').hidden=false;$('o-err').textContent='The cutting guide covers kaftans, tops and loose dresses so far.'}});
 on('o-back',()=>{biz.edit=null;biz.draft=null;show()});
 on('o-del',()=>ask(`Delete ${o.name||'this order'}?`,'The order and its measurements go for good.','Delete',async()=>{await Store.del('orders',o.id);biz.edit=null;biz.draft=null;show()}))}
async function copy(t,b){try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch(e){b.textContent='Press and hold the message to copy it'}}
function ask(q,d,yes,f){const g=$('dlg');g.innerHTML=`<div style="display:grid;gap:12px"><h3 style="font-size:24px">${esc(q)}</h3><p class="soft">${esc(d)}</p><div class="row"><button class="alt" id="dn">Keep it</button><button class="go" id="dy" style="background:var(--bad)">${esc(yes)}</button></div></div>`;g.showModal();$('dn').onclick=()=>g.close();$('dy').onclick=()=>{g.close();f()}}
/* his collection: photographs of what he has actually made */
function pieces(){const L=Store.list('pieces');
 html(`${bizHead()}<p class="soft">Photographs of garments you have made. Turn on “Show in the house” and they open the app beside the sample looks.</p>
 <div class="grid"><label class="add" for="p-new">${ic('plus')}Add a piece<input id="p-new" type="file" accept="image/*" multiple style="position:absolute;opacity:0;width:1px;height:1px"></label>
 ${L.map(p=>`<button data-k="${esc(p.id)}">${p.ph&&p.ph[0]?`<img data-ref="${esc(p.ph[0])}" alt="">`:'<div class="ph0"></div>'}<span>${esc(p.name||'Untitled piece')}<small style="display:block">${p.house?'In the house':'Private'}</small></span></button>`).join('')}</div>`);
 bindHead();hydrate(P);P.querySelectorAll('.grid button').forEach(b=>b.onclick=()=>{biz.piece=b.dataset.k;show()});
 $('p-new').onchange=async e=>{const fs=[...e.target.files].slice(0,6);if(!fs.length)return;biz.pdraft={id:'',name:'',cloth:'',notes:'',price:'',house:true,ph:[],busy:fs.length};biz.pedit='new';show();for(const f of fs){try{biz.pdraft.ph.push(await Store.addPhoto(f))}catch(er){console.warn(er)}biz.pdraft.busy--;if(biz.pedit)show()}}}
function pieceView(){const p=Store.get('pieces',biz.piece);if(!p){biz.piece=null;return pieces()}
 html(`${bizHead()}<div class="pages2"><div class="thumbs">${(p.ph||[]).map(r=>`<img data-ref="${esc(r)}" alt="">`).join('')||'<div class="ph0" style="flex:0 0 70%;aspect-ratio:3/4;border-radius:18px"></div>'}</div>
 <div class="card"><h3 style="font-size:30px">${esc(p.name||'Untitled piece')}</h3>${p.cloth?`<p>${esc(p.cloth)}</p>`:''}${p.price?`<p><b>${cedi(p.price)}</b></p>`:''}${p.notes?`<p class="soft" style="white-space:pre-wrap">${esc(p.notes)}</p>`:''}
 <label class="toggle">Show in the house<input id="pv-h" type="checkbox" ${p.house?'checked':''}></label>
 ${btn('pv-ai','Read it with Claude','go br')}<div class="row">${btn('pv-ed','Edit','alt')}${btn('pv-bk','Back','alt')}</div></div></div>`);
 bindHead();hydrate(P);$('pv-h').onchange=e=>Store.put('pieces',{...p,house:e.target.checked});on('pv-ed',()=>{biz.pedit=p.id;biz.pdraft={...p,ph:[...(p.ph||[])]};show()});on('pv-bk',()=>{biz.piece=null;show()});
 on('pv-ai',async()=>{if(!p.ph||!p.ph[0])return;reader={ref:p.ph[0],piece:p.id,out:null,err:'',busy:0,url:await Store.url(p.ph[0])};nav('read')})}
function pieceEdit(){const p=biz.pdraft||(biz.pdraft={...Store.get('pieces',biz.pedit),ph:[...(Store.get('pieces',biz.pedit)?.ph||[])]});
 html(`${bizHead()}<div class="pages2"><div class="card"><h3>${p.id?'Edit the piece':'New piece'}</h3><div class="thumbs">${p.ph.map((r,i)=>`<span style="position:relative;flex:0 0 46%"><img data-ref="${esc(r)}" alt="" style="width:100%"><button class="rd" data-x="${i}" aria-label="Remove this photo" style="position:absolute;top:8px;right:8px;width:40px;height:40px">${ic('x')}</button></span>`).join('')}${p.busy>0?'<div class="add" style="flex:0 0 46%"><div class="spin"></div>Adding</div>':''}<label class="add" style="flex:0 0 46%" for="pe-add">${ic('plus')}Add photos<input id="pe-add" type="file" accept="image/*" multiple style="position:absolute;opacity:0;width:1px;height:1px"></label></div>
 <p class="small">Front, back, side and close-ups of the neck, seams and finishing work best.</p></div>
 <div class="card"><label class="f">Name<input id="pe-name" type="text" value="${esc(p.name)}" placeholder="For example, green lace kaba"></label><label class="f">Cloth<input id="pe-cloth" type="text" value="${esc(p.cloth)}"></label><label class="f">Price, if it is for sale (GH₵)<input id="pe-price" type="number" inputmode="decimal" min="0" value="${esc(p.price)}"></label><label class="f">Notes: how it was made, what you would change<textarea id="pe-notes">${esc(p.notes)}</textarea></label><label class="toggle">Show in the house<input id="pe-h" type="checkbox" ${p.house?'checked':''}></label></div></div>
 <p id="pe-err" class="no" hidden></p><div class="row">${btn('pe-save','Save the piece')}${btn('pe-back','Cancel','alt')}</div>${p.id?btn('pe-del','Delete this piece','alt','style="color:var(--bad)"'):''}`);
 bindHead();hydrate(P);const read=()=>{p.name=$('pe-name').value;p.cloth=$('pe-cloth').value;p.price=$('pe-price').value;p.notes=$('pe-notes').value;p.house=$('pe-h').checked};P.querySelectorAll('input,textarea').forEach(e=>e.addEventListener('input',read));
 P.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{read();const[r]=p.ph.splice(+b.dataset.x,1);(p.gone=p.gone||[]).push(r);show()});
 $('pe-add').onchange=async e=>{read();const fs=[...e.target.files].slice(0,6);p.busy=(p.busy||0)+fs.length;show();for(const f of fs){try{p.ph.push(await Store.addPhoto(f))}catch(er){}p.busy--;if(biz.pedit)show()}};
 on('pe-save',async()=>{read();if(p.busy>0){$('pe-err').hidden=false;$('pe-err').textContent='Wait a moment, the photos are still being added.';return}if(!p.ph.length&&!p.name.trim()){$('pe-err').hidden=false;$('pe-err').textContent='Add a photo or a name first.';return}const{busy,gone,...row}=p;row.id=row.id||uid();try{await Store.put('pieces',row);(gone||[]).forEach(Store.dropPhoto);biz.piece=row.id;biz.pedit=null;biz.pdraft=null;show()}catch(er){$('pe-err').hidden=false;$('pe-err').textContent='It didn’t save. Check the connection and press save again.'}});
 on('pe-back',()=>{biz.pedit=null;biz.pdraft=null;show()});
 on('pe-del',()=>ask(`Delete ${p.name||'this piece'}?`,'Its photos go too.','Delete',async()=>{await Store.del('pieces',p.id);(p.ph||[]).forEach(Store.dropPhoto);biz.piece=biz.pedit=null;biz.pdraft=null;show()}))}

/* ---------- reading a garment from a photograph, with Claude ---------- */
let reader={ref:'',url:'',file:null,piece:null,out:null,err:'',busy:0},sampler;
const RPROMPT=`You are helping an experienced Ghanaian tailor and fashion designer study a garment from a photograph. He trained in fashion design and sews on industrial machines. Look only at what the photo shows.
Reply with only a JSON object of this shape:
{"garment":"short name, e.g. kaba top with peplum","seen":["things clearly visible: silhouette, neckline, sleeves, closures, panels, darts, pleats, gathers, trims"],"pieces":[{"name":"pattern piece","count":2,"note":"how it is shaped or cut"}],"order":["sewing steps in a sensible order"],"seams":["seam or finish and where"],"cloth":"likely cloth and how it drapes, saying how sure you are","check":["what the photo cannot show and he should confirm, such as lining, back closure, exact measurements"],"tip":"one practical tip for making it"}
Mark anything you are guessing with the word "probably". Never give measurements: the photo cannot show them. Use plain English and short phrases. If the photo shows no garment, reply {"garment":"","seen":[],"pieces":[],"order":[],"seams":[],"cloth":"","check":["The photo does not show a garment clearly."],"tip":""}.`;
async function readerView(){stage('page');const r=reader,li=a=>Array.isArray(a)?a.map(x=>`<li>${esc(typeof x=='string'?x:x.name?`${x.name}${x.count>1?' × '+(+x.count||''):''}${x.note?': '+x.note:''}`:JSON.stringify(x))}</li>`).join(''):'';
 html(`<h2>Read a garment</h2><p class="soft">Show Claude a photograph. It names the pieces, seams and sewing order it can see, and tells you what to check.</p>
 <div class="pages2"><div class="card">${r.url?`<img src="${esc(r.url)}" alt="The garment" style="width:100%;max-height:52vh;object-fit:contain;border-radius:16px;background:#ece8e2">`:''}
 <label class="go" style="display:grid;place-content:center;cursor:pointer" for="rd-f">${r.url?'Choose another photo':'Choose or take a photo'}<input id="rd-f" type="file" accept="image/jpeg,image/png,image/webp" style="position:absolute;opacity:0;width:1px;height:1px"></label>
 ${r.url&&!r.out&&!r.busy?btn('rd-go','Read this garment','go br'):''}<p class="small">Uses your Claude account. Claude only sees this photo, so check what it says against the real garment.</p></div>
 <div class="card ai" id="rd-out">${r.busy?'<div class="wait"><div class="spin"></div><p>Claude is looking closely. This takes up to a minute.</p></div>':r.err?`<p class="no">${esc(r.err)}</p>`:r.out?(o=>`<h3 style="font-size:28px">${esc(o.garment||'Garment')}</h3>${o.seen?.length?`<h3>What I can see</h3><ul>${li(o.seen)}</ul>`:''}${o.pieces?.length?`<h3>Pieces to cut</h3><ul>${li(o.pieces)}</ul>`:''}${o.order?.length?`<h3>Order of sewing</h3><ol>${li(o.order)}</ol>`:''}${o.seams?.length?`<h3>Seams and finishing</h3><ul>${li(o.seams)}</ul>`:''}${o.cloth?`<h3>Cloth</h3><p>${esc(o.cloth)}</p>`:''}${o.check?.length?`<h3>Check before you cut</h3><ul>${li(o.check)}</ul>`:''}${o.tip?`<p class="note">${esc(o.tip)}</p>`:''}${r.piece?btn('rd-save','Add this to the piece’s notes','alt'):''}`)(r.out):'<p class="soft">The reading appears here.</p>'}</div></div>`);
 $('rd-f').onchange=e=>{const f=e.target.files[0];if(!f)return;if(r.url&&r.url.startsWith('blob:')&&!r.ref)URL.revokeObjectURL(r.url);Object.assign(reader,{file:f,ref:'',piece:null,url:URL.createObjectURL(f),out:null,err:''});show()};
 on('rd-go',async()=>{r.busy=1;r.err='';show();try{sampler=sampler||await window.claude?.use?.('sample');if(!sampler)throw{code:'not_granted'};const lim=await sampler.limits().catch(()=>null);if(!lim?.images)throw{code:'images_unavailable'};const b=r.file||await Store.blob(r.ref);r.out=await sampler.json(RPROMPT,{images:[b]});if(!r.out||typeof r.out!='object')throw{code:'invalid_json'}}catch(e){const c=e&&e.code;r.err=c=='not_granted'||c=='sampling_disabled'||c=='images_unavailable'||c=='capability_disabled'?'Reading photos with Claude isn’t available here. It works when the page is opened in Claude while signed in.':c=='rate_limited'?'Claude is busy or the usage limit is reached. Try again a little later.':c=='image_rejected'?'That photo couldn’t be read. Try a JPEG or PNG under 20 MB.':c=='refused'?'Claude couldn’t read this one. Try another photo.':'That didn’t work this time. Press read again.'}r.busy=0;if(view=='read')show()});
 on('rd-save',async()=>{const p=Store.get('pieces',r.piece),o=r.out;if(!p)return;const t=[`Claude’s reading: ${o.garment}`,o.pieces?.length?'Pieces: '+o.pieces.map(x=>x.name?x.name+(x.count>1?' × '+x.count:''):x).join(', '):'',o.order?.length?'Order: '+o.order.join('; '):'',o.check?.length?'Check: '+o.check.join('; '):''].filter(Boolean).join('\n');await Store.put('pieces',{...p,notes:(p.notes?p.notes+'\n\n':'')+t});$('rd-save').textContent='Added to the notes';$('rd-save').disabled=true})}

/* ---------- reading the cutting steps aloud, so his hands stay on the cloth ---------- */
let voice;const speakable=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
async function sayStep(t,b){try{voice=voice||await window.claude?.use?.('tts');if(!voice){b.hidden=true;return}b.textContent='Reading…';await voice.speak(t,{rate:.95});b.textContent='Read it aloud'}catch(e){b.textContent='Read it aloud';if(e&&e.code=='not_granted')b.hidden=true}}

/* ---------- start ---------- */
$('nav').innerHTML=[['house','home','House'],['home','thread','Practise'],['learn','cap','Learn'],['real','cut','Cut'],['biz','bag','Business']].map(([v,i,t])=>`<button data-v="${v}">${ic(i)}${t}</button>`).join('');
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(v=='real')real.i=-1;if(v=='biz'){biz.edit=biz.piece=biz.pedit=null;biz.draft=biz.pdraft=null}S=fresh(S.person);nav(v)});
$('unit').onclick=()=>{unit=unit=='in'?'cm':'in';keep();show()};
$('back').onclick=()=>{if(view=='real'&&real.i>=0){real.i=-1;show();return}if(view=='home'&&S.lesson>=0){S=fresh(S.person);nav('learn');return}
 if(view=='read'){if(reader.piece){biz.tab='pieces';biz.piece=reader.piece;nav('biz')}else nav('learn');return}
 if(view=='biz'&&(biz.edit||biz.piece||biz.pedit)){if(biz.pedit){biz.pedit=null;biz.pdraft=null}else if(biz.edit){biz.edit=null;biz.draft=null}else biz.piece=null;show();return}
 if(view=='home'&&S.step){if(S.step==5){S=fresh(S.person);show();return}if(S.sub>0)go(S.step,S.sub-1);else{if(S.step==1)S=fresh(S.person);go(Math.max(0,S.step-1))}return}
 nav('house')};
const loop=t=>{if(T()&&!gl.hidden){if(spinV){T().yaw+=spinV;spinV*=.93;if(Math.abs(spinV)<.0004)spinV=0;show3()}else if(spin){T().yaw=-.35+Math.sin(t*.00035)*.55;show3()}}requestAnimationFrame(loop)};
P.addEventListener('animationend',()=>{area();resurf&&resurf();show3()});
const ro=new ResizeObserver(()=>{area();resurf&&resurf();show3()});ro.observe(app);ro.observe(P);
Store.on(()=>{if(view=='house'&&!$('house').hidden){const y=lookAt;house();lookAt=y}else if(view=='biz'&&!biz.edit&&!biz.pedit)show()});
addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('dlg').open&&view!='house'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))$('back').click()});
const start=d=>{if(d&&d.S){S={...S,...d.S};view=d.view||view;lookSel=d.lookSel??lookSel;lookAt=d.lookAt??lookAt;look3d=d.look3d||0;if(d.biz)biz={...biz,...d.biz};if(S.cloth=='own')S.cloth='wax';if(view=='read'&&!reader.url)view='learn'}
 show();requestAnimationFrame(loop);const bt=$('boot');bt.classList.add('out');setTimeout(()=>bt.remove(),600)};
const boot=()=>{window.claude?.hot?.snapshot?.(()=>({S,view,lookSel,lookAt,look3d,biz:{tab:biz.tab,edit:biz.edit,piece:biz.piece,pedit:biz.pedit,draft:biz.draft,pdraft:biz.pdraft&&{...biz.pdraft,busy:0}}}));if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data)};
/* the house opens at once; the 3D studio loads behind it */
Promise.race([document.fonts?document.fonts.ready:0,new Promise(r=>setTimeout(r,900))]).then(boot);
const lib=()=>new Promise((ok,no)=>{if(window.THREE)return ok();const x=document.createElement('script');x.src='https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';x.onload=ok;x.onerror=()=>no(Error('3D library did not load'));document.head.appendChild(x)});
(async()=>{try{await lib();await Body3D.load(()=>{});Body3D.setup(gl);ready=1;if(pend||need3d()){pend=0;lastKey='';show()}}catch(e){console.error(e);err3=1;if(need3d())show()}})();
/* on a laptop, as an installed app: its own icon */
(async()=>{try{const d=await window.claude?.use?.('desktop');if(!d?.app?.dock)return;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#0f3444';x.beginPath();x.roundRect?x.roundRect(0,0,256,256,56):x.rect(0,0,256,256);x.fill();x.fillStyle='#f5f0e7';x.font='italic 500 150px "Noto Serif Display",Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Mɛ',128,136);x.fillStyle='#c9a46a';x.fillRect(78,200,100,5);d.app.dock.setIcon(c.toDataURL('image/png')).catch(()=>{})}catch(e){}})();
}
