const cacheName='mjw-v26176a91318885c21f5822ea954c9661'
const assets=['./','./index.html','./style.css','./manifest.webmanifest','./192.png','./512.png','./app.bin']
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets)))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mjw-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 if(e.request.method==='GET' && assets.some(path=>new URL(path,self.registration.scope).href===e.request.url))
 e.respondWith(caches.open(cacheName).then(c=>c.match(e.request)).then(hit=>hit||fetch(e.request)))
}
