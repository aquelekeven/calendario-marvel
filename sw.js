const cacheName='calendario-marvel-v3'
const files=['./','index.html','atualizar.html','cinema.css','cinema.js','agenda.js','app.webmanifest','180.png','192.png','512.png','marvel.svg']
const art=Array.from({length:57},(_,n)=>n).filter(n=>![45,54,55].includes(n)).flatMap(n=>['art/'+n+'b.webp','art/'+n+'p.webp'])
art.push('art/45p.webp')
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
async function load(cache,url){
 const found=await cache.match(url,{ignoreSearch:true})
 if(found)return found
 const response=await fetch(url)
 if(response.ok)await cache.put(url,response.clone()).catch(()=>{})
 return response
}
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
let warming
self.addEventListener('message',e=>{
 if(e.data==='warm')e.waitUntil(warming ||= preload().finally(()=>warming=null))
})
async function preload(){
 const cache=await caches.open(cacheName)
 const old=await caches.open('calendario-marvel-v2')
 for(let i=0;i<art.length;i+=8){
  await Promise.allSettled(art.slice(i,i+8).map(async url=>{
   const prior=await old.match(url)
   if(prior)await cache.put(url,prior)
   else await load(cache,url)
  }))
 }
 await Promise.all(['calendario-marvel-v1','calendario-marvel-v2'].map(k=>caches.delete(k)))
}
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  if(e.request.mode==='navigate')return cache.match('index.html')
  return load(cache,e.request)
 })())
})
