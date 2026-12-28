const CACHE='parenting-map-2026-12-28-ui11';
const ASSETS=['./','index.html','manifest.json','icon.svg','events.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  // network-first：首頁導覽、index.html、events.json 先抓網路新版並更新快取，
  // 連不上才用快取，避免手機端一直停在舊版 UI／舊活動
  const networkFirst=e.request.mode==='navigate'
    ||url.pathname.endsWith('/')
    ||url.pathname.endsWith('/index.html')
    ||url.pathname.endsWith('/events.json');
  if(networkFirst){
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(res=>{
      const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res;
    }).catch(()=>caches.match(e.request,{ignoreSearch:true})
      .then(hit=>hit||caches.match('index.html'))));
    return;
  }
  // cache-first：圖示、manifest 等靜態資產
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(res=>{
    const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res;
  }).catch(()=>Response.error())));
});
