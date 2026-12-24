// يخلي التطبيق يشتغل بلا إنترنت. لا تعدّل sw.js بإيدك: يطلع من sw.src.js بأمر node site.js
const CACHE = 'kharita-07e5d47ec8', FILES = ["./","app.js","dark.png","engine.js","fonts/ar.woff2","fonts/la.woff2","furn.js","hero.jpg","icon-192.png","icon-512.png","manifest.json","plan2d.js","prices.js","quant.js","style.css","tahdith.js","three.min.js","view3d.js","white.png","sun.js","edit.js","mep.js","layers.js","pack.js","link.js","athath.js","qufl.js"], V = CACHE.slice(8);
// كل الملفات تنزل سوا، وإذا واحد ما نزل تبقى النسخة القديمة كاملة
self.addEventListener('install', e => e.waitUntil((async () => {
  const L = await Promise.all(FILES.map(async f => { const r = await fetch(f + '?v=' + V, { cache: 'reload' }); if (!r.ok) throw new Error(f); return [f, r]; }));
  const t = L.find(x => x[0] === 'tahdith.js')[1].clone(); if (!(await t.text()).includes(V)) throw new Error('الموقع بعده ما تحدّث كله');
  const c = await caches.open(CACHE); await Promise.all(L.map(([f, r]) => c.put(f, r))); await self.skipWaiting();
})().catch(async e => { await caches.delete(CACHE); throw e; })));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('kharita-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /(\.json|\.apk|mig\.html|privacy\.html|sw\.js)$/.test(u.pathname) && !u.pathname.endsWith('manifest.json')) return;
  const home = e.request.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(c => c.match(home ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
