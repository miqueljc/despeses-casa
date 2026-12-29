// Obre l'app sense connexió: primer xarxa i, si no, la còpia guardada. Només guarda fitxers de l'app, mai dades.
const C='despeses-casa-v1';
const OK=u=>u.href.startsWith(self.registration.scope)||u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||!OK(u))return;
  e.respondWith(caches.open(C).then(c=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r})
    .catch(()=>c.match(e.request,{ignoreSearch:u.origin===location.origin}).then(r=>r||(e.request.mode==='navigate'?c.match('./',{ignoreSearch:true}):undefined)).then(r=>r||Response.error()))));
});
