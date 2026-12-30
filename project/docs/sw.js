const cacheName='mjw-v7406a55a6ffa5e51c616915d0a91ddb6'
const assets=['./','./index.html','./style.css','./manifest.webmanifest','./192.png','./512.png','./app.bin','./kana-strokes.json']
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mjw-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>clients.claim()))

self.onfetch=e=>{
 const request=e.request
 if(request.method!=='GET'||!assets.some(path=>new URL(path,self.registration.scope).href===request.url))return
 e.respondWith(caches.open(cacheName).then(async cache=>{
  if(request.url===new URL('./app.bin',self.registration.scope).href){
   const response=await fetch(request,{cache:'no-store'}).catch(()=>null)
   if(response?.ok){
    await cache.put(request,response.clone()).catch(()=>{})
    return response
   }
  }
  return await cache.match(request)||fetch(request)
 }))
}
