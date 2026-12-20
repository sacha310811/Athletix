const CACHE='athletix-v7-20-1';
const FILES=['./','./index.html','./manifest.webmanifest','./athletix-37.svg','./athletix-app-38.svg','./exercise-library.json','./calendar.js','./run.js','./anatomy-map.js','./anatomy-map.js?v=7.20.1'];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>cache.addAll(FILES))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

// Always try the network first. This prevents a previously cached 7.12
// document or script from winning when a newer deployment is available.
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET') return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin) return;

  event.respondWith((async()=>{
    try{
      const response=await fetch(request,{cache:'no-store'});
      if(response&&response.ok){
        const copy=response.clone();
        const cache=await caches.open(CACHE);
        await cache.put(request,copy);
        if(request.mode==='navigate'){
          await cache.put('./index.html',response.clone());
        }
      }
      return response;
    }catch(error){
      const cached=await caches.match(request);
      if(cached) return cached;
      if(request.mode==='navigate'){
        const fallback=await caches.match('./index.html');
        if(fallback) return fallback;
      }
      throw error;
    }
  })());
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const target=new URL((event.notification.data&&event.notification.data.url)||'./',self.location.origin).href;
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{
    for(const client of clients){
      if('focus'in client)return client.focus().then(()=>client.navigate?client.navigate(target):client);
    }
    return self.clients.openWindow?self.clients.openWindow(target):undefined;
  }));
});
