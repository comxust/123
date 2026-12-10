const CACHE='stars-v20';
const CORE=['index.html','admin.html','style.css','app.js','index.js','admin.js','manifest.json','icon.svg','posts.json','404.html','themes.js'];
self.addEventListener('install',function(e){
e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
const req=e.request;
if(req.method!=='GET'){return;}
const url=new URL(req.url);
if(req.mode==='navigate'){
e.respondWith(fetch(req).then(function(res){
if(res.ok){
const cp=res.clone();
caches.open(CACHE).then(function(c){
c.put(req,cp);
const u=new URL(req.url),home=new URL(self.registration.scope);
if(u.pathname===home.pathname||u.pathname===home.pathname+'index.html'){c.put('index.html',cp.clone());}
});
}
return res;
}).catch(function(){return caches.match(req).then(function(hit){return hit||caches.match('index.html');});}));
return;
}
if(url.hostname==='api.github.com'){
e.respondWith(fetch(req).then(function(res){
if(res.ok){
const cp=res.clone();
caches.open(CACHE).then(function(c){c.put(req,cp);});
}else{
caches.open(CACHE).then(function(c){c.delete(req);});
}
return res;
}).catch(function(){
return caches.match(req).then(function(hit){
return hit||new Response('{"message":"离线且无缓存"}',{status:503,headers:{'Content-Type':'application/json'}});
});
}));
return;
}
if(url.origin===location.origin){
e.respondWith(fetch(req).then(function(res){
if(res.ok){const cp=res.clone();caches.open(CACHE).then(function(c){c.put(req,cp);});}
return res;
}).catch(function(){return caches.match(req);}));
return;
}
if(url.hostname.indexOf('unpkg.com')>=0||url.hostname.indexOf('jsdelivr.net')>=0||url.hostname.indexOf('loli.net')>=0||url.hostname.indexOf('gstatic')>=0){
e.respondWith(caches.match(req).then(function(hit){
const net=fetch(req).then(function(res){
if(res.ok){const cp=res.clone();caches.open(CACHE).then(function(c){c.put(req,cp);});}
return res;
}).catch(function(){return hit;});
return hit||net;
}));
return;
}
});