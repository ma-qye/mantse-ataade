"""Makes the copy of the app that lives at its own web address (the gh-pages branch).
usage: build_site.py <output folder> <three.min.js 0.149.0> <folder with the two @fontsource-variable packages>
It carries its own fonts and 3D library, installs on a home screen, opens without a signal after the first visit, and asks search engines to stay away."""
import sys,os,shutil,re,json,hashlib
from PIL import Image,ImageDraw
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');O,T,F=sys.argv[1:4]
for n in os.listdir(O):
    if n!='.git':p=os.path.join(O,n);shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
for n in('body3d.js','thumb.jpg'):shutil.copy(f'{D}/{n}',O)
shutil.copytree(f'{D}/a',f'{O}/a');shutil.copy(T,f'{O}/three.min.js');os.makedirs(f'{O}/f')
s=open(f'{D}/app.js').read();u='https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';assert u in s;open(f'{O}/app.js','w').write(s.replace(u,'three.min.js'))
css=''
for fam,pk,sub in(('Noto Serif Display','noto-serif-display',('latin-ext','latin')),('Inter','inter',('latin-ext','latin'))):
    for st in('normal','italic'):
        if fam=='Inter' and st=='italic':continue
        for q in sub:
            fn=f'{pk}-{q}-wght-{st}.woff2';shutil.copy(f'{F}/{pk}/files/{fn}',f'{O}/f/{fn}');r='U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF' if q=='latin-ext' else 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
            css+=f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:100 900;font-display:swap;src:url(f/{fn}) format('woff2');unicode-range:{r}}}\n"
for pk in('noto-serif-display','inter'):shutil.copy(f'{F}/{pk}/LICENSE',f'{O}/f/{pk}-LICENSE.txt')
h=open(f'{D}/index.html').read();h=re.sub(r'<link rel="preconnect"[^>]*>\n','',h);h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>\n','',h);h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h);h=re.sub(r'<link rel="artifact-thumbnail"[^>]*>\n','',h)
csp="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; connect-src 'self' blob: data:; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"
h=h.replace('<meta charset="utf-8">\n',f'<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="{csp}">\n<meta name="referrer" content="no-referrer">\n<meta name="robots" content="noindex, nofollow, noarchive, noimageindex, noai, noimageai">\n<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">\n<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Mantsɛ Ataade"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="theme-color" content="#ebe5da" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#0b1d24" media="(prefers-color-scheme:dark)">\n',1).replace('<style>\n','<style>\n'+css,1).replace('<script src="body3d.js" defer>','<script src="sw-start.js" defer></script>\n<script src="body3d.js" defer>',1)
open(f'{O}/index.html','w').write(h)
open(f'{O}/sw-start.js','w').write("if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));\n")
v=hashlib.sha1(b''.join(open(os.path.join(r,n),'rb').read() for r,_,fs in sorted(os.walk(O)) if '.git' not in r for n in sorted(fs))).hexdigest()[:10]
open(f'{O}/sw.js','w').write("""/* opens without a signal after the first visit. Pages and code: newest first, saved copy if offline. Pictures and music: saved copy first. */
const V='mantse-%s',CORE=['./','index.html','app.js','body3d.js','three.min.js','a/people.json','a/core.wasm','a/e/wall_l.webp','a/e/wall_d.webp','a/e/silk_d.webp'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mantse-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||q.headers.has('range'))return;const keep=r=>{if(r.ok&&r.status==200){const c=r.clone();caches.open(V).then(x=>x.put(q,c))}return r};
 if(/\\/(a|f)\\//.test(u.pathname))e.respondWith(caches.match(q).then(r=>r||fetch(q).then(keep)));else e.respondWith(fetch(q).then(keep).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
"""%v)
json.dump({'name':'Mantsɛ Ataade','short_name':'Mantsɛ Ataade','description':'Design, practise and run a small fashion house','start_url':'./','scope':'./','display':'standalone','background_color':'#0b1d24','theme_color':'#0b1d24','icons':[{'src':f'icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any maskable'} for n in(192,512)]},open(f'{O}/manifest.webmanifest','w'),ensure_ascii=False)
import subprocess,tempfile
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':512,'height':512});import base64
    f64=lambda n:base64.b64encode(open(f'{O}/f/{n}','rb').read()).decode()
    g.set_content(f"<style>@font-face{{font-family:N;src:url(data:font/woff2;base64,{f64('noto-serif-display-latin-ext-wght-normal.woff2')});unicode-range:U+0100-02BA}}@font-face{{font-family:N;src:url(data:font/woff2;base64,{f64('noto-serif-display-latin-wght-normal.woff2')});unicode-range:U+0000-00FF}}body{{margin:0;width:512px;height:512px;background:radial-gradient(circle at 50% 38%,#24596a,#0b2a37 75%);display:grid;place-items:center}}b{{font:500 236px/1 N;letter-spacing:-.05em;background:linear-gradient(100deg,#a8792f,#f6dfa8 30%,#c2913f 50%,#fff0c9 68%,#b98838);-webkit-background-clip:text;color:transparent;padding:0 .1em .12em}}</style><b>Mɛ</b>");g.wait_for_timeout(500);g.screenshot(path=f'{O}/icon-512.png');b.close()
i=Image.open(f'{O}/icon-512.png').convert('RGB')
for n in(192,180):i.resize((n,n),Image.LANCZOS).save(f'{O}/icon-{n}.png')
i.save(f'{O}/icon-512.png');open(f'{O}/.nojekyll','w').close()
print('built',v)
