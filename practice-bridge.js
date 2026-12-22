(function(){
'use strict';
var TARGET='./practice.html';
function hit(el){var t=(el.textContent||'').trim();
 if(el.tagName==='A')return t==='练习';
 return t==='去复习'||t==='开始复习'||t==='去练习';}
function repoint(){document.querySelectorAll('a,button').forEach(function(el){if(el.dataset.pb)return;if(!hit(el))return;el.dataset.pb='1';
 if(el.tagName==='A'){el.setAttribute('href',TARGET);el.removeAttribute('data-route');}
 el.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();location.assign(TARGET);},true);});}
function redirect(){if(/^#\/?practice/i.test(location.hash||''))location.replace(TARGET);}
redirect();window.addEventListener('hashchange',redirect);
function boot(){repoint();new MutationObserver(repoint).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
if('caches'in window){fetch(TARGET).then(function(r){return r.ok?r.clone():null}).then(function(res){if(!res)return;
 return caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.open(k).then(function(c){return c.match('./index.html').then(function(m){if(m)return c.put(TARGET,res.clone());});});}));});}).catch(function(){});}
})();