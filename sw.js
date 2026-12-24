// Sin internet: primero intenta la red (así tus cambios se ven) y, si no hay, usa la copia guardada.
const C='cm-2';
const PROPIOS=['./','index.html','style.css','manifest.webmanifest','icon-192.png','icon-512.png','carta.html',
 ...['app','calendario','carta','cielo','cielo3d','escenas','gl','hangar','lab','lab2','lab3','mapas3d','menu','misiones','modelos','mundos2','naves','sats3d','sim','tray','vistas','vuelo'].map(n=>n+'.js')];
const FUERA=['https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/dist/satellite.min.js','https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all([...PROPIOS,...FUERA].map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>0)))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('cm-')&&n!=C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||!r.url.startsWith('http')||r.url.includes('celestrak.org'))return;
 const mio=new URL(r.url).origin==location.origin;
 e.respondWith(fetch(r,mio?{cache:'no-cache'}:{}).then(res=>{if(res.ok||res.type=='opaque'){const copia=res.clone();caches.open(C).then(c=>c.put(r,copia)).catch(()=>0)}return res})
  .catch(()=>caches.match(r,{ignoreSearch:mio}).then(x=>x||Response.error())))});
