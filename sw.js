// Offline caching is switched off for now: it lined up with the app going blank on iPhones.
// This worker only cleans up after earlier versions: it deletes their caches and removes itself.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())await caches.delete(k);
  await self.registration.unregister();
})()));
