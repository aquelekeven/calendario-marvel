const cacheName='calendario-marvel-v1'
const files=['./','index.html','style.css','app.js','agenda.js','app.webmanifest','180.png','192.png','512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
})
