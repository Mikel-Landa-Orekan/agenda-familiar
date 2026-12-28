// Cache only the public, static reader. Never cache requests with calendar or invitation data.
const offlineCache='agenda-art-v2'
const localURL=name=>new URL('../'+name,self.location.href).href
const reader=localURL('pack-reader.html')
const files=[reader,...['inurri.js?v=2','inurri.css?v=2','pack-reader.js?v=2'].map(localURL)]
self.addEventListener('install',event=>event.waitUntil(caches.open(offlineCache).then(c=>c.addAll(files)).catch(()=>{})))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 if(req.mode==='navigate'&&req.url.startsWith(self.registration.scope)){
  event.respondWith(fetch(req).catch(async()=>await caches.match(reader,{cacheName:offlineCache})||Response.error()))
 }else if(files.includes(req.url)){
  event.respondWith(caches.match(req,{cacheName:offlineCache}).then(r=>r||fetch(req)))
 }
})
