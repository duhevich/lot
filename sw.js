// Сохранённая копия открывается сразу и без сети, свежая подтягивается в фоне.
const C='lot-4',FILES=['./','manifest.webmanifest','icon-lilac.png','sans-cyr.woff2','sans-lat.woff2','cond-cyr.woff2','cond-lat.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const key=r.mode==='navigate'?self.registration.scope:r.url;
  e.respondWith(caches.open(C).then(c=>c.match(key)).then(m=>m||fetch(r)));
});
// Страница просит проверить обновление при открытии и при возврате в неё.
self.addEventListener('message',e=>{
  if(e.data!=='check')return;
  e.waitUntil((async()=>{
    const key=self.registration.scope,c=await caches.open(C),was=await c.match(key),f=await fetch(key,{cache:'no-cache'});
    if(!f.ok||!was||await was.text()===await f.clone().text())return;
    await c.put(key,f);e.source.postMessage('new');
  })().catch(()=>{}));
});
