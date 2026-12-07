/* Network-first for same-origin shell files. Cross-origin weather APIs and the Windy iframe are left to the browser. */
self.addEventListener("install", function(e){ self.skipWaiting(); });
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function(e){
  var req=e.request;
  if(req.method!=="GET")return;
  var url=new URL(req.url);
  if(url.origin!==location.origin)return;
  e.respondWith(
    fetch(req,{cache:"no-cache"}).then(function(res){
      if(res&&res.ok){
        var copy=res.clone();
        caches.open("gng-shell-v1").then(function(c){c.put(req,copy)}).catch(function(){});
      }
      return res;
    }).catch(function(){ return caches.match(req).then(function(cached){ if(cached)return cached; throw new Error("offline"); }); })
  );
});
