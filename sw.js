/* opens without a signal after the first visit. Pages and code: newest first, saved copy if offline. Pictures and music: saved copy first. */
const V='mantse-74161c030b',CORE=['./','index.html','app.js','body3d.js','three.min.js','a/people.json','a/core.wasm','a/e/wall_l.webp','a/e/wall_d.webp','a/e/silk_d.webp'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mantse-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||q.headers.has('range'))return;const keep=r=>{if(r.ok&&r.status==200){const c=r.clone();caches.open(V).then(x=>x.put(q,c))}return r};
 if(/\/(a|f)\//.test(u.pathname))e.respondWith(caches.match(q).then(r=>r||fetch(q).then(keep)));else e.respondWith(fetch(q).then(keep).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
