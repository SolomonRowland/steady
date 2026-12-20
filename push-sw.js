// Steady notifications only. This worker shows a reminder when one arrives and opens the app when it is tapped.
// It has no fetch handler and caches nothing, so it cannot change how the app loads.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
  let m={};try{m=e.data?e.data.json():{}}catch(err){m={body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(m.title||"Steady",{body:m.body||"",tag:m.tag||"steady",icon:"icons/icon-192.png",data:{url:"./"}}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    for(const c of list)if("focus" in c)return c.focus();
    return self.clients.openWindow("./");
  }));
});
