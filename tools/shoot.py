"""Photographs the starter designs and the 3D models with the app's own studio: a/looks/s*.webp and m_*.webp.
usage: shoot.py <path to three.min.js 0.149.0>"""
import sys,os,asyncio,subprocess,time,base64,io
from playwright.async_api import async_playwright
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');srv=subprocess.Popen(['python3','-m','http.server','8131','-d',D],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL);time.sleep(.8)
JS="""async([what,i])=>{const w=n=>new Promise(r=>setTimeout(r,n));const T=()=>Body3D.T;return await window.__shoot(what,i)}"""
HOOK="""window.__shoot=async(what,i)=>{const w=n=>new Promise(r=>setTimeout(r,n)),bgs=['arches','courtyard','teal','arches','courtyard','teal','teal','photostudio'];let p,W,sc,pose;if(what=='s'){const d=START[i];des=blank({model:d.m,k:d.k,c:d.c,s:{...DEF[d.s.block],...d.s}});p=model(d.m);W=wearOf(des);sc=bgs[i];pose=i%3==1?'ease':'stand'}else{p=MODELS[i];W=null;sc='teal';pose=['ease','stand','ease'][i%3]}view='studio';stage('3d');P.hidden=true;await Body3D.need(p.id);if(W)for(const k of[W.k])paint(k,W.c);await w(700);last='';dress(W,{id:p.id,m:p.m,pose});Body3D.settle();T().area=null;T().yaw=what=='s'?-.32:-.25;T().zoom=1;T().cy=null;const bg=await pimg('a/e/'+sc+'.webp');return[what=='s'?'s'+(i+1):'m_'+p.id,Body3D.photo(420,640,bg)]};window.__n=[START.length,MODELS.length];"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--ignore-gpu-blocklist","--enable-unsafe-swiftshader"]);pg=await(await b.new_context(viewport={'width':420,'height':640},device_scale_factor=2,reduced_motion='reduce')).new_page()
        async def rt(r):
            u=r.request.url
            if 'three.min' in u:await r.fulfill(path=sys.argv[1],content_type='text/javascript')
            elif u.endswith('/app.js'):s=open(D+'/app.js').read();k=s.rindex('}');await r.fulfill(body=s[:k]+HOOK+s[k:],content_type='text/javascript')
            elif 'localhost' in u:await r.continue_()
            else:await r.abort()
        await pg.route('**/*',rt);await pg.goto('http://localhost:8131/',wait_until='domcontentloaded');await pg.wait_for_function("!!window.__shoot",timeout=60000);await pg.wait_for_timeout(4000);n=await pg.evaluate('window.__n')
        for w,c in zip('sm',n):
            for i in range(c):
                name,u=await pg.evaluate("([a,b])=>window.__shoot(a,b)",[w,i]);im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])));im.save(f'{D}/a/looks/{name}.webp',quality=82);print(name,end=' ',flush=True)
        await b.close()
try:asyncio.run(main())
finally:srv.kill()
