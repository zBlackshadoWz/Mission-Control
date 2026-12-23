// Red primero: cada vez que subes cambios, se ven. Sin internet, usa la copia guardada.
const V='v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c)).catch(()=>0);return r}).catch(()=>caches.match(e.request)))});
