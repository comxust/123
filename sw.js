const CACHE='stars-v19';
const CORE=['index.html','admin.html','style.css','app.js','index.js','admin.js','manifest.json','icon.svg','posts.json','404.html','themes.js'];
const SCOPE_PATH=(function(){try{return new URL(self.registration.scope).pathname;}catch(e){return '/';}})();
function isShell(p){return p===SCOPE_PATH||p===SCOPE_PATH+'index.html';}
function cachePut(req,res,extraKey){
if(!res||!res.ok)return;
const a=res.clone(),b=extraKey?res.clone():null;
caches.open(CACHE).then(function(c){c.put(req,a);if(b)c.put(extraKey,b);}).catch(function(){});
}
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
cachePut(req,res,isShell(url.pathname)?'index.html':null);
return res;
}).catch(function(){return caches.match(req).then(function(hit){return hit||caches.match('index.html');});}));
return;
}
if(url.hostname==='api.github.com'){
e.respondWith(fetch(req).then(function(res){
cachePut(req,res);
return res;
}).catch(function(){return caches.match(req);}));
return;
}
if(url.origin===location.origin){
e.respondWith(fetch(req).then(function(res){
cachePut(req,res);
return res;
}).catch(function(){return caches.match(req);}));
return;
}
if(url.hostname.indexOf('unpkg.com')>=0||url.hostname.indexOf('jsdelivr.net')>=0||url.hostname.indexOf('loli.net')>=0||url.hostname.indexOf('gstatic')>=0||url.hostname.indexOf('npmmirror.com')>=0){
e.respondWith(caches.match(req).then(function(hit){
const net=fetch(req).then(function(res){
cachePut(req,res);
return res;
}).catch(function(){return hit;});
return hit||net;
}));
return;
}
});