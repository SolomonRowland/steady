// Offline support. The app's own files come from the network first, so a new version shows up the next
// time the app opens; the cached copy is used when the network is slow or missing.
// Bump CACHE whenever files change so old caches are cleared.
const CACHE="steady-v5";
const FILES=["./","index.html","manifest.webmanifest","css/app.css",
  "js/data.js","js/kb.js","js/core.js","js/views.js","js/sheets.js","js/body.js","js/insights.js","js/onboard.js","js/learn.js","js/boot.js",
  "icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const hit=await caches.match(e.request);
    const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r});
    if(!hit)return net;
    net.catch(()=>{});
    return Promise.race([net,new Promise(r=>setTimeout(r,3000))]).then(r=>r&&r.ok?r:hit).catch(()=>hit);
  })());
});
