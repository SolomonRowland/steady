// Offline support: serve the app from cache, then refresh the cache in the background.
// Bump CACHE whenever files change so installed copies pick up the new version.
const CACHE="steady-v3";
const FILES=["./","index.html","manifest.webmanifest","css/app.css",
  "js/data.js","js/kb.js","js/core.js","js/views.js","js/sheets.js","js/body.js","js/insights.js","js/onboard.js","js/learn.js","js/boot.js",
  "icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
  e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit);return hit||net}))});
