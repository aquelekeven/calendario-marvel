const cacheName='calendario-marvel-v2'
const files=['./','index.html','style.css','app.js','agenda.js','app.webmanifest','180.png','192.png','512.png','marvel.svg']
const art=Array.from({length:57},(_,n)=>n).filter(n=>![45,54,55].includes(n)).flatMap(n=>['art/'+n+'b.webp','art/'+n+'p.webp'])
art.push('art/45p.webp')
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
 for(let i=0;i<art.length;i+=10)await cache.addAll(art.slice(i,i+10))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.delete('calendario-marvel-v1')])))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
})
