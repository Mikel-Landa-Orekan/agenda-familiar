self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('push',e=>{const x=e.data?.json()||{};e.waitUntil(self.registration.showNotification(x.role==='owner'?'Agenda Sarriguren':'Los días de Nerea',{body:x.body||'Novedad en tu agenda',icon:'./icon.png',tag:'agenda'}))})
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.openWindow(self.registration.scope))})
