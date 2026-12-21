const CACHE='musafir-v36';
const FILES=['./','index.html','data.js?v=26','zdata.js?v=26','zyada.js?v=26','masafa.js?v=27','pics.js?v=33','manifest.json','icon-192.png','icon-512.png','cairo-ar.woff2','cairo-la.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.indexOf('musafir')===0&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin||e.request.method!=='GET')return;
  if(u.searchParams.has('chk'))return;
  // الصفحة: من الإنترنت أولًا، وبلا إنترنت من الذاكرة
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:e.request.mode==='navigate'}).then(r=>r||caches.match('index.html'))));
});
