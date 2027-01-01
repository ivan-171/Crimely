const CACHE='bramblewick-v4.1.0';
const ASSETS=['./','./index.html','./styles.css?v=410','./app.js?v=410','./game.js','./engine.js','./manifest.webmanifest','./manifest.webmanifest?v=404','./icon-192.png','./icon-192.png?v=404','./icon-512.png','./icon-512.png?v=404'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bramblewick-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 const navigation=e.request.mode==='navigate';
 const network=()=>fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r;});
 e.respondWith(navigation?network().catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))):caches.open(CACHE).then(c=>c.match(e.request)).then(hit=>hit||network()));
});
