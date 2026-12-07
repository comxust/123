const CACHE='stars-v11';
const CORE=['index.html','admin.html','data.html','style.css','app.js','index.js','admin.js','manifest.json','icon.svg'];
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
const cp=res.clone();
caches.open(CACHE).then(function(c){c.put('index.html',cp);});
return res;
}).catch(function(){return caches.match('index.html');}));
return;
}
if(url.hostname==='api.github.com'){
e.respondWith(fetch(req).then(function(res){
const cp=res.clone();
caches.open(CACHE).then(function(c){c.put(req,cp);});
return res;
}).catch(function(){return caches.match(req);}));
return;
}
if(url.origin===location.origin){
e.respondWith(fetch(req).then(function(res){
const cp=res.clone();
caches.open(CACHE).then(function(c){c.put(req,cp);});
return res;
}).catch(function(){return caches.match(req);}));
return;
}
if(url.hostname.indexOf('jsdelivr.net')>=0||url.hostname.indexOf('googleapis')>=0||url.hostname.indexOf('gstatic')>=0){
e.respondWith(caches.match(req).then(function(hit){
const net=fetch(req).then(function(res){
const cp=res.clone();
caches.open(CACHE).then(function(c){c.put(req,cp);});
return res;
}).catch(function(){return hit;});
return hit||net;
}));
return;
}
});