var C='kashir-v10',F=['./','index.html','style.css?v=10','app.js?v=10','mawad.js?v=10','manifest.json','icon-192.png','icon-512.png','cairo-ar.woff2','cairo-la.woff2'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F.map(function(u){return new Request(u,{cache:'reload'})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('kashir-')===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.searchParams.has('chk'))return;
 if(e.request.mode==='navigate')e.respondWith(fetch(e.request,{cache:'no-cache'}).then(function(r){if(r.ok){var x=r.clone();caches.open(C).then(function(c){c.put('index.html',x)})}return r}).catch(function(){return caches.match('index.html')}));
 else e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}))});
