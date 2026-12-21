'use strict';
const view=$('#view');
const CACHE={posts:null,repo:null};
const COMMENT_REPO='comxust/123-comments';
/* ========== 运行时兜底 ========== */
function pubOk(p){try{return isPublished(p)&&!isMeta(p);}catch(e){return !isDraft(p)&&!isMeta(p)&&!p.labels.some(function(l){return l.name==='submission';});}}
function unrevOk(p){try{return isUnreviewed(p);}catch(e){return !pubOk(p)&&!isDraft(p)&&!isMeta(p);}}
try{t('site');}catch(e){window.t=function(k){return k;};}
try{stageOf({labels:[]});}catch(e){window.stageOf=function(){return null;};}
try{isGuest({labels:[]});}catch(e){window.isGuest=function(){return false;};}
try{penOf({body:''});}catch(e){window.penOf=function(){return '';};}
async function loadPosts(force){
if(!force&&CACHE.posts&&CACHE.repo===getRepo())return CACHE.posts;
view.innerHTML=skeletonHTML();CACHE.repo=getRepo();CACHE.posts=await fetchPosts(getRepo(),force);return CACHE.posts;}
function skeletonHTML(){return '<div class="hero"><div class="sk sk-line w60"></div><div class="sk sk-line w40"></div></div>'+
'<div class="cards">'+Array(4).fill('<div class="card"><div class="sk sk-line w80"></div><div class="sk sk-line w100"></div><div class="sk sk-line w40"></div></div>').join('')+'</div>';}
function emptyHTML(msg){return '<div class="empty"><svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">'+
'<rect x="14" y="14" width="36" height="36" rx="6" fill="none" stroke="currentColor" stroke-width="3"/>'+
'<text x="32" y="41" text-anchor="middle" font-size="20" fill="currentColor">英</text></svg><p>'+esc(msg)+'</p></div>';}
function cardHTML(p,big,wide){const st=stageOf(p);const tags=tagsOf(p).map(t=>'<a class="chip" href="#/tag/'+encodeURIComponent(t)+'">'+esc(t)+'</a>').join('');
let ex=p.body?excerptOf(p.body):(p.sum||'');
if(ex){ex=ex.replace(/^[\s#]+/,'');const tt=(p.title||'').replace(/^#+\s*/,'').trim();if(tt&&ex.indexOf(tt)===0)ex=ex.slice(tt.length).replace(/^[\s#：:，,。.\-—–]+/,'');}
return '<article class="card'+(big?' card--big':'')+(wide?' card--wide':'')+'" data-number="'+p.number+'" data-title="'+esc(p.title)+'">'+
'<button class="fav-star" data-fav="'+p.number+'" aria-label="收藏">☆</button>'+
'<h2><a href="#/post/'+p.number+'">'+esc(p.title)+'</a></h2>'+
'<p class="excerpt">'+(ex?esc(ex)+'…':'')+'</p>'+
'<div class="meta"><time>'+fmtDate(p.created_at)+'</time><span>💬 '+(p.gc!=null?p.gc:p.comments)+'</span><span>'+(p.readmin!=null?p.readmin:readMin(p.body||''))+' '+t('min')+'</span>'+(st?'<span class="stage">'+st.emoji+' '+st.name+'</span>':'')+((isGuest(p)||penOf(p))?'<span class="stage guest">'+esc(penOf(p)||t('guestDefault'))+'</span>':'')+'</div>'+
(tags?'<div class="chips">'+tags+'</div>':'')+'</article>';}
window.getPublishedPosts=function(){return CACHE.posts?CACHE.posts.filter(function(p){return pubOk(p);}).map(function(p){return Object.assign({},p,{title:(p.title||'').replace(/^#+\s*/,'')});}):[];};
function commentFallback(box,msg){box.innerHTML='<div class="comment-fallback">'+esc(msg)+
' <a href="https://github.com/'+COMMENT_REPO+'/issues" target="_blank" rel="noopener">'+t('signIn')+' →</a></div>';}
function mountGiscus(title, number){
  var box = $('#giscus-box');
  if(!box) return;
  box.innerHTML = '';
  var s = document.createElement('script');
  s.src = 'https://giscus.app/client.js';
  s.setAttribute('data-repo', 'comxust/123');
  s.setAttribute('data-repo-id', 'R_kgDOWE6FyA');
  s.setAttribute('data-category', 'Announcements');
  s.setAttribute('data-category-id', 'DIC_kwDOWE6FyM4DM8jv');
  s.setAttribute('data-mapping', 'specific');
  s.setAttribute('data-term', 'post-' + number);
  s.setAttribute('data-strict', '1');
  s.setAttribute('data-reactions-enabled', '0');
  s.setAttribute('data-emit-metadata', '0');
  s.setAttribute('data-input-position', 'top');
  s.setAttribute('data-loading', 'lazy');
  s.setAttribute('data-theme', document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  s.setAttribute('data-lang', 'zh-CN');
  s.setAttribute('crossorigin', 'anonymous');
  s.async = true;
  box.appendChild(s);
}
var HOME_PAGE=12,homeShown=0;
var __searchHydrated=false;window.__searchHydrated=false;
async function hydrateForSearch(pub){
if(__searchHydrated)return;
await Promise.all(pub.filter(function(p){return !p.body;}).map(function(p){return fetchBody(p.number).then(function(b){p.body=b;}).catch(function(){});}));
__searchHydrated=true;window.__searchHydrated=true;
}
window.hydrateForSearch=hydrateForSearch;
async function renderHome(tag){const bar=$('#progress');if(bar)bar.hidden=true;scrollTo(0,0);
let posts;try{posts=await loadPosts();}catch(e){
view.innerHTML='<div class="empty"><p>加载文章失败：'+esc(e.message)+'</p><p class="muted">请确认仓库为公开且名称正确（当前：'+esc(getRepo())+'）</p><button class="btn btn--primary" id="retryBtn">重试</button></div>';return;}
const pub=posts.filter(function(p){return pubOk(p);});
const list=(tag?pub.filter(p=>tagsOf(p).indexOf(tag)>=0):pub).slice().sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
const words=pub.reduce((s,p)=>s+(p.words!=null?p.words:wordCount(p.body||'')),0);
const first=pub.length?pub.map(p=>p.created_at).sort()[0]:new Date().toISOString();
const days=Math.max(1,Math.ceil((Date.now()-new Date(first))/864e5));
const tc={};pub.forEach(p=>tagsOf(p).forEach(t=>{tc[t]=(tc[t]||0)+1;}));
const chips=Object.keys(tc).sort((a,b)=>tc[b]-tc[a]).map(t=>'<a class="chip'+(t===tag?' chip--on':'')+'" href="#/tag/'+encodeURIComponent(t)+'">'+esc(t)+' <span>'+tc[t]+'</span></a>').join('');
const pinned=list.find(isPinned);const rest=list.filter(p=>p!==pinned);
const EN=(typeof getLang==='function'&&getLang()==='en');
homeShown=0;
view.innerHTML='<section class="hero"><h1>'+(EN?t('site'):'每日英语')+'</h1><p class="hero-sub">'+t('sub')+'</p>'+
'<div class="stats"><span><b>'+pub.length+'</b> '+t('posts')+'</span><span><b>'+words.toLocaleString()+'</b> '+t('words')+'</span><span><b>'+days+'</b> '+t('days')+'</span></div>'+
(chips?'<div class="chips">'+chips+'</div>':'')+'</section>'+
'<div class="toolbar"><input id="q" class="input" type="search" placeholder="'+t('search')+'" aria-label="全文搜索">'+
(tag?'<a class="btn btn--ghost" href="#/">'+t('clearTag')+'</a>':'')+'</div>'+
(pinned?cardHTML(pinned,true):'')+'<div class="cards" id="homeCards"></div>'+
'<div class="row gap" style="justify-content:center;margin:1.4rem 0"><button class="btn btn--ghost" id="homeMore" hidden></button><span id="homeCount" class="muted"></span></div>'+
(list.length?'':'<div class="empty"><p>'+(tag?t('noPostsTag'):t('noPosts'))+'</p></div>');
function paintPage(q){
const box=$('#homeCards');if(!box)return;
let source=rest;
if(q){
const fuse=buildFuseIndex(pub);
source=(fuse?fuse.search(q).map(function(r){return r.item;}):pub.filter(function(p){return (p.title+' '+p.body).toLowerCase().indexOf(q.toLowerCase())>=0;})).filter(function(p){return p!==pinned;});
homeShown=source.length;
}else{
homeShown=Math.min(rest.length,homeShown+HOME_PAGE);
source=rest;
}
box.innerHTML=source.slice(0,homeShown).map(function(p,i){return cardHTML(p,false,i===0&&homeShown>=3);}).join('');
if(q){$$('.card h2 a',box).forEach(function(a){const n=+a.getAttribute('href').slice(7);const p=pub.find(function(x){return x.number===n;});if(p)a.innerHTML=highlightText(p.title,q);});}
const more=$('#homeMore'),cnt=$('#homeCount');
if(more){more.hidden=!!q||homeShown>=rest.length;more.textContent=(EN?'Load more ':'加载更多 ')+'（'+homeShown+'/'+rest.length+'）';}
if(cnt){cnt.textContent=q?((EN?'matches ':'匹配 ')+source.length):'';}
}
paintPage('');
const moreBtn=$('#homeMore');if(moreBtn)moreBtn.addEventListener('click',function(){paintPage($('#q')&&$('#q').value.trim());});
const q=$('#q');
if(q){var qT=null;q.addEventListener('input',function(){var v=q.value.trim();clearTimeout(qT);qT=setTimeout(function(){
if(v){hydrateForSearch(pub).then(function(){paintPage(v);});}else{paintPage('');}
},150);});}
}
async function renderTags(){const bar=$('#progress');if(bar)bar.hidden=true;scrollTo(0,0);
let posts;try{posts=await loadPosts();}catch(e){view.innerHTML=emptyHTML('加载失败：'+e.message);return;}
const pub=posts.filter(function(p){return pubOk(p);});const tc={};pub.forEach(p=>tagsOf(p).forEach(t=>{tc[t]=(tc[t]||0)+1;}));
const keys=Object.keys(tc).sort((a,b)=>tc[b]-tc[a]);
if(!keys.length){view.innerHTML='<h1 class="page-title">'+t('tagsTitle')+'</h1>'+emptyHTML(t('noPostsTag'));return;}
const max=tc[keys[0]];
view.innerHTML='<h1 class="page-title">'+t('tagsTitle')+'</h1><p class="hero-sub">'+unit(keys.length,'tag')+' · '+unit(pub.length,'post')+'</p>'+
'<div class="tagmatrix">'+keys.map(function(tg,i){
const r=tc[tg]/max;
const fs=Math.round(15+r*9);
const lg=(i<2&&keys.length>4);
return '<a class="tagtile'+(lg?' tagtile--lg':'')+'" href="#/tag/'+encodeURIComponent(tg)+'"><b style="font-size:'+fs+'px">'+esc(tg)+'</b><span class="cnt">'+unit(tc[tg],'post')+'</span></a>';
}).join('')+'</div>';}
async function renderArchive(){const bar=$('#progress');if(bar)bar.hidden=true;scrollTo(0,0);
let posts;try{posts=await loadPosts();}catch(e){view.innerHTML=emptyHTML('加载失败：'+e.message);return;}
const pub=posts.filter(function(p){return pubOk(p);}).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
if(!pub.length){view.innerHTML='<h1 class="page-title">'+t('archiveTitle')+'</h1>'+emptyHTML(t('noPosts'));return;}
const tree={};pub.forEach(p=>{const d=new Date(p.created_at);const y=d.getFullYear();const m=d.getMonth()+1;
tree[y]=tree[y]||{};(tree[y][m]=tree[y][m]||[]).push(p);});
const years=Object.keys(tree).sort((a,b)=>b-a);
let html='<h1 class="page-title">'+t('archiveTitle')+'</h1><p class="hero-sub">'+pub.length+' '+t('posts')+'</p>'+
'<div class="arch-nav">'+years.map(y=>'<a href="#y-'+y+'">'+y+'</a>').join('')+'</div>';
years.forEach(function(y){
const yCount=Object.keys(tree[y]).reduce(function(s,m){return s+tree[y][m].length;},0);
html+='<details class="arch-year-box" id="y-'+y+'" open><summary class="arch-year"><b>'+y+'</b><span class="seal-mini">英</span><span class="arch-count">'+yCount+' '+t('posts')+'</span></summary>';
Object.keys(tree[y]).sort((a,b)=>b-a).forEach(function(m){
html+='<div class="arch-month"><div class="arch-month-name">'+y+' · '+m+'</div>'+
tree[y][m].map(function(p){return '<div class="arch-item"><time>'+fmtDate(p.created_at).slice(5)+'</time><a href="#/post/'+p.number+'">'+esc(p.title)+'</a></div>';}).join('')+'</div>';
});
html+='</details>';
});
view.innerHTML=html;}
async function renderPost(n){let posts;try{posts=await loadPosts();}catch(e){view.innerHTML=emptyHTML('加载失败：'+e.message);return;}
const pub=posts.filter(function(p){return pubOk(p);}).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
const p=pub.find(x=>x.number===n);
if(!p){try{var one=await cachedGet('/repos/'+getRepo()+'/issues/'+n,300000);if(one&&one.labels){var mr={'meta:about':'#/about','meta:now':'#/now','meta:friends':'#/friends'};for(var mi=0;mi<one.labels.length;mi++){var mn=one.labels[mi].name||'';if(mr[mn]){location.replace(mr[mn]);return;}}if(one.labels.some(function(l){return (l.name||'')==='published';})){p=one;}}}catch(e){}}
if(!p){const bar=$('#progress');if(bar)bar.hidden=true;view.innerHTML=emptyHTML(t('noPosts'));return;}
bindProgress();scrollTo(0,0);
if(!p.body){try{p.body=await fetchBody(n);}catch(e){p.body='';}}
const body=renderMD(p.body||'');
const hs=$$('h2,h3',body).map(h=>'<a class="toc-'+h.tagName.toLowerCase()+'" href="#'+h.id+'" data-sec="'+h.id+'">'+esc(h.textContent)+'</a>').join('');
const issueUrl='https://github.com/'+getRepo()+'/issues/'+n;
const idx=pub.indexOf(p),prev=pub[idx-1],next=pub[idx+1];
const rel=pub.filter(x=>x!==p&&tagsOf(p).some(t=>tagsOf(x).indexOf(t)>=0)).slice(0,3);
const stg=stageOf(p);
view.innerHTML='<nav class="crumb"><a href="#/">← '+t('allPosts')+'</a></nav>'+
'<article class="post"><header class="post-head"><h1>'+esc(p.title)+'</h1>'+
'<div class="meta"><time>'+fmtDate(p.created_at)+'</time><span>'+readMin(p.body)+' '+t('min')+'</span><span>'+wordCount(p.body).toLocaleString()+' '+t('chars')+'</span><span>💬 '+(p.gc!=null?p.gc:p.comments)+'</span>'+(stg?'<span class="stage">'+stg.emoji+' '+stg.name+'</span>':'')+((isGuest(p)||penOf(p))?'<span class="stage guest">'+esc(penOf(p)||t('guestDefault'))+'</span>':'')+'</div>'+
'<div class="chips" id="rxBox"></div>'+
'<div class="row gap post-tools"><button class="btn btn--ghost" data-fav="'+p.number+'">☆ '+t('fav')+'</button><button class="btn btn--ghost" id="zenBtn">🕯 '+t('zenMode')+'</button><button class="btn btn--ghost" id="copyLink">🔗 永久链接</button></div></header>'+
'<div class="post-wrap'+(hs?' post-wrap--toc':'')+'">'+(hs?'<aside class="toc"><b>'+t('toc')+'</b>'+hs+'</aside>':'')+'<div class="post-main"></div></div>'+
'<footer class="post-foot"><div class="pn">'+
(prev?'<a class="btn btn--ghost" href="#/post/'+prev.number+'">← '+esc(prev.title)+'</a>':'<span></span>')+
(next?'<a class="btn btn--ghost" href="#/post/'+next.number+'">'+esc(next.title)+' →</a>':'<span></span>')+'</div>'+
(rel.length?'<div class="rel"><b>'+t('related')+'</b><div class="chips">'+rel.map(r=>'<a class="chip" href="#/post/'+r.number+'">'+esc(r.title)+'</a>').join('')+'</div></div>':'')+
'</footer></article>'+
'<section class="comment-section"><h2 class="comment-title">'+t('comments')+'</h2><div id="giscus-box" class="utterances-box"></div></section>';
$('.post-main',view).appendChild(body);
$$('.toc a',view).forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();
const el=document.getElementById(a.dataset.sec);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}));
fetchReactions(getRepo(),n).then(function(rx){var box=view.querySelector('#rxBox');if(!box)return;var html=Object.keys(rx).map(function(k){return '<a class="chip" href="'+issueUrl+'" target="_blank" rel="noopener">'+(REACT_EMO[k]||k)+' '+rx[k]+'</a>';}).join('');if(html){box.innerHTML=html;}else{box.remove();}}).catch(function(){var b2=view.querySelector('#rxBox');if(b2)b2.remove();});
mountGiscus(p.title, p.number);}
async function loadMetaIssue(label){
if(getRepo()===DEFAULT_REPO&&!repoFromURL()){
try{const r=await fetch('meta.json',{cache:'no-cache'});if(r.ok){const j=await r.json();if(j[label])return j[label];return null;}}catch(e){}
}
const list=await api('/repos/'+getRepo()+'/issues?state=open&labels='+encodeURIComponent(label)+'&per_page=1');
return list.length?list[0]:null;
}
async function renderMeta(label,title){
const bar=$('#progress');
if(bar){bar.hidden=true;}
scrollTo(0,0);
let issue=null;
try{
issue=await loadMetaIssue(label);
}catch(e){view.innerHTML=emptyHTML('加载失败: '+e.message);return;}
if(!issue){
view.innerHTML='<h1 class="page-title">'+esc(title)+'</h1>'+emptyHTML(t('metaEmpty').replace('{label}',label));
return;
}
const body=renderMD(issue.body||'');
view.innerHTML='<nav class="crumb"><a href="#/">← '+t('allPosts')+'</a></nav>'+
'<article class="post"><header class="post-head"><h1>'+esc(issue.title)+'</h1>'+
'<div class="meta"><time>'+fmtDate(issue.updated_at)+'</time><span>'+t('syncIssue')+' #'+issue.number+'</span></div></header>'+
'<div class="post-main meta-body"></div></article>';
$('.post-main',view).appendChild(body);
}
function router(){const h=location.hash||'#/';
if(h.indexOf('#/post/')===0)return renderPost(+h.slice(7));
if(h.indexOf('#/tag/')===0)return renderHome(decodeURIComponent(h.slice(6)));
if(h==='#/tags')return renderTags();
if(h==='#/submit')return renderSubmit();
if(h==='#/archive')return renderArchive();
if(h==='#/about')return renderMeta('meta:about',t('aboutTitle'));
if(h==='#/now')return renderMeta('meta:now',t('nowTitle'));
if(h==='#/friends')return renderMeta('meta:friends',t('friendsTitle'));
if(h==='#/history')return renderHistory();
if(h==='#/practice')return renderPractice();
return renderHome(null);}
addEventListener('hashchange',router);
router();
/* ========== Batch A: 星空 & 解码（修复版） ========== */
(function(){
const viewEl=$('#view');
if(!viewEl){return;}
if(matchMedia('(prefers-reduced-motion: reduce)').matches){return;}
const seen=new WeakSet();
const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
function decode(h1){
const finalText=h1.textContent;
let iteration=0;
const timer=setInterval(function(){
h1.textContent=finalText.split('').map(function(c,i){
if(i<iteration){return finalText[i];}
if(c===' '){return ' ';}
return chars[Math.floor(Math.random()*chars.length)];
}).join('');
iteration+=0.2;
if(iteration>=finalText.length){clearInterval(timer);h1.textContent=finalText;}
},50);
}
function scan(){
const h1=document.querySelector('.hero h1');
if(!h1||seen.has(h1)){return;}
seen.add(h1);
h1.style.animation='none';
h1.style.filter='none';
h1.style.opacity='1';
decode(h1);
}
new MutationObserver(scan).observe(viewEl,{childList:true,subtree:true});
scan();
})();
/* ========== Batch C: 状态条/收藏/沉浸/本地化 ========== */
function favs(){try{return JSON.parse(lsGet('favs')||'[]');}catch(e){return [];}}
function setFavs(a){lsSet('favs',JSON.stringify(a));}
function syncFavs(){
var a=favs();
document.querySelectorAll('[data-fav]').forEach(function(b){
var on=a.indexOf(+b.getAttribute('data-fav'))>=0;
b.classList.toggle('on',on);
var want=b.classList.contains('fav-star')?(on?'★':'☆'):((on?'★ ':'☆ ')+t('fav'));
if(b.textContent!==want){b.textContent=want;}
b.setAttribute('aria-pressed',String(on));
});
var fb=$('#favBtn');
if(fb){
var want2='☆'+(a.length||'');
if(fb.textContent!==want2){fb.textContent=want2;}
}
}
function renderFavDrawer(){
var box=$('#favList');
if(!box){return;}
var a=favs();
var ps=(typeof window.getPublishedPosts==='function'?window.getPublishedPosts():[]).filter(function(p){return a.indexOf(p.number)>=0;});
box.innerHTML=ps.length?ps.map(function(p){return '<div class="fav-item"><a href="#/post/'+p.number+'">'+esc(p.title)+'</a><button class="icon-btn" data-fav-rm="'+p.number+'" aria-label="移除">✕</button></div>';}).join(''):'<div class="empty"><p>'+t('noFav')+'</p></div>';
}
var EMPTY_EN={'还没有文章，去管理页写第一篇吧。':'No posts yet. Write your first one in admin.','该标签下暂无文章':'No posts under this tag.','还没有任何标签，发布文章时加标签即可':'No tags yet. Add labels when publishing.','还没有文章':'No posts yet.','文章不存在或尚未发布':'Post not found or unpublished.','还没有收藏，点卡片右上角 ☆':'No bookmarks yet. Tap ☆ on a card.'};
function localize(){
if(getLang()==='zh'){return;}
var sub=document.querySelector('.hero .hero-sub');
if(sub&&sub.textContent!==t('sub')){sub.textContent=t('sub');}
var ss=document.querySelectorAll('.stats > span');
['posts','words','days'].forEach(function(k,i){
var s=ss[i];
if(!s){return;}
var b=s.querySelector('b');
var want=(b?b.textContent:'')+' '+t(k);
if(s.textContent!==want){s.innerHTML=(b?b.outerHTML:'')+' '+t(k);}
});
var q=document.getElementById('q');
if(q){q.placeholder=t('search');}
var titles={'标签':'tagsTitle','归档':'archiveTitle','关于':'aboutTitle','Now':'nowTitle','友链':'friendsTitle'};
document.querySelectorAll('#view h1.page-title').forEach(function(el){var k=titles[el.textContent];if(k){el.textContent=t(k);}});
document.querySelectorAll('#view .meta span').forEach(function(s){
var x=s.textContent.replace(/分钟$/,'min').replace(/字$/,'words');
if(x!==s.textContent){s.textContent=x;}
});
document.querySelectorAll('#view .empty p').forEach(function(p){var en=EMPTY_EN[p.textContent];if(en){p.textContent=en;}});
var ct=document.querySelector('#view a.btn[href="#/"]');
if(ct&&ct.textContent==='清除标签'){ct.textContent=t('clearTag');}
}
function maybeStatus(){
if(!document.querySelector('.hero')){window.__statusTried=false;return;}
if(window.__statusTried||document.querySelector('.status-bar')){return;}
window.__statusTried=true;
loadMetaIssue('meta:status').then(function(m){
if(!m){return;}
var lines=(m.body||'').split(/\n+/).map(function(s){return s.trim();}).filter(Boolean);
if(!lines.length){return;}
var txt=lines.join(' · ');
var bar=document.createElement('div');
bar.className='status-bar';
bar.innerHTML='<span class="status-dot"></span><div class="status-track"><span>'+esc(txt)+'</span><span aria-hidden="true">'+esc(txt)+'</span></div>';
var hero=document.querySelector('.hero');
if(hero&&hero.parentNode){hero.parentNode.insertBefore(bar,hero);}
}).catch(function(){});
}
new MutationObserver(function(){
if(window.__cTick){return;}
window.__cTick=true;
requestAnimationFrame(function(){window.__cTick=false;localize();syncFavs();maybeStatus();});
}).observe(view,{childList:true,subtree:true});
localize();syncFavs();maybeStatus();
document.addEventListener('click',function(e){
var f=e.target.closest('[data-fav]');
if(f){
e.preventDefault();
var n=+f.getAttribute('data-fav');
var a=favs();
var i=a.indexOf(n);
if(i>=0){a.splice(i,1);toast(t('unfaved'));}else{a.push(n);toast(t('faved'));}
setFavs(a);syncFavs();renderFavDrawer();
return;
}
if(e.target.closest('#zenBtn')){document.body.classList.add('zen');var ze=$('#zenExit');if(ze){ze.hidden=false;}return;}
if(e.target.closest('#zenExit')){document.body.classList.remove('zen');var ze2=$('#zenExit');if(ze2){ze2.hidden=true;}return;}
var fr=e.target.closest('[data-fav-rm]');
if(fr){var n2=+fr.getAttribute('data-fav-rm');setFavs(favs().filter(function(x){return x!==n2;}));syncFavs();renderFavDrawer();return;}
if(e.target.closest('.fav-item a')){var fd=$('#favDrawer');if(fd){fd.hidden=true;}}
if(e.target.closest('#copyLink')){
  var cn=+location.hash.slice(7);
  var cpost=(window.getPublishedPosts?window.getPublishedPosts():[]).find(function(x){return x.number===cn;});
  var base=location.origin+location.pathname.replace(/[^/]*$/,'');
  copyText(base+'posts/'+((cpost&&slugOf(cpost))||cn)+'/').then(function(){toast('永久链接已复制');}).catch(function(){toast('复制失败','err');});
  return;
}
if(e.target.closest('#retryBtn')){CACHE.posts=null;router();}
});
var favBtn=$('#favBtn');
if(favBtn){favBtn.addEventListener('click',function(){renderFavDrawer();var fd=$('#favDrawer');if(fd){fd.hidden=false;}});}
var favClose=$('#favClose');
if(favClose){favClose.addEventListener('click',function(){var fd=$('#favDrawer');if(fd){fd.hidden=true;}});}
var favDrawer=$('#favDrawer');
if(favDrawer){favDrawer.addEventListener('click',function(e){if(e.target===favDrawer){favDrawer.hidden=true;}});}
addEventListener('langchange',function(){window.__statusTried=false;router();});
/* ========== 访客投稿 ========== */
function readSubmitDraft(){try{var raw=lsGet('guest-draft');return raw?JSON.parse(raw):null;}catch(e){return null;}}
function writeSubmitDraft(){
var d={t:Date.now(),pen:$('#sPen').value,title:$('#sTitle').value,tags:$('#sTags').value,body:$('#sBody').value};
lsSet('guest-draft',JSON.stringify(d));
var n=new Date();
var h=$('#sHint');
if(h){h.textContent=t('savedAt')+' '+String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');}
}
function submitPreview(){
var box=$('#sPreview');
var src=$('#sBody').value||'';
var clean=(typeof normalizeImageMD==='function')?normalizeImageMD(src):src;
var raw=window.marked?marked.parse(clean):esc(clean);
box.innerHTML=window.DOMPurify?DOMPurify.sanitize(raw,{ADD_ATTR:['target','rel']}):esc(clean);
$$('pre code',box).forEach(function(b){if(window.hljs){hljs.highlightElement(b);}});
if(typeof armImageRetry==='function')armImageRetry(box);
var c=$('#sCount');
if(c){c.textContent=wordCount(src)+' '+t('chars');}
}
function submitMd(kind){
var ta=$('#sBody');
var s=ta.selectionStart;
var e=ta.selectionEnd;
var sel=ta.value.slice(s,e);
var ins='';
if(kind==='h2'){ins='\n## '+(sel||'H2')+'\n';}
else if(kind==='bold'){ins='**'+(sel||t('mdBold'))+'**';}
else if(kind==='italic'){ins='*'+(sel||t('mdItalic'))+'*';}
else if(kind==='code'){ins='`'+(sel||t('mdCode'))+'`';}
else if(kind==='pre'){ins='\n```\n'+(sel||t('mdPre'))+'\n```\n';}
else if(kind==='link'){ins='['+(sel||t('mdLink'))+'](https://)';}
else if(kind==='quote'){ins='\n> '+(sel||t('mdQuote'))+'\n';}
else if(kind==='list'){ins='\n- '+(sel||t('mdList'))+'\n';}
ta.value=ta.value.slice(0,s)+ins+ta.value.slice(e);
ta.focus();
ta.selectionStart=ta.selectionEnd=s+ins.length;
submitPreview();
writeSubmitDraft();
}
function cleanComment(v,max){return String(v||'').replace(/-->/g,'').replace(/</g,'').replace(/\r?\n/g,' ').trim().slice(0,max||24);}
function submitBody(ip){
var pen=cleanComment($('#sPen').value,24)||t('guestDefault');
var tags=cleanComment($('#sTags').value,60);
var head='<!-- 投稿人：'+pen+' -->\n';
if(tags){head+='<!-- 标签：'+tags+' -->\n';}
if(ip){head+='<!-- IP：'+ip+' -->\n';}
return head+'\n'+$('#sBody').value;
}
function copyText(txt){
if(navigator.clipboard&&navigator.clipboard.writeText){return navigator.clipboard.writeText(txt);}
return new Promise(function(res,rej){
var ta=document.createElement('textarea');
ta.value=txt;
document.body.appendChild(ta);
ta.select();
try{document.execCommand('copy');res();}catch(e){rej(e);}
ta.remove();
});
}
async function renderSubmit(){
var bar=$('#progress');
if(bar){bar.hidden=true;}
scrollTo(0,0);
var d=readSubmitDraft();
view.innerHTML='<h1 class="page-title">'+t('submitTitle')+'</h1><p class="hero-sub">'+t('submitSub')+'</p>'+
'<div class="steps"><div class="step"><b>1</b><span>'+t('step1')+'</span></div><div class="step"><b>2</b><span>'+t('step2')+'</span></div><div class="step"><b>3</b><span>'+t('step3')+'</span></div></div>'+
'<section class="panel submit-panel">'+
'<div class="grid-2"><div class="field"><label for="sPen">'+t('pen')+'</label><input id="sPen" class="input" placeholder="'+t('penPh')+'" value="'+esc(d?d.pen:'')+'"></div>'+
'<div class="field"><label for="sTags">'+t('tagsOpt')+'</label><input id="sTags" class="input" value="'+esc(d?d.tags:'')+'"></div></div>'+
'<div class="field"><label for="sTitle">'+t('titleLabel')+'</label><input id="sTitle" class="input" value="'+esc(d?d.title:'')+'"></div>'+
'<div class="md-toolbar"><button type="button" data-smd="h2">H2</button><button type="button" data-smd="bold">'+t('mdBold')+'</button><button type="button" data-smd="italic">'+t('mdItalic')+'</button><button type="button" data-smd="code">'+t('mdCode')+'</button><button type="button" data-smd="pre">'+t('mdPre')+'</button><button type="button" data-smd="link">'+t('mdLink')+'</button><button type="button" data-smd="quote">'+t('mdQuote')+'</button><button type="button" data-smd="list">'+t('mdList')+'</button></div>'+
'<div class="img-tip row gap"><button type="button" class="btn btn--ghost" id="sImgBtn">🖼 插入图片</button><input type="file" id="sImgFile" accept="image/png,image/jpeg,image/gif,image/webp" multiple hidden><span class="muted" id="sImgLog">拖拽 / 粘贴图片到正文区自动上传</span></div>'+
'<div class="editor-split"><textarea id="sBody" class="input input--mono" placeholder="'+t('bodyPh')+'">'+esc(d?d.body:'')+'</textarea><div id="sPreview" class="preview-pane post-body"></div></div>'+
'<div class="row gap submit-meta"><span id="sCount" class="muted">0 '+t('chars')+'</span><span id="sHint" class="autosave-hint"></span></div>'+
'<div class="row gap"><button class="btn btn--primary" id="sGo">'+t('goGithub')+'</button><button class="btn btn--ghost" id="sCopy">'+t('copyAll')+'</button><button class="btn btn--ghost" id="sDown">'+t('downloadMd')+'</button><button class="btn btn--danger" id="sClear">'+t('clearDraft')+'</button></div>'+
'<div class="submit-done" id="sDone" hidden><h3>'+t('doneTitle')+'</h3><p class="muted">'+t('doneDesc')+'</p><a class="btn btn--ghost" href="#/">'+t('backHome')+'</a></div>'+
'</section>';
$$('.md-toolbar button',view).forEach(function(b){b.addEventListener('click',function(){submitMd(b.getAttribute('data-smd'));});});
['sPen','sTitle','sTags'].forEach(function(id){$('#'+id).addEventListener('input',writeSubmitDraft);});
$('#sBody').addEventListener('input',function(){submitPreview();writeSubmitDraft();});
bindGuestUpload($('#sBody'),$('#sImgBtn'),$('#sImgFile'),$('#sImgLog'));
$('#sCopy').addEventListener('click',function(){copyText(submitBody()).then(function(){toast(t('copied'));}).catch(function(){toast(t('copyFail'),'err');});});
$('#sDown').addEventListener('click',function(){
var blob=new Blob([submitBody()],{type:'text/markdown'});
var a=document.createElement('a');
a.href=URL.createObjectURL(blob);
a.download=($('#sTitle').value||'guest-post')+'.md';
document.body.appendChild(a);
a.click();
a.remove();
});
$('#sClear').addEventListener('click',function(){lsDel('guest-draft');renderSubmit();toast(t('draftCleared'));});
$('#sGo').addEventListener('click',async function(){
var title=($('#sTitle').value||'').trim();
var body=$('#sBody').value||'';
if(!title){toast(t('needTitle'),'err');return;}
if(!body.trim()){toast(t('needBody'),'err');return;}
var full=submitBody('');
var base='https://github.com/'+getRepo()+'/issues/new?labels='+encodeURIComponent('submission')+'&title='+encodeURIComponent(title);
var url=base+'&body='+encodeURIComponent(full);
if(url.length>6000){
copyText(full).then(function(){toast(t('tooLong'));}).catch(function(){});
window.open(base,'_blank');
}else{
window.open(url,'_blank');
}
var done=$('#sDone');
if(done){done.hidden=false;done.scrollIntoView({behavior:'smooth',block:'nearest'});}
});
submitPreview();
if(d){
var n=new Date(d.t);
var h=$('#sHint');
if(h){h.textContent=t('restoredAt')+' '+String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');}
}
}
/* ========== Giscus 主题跟随（最终版） ========== */
(function(){
  function pushTheme(theme){
    var gf = document.querySelector('iframe.giscus-frame');
    if (gf && gf.contentWindow) {
      gf.contentWindow.postMessage({ giscus: { setConfig: { theme: theme === 'dark' ? 'dark' : 'light' } } }, 'https://giscus.app');
    }
  }
  addEventListener('themechange', function(e){
    pushTheme(e.detail);
    setTimeout(function(){ pushTheme(e.detail); }, 300);
    setTimeout(function(){ pushTheme(e.detail); }, 1200);
  });
  // 评论区 iframe 首次加载完成时补发一次当前主题
  var mo = new MutationObserver(function(){
    var gf = document.querySelector('iframe.giscus-frame');
    if (gf) {
      gf.addEventListener('load', function(){ pushTheme(document.documentElement.dataset.theme); }, { once: true });
      mo.disconnect();
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
})();
/* ========== 访客投稿图片通道 ========== */
const GUEST_UPLOAD_URL='https://guest-upload.3037039869.workers.dev/upload';
function guestCompress(file){
  return new Promise(function(res){
    if(!/^image\/(png|jpeg)$/.test(file.type)||file.size<1.5*1024*1024)return res(file);
    const url=URL.createObjectURL(file);
    const im=new Image();
    im.onload=function(){
      try{
        const scale=Math.min(1,1600/Math.max(im.width,im.height));
        const cv=document.createElement('canvas');
        cv.width=Math.max(1,Math.round(im.width*scale));
        cv.height=Math.max(1,Math.round(im.height*scale));
        cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
        cv.toBlob(function(b){URL.revokeObjectURL(url);res(b&&b.size<file.size?new File([b],file.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):file);},'image/jpeg',0.85);
      }catch(e){URL.revokeObjectURL(url);res(file);}
    };
    im.onerror=function(){URL.revokeObjectURL(url);res(file);};
    im.src=url;
  });
}
async function guestUploadOne(file,log){
  if(!GUEST_UPLOAD_URL){toast('图片通道未配置：可先提交文字，站长采纳后补图','err');return '';}
  if(!/^image\/(png|jpeg|gif|webp)$/.test(file.type)){toast('仅支持 png/jpg/gif/webp','err');return '';}
  if(file.size>5*1024*1024){toast('图片超过 5MB','err');return '';}
  const f=await guestCompress(file);
  log.textContent='⏳ 上传中：'+(file.name||'image');
  try{
    const r=await fetch(GUEST_UPLOAD_URL,{method:'POST',body:f,headers:{'Content-Type':f.type}});
    const j=await r.json().catch(function(){return {};});
    if(!r.ok||!j.url){log.textContent='✗ '+(j.error||r.status);toast('上传失败：'+(j.error||r.status),'err');return '';}
    const key=j.path.split('/assets/img/')[1];
    window.__imgBlobs=window.__imgBlobs||{};
    window.__imgBlobs[key]=URL.createObjectURL(f);
    log.textContent='✓ 已上传，预览即时显示，Pages 约 1 分钟后对外生效';
    return j.url;
  }catch(e){log.textContent='✗ 网络错误';toast('上传失败：网络错误','err');return '';}
}
function bindGuestUpload(ta,btn,input,log){
  if(!ta||ta.__gimgBound)return;
  ta.__gimgBound=true;
  let busy=false;
  async function handle(files){
    const list=Array.from(files||[]).filter(function(f){return /^image\//.test(f.type);});
    if(!list.length)return;
    if(busy){toast('上一批图片还在上传','err');return;}
    busy=true;if(btn)btn.disabled=true;
    for(const f of list){
      const url=await guestUploadOne(f,log);
      if(url){
        const s=ta.selectionStart||0,e=ta.selectionEnd||0;
        const text='!['+(f.name||'image').replace(/\.\w+$/,'')+']('+url+')\n';
        ta.value=ta.value.slice(0,s)+text+ta.value.slice(e);
        ta.selectionStart=ta.selectionEnd=s+text.length;
        ta.dispatchEvent(new Event('input'));
      }
    }
    busy=false;if(btn)btn.disabled=false;
  }
  if(btn&&input){btn.addEventListener('click',function(){input.click();});input.addEventListener('change',function(){handle(input.files);input.value='';});}
  ta.addEventListener('paste',function(e){const fs=e.clipboardData&&e.clipboardData.files;if(fs&&fs.length){e.preventDefault();handle(fs);}});
  ta.addEventListener('dragover',function(e){e.preventDefault();ta.classList.add('img-drop');});
  ta.addEventListener('dragleave',function(){ta.classList.remove('img-drop');});
  ta.addEventListener('drop',function(e){if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){e.preventDefault();ta.classList.remove('img-drop');handle(e.dataTransfer.files);}});
}
/* ========== 阅读进度保存与续读 ========== */
(function(){
var KEY='read-progress';
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return {};}}
function save(m){try{localStorage.setItem(KEY,JSON.stringify(m));}catch(e){}}
function cur(){var h=location.hash||'';return h.indexOf('#/post/')===0?+h.slice(7):0;}
function max(){var h=document.documentElement;return Math.max(1,h.scrollHeight-innerHeight);}
var map=load(),lastPost=cur(),pending=0,restoring=false,saveTick=false;
function prune(){var ks=Object.keys(map);if(ks.length>60){ks.sort(function(a,b){return (map[b].t||0)-(map[a].t||0);});ks.slice(60).forEach(function(k){delete map[k];});}}
function record(n){
n=n||cur();if(!n)return;
var p=Math.min(1,Math.max(0,scrollY/max()));
if(p>=0.98){map[n]={done:true,t:Date.now()};}
else if(p>0.02){map[n]={p:p,y:scrollY,t:Date.now()};}
else{delete map[n];}
prune();save(map);
}
addEventListener('scroll',function(){
var n=cur();if(!n||restoring)return;lastPost=n;
if(saveTick)return;saveTick=true;
requestAnimationFrame(function(){saveTick=false;record(n);});
},{passive:true});
addEventListener('hashchange',function(){record(lastPost);lastPost=cur();pending=lastPost;tryRestore();setTimeout(tryRestore,600);});
addEventListener('pagehide',function(){record(lastPost||cur());});
function ready(){var m=document.querySelector('#view .post-main');return m&&m.children.length>0;}
function tryRestore(){
var n=pending||cur();if(!n||!ready())return;
var rec=map[n];if(!rec||rec.done||!rec.p)return;
if(Date.now()-(rec.t||0)>7*864e5)return;
pending=0;restoring=true;
var target=Math.round(rec.p*max());
requestAnimationFrame(function(){requestAnimationFrame(function(){
scrollTo(0,target);restoring=false;
if(typeof toast==='function'){toast('已恢复上次阅读位置 · '+Math.round(rec.p*100)+'%');}
});});
}
var view=document.getElementById('view')||document.body;
new MutationObserver(function(){if(cur()&&pending){tryRestore();}}).observe(view,{childList:true,subtree:true});
function badges(){
document.querySelectorAll('#view .card[data-number]').forEach(function(c){
var rec=map[+c.getAttribute('data-number')];
var want=rec?(rec.done?'已读':(rec.p?'读到 '+Math.round(rec.p*100)+'%':'')):'';
var old=c.querySelector('.rp-badge');
if(!want){if(old){old.remove();}return;}
if(old&&old.textContent===want){return;}
if(old){old.remove();}
var b=document.createElement('span');b.className='rp-badge'+(rec.done?' rp-done':'');b.textContent=want;
var meta=c.querySelector('.meta');(meta||c).appendChild(b);
});
}
new MutationObserver(badges).observe(view,{childList:true,subtree:true});
var st=document.createElement('style');
st.textContent='.rp-badge{margin-left:auto;padding:1px 8px;border-radius:999px;font-size:11px;border:1px solid var(--sk-line,var(--border));color:var(--sk-accent2,var(--accent));background:var(--sk-surface,var(--card));}.rp-badge.rp-done{color:var(--sk-muted,var(--muted));}';
document.head.appendChild(st);
badges();pending=cur();tryRestore();setTimeout(tryRestore,800);
})();
/* ========== 系列 / 专栏聚合 ========== */
(function(){
var view=document.getElementById('view');if(!view)return;
function lab(p){var l=(p.labels||[]).find(function(x){return /^series[:：]/.test(x.name||'');});return l?l.name:'';}
function nm(raw){return raw.replace(/^series[:：]/,'');}
function groups(){var m={};(window.getPublishedPosts?window.getPublishedPosts():[]).forEach(function(p){var r=lab(p);if(!r)return;(m[r]=m[r]||[]).push(p);});Object.keys(m).forEach(function(k){m[k].sort(function(a,b){return new Date(a.created_at)-new Date(b.created_at);});});return m;}
function renderHomeSeries(){
var g=groups(),keys=Object.keys(g),old=document.getElementById('seriesHome');
var sig=keys.map(function(k){return k+':'+g[k].length;}).join('|');
if(!keys.length){if(old){old.remove();}return;}
if(old&&old.dataset.sig===sig){return;}
if(old){old.remove();}
var hero=view.querySelector('.hero');if(!hero){return;}
var sec=document.createElement('section');sec.className='series-home';sec.id='seriesHome';sec.dataset.sig=sig;
sec.innerHTML='<h2 class="series-title">专栏</h2><div class="series-grid">'+keys.map(function(k){var list=g[k],last=list[list.length-1];
return '<a class="series-card" href="#/tag/'+encodeURIComponent(k)+'"><b>'+esc(nm(k))+'</b><span class="series-count">'+list.length+' 篇</span><span class="series-latest">最新 · '+esc(last.title)+'</span></a>';}).join('')+'</div>';
hero.parentNode.insertBefore(sec,hero.nextSibling);
}
function renderSeriesNav(){
var old=document.getElementById('seriesNav'),h=location.hash||'';
if(h.indexOf('#/post/')!==0){if(old){old.remove();}return;}
var n=+h.slice(7),posts=window.getPublishedPosts?window.getPublishedPosts():[];
var p=posts.find(function(x){return x.number===n;});
var raw=p?lab(p):'';
if(!raw){if(old){old.remove();}return;}
var list=groups()[raw]||[],idx=list.findIndex(function(x){return x.number===n;});
var sig=n+':'+raw+':'+list.length;
if(old&&old.dataset.sig===sig){return;}
if(old){old.remove();}
var foot=view.querySelector('.post-foot');if(!foot){return;}
var prev=list[idx-1],next=list[idx+1];
var nav=document.createElement('nav');nav.className='series-nav';nav.id='seriesNav';nav.dataset.sig=sig;
nav.innerHTML='<div class="series-head"><span class="series-kicker">专栏</span><b>'+esc(nm(raw))+'</b><span class="series-pos">第 '+(idx+1)+' / '+list.length+' 篇</span><a class="series-all-link" href="#/tag/'+encodeURIComponent(raw)+'">全部 →</a></div>'+
'<div class="series-pn">'+(prev?'<a href="#/post/'+prev.number+'">← '+esc(prev.title)+'</a>':'<span></span>')+(next?'<a href="#/post/'+next.number+'">'+esc(next.title)+' →</a>':'<span></span>')+'</div>'+
'<details class="series-all"><summary>系列目录（'+list.length+'）</summary><ol>'+list.map(function(x){return '<li'+(x.number===n?' class="cur"':'')+'>'+(x.number===n?'<span>'+esc(x.title)+'</span>':'<a href="#/post/'+x.number+'">'+esc(x.title)+'</a>')+'</li>';}).join('')+'</ol></details>';
foot.parentNode.insertBefore(nav,foot.nextSibling);
}
function tick(){renderHomeSeries();renderSeriesNav();}
new MutationObserver(tick).observe(view,{childList:true,subtree:true});
addEventListener('hashchange',function(){setTimeout(tick,0);});
var st=document.createElement('style');
st.textContent='.series-home{margin:8px 0 4px}.series-title{font-family:var(--serif);font-size:20px;margin:0 0 10px}.series-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.series-card{display:flex;flex-direction:column;gap:4px;padding:14px 16px;border:1px solid var(--sk-line,var(--border));border-left:3px solid var(--accent);border-radius:12px;background:var(--sk-surface,var(--card));text-decoration:none;color:var(--sk-ink,var(--ink));transition:.2s}.series-card:hover{border-color:var(--accent);transform:translateY(-2px)}.series-card b{font-family:var(--serif);font-size:16px}.series-count{color:var(--accent);font-size:12px;font-family:var(--mono)}.series-latest{color:var(--sk-muted,var(--muted));font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.series-nav{margin:26px 0;padding:16px 18px;border:1px solid var(--sk-line,var(--border));border-radius:14px;background:var(--sk-surface,var(--card))}.series-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.series-kicker{padding:1px 8px;border-radius:999px;background:var(--accent);color:#fff;font-size:11px}.series-head b{font-family:var(--serif);font-size:17px}.series-pos{color:var(--sk-muted,var(--muted));font-size:12px;font-family:var(--mono)}.series-all-link{margin-left:auto;color:var(--accent);text-decoration:none;font-size:13px}.series-pn{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:12px 0}.series-pn a{color:var(--sk-ink,var(--ink));text-decoration:none;font-size:14px}.series-pn a:hover{color:var(--accent)}.series-all summary{cursor:pointer;color:var(--sk-muted,var(--muted));font-size:13px}.series-all ol{margin:10px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px}.series-all a{color:var(--sk-ink,var(--ink));text-decoration:none}.series-all a:hover{color:var(--accent)}.series-all .cur span{color:var(--accent);font-weight:600}';
document.head.appendChild(st);
tick();
})();
/* ========== 语音朗读 TTS（中英自动分声） ========== */
(function(){
if(!('speechSynthesis' in window))return;
var KEY='tts-rate';
var rate=parseFloat(localStorage.getItem(KEY)||'1')||1;
var chunks=[],idx=0,playing=false,paused=false,btn=null,bar=null,inEnsure=false;
var voices=[];
function loadVoices(){voices=speechSynthesis.getVoices()||[];}
loadVoices();
if(speechSynthesis.addEventListener){speechSynthesis.addEventListener('voiceschanged',loadVoices);}else{speechSynthesis.onvoiceschanged=loadVoices;}
function pickVoice(lang){
  var pref=lang==='en'?[/^en[-_]US/i,/^en/i]:[/^zh[-_]CN/i,/zh|cmn|chinese/i];
  for(var i=0;i<pref.length;i++){for(var j=0;j<voices.length;j++){if(pref[i].test(voices[j].lang||''))return voices[j];}}
  return null;
}
function text(){var m=document.querySelector('#view .post-main');if(!m)return '';return (m.innerText||m.textContent||'').replace(/[ \t]+/g,' ').trim();}
function pushChunk(seg){
  var cjk=(seg.match(/[\u4e00-\u9fff]/g)||[]).length;
  var lat=(seg.match(/[A-Za-z]/g)||[]).length;
  var lang=cjk>lat?'zh':'en';
  var t=seg;
  if(lang==='en'){t=t.replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g,' ').replace(/\s+/g,' ').replace(/^[\s—–-]+|[\s—–-]+$/g,'');}
  if(t)chunks.push({text:t,lang:lang});
}
function build(){
  var t=text();if(!t){chunks=[];return;}
  var sents=t.match(/[^。！？；.!?;\n]+[。！？；.!?;]?/g)||[t];
  chunks=[];
  sents.forEach(function(s){s=s.trim();if(!s)return;while(s.length>180){pushChunk(s.slice(0,180));s=s.slice(180);}if(s)pushChunk(s);});
}
function setText(el,v){if(el&&el.textContent!==v){el.textContent=v;}}
function setHidden(el,v){if(el&&el.hidden!==v){el.hidden=v;}}
function update(){
if(btn){setText(btn,playing?(paused?'▶ 继续':'⏸ 暂停'):'🔊 朗读');if(btn.getAttribute('aria-pressed')!==String(playing)){btn.setAttribute('aria-pressed',String(playing));}}
if(bar){
setHidden(bar,!playing);
setText(bar.querySelector('.tts-pos'),(Math.min(idx+1,Math.max(chunks.length,1)))+' / '+Math.max(chunks.length,1));
setText(bar.querySelector('.tts-pause'),paused?'▶':'⏸');
var r=bar.querySelector('.tts-rate');if(r&&+r.value!==rate){r.value=rate;}
}
}
function speakFrom(i){
idx=i;
if(i>=chunks.length){stop();return;}
var c=chunks[i];
var u=new SpeechSynthesisUtterance(c.text);
u.lang=c.lang==='en'?'en-US':'zh-CN';
var v=pickVoice(c.lang);if(v){u.voice=v;}
u.rate=rate;
u.onend=function(){if(playing&&!paused){speakFrom(idx+1);}};
u.onerror=function(){if(playing&&!paused){speakFrom(idx+1);}};
speechSynthesis.speak(u);update();
}
function play(){loadVoices();build();if(!chunks.length){return;}playing=true;paused=false;speechSynthesis.cancel();speakFrom(0);}
function pause(){if(!playing){return;}if(paused){speechSynthesis.resume();paused=false;}else{speechSynthesis.pause();paused=true;}update();}
function stop(){playing=false;paused=false;speechSynthesis.cancel();update();}
bar=document.createElement('div');bar.className='tts-bar';bar.hidden=true;
bar.innerHTML='<button type="button" class="tts-pause" aria-label="暂停/继续">⏸</button><span class="tts-pos"></span><label>语速<input type="range" class="tts-rate" min="0.5" max="2" step="0.1"></label><button type="button" class="tts-stop" aria-label="停止">⏹</button>';
document.body.appendChild(bar);
bar.querySelector('.tts-pause').addEventListener('click',pause);
bar.querySelector('.tts-stop').addEventListener('click',stop);
bar.querySelector('.tts-rate').addEventListener('input',function(e){rate=+e.target.value;try{localStorage.setItem(KEY,String(rate));}catch(err){}update();});
function ensure(){
if(inEnsure)return;inEnsure=true;
try{
var tools=document.querySelector('#view .post-tools');
if(tools&&!tools.querySelector('.tts-btn')){
btn=document.createElement('button');btn.type='button';btn.className='btn btn--ghost tts-btn';
btn.addEventListener('click',function(){if(!playing){play();}else{pause();}});
tools.appendChild(btn);
}
if(!document.querySelector('#view .post')){if(playing){stop();}btn=null;}
update();
}finally{inEnsure=false;}
}
new MutationObserver(ensure).observe(document.getElementById('view')||document.body,{childList:true,subtree:true});
addEventListener('hashchange',function(){stop();setTimeout(ensure,0);});
addEventListener('pagehide',stop);
var st=document.createElement('style');
st.textContent='.tts-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:70;display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:var(--sk-surface,var(--card));border:1px solid var(--sk-line,var(--border));box-shadow:0 10px 30px rgba(0,0,0,.2)}.tts-bar[hidden]{display:none}.tts-bar button{background:transparent;border:1px solid var(--sk-line,var(--border));color:var(--sk-ink,var(--ink));border-radius:999px;width:30px;height:30px;cursor:pointer}.tts-bar button:hover{border-color:var(--accent);color:var(--accent)}.tts-pos{font-family:var(--mono);font-size:12px;color:var(--sk-muted,var(--muted))}.tts-bar label{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--sk-muted,var(--muted))}.tts-bar input[type=range]{width:90px;accent-color:var(--accent)}';
document.head.appendChild(st);
ensure();
})();
/* ========== 文章阅读量（Worker+KV） ========== */
(function(){
var VIEW_URL='https://guest-upload.3037039869.workers.dev';
var cache={},inflight={};
function cur(){var h=location.hash||'';return h.indexOf('#/post/')===0?+h.slice(7):0;}
function show(n,v){
var meta=document.querySelector('#view .post .meta');if(!meta)return;
var el=meta.querySelector('.view-count');var want='👁 '+v;
if(!el){el=document.createElement('span');el.className='view-count';meta.appendChild(el);}
if(el.textContent!==want){el.textContent=want;}
}
function tick(){
var n=cur();if(!n)return;
if(cache[n]!=null){show(n,cache[n]);return;}
if(inflight[n])return;inflight[n]=1;
var inc=false;try{inc=!sessionStorage.getItem('viewed:'+n);}catch(e){}
fetch(VIEW_URL+(inc?'/view?post=':'/views?post=')+n).then(function(r){if(!r.ok){throw 0;}return r.json();}).then(function(j){
cache[n]=j.views||0;
if(inc){try{sessionStorage.setItem('viewed:'+n,'1');}catch(e){}}
show(n,cache[n]);
}).catch(function(){inflight[n]=0;});
}
new MutationObserver(tick).observe(document.getElementById('view')||document.body,{childList:true,subtree:true});
addEventListener('hashchange',function(){setTimeout(tick,0);});
tick();
})();
/* ========== 字号 / 排版调节 ========== */
(function(){
var FS_KEY='read-fs',LY_KEY='read-layout';
var LAYOUTS=['standard','compact','loose'];
var LNAME={standard:'标准',compact:'紧凑',loose:'宽松'};
var fs=parseInt(localStorage.getItem(FS_KEY)||'16',10);if(!(fs>=14&&fs<=22))fs=16;
var ly=LAYOUTS.indexOf(localStorage.getItem(LY_KEY))>=0?localStorage.getItem(LY_KEY):'standard';
function apply(){
var r=document.documentElement;
if(r.style.getPropertyValue('--read-fs')!==fs+'px'){r.style.setProperty('--read-fs',fs+'px');}
if(r.dataset.readlayout!==ly){r.dataset.readlayout=ly;}
}
function ctrl(){
var tools=document.querySelector('#view .post-tools');if(!tools)return;
var box=tools.querySelector('.read-ctrl');
if(!box){
box=document.createElement('span');box.className='read-ctrl';
box.innerHTML='<button type="button" class="btn btn--ghost rc-minus" aria-label="减小字号">A−</button><button type="button" class="btn btn--ghost rc-plus" aria-label="增大字号">A＋</button><button type="button" class="btn btn--ghost rc-layout">排版</button><button type="button" class="btn btn--ghost rc-reset">重置</button>';
tools.appendChild(box);
box.querySelector('.rc-minus').addEventListener('click',function(){fs=Math.max(14,fs-1);save();});
box.querySelector('.rc-plus').addEventListener('click',function(){fs=Math.min(22,fs+1);save();});
box.querySelector('.rc-layout').addEventListener('click',function(){ly=LAYOUTS[(LAYOUTS.indexOf(ly)+1)%LAYOUTS.length];save();});
box.querySelector('.rc-reset').addEventListener('click',function(){fs=16;ly='standard';save();});
}
var lb=box.querySelector('.rc-layout'),want='排版·'+LNAME[ly];
if(lb.textContent!==want){lb.textContent=want;}
}
function save(){try{localStorage.setItem(FS_KEY,String(fs));localStorage.setItem(LY_KEY,ly);}catch(e){}apply();ctrl();}
var st=document.createElement('style');
st.textContent='.read-ctrl{display:inline-flex;align-items:center;gap:8px;margin:0}#view .post-body{font-size:var(--read-fs,16px)}html[data-readlayout="compact"] #view .post-body{line-height:1.7}html[data-readlayout="compact"] #view .post-body p{margin:.6em 0}html[data-readlayout="loose"] #view .post-body{line-height:2.25}html[data-readlayout="loose"] #view .post-body p{margin:1.3em 0}html[data-readlayout="compact"] #view .post-wrap{max-width:100%}html[data-readlayout="loose"] #view .post-wrap{max-width:640px;margin:0 auto}';
document.head.appendChild(st);
new MutationObserver(function(){ctrl();apply();}).observe(document.getElementById('view')||document.body,{childList:true,subtree:true});
addEventListener('hashchange',function(){setTimeout(function(){ctrl();apply();},0);});
apply();ctrl();
})();
/* ========== 阅读历史 ========== */
var __histStamp=0,__histDone=-1,__histPending=0;
addEventListener('hashchange',function(){__histStamp++;var h=location.hash||'';__histPending=(h.indexOf('#/post/')===0)?+h.slice(7):0;});
function recordHistory(){
if(!__histPending||__histDone===__histStamp)return;
var p=(window.getPublishedPosts?window.getPublishedPosts():[]).find(function(x){return x.number===__histPending;});
if(!p)return;
__histDone=__histStamp;
var list;try{list=JSON.parse(localStorage.getItem('read-history')||'[]');}catch(e){list=[];}
list=list.filter(function(x){return x.n!==p.number;});
list.unshift({n:p.number,t:p.title,at:Date.now()});
try{localStorage.setItem('read-history',JSON.stringify(list.slice(0,100)));}catch(e){}
}
function renderHistory(){
var bar=$('#progress');if(bar)bar.hidden=true;scrollTo(0,0);
var list;try{list=JSON.parse(localStorage.getItem('read-history')||'[]');}catch(e){list=[];}
var html='<h1 class="page-title">'+t('historyTitle')+'</h1>';
if(!list.length){view.innerHTML=html+emptyHTML(t('noHistory'));return;}
html+='<div class="row gap" style="justify-content:flex-end"><button class="btn btn--ghost" id="histClear">'+t('clearHistory')+'</button></div>';
html+='<div class="panel">'+list.map(function(x){return '<div class="row-card"><div class="row-main"><h3><a href="#/post/'+x.n+'">'+esc(x.t)+'</a></h3><div class="meta"><time>'+fmtDate(new Date(x.at).toISOString())+'</time></div></div></div>';}).join('')+'</div>';
view.innerHTML=html;
var c=$('#histClear');if(c)c.addEventListener('click',function(){try{localStorage.removeItem('read-history');}catch(e){}renderHistory();});
}
new MutationObserver(recordHistory).observe(document.getElementById('view')||document.body,{childList:true,subtree:true});
__histPending=(location.hash||'').indexOf('#/post/')===0?+location.hash.slice(7):0;
recordHistory();
/* ========== 双语对照开关（隐藏/显示中文）v2 ========== */
(function(){
var KEY='hide-zh';
var view=document.getElementById('view');if(!view)return;
function get(){try{return localStorage.getItem(KEY)==='1';}catch(e){return false;}}
function sync(){
  var b=view.querySelector('.bi-btn');if(!b)return;
  var on=get(),want=on?'🌐 显示中文':'🌐 隐藏中文';
  if(b.textContent!==want){b.textContent=want;}
  if(b.getAttribute('aria-pressed')!==String(on)){b.setAttribute('aria-pressed',String(on));}
}
function apply(){document.documentElement.classList.toggle('hide-zh',get());sync();}
function tag(){
  var m=view.querySelector('.post-main');if(!m)return;
  Array.prototype.forEach.call(m.querySelectorAll('p'),function(el){
    if(el.dataset.lang)return;
    var t=el.textContent||'';
    var cjk=(t.match(/[\u4e00-\u9fff]/g)||[]).length;
    var lat=(t.match(/[A-Za-z]/g)||[]).length;
    if(cjk>lat&&cjk>10){el.dataset.lang='zh';el.classList.add('para-zh');}
    else if(lat>cjk*3&&lat>20){el.dataset.lang='en';el.classList.add('para-en');}
  });
}
function ctrl(){
  var tools=view.querySelector('.post-tools');if(!tools||tools.querySelector('.bi-btn'))return;
  var b=document.createElement('button');b.type='button';b.className='btn btn--ghost bi-btn';
  b.addEventListener('click',function(){try{localStorage.setItem(KEY,get()?'0':'1');}catch(e){}apply();});
  tools.appendChild(b);sync();
}
var tick=false;
new MutationObserver(function(){
  if(tick)return;tick=true;
  requestAnimationFrame(function(){tick=false;tag();ctrl();apply();});
}).observe(view,{childList:true,subtree:true});
addEventListener('hashchange',function(){setTimeout(function(){tag();ctrl();apply();},0);});
var st=document.createElement('style');
st.textContent='html.hide-zh #view .post-main .para-zh{display:none}';
document.head.appendChild(st);
tag();ctrl();apply();
})();
/* ========== #14 点词查词 + 生词本 + Anki 导出 ========== */
(function(){
var VKEY='vocab',DKEY='dict:',HINT='vocab-hint';
var view=document.getElementById('view');if(!view)return;
function en(){return typeof getLang==='function'&&getLang()==='en';}
function vocList(){try{return JSON.parse(lsGet(VKEY)||'[]')||[];}catch(e){return[];}}
function vocSave(a){lsSet(VKEY,JSON.stringify(a));syncBtn();}
function vocHas(w){return vocList().some(function(x){return x.w===w;});}
function escRe(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
/* -- 英文单词包装为可点 span -- */
function wrapWords(){
var m=view.querySelector('.post-main');if(!m)return;
Array.prototype.forEach.call(m.querySelectorAll('p,li'),function(el){
if(el.dataset.wrapped)return;
var t=el.textContent||'';
var cjk=(t.match(/[\u4e00-\u9fff]/g)||[]).length;
var lat=(t.match(/[A-Za-z]/g)||[]).length;
var ok=el.tagName==='LI'?(lat>0&&lat>=cjk):(lat>cjk*3&&lat>20);
if(!ok)return;
el.dataset.wrapped='1';
var walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null);
var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
nodes.forEach(function(node){
var parent=node.parentElement;
if(!parent||parent.closest('a,button,code,pre,.w'))return;
var text=node.nodeValue||'';
if(!/[A-Za-z]/.test(text))return;
var frag=document.createDocumentFragment(),last=0,m2,re=/[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
while((m2=re.exec(text))){
if(m2.index>last)frag.appendChild(document.createTextNode(text.slice(last,m2.index)));
var s=document.createElement('span');s.className='w';s.dataset.w=m2[0];s.textContent=m2[0];
frag.appendChild(s);last=m2.index+m2[0].length;
}
if(!last)return;
if(last<text.length)frag.appendChild(document.createTextNode(text.slice(last)));
parent.replaceChild(frag,node);
});
});
}
/* -- 本文核心词汇注释 -- */
function glossOf(w){
var m=view.querySelector('.post-main');if(!m)return '';
var lis=m.querySelectorAll('li');
for(var i=0;i<lis.length;i++){
var mm=(lis[i].textContent||'').match(new RegExp('^\\s*'+escRe(w)+'\\s*[—–-]\\s*(.+)$','i'));
if(mm)return mm[1].trim();
}
return '';
}
/* -- 词典缓存与查询 -- */
window.phOf=function(d){if(!d)return '';if(d.us||d.uk)return (d.uk?'英 /'+d.uk+'/':'')+(d.uk&&d.us?'　':'')+(d.us?'美 /'+d.us+'/':'');return d.ph||'';};
function dictCache(w){try{var b=JSON.parse(lsGet(DKEY+w)||'null');if(b&&b.d&&b.d.v===30&&Date.now()-b.t<(phOf(b.d)?30*864e5:864e5))return b.d;}catch(e){}return null;}
function dictStore(w,d){
lsSet(DKEY+w,JSON.stringify({t:Date.now(),d:d}));
try{var ks=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(DKEY)===0)ks.push(k);}
if(ks.length>200){ks.sort(function(a,b){return (JSON.parse(lsGet(a)||'{}').t||0)-(JSON.parse(lsGet(b)||'{}').t||0);});ks.slice(0,ks.length-200).forEach(function(k){localStorage.removeItem(k);});}}catch(e){}
}
function lemmaChain(w){
var a=[w.toLowerCase()];
var b=a[0].replace(/['’]s$/,'');if(b!==a[0])a.push(b);
var c=b;
if(/ies$/.test(c))a.push(c.slice(0,-3)+'y');
else if(/es$/.test(c))a.push(c.slice(0,-2));
else if(/s$/.test(c)&&!/ss$/.test(c))a.push(c.slice(0,-1));
if(/ing$/.test(c)){var d=c.slice(0,-3);a.push(d,d+'e',d.replace(/(.)\1$/,'$1'));}
if(/ed$/.test(c)){var e2=c.slice(0,-2);a.push(e2,e2+'e',e2.replace(/(.)\1$/,'$1'));}
return a.filter(function(x,i,arr){return x.length>2&&arr.indexOf(x)===i;});
}
function cleanZh(t){
return String(t||'').replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\u0300-\u036f\u20d0-\u20ff]/g,'').replace(/\s+/g,' ').trim();
}
async function mtZh(text){
var q=encodeURIComponent(String(text).slice(0,480));
try{
var c1=new AbortController();var t1=setTimeout(function(){c1.abort();},5000);
var r1=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q='+q,{signal:c1.signal});
clearTimeout(t1);
if(r1.ok){var j1=await r1.json();var s=cleanZh((j1&&j1[0]||[]).map(function(x){return (x&&x[0])||'';}).join(''));if(s)return s;}
}catch(e){}
try{
var c2=new AbortController();var t2=setTimeout(function(){c2.abort();},6000);
var r2=await fetch('https://api.mymemory.translated.net/get?q='+q+'&langpair=en|zh-CN',{signal:c2.signal});
clearTimeout(t2);
if(!r2.ok)return '';
var j2=await r2.json();
if(!j2||j2.responseStatus!==200)return '';
var s2=cleanZh(j2.responseData&&j2.responseData.translatedText);
if(!s2||/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(s2))return '';
return s2;
}catch(e){return '';}
}
var DICT_PROXY='https://guest-upload.3037039869.workers.dev/dict';
async function youdaoFetch(w){
try{
var ctl=new AbortController();var tm=setTimeout(function(){ctl.abort();},6000);
var r=await fetch(DICT_PROXY+'?q='+encodeURIComponent(w),{signal:ctl.signal});
clearTimeout(tm);
if(!r.ok)return null;
var j=await r.json();
if(!j||!j.trans||!j.trans.length)return null;
return j;
}catch(e){return null;}
}
var STOP={the:1,a:1,an:1,of:1,to:1,in:1,is:1,are:1,was:1,were:1,be:1,been:1,or:1,and:1,for:1,on:1,at:1,by:1,with:1,from:1,as:1,it:1,its:1,that:1,this:1,which:1,who:1,whom:1,whose:1,have:1,has:1,had:1,do:1,does:1,did:1,not:1,no:1,so:1,such:1,very:1,more:1,most:1,than:1,then:1,there:1,here:1,when:1,where:1,how:1,what:1,all:1,any:1,each:1,every:1,some:1,one:1,two:1,into:1,upon:1,about:1,over:1,under:1,between:1,through:1,during:1,before:1,after:1,above:1,below:1,up:1,down:1,out:1,off:1,again:1,further:1,once:1};
function ctxTokens(t){return (String(t).toLowerCase().match(/[a-z]+/g)||[]).filter(function(x){return x.length>2&&!STOP[x];});}
function stem(x){return x.replace(/ies$/,'y').replace(/(ing|ed|es|s)$/,'');}
function bestSense(ms,ctx){
if(!ctx||!ms.length)return 0;
var ct=ctxTokens(ctx).map(stem),best=0,bs=-1;
ms.forEach(function(m,i){
var score=0;
ctxTokens(m.def+' '+(m.ex||'')).map(stem).forEach(function(x){if(ct.indexOf(x)>=0)score+=2;});
if(score>bs){bs=score;best=i;}
});
return best;
}
async function dictFetch(w,ctx,force){
var hit=force?null:dictCache(w);if(hit)return hit;
var chain=lemmaChain(w);
var yd=null;
for(var i=0;i<chain.length&&!yd;i++){yd=await youdaoFetch(chain[i]);}
var ph='',audio='',ms=[];
for(var i2=0;i2<chain.length;i2++){
try{
var ctl3=new AbortController();var tm3=setTimeout(function(){ctl3.abort();},6000);
var r=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(chain[i2]),{signal:ctl3.signal});
clearTimeout(tm3);
if(!r.ok)continue;
var j=await r.json();var e0=j[0]||{};
ph=e0.phonetic||((e0.phonetics||[]).find(function(p){return p.text;})||{}).text||'';
audio=((e0.phonetics||[]).find(function(p){return p.audio;})||{}).audio||'';
(e0.meanings||[]).slice(0,6).forEach(function(mn){(mn.definitions||[]).slice(0,2).forEach(function(d){ms.push({pos:mn.partOfSpeech||'',def:d.definition||'',ex:d.example||''});});});
break;
}catch(e){}
}
if(!yd&&!ms.length)return null;
var zhSenses=[],src='';
if(yd){zhSenses=yd.trans.map(function(t){return {pos:t.pos,zh:t.zh};});src=yd.src||'youdao';}
else{
var bi=bestSense(ms,ctx);
var idxs=[bi];ms.forEach(function(_,i){if(i!==bi&&idxs.length<3)idxs.push(i);});
for(var k=0;k<idxs.length;k++){var t=await mtZh(ms[idxs[k]].def);if(t)zhSenses.push({pos:ms[idxs[k]].pos,zh:t});}
src='mt';
}
var out={v:30,w:w,ph:ph,audio:audio,ms:ms,zhSenses:zhSenses,src:src,exam:yd?yd.exam:[],forms:yd?yd.forms:[],us:yd?yd.us:'',uk:yd?yd.uk:''};
dictStore(w,out);return out;
}
/* -- 释义弹卡 -- */
var pop=null,popWord='';
function closePop(){if(pop){pop.remove();pop=null;popWord='';}}
function speak(w){try{var u=new SpeechSynthesisUtterance(w);u.lang='en-US';var vs=speechSynthesis.getVoices()||[];for(var i=0;i<vs.length;i++){if(/^en/i.test(vs[i].lang||'')){u.voice=vs[i];break;}}speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function playAudio(url,w){if(url){var a=new Audio(url);a.play().catch(function(){speak(w);});}else speak(w);}
function syncAdd(){
if(!pop)return;var b=pop.querySelector('.dp-add');if(!b)return;
var on=vocHas(popWord.toLowerCase());
b.textContent=on?(en()?'✓ In book (remove)':'✓ 已在生词本（点击移除）'):(en()?'☆ Add to book':'☆ 加入生词本');
}
function toggleVoc(w){
var lw=w.toLowerCase(),a=vocList(),i=a.findIndex(function(x){return x.w===lw;});
if(i>=0){a.splice(i,1);vocSave(a);toast(en()?'Removed':'已移出生词本');return;}
var d=(pop&&pop.__d)||dictCache(w)||{};
a.unshift({w:lw,ph:phOf(d),zh:glossOf(w)||((d.zhSenses&&d.zhSenses[0]&&d.zhSenses[0].zh)||''),senses:(d.zhSenses||[]).map(function(s){return {pos:s.pos||'',zh:s.zh};}),def:(d.ms&&d.ms[0]&&d.ms[0].def)||'',ex:(d.ms&&d.ms[0]&&d.ms[0].ex)||'',at:Date.now()});
vocSave(a);toast(en()?'Added to book':'已加入生词本');
}
async function openDict(w,anchor){
closePop();popWord=w;
pop=document.createElement('div');pop.className='dict-pop';pop.setAttribute('role','dialog');
pop.innerHTML='<div class="dp-head"><b>'+esc(w)+'</b><button type="button" class="dp-say" aria-label="朗读">🔊</button><button type="button" class="dp-x" aria-label="关闭">×</button></div><div class="dp-body"><span class="muted">'+(en()?'Looking up…':'查询中…')+'</span></div><div class="dp-foot"><button type="button" class="btn btn--ghost dp-add"></button></div>';
document.body.appendChild(pop);
var r=anchor.getBoundingClientRect(),pw=Math.min(340,innerWidth-16);
pop.style.width=pw+'px';
pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pw-8))+'px';
pop.style.top=Math.min(innerHeight-80,r.bottom+8)+'px';
syncAdd();
pop.querySelector('.dp-x').addEventListener('click',closePop);
pop.querySelector('.dp-say').addEventListener('click',function(){playAudio(pop.dataset.audio||'',w);});
pop.querySelector('.dp-add').addEventListener('click',function(){toggleVoc(w);syncAdd();});
var g=glossOf(w);
var d=await dictFetch(w,(anchor.closest('p,li')||{}).textContent||'');
if(!pop||popWord!==w)return;
pop.__d=d;
if(d&&d.audio)pop.dataset.audio=d.audio;
var html='';
var phTxt=phOf(d);
if(phTxt)html+='<div class="dp-ph">'+esc(phTxt)+'</div>';
if(d&&d.exam&&d.exam.length)html+='<div style="margin:4px 0">'+d.exam.map(function(t){return '<span style="display:inline-block;margin:0 4px 4px 0;padding:1px 8px;border-radius:999px;font-size:11px;border:1px solid var(--accent);color:var(--accent)">'+esc(t)+'</span>';}).join('')+'</div>';
if(d&&d.forms&&d.forms.length)html+='<div style="font-size:12px;color:var(--sk-muted,var(--muted));margin:2px 0 6px">词形：'+d.forms.map(function(f){return esc(f.k+' '+f.v);}).join(' · ')+'</div>';
if(g)html+='<div class="dp-zh">'+(en()?'Gloss in this post: ':'本文注释：')+esc(g)+'</div>';
if(d&&d.zhSenses&&d.zhSenses.length){
html+='<div>'+d.zhSenses.map(function(s){return '<div class="dp-def"><i>'+esc(s.pos||'')+'</i> '+esc(s.zh)+'</div>';}).join('')+'</div>';
html+='<div style="font-size:11px;color:var(--sk-muted,var(--muted));margin-top:4px">'+(d.src==='youdao'?(en()?'Source: Youdao EN-ZH':'释义来源：有道英汉词典'):d.src==='bing'?(en()?'Source: Bing Dictionary':'释义来源：必应词典'):(en()?'Source: MT, context-ranked (reference only)':'释义来源：机翻（按语境排序），仅供参考'))+'</div>';
}
if(d&&d.ms.length){html+='<details style="margin:6px 0"><summary style="cursor:pointer;color:var(--sk-muted,var(--muted));font-size:12px">'+(en()?'English definitions':'英文原文释义')+'</summary>'+d.ms.slice(0,4).map(function(m){return '<div class="dp-def"><i>'+esc(m.pos)+'</i> '+esc(m.def)+(m.ex?'<div class="dp-ex">'+esc(m.ex)+'</div>':'')+'</div>';}).join('')+'</details>';}
else if(!g&&!(d&&d.zhSenses&&d.zhSenses.length)){html+='<div class="muted">'+(en()?'No definition (network or word form). You can still add it.':'未查到释义（网络或词形原因），仍可加入生词本。')+'</div>';}
pop.querySelector('.dp-body').innerHTML=html;
var ph2=pop.offsetHeight,top=r.bottom+8;
if(top+ph2>innerHeight-8)top=Math.max(8,r.top-ph2-8);
pop.style.top=top+'px';
}
/* -- 生词本抽屉 -- */
var drawer=null;
function closeDrawer(){if(drawer)drawer.hidden=true;}
function renderDrawer(){
var box=drawer.querySelector('#vocList'),a=vocList();
if(!a.length){box.innerHTML='<div class="empty"><p>'+(en()?'No words yet. Click English words in posts.':'还没有生词，点正文英文单词查询并加入。')+'</p></div>';return;}
box.innerHTML=a.map(function(x){return '<div class="fav-item"><div style="flex:1;min-width:0"><b>'+esc(x.w)+'</b> <span class="muted">'+esc(x.ph||'')+'</span><div class="muted" style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc((x.senses&&x.senses.length)?x.senses.map(function(s){return (s.pos?s.pos+' ':'')+s.zh;}).join('；'):(x.zh||x.def||''))+'</div></div><button class="icon-btn" data-voc-rm="'+esc(x.w)+'" aria-label="移除">✕</button></div>';}).join('');
box.querySelectorAll('[data-voc-rm]').forEach(function(b){b.addEventListener('click',function(){var w=b.getAttribute('data-voc-rm');vocSave(vocList().filter(function(x){return x.w!==w;}));renderDrawer();});});
}
function exportAnki(){
var a=vocList();
if(!a.length){toast(en()?'Book is empty':'生词本是空的','err');return;}
var lines=['#separator:tab','#html:true'];
a.slice().reverse().forEach(function(x){
var back=((x.senses&&x.senses.length)?x.senses.map(function(s){return (s.pos?esc(s.pos)+' ':'')+esc(s.zh);}).join('<br>'):(x.zh?esc(x.zh):''))+(x.def?'<br>'+esc(x.def):'')+(x.ex?'<br><i>'+esc(x.ex)+'</i>':'');
lines.push(esc(x.w)+'\t'+esc(x.ph||'')+'\t'+back);
});
var blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});
var link=document.createElement('a');link.href=URL.createObjectURL(blob);
var d=new Date();link.download='daily-english-vocab-'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'.txt';
document.body.appendChild(link);link.click();link.remove();
toast(en()?'Exported. Anki: File → Import, 3 columns':'已导出。Anki：文件→导入，三列对应 单词/音标/释义');
}
function openDrawer(){
if(!drawer){
drawer=document.createElement('div');drawer.className='fav-drawer';drawer.id='vocabDrawer';drawer.hidden=true;drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');
drawer.innerHTML='<div class="fav-panel"><h3>'+(en()?'My Word Book':'我的生词本')+'</h3><div id="vocList"></div><div class="row gap" style="margin-top:10px;flex-wrap:wrap"><a class="btn btn--primary" href="#/practice" id="vocPrac">🎯 '+(en()?'Practice':'开始练习')+'</a><button type="button" class="btn btn--ghost" id="vocAnki">'+(en()?'Export Anki':'导出 Anki')+'</button><button type="button" class="btn btn--ghost" id="vocClear">'+(en()?'Clear':'清空')+'</button><button type="button" class="btn btn--ghost" id="vocClose">'+(en()?'Close':'关闭')+'</button></div></div>';
document.body.appendChild(drawer);
drawer.addEventListener('click',function(e){if(e.target===drawer)closeDrawer();});
drawer.querySelector('#vocClose').addEventListener('click',closeDrawer);
drawer.querySelector('#vocClear').addEventListener('click',function(){if(confirm(en()?'Clear all words?':'清空全部生词？')){vocSave([]);renderDrawer();}});
drawer.querySelector('#vocAnki').addEventListener('click',exportAnki);
drawer.querySelector('#vocPrac').addEventListener('click',closeDrawer);
}
renderDrawer();drawer.hidden=false;
}
/* -- 入口按钮 / 观察器 / 样式 -- */
function syncBtn(){
var b=view.querySelector('#vocBtn');if(!b)return;
var n=vocList().length,want=(en()?'📖 Book':'📖 生词本')+(n?' '+n:'');
if(b.textContent!==want)b.textContent=want;
}
function ctrl(){
var tools=view.querySelector('.post-tools');if(!tools||tools.querySelector('#vocBtn'))return;
var b=document.createElement('button');b.type='button';b.className='btn btn--ghost';b.id='vocBtn';
b.title=en()?'Click any English word to look up':'点击正文任意英文单词查释义';
b.addEventListener('click',openDrawer);
tools.appendChild(b);syncBtn();
}
var tick=false;
new MutationObserver(function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;wrapWords();ctrl();syncBtn();});}).observe(view,{childList:true,subtree:true});
addEventListener('hashchange',function(){closePop();setTimeout(function(){wrapWords();ctrl();syncBtn();},0);});
document.addEventListener('click',function(e){
var w=e.target.closest('.w');
if(w){e.preventDefault();openDict(w.dataset.w,w);return;}
if(pop&&!e.target.closest('.dict-pop'))closePop();
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closePop();closeDrawer();}});
var st=document.createElement('style');
st.textContent='.w{cursor:pointer;border-bottom:1px dotted transparent}.w:hover{color:var(--accent);border-bottom-color:var(--accent)}'+
'.dict-pop{position:fixed;z-index:90;max-height:70vh;overflow:auto;background:var(--sk-surface,var(--card));border:1px solid var(--sk-line,var(--border));border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.25);padding:12px 14px}'+
'.dp-head{display:flex;align-items:center;gap:8px}.dp-head b{font-size:17px;margin-right:auto}.dp-head button{background:none;border:none;color:var(--sk-ink,var(--ink));cursor:pointer;font-size:15px}'+
'.dp-ph{color:var(--sk-muted,var(--muted));font-family:var(--mono);font-size:12px;margin:4px 0}'+
'.dp-zh{margin:6px 0;font-size:14px;color:var(--accent)}'+
'.dp-def{margin:6px 0;font-size:13px;line-height:1.55}.dp-def i{color:var(--sk-muted,var(--muted));margin-right:6px}'+
'.dp-ex{color:var(--sk-muted,var(--muted));font-style:italic;margin-top:2px}'+
'.dp-foot{margin-top:8px}';
document.head.appendChild(st);
if(!lsGet(HINT)){lsSet(HINT,'1');setTimeout(function(){toast(en()?'Tip: click English words to look up & save':'提示：点正文英文单词可查释义并加入生词本');},1200);}
window.dictLookup=function(w){return dictFetch(w,'',true);};
wrapWords();ctrl();syncBtn();
(async function(){
try{
if(typeof window.dictLookup!=='function')return;
var d=await window.dictLookup(x.w);
if(!d||!d.zhSenses||!d.zhSenses.length)return;
var sn=d.zhSenses.map(function(s){return {pos:s.pos||'',zh:s.zh};});
var same=x.senses&&x.senses.length===sn.length&&x.senses[0]&&x.senses[0].zh===sn[0].zh;
if(same)return;
x.senses=sn;x.zh=sn[0].zh;if(!x.ph)x.ph=phOf(d);
var arr=vocAll();var it=arr.find(function(v){return v.w===x.w;});
if(it){it.senses=sn;it.zh=sn[0].zh;if(!it.ph)it.ph=phOf(d);lsSet('vocab',JSON.stringify(arr));}
renderSrsAns(x);
}catch(e){}
})();
})();
/* ========== #15 练习模式：复习 / 听写 / 挖空 ========== */
var PRAC=null;
function pracEn(){return typeof getLang==='function'&&getLang()==='en';}
function pracEscRe(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function pracShuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function vocAll(){try{return JSON.parse(lsGet('vocab')||'[]')||[];}catch(e){return[];}}
function srsMap(){try{return JSON.parse(lsGet('vocab-srs')||'{}')||{};}catch(e){return{};}}
function srsSave(m){lsSet('vocab-srs',JSON.stringify(m));}
var SRS_DAYS=[0,1,2,4,7,15];
function srsGrade(w,g){var m=srsMap(),r=m[w]||{box:1,due:0};if(g===2)r.box=Math.min(5,r.box+1);else if(g===0)r.box=1;var days=(g===0||g===1)?1:SRS_DAYS[r.box];r.due=Date.now()+days*864e5;r.last=Date.now();m[w]=r;srsSave(m);}
function pracSpeak(w){try{var u=new SpeechSynthesisUtterance(w);u.lang='en-US';var vs=speechSynthesis.getVoices()||[];for(var i=0;i<vs.length;i++){if(/^en/i.test(vs[i].lang||'')){u.voice=vs[i];break;}}speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function pracPlay(w){if(!PRAC||PRAC.mute)return;var c=null;try{c=JSON.parse(lsGet('dict:'+w)||'null');}catch(e){}var url=c&&c.d&&c.d.audio;if(url){var a=new Audio(url);a.play().catch(function(){pracSpeak(w);});}else pracSpeak(w);}
function flash(ok){var c=$('#pracCard');if(!c)return;c.classList.add(ok?'ok':'no');setTimeout(function(){c.classList.remove('ok','no');},320);}
function pracHead(s){var total=s.kind==='cloze'?s.data.items.length:s.queue.length;return '<div class="prac-prog"><div class="prac-prog-fill" style="width:'+Math.round(s.idx/total*100)+'%"></div></div><div class="row gap muted" style="font-size:12px;margin:6px 0"><span>'+(Math.min(s.idx+1,total))+' / '+total+'</span><span>✓ '+s.ok+'</span><span>✗ '+s.wrong.length+'</span></div>';}
async function buildCloze(){
var ps=window.getPublishedPosts?window.getPublishedPosts():[];
var cur=location.hash.indexOf('#/post/')===0?+location.hash.slice(7):0;
var p=ps.find(function(x){return x.number===cur;})||ps[0];
if(!p)return null;
var body=p.body||await fetchBody(p.number);
var words=[],re=/^\s*([A-Za-z][A-Za-z' -]*)\s*[—–-]/gm,m;
while((m=re.exec(body)))words.push(m[1].trim().toLowerCase());
var sents=[];
body.split(/\n+/).forEach(function(t){
var c=(t.match(/[\u4e00-\u9fff]/g)||[]).length,l=(t.match(/[A-Za-z]/g)||[]).length;
if(!(l>c*3&&l>40))return;
(t.match(/[^.!?]+[.!?]/g)||[t]).forEach(function(s){s=s.trim();if(s.split(/\s+/).length>=6)sents.push(s);});
});
sents=pracShuffle(sents);
var items=[];
for(var i=0;i<sents.length&&items.length<8;i++){
var s=sents[i];
var pick=words.filter(function(w){return new RegExp('\\b'+pracEscRe(w)+'\\b','i').test(s);})[0];
if(!pick){var ws=s.match(/[A-Za-z]{5,}/g)||[];pick=ws.sort(function(a,b){return b.length-a.length;})[0];}
if(!pick)continue;
items.push({s:s,w:pick.toLowerCase()});
}
return {title:p.title,items:items};
}
async function renderPractice(){
if(!PRAC)PRAC={mode:lsGet('prac-mode')||'srs',n:+(lsGet('prac-n')||10),mute:lsGet('prac-mute')==='1',ses:null};
var bar=$('#progress');if(bar)bar.hidden=true;scrollTo(0,0);
var v=$('#view');
v.innerHTML='<h1 class="page-title">'+(pracEn()?'Practice':'练习')+'</h1><p class="hero-sub">'+(pracEn()?'Review · Dictation · Cloze — from your word book and posts':'复习 · 听写 · 挖空，全部来自你的生词本与文章')+'</p>'+
'<div class="prac-bar panel"><div class="prac-tabs">'+['srs','dict','cloze'].map(function(m){return '<button type="button" class="btn btn--ghost prac-tab'+(PRAC.mode===m?' on':'')+'" data-m="'+m+'">'+({srs:'🗂 复习',dict:'🎧 听写',cloze:'✏️ 挖空'})[m]+'</button>';}).join('')+'</div>'+
'<div class="row gap" style="align-items:center;flex-wrap:wrap"><label class="muted" style="font-size:13px">'+(pracEn()?'Count':'数量')+' <select id="pracN" class="input" style="width:auto"><option value="10">10</option><option value="20">20</option><option value="0">'+(pracEn()?'All':'全部')+'</option></select></label>'+
'<button type="button" class="btn btn--ghost" id="pracMute" aria-label="mute">'+(PRAC.mute?'🔇':'🔊')+'</button>'+
'<button type="button" class="btn btn--primary" id="pracStart">'+(pracEn()?'Start':'开始')+'</button>'+
'<a class="btn btn--ghost" href="#/">'+(pracEn()?'Home':'返回首页')+'</a></div></div><div id="pracBody"></div>';
$('#pracN').value=String(PRAC.n);
$$('.prac-tab',v).forEach(function(b){b.addEventListener('click',function(){PRAC.mode=b.dataset.m;lsSet('prac-mode',PRAC.mode);$$('.prac-tab',v).forEach(function(x){x.classList.toggle('on',x===b);});pracStart();});});
$('#pracN').addEventListener('change',function(e){PRAC.n=+e.target.value;lsSet('prac-n',String(PRAC.n));});
$('#pracMute').addEventListener('click',function(){if(!PRAC)return;PRAC.mute=!PRAC.mute;lsSet('prac-mute',PRAC.mute?'1':'0');this.textContent=PRAC.mute?'🔇':'🔊';});
$('#pracStart').addEventListener('click',pracStart);
pracStart();
}
async function pracStart(){
var body=$('#pracBody');if(!body)return;
if(PRAC.mode==='cloze'){
body.innerHTML='<div class="panel muted">'+(pracEn()?'Building cloze…':'正在生成挖空…')+'</div>';
var c=await buildCloze();
if(!c||!c.items.length){body.innerHTML='<div class="empty"><p>'+(pracEn()?'No suitable English sentences yet.':'暂无合适的英文句子，先读一篇文章吧。')+'</p></div>';return;}
PRAC.ses={kind:'cloze',data:c,idx:0,ok:0,wrong:[]};renderCloze();return;
}
var all=vocAll();
if(!all.length){body.innerHTML='<div class="empty"><p>'+(pracEn()?'Word book is empty. Click words in posts to add.':'生词本是空的：去文章里点单词加入后再练。')+'</p><a class="btn btn--primary" href="#/">'+(pracEn()?'Read a post':'去读文章')+'</a></div>';return;}
var m=srsMap(),now=Date.now();
var due=all.filter(function(x){return (m[x.w]||{due:0}).due<=now;});
var rest=all.filter(function(x){return (m[x.w]||{due:0}).due>now;}).sort(function(a,b){return (m[a.w]||{box:1}).box-(m[b.w]||{box:1}).box;});
var queue=pracShuffle(due.concat(rest));
if(PRAC.n>0)queue=queue.slice(0,PRAC.n);
PRAC.ses={kind:PRAC.mode,queue:queue,idx:0,ok:0,wrong:[]};
if(PRAC.mode==='srs')renderSrs();else renderDict();
}
function renderSrsAns(x){
var el=document.getElementById('pracAns');if(!el)return;
var h='';
if(x.senses&&x.senses.length){h=x.senses.map(function(s){return '<div class="dp-def"><i>'+esc(s.pos||'')+'</i> '+esc(s.zh)+'</div>';}).join('');}
else{h='<div class="dp-zh" style="color:var(--accent)">'+esc(x.zh||x.def||'')+'</div>';}
if(x.def&&x.zh)h+='<div class="muted" style="font-size:13px;margin-top:6px">'+esc(x.def)+'</div>';
if(x.ex)h+='<div class="dp-ex">'+esc(x.ex)+'</div>';
el.innerHTML=h;
}
function renderSrs(){
var s=PRAC&&PRAC.ses;if(!s){return;}
var body=$('#pracBody');if(!body){return;}
if(s.idx>=s.queue.length){renderSummary();return;}
var x=s.queue[s.idx];
function next(){s.idx++;setTimeout(renderSrs,280);}
body.innerHTML=pracHead(s)+'<div class="prac-card panel" id="pracCard"><div class="prac-word">'+esc(x.w)+'</div><div class="muted" id="pracPh">'+esc(x.ph||'')+'</div><button type="button" class="btn btn--ghost" id="pracSay">🔊</button><div id="pracAns" hidden style="margin-top:14px;text-align:left"></div><div class="row gap" style="justify-content:center;margin-top:16px" id="pracBtns"><button type="button" class="btn btn--primary" id="pracReveal">'+(pracEn()?'Show answer':'显示答案')+'</button><button type="button" class="btn btn--ghost" id="pracSkip">'+(pracEn()?'Skip':'跳过')+'</button></div></div>';
$('#pracSay').addEventListener('click',function(){pracPlay(x.w);});
$('#pracSkip').addEventListener('click',function(){flash(false);next();});
$('#pracReveal').addEventListener('click',function(){
$('#pracAns').hidden=false;renderSrsAns(x);
$('#pracBtns').innerHTML='<button type="button" class="btn btn--ghost" data-g="0" style="color:var(--danger,#c0392b)">'+(pracEn()?'Forgot':'忘记')+'</button><button type="button" class="btn btn--ghost" data-g="1">'+(pracEn()?'Fuzzy':'模糊')+'</button><button type="button" class="btn btn--primary" data-g="2">'+(pracEn()?'Known':'认识')+'</button><button type="button" class="btn btn--ghost" id="pracSkip2">'+(pracEn()?'Skip':'跳过')+'</button>';
$$('#pracBtns [data-g]').forEach(function(b){b.addEventListener('click',function(){var g=+b.dataset.g;srsGrade(x.w,g);if(g===2){s.ok++;flash(true);}else{s.wrong.push(x);flash(false);}next();});});
var sk2=$('#pracSkip2');if(sk2)sk2.addEventListener('click',function(){flash(false);next();});
});
(async function(){
try{
if(typeof window.dictLookup!=='function')return;
var d=await window.dictLookup(x.w);
if(!d)return;
var ph=(typeof phOf==='function')?phOf(d):'';
if(ph&&ph!==x.ph){
x.ph=ph;
var arr0=vocAll();var it0=arr0.find(function(v){return v.w===x.w;});
if(it0){it0.ph=ph;lsSet('vocab',JSON.stringify(arr0));}
var pe=document.getElementById('pracPh');if(pe)pe.textContent=ph;
}
if(!d.zhSenses||!d.zhSenses.length)return;
var sn=d.zhSenses.map(function(st){return {pos:st.pos||'',zh:st.zh};});
var same=x.senses&&x.senses.length===sn.length&&x.senses[0]&&x.senses[0].zh===sn[0].zh;
if(same)return;
x.senses=sn;x.zh=sn[0].zh;
var arr=vocAll();var it=arr.find(function(v){return v.w===x.w;});
if(it){it.senses=sn;it.zh=sn[0].zh;lsSet('vocab',JSON.stringify(arr));}
var ans=document.getElementById('pracAns');if(ans&&!ans.hidden)renderSrsAns(x);
}catch(e){}
})();
}
function renderDict(){
var s=PRAC&&PRAC.ses;if(!s){return;}
var body=$('#pracBody');if(!body){return;}
if(s.idx>=s.queue.length){renderSummary();return;}
var x=s.queue[s.idx],done=false;
body.innerHTML=pracHead(s)+'<div class="prac-card panel" id="pracCard"><div class="muted" style="font-size:13px">'+(pracEn()?'Listen and spell the word':'听发音，拼出单词')+'</div><button type="button" class="btn btn--primary" id="pracSay" style="margin:12px 0">🔊 '+(pracEn()?'Play':'播放')+'</button><div class="row gap" style="justify-content:center"><input id="pracIn" class="input" style="max-width:260px;text-align:center;font-family:var(--mono)" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+(pracEn()?'type the word':'输入单词')+'"></div><div id="pracFb" style="margin-top:10px;min-height:22px"></div><div class="row gap" style="justify-content:center;margin-top:8px"><button type="button" class="btn btn--ghost" id="pracHint">'+(pracEn()?'Hint':'提示')+'</button><button type="button" class="btn btn--primary" id="pracCheck">'+(pracEn()?'Check':'检查')+'</button></div></div>';
var inp=$('#pracIn');
setTimeout(function(){inp.focus();pracPlay(x.w);},60);
$('#pracSay').addEventListener('click',function(){pracPlay(x.w);});
$('#pracHint').addEventListener('click',function(){var h=x.zh||x.def||x.w[0]+'…';if(h.length>40)h=h.slice(0,40)+'…';$('#pracFb').innerHTML='<span class="muted">'+esc(h)+'</span>';});
function check(){
if(done){s.idx++;renderDict();return;}
var v=inp.value.trim().toLowerCase();if(!v)return;
done=true;inp.disabled=true;
if(v===x.w){s.ok++;flash(true);$('#pracFb').innerHTML='<span style="color:var(--success,#2e7d32)">✓ '+esc(x.w)+'</span>';}
else{s.wrong.push(x);flash(false);$('#pracFb').innerHTML='<span style="color:var(--danger,#c0392b)">✗ '+esc(x.w)+'</span> <span class="muted">'+esc(x.zh||'')+'</span>';}
$('#pracCheck').textContent=pracEn()?'Next':'下一个';
}
$('#pracCheck').addEventListener('click',check);
inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();check();}});
}
function renderCloze(){
var s=PRAC&&PRAC.ses;if(!s){return;}
var body=$('#pracBody');if(!body){return;}
var d=s.data,done=false;
body.innerHTML=pracHead(s)+'<div class="panel" style="text-align:left"><div class="muted" style="font-size:12px;margin-bottom:8px">'+esc(d.title)+'</div>'+
d.items.map(function(it,i){var html=esc(it.s).replace(new RegExp('\\b'+pracEscRe(it.w)+'\\b','i'),function(){return '<input class="prac-in" data-i="'+i+'" data-ans="'+esc(it.w)+'" size="'+Math.max(6,it.w.length+2)+'" autocomplete="off" autocapitalize="off" spellcheck="false">';});return '<p style="margin:10px 0;line-height:2.1">'+html+'</p>';}).join('')+
'<div class="row gap" style="margin-top:12px"><button type="button" class="btn btn--primary" id="pracCheckAll">'+(pracEn()?'Check all':'检查全部')+'</button><button type="button" class="btn btn--ghost" id="pracRebuild">'+(pracEn()?'New set':'换一组')+'</button></div><div id="pracFb" style="margin-top:10px"></div></div>';
$('#pracRebuild').addEventListener('click',pracStart);
$('#pracCheckAll').addEventListener('click',function(){
if(done){renderSummary();return;}
done=true;var ok=0;
$$('.prac-in',body).forEach(function(inp){
var good=inp.value.trim().toLowerCase()===inp.dataset.ans;
inp.classList.add(good?'ok':'no');inp.disabled=true;
if(good)ok++;
else{var sp=document.createElement('span');sp.className='prac-ans';sp.textContent=' '+inp.dataset.ans;inp.parentNode.insertBefore(sp,inp.nextSibling);s.wrong.push({w:inp.dataset.ans});}
});
s.ok=ok;s.idx=d.items.length;
$('#pracFb').innerHTML='<b>'+ok+' / '+d.items.length+'</b> '+(pracEn()?'correct':'正确');
$('#pracCheckAll').textContent=pracEn()?'Done':'完成';
});
}
function renderSummary(){
var s=PRAC&&PRAC.ses;if(!s){return;}
var body=$('#pracBody');if(!body){return;}
var total=s.kind==='cloze'?s.data.items.length:s.queue.length;
var wrongWords={};s.wrong.forEach(function(x){wrongWords[x.w]=1;});
var list=Object.keys(wrongWords);
body.innerHTML='<div class="prac-card panel"><div class="prac-word">'+(total?Math.round(s.ok/total*100):0)+'%</div><div class="muted">'+s.ok+' / '+total+' '+(pracEn()?'correct':'正确')+'</div>'+
(list.length?'<div class="chips" style="justify-content:center;margin-top:12px">'+list.map(function(w){return '<span class="chip">'+esc(w)+'</span>';}).join('')+'</div>':'<div style="margin-top:12px;color:var(--success,#2e7d32)">'+(pracEn()?'All correct!':'全对！')+'</div>')+
'<div class="row gap" style="justify-content:center;margin-top:16px"><button type="button" class="btn btn--primary" id="pracAgain">'+(pracEn()?'Again':'再来一轮')+'</button>'+(list.length?'<button type="button" class="btn btn--ghost" id="pracWrong">'+(pracEn()?'Wrong only':'只练错词')+'</button>':'')+'<a class="btn btn--ghost" href="#/">'+(pracEn()?'Home':'返回首页')+'</a></div></div>';
$('#pracAgain').addEventListener('click',pracStart);
var wb=$('#pracWrong');
if(wb)wb.addEventListener('click',function(){
if(PRAC.mode==='cloze'){var items=s.data.items.filter(function(it){return wrongWords[it.w];});if(items.length){PRAC.ses={kind:'cloze',data:{title:s.data.title,items:items},idx:0,ok:0,wrong:[]};renderCloze();return;}}
var all=vocAll().filter(function(x){return wrongWords[x.w];});
if(!all.length){pracStart();return;}
PRAC.ses={kind:'srs',queue:pracShuffle(all),idx:0,ok:0,wrong:[]};renderSrs();
});
}
(function(){
var st=document.createElement('style');
st.textContent='.prac-bar{display:flex;flex-direction:column;gap:10px;margin:12px 0}.prac-tabs{display:flex;gap:8px;flex-wrap:wrap}.prac-tab.on{border-color:var(--accent);color:var(--accent)}'+
'.prac-prog{height:6px;border-radius:999px;background:var(--sk-line,var(--border));overflow:hidden}.prac-prog-fill{height:100%;background:linear-gradient(90deg,var(--accent),var(--sk-accent2,var(--accent)));transition:width .3s}'+
'.prac-card{text-align:center;padding:28px 22px;transition:box-shadow .2s,border-color .2s}.prac-word{font-family:var(--serif);font-size:34px;margin-bottom:6px}'+
'.prac-card.ok{border-color:var(--success,#2e7d32);box-shadow:0 0 0 3px rgba(46,125,50,.18)}.prac-card.no{border-color:var(--danger,#c0392b);animation:pracShake .3s}'+
'@keyframes pracShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'+
'.prac-in{font-family:var(--mono);border:1px solid var(--sk-line,var(--border));border-bottom:2px solid var(--accent);border-radius:6px;background:var(--sk-surface,var(--card));color:var(--sk-ink,var(--ink));padding:2px 6px;margin:0 2px}'+
'.prac-in.ok{border-color:var(--success,#2e7d32);color:var(--success,#2e7d32)}.prac-in.no{border-color:var(--danger,#c0392b);color:var(--danger,#c0392b)}'+
'.prac-ans{color:var(--success,#2e7d32);font-family:var(--mono);font-size:13px}'+
'#pracBody ::-webkit-scrollbar{width:8px}#pracBody ::-webkit-scrollbar-thumb{background:var(--accent);border-radius:8px}#pracBody ::-webkit-scrollbar-track{background:var(--sk-line,var(--border))}';
document.head.appendChild(st);
})();
/* ========== EN 补译覆盖层：英文模式 UI 残留中文（追加式，整段删除即回退） ========== */
(function(){
var ZH2EN={'历史':'History','永久链接':'Permalink','朗读':'Read aloud','重置':'Reset','隐藏中文':'Hide Chinese','显示中文':'Show Chinese','输入':'Write','预览':'Preview','登录后可发表评论':'Sign in to comment','使用 GitHub 登录':'Sign in with GitHub'};
var EN2ZH={};Object.keys(ZH2EN).forEach(function(k){EN2ZH[ZH2EN[k]]=k;});
var LAY_ZH={'标准':'Standard','紧凑':'Compact','宽松':'Wide'};
var LAY_EN={};Object.keys(LAY_ZH).forEach(function(k){LAY_EN[LAY_ZH[k]]=k;});
function lang(){return (typeof getLang==='function')?getLang():((typeof lsGet==='function'&&lsGet('lang'))||'zh');}
function swapEl(el,en){
var MAP=en?ZH2EN:EN2ZH;
for(var i=0;i<el.childNodes.length;i++){
var n=el.childNodes[i];if(n.nodeType!==3)continue;
var t=n.nodeValue.trim();if(!t)continue;var m,hit=false;
for(var k in MAP){if(t===k||t.slice(-k.length)===k){var idx=n.nodeValue.lastIndexOf(k);n.nodeValue=n.nodeValue.slice(0,idx)+MAP[k]+n.nodeValue.slice(idx+k.length);hit=true;break;}}
if(hit)continue;
if(en){
if((m=t.match(/(\d+)\s*条评论$/))){n.nodeValue=n.nodeValue.replace(/(\d+)\s*条评论$/,m[1]+(m[1]==='1'?' comment':' comments'));continue;}
if((m=t.match(/排版·(.+)$/))){n.nodeValue=n.nodeValue.replace(/排版·(.+)$/,'Layout·'+(LAY_ZH[m[1]]||m[1]));continue;}
}else{
if((m=t.match(/(\d+)\s*comments?$/))){n.nodeValue=n.nodeValue.replace(/(\d+)\s*comments?$/,m[1]+' 条评论');continue;}
if((m=t.match(/Layout·(.+)$/))){n.nodeValue=n.nodeValue.replace(/Layout·(.+)$/,'排版·'+(LAY_EN[m[1]]||m[1]));continue;}
}
}
if(el.tagName==='TEXTAREA'){
var p=el.getAttribute('placeholder')||'';
if(en&&ZH2EN[p])el.setAttribute('placeholder',ZH2EN[p]);
if(!en&&EN2ZH[p])el.setAttribute('placeholder',EN2ZH[p]);
}
}
function apply(){
var en=lang()==='en';
document.querySelectorAll('header,nav,.post-tools,.toolbar,#comments,.comments,.comment-box,.comments-panel').forEach(function(r){
r.querySelectorAll('a,button,span,div,h2,h3,label,textarea').forEach(function(el){swapEl(el,en);});
});
document.querySelectorAll('button,textarea').forEach(function(el){swapEl(el,en);});
}
var tick=false;
new MutationObserver(function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;apply();});}).observe(document.body,{childList:true,subtree:true,characterData:true});
addEventListener('hashchange',function(){setTimeout(apply,0);});
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#langBtn,[data-lang],.lang-btn,.lang-toggle'))setTimeout(apply,0);},true);
apply();
})();
/* ========== 标题剥#自愈层：修复单#剥离残留的 ##/### 标题（追加式） ========== */
(function(){
function clean(s){return s.replace(/^#{1,6}\s+/,'');}
function fixEl(el){
for(var i=0;i<el.childNodes.length;i++){
var n=el.childNodes[i];
if(n.nodeType===3&&/^#{1,6}\s/.test(n.nodeValue.trim()))n.nodeValue=clean(n.nodeValue);
}
}
function apply(){
document.querySelectorAll('#view h1,#view h2,#view h3,#view a,#view .chip,#view button').forEach(function(el){
if(el.closest('.post-body,pre,code'))return;
fixEl(el);
});
var m=document.querySelector('meta[property="og:title"]');if(m)m.setAttribute('content',clean(m.getAttribute('content')||''));
var t=document.querySelector('meta[name="twitter:title"]');if(t)t.setAttribute('content',clean(t.getAttribute('content')||''));
if(/^#{1,6}\s/.test(document.title))document.title=clean(document.title);
}
var tick=false;
new MutationObserver(function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;apply();});}).observe(document.body,{childList:true,subtree:true,characterData:true});
addEventListener('hashchange',function(){setTimeout(apply,0);});
apply();
})();
/* ========== 目录抽屉化v2：正文满宽居中+浮动目录按钮+重复标题隐藏（文件末尾追加；旧目录布局修正模块已删） ========== */
(function(){
function isEn(){return typeof getLang==='function'&&getLang()==='en';}
var st=document.createElement('style');
st.textContent='.post-wrap--toc{display:block!important}.post-wrap--toc .toc{display:none!important}.post-main{max-width:820px;margin:0 auto}'+
'#tocFab{position:fixed;left:18px;bottom:18px;z-index:60;box-shadow:0 4px 14px rgba(0,0,0,.18)}'+
'#tocMask{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:65;opacity:0;pointer-events:none;transition:opacity .2s}'+
'#tocMask.open{opacity:1;pointer-events:auto}'+
'#tocDrawer{position:fixed;left:0;top:0;bottom:0;width:290px;max-width:85vw;z-index:70;background:var(--sk-surface,var(--card));border-right:1px solid var(--sk-line,var(--border));transform:translateX(-100%);transition:transform .25s;overflow:auto;padding:18px 14px}'+
'#tocDrawer.open{transform:none}'+
'#tocDrawer b{display:block;margin:0 0 10px 8px;font-size:12px;letter-spacing:.08em;color:var(--sk-muted,var(--muted))}'+
'#tocDrawer a{display:block;padding:7px 8px;border-radius:8px;font-size:13px;line-height:1.5;color:var(--sk-muted,var(--muted));text-decoration:none}'+
'#tocDrawer a.active{color:var(--accent);background:rgba(127,127,127,.12)}'+
'#tocDrawer a.toc-h3{padding-left:22px}'+
'#tocDrawer::-webkit-scrollbar{width:8px}#tocDrawer::-webkit-scrollbar-thumb{background:var(--accent);border-radius:8px}#tocDrawer::-webkit-scrollbar-track{background:var(--sk-line,var(--border))}';
document.head.appendChild(st);
function close(){var d=document.getElementById('tocDrawer'),m=document.getElementById('tocMask');if(d)d.classList.remove('open');if(m)m.classList.remove('open');}
function sync(){
var toc=document.querySelector('.post-wrap--toc .toc'),dr=document.getElementById('tocDrawer');
if(!toc||!dr)return;
toc.querySelectorAll('a').forEach(function(a){
var b=dr.querySelector('a[href="'+a.getAttribute('href')+'"]');
if(b)b.classList.toggle('active',a.classList.contains('active'));
});
}
function hideDupTitle(){
var body=document.querySelector('.post-main .post-body');
var h=body&&body.firstElementChild;
var t=document.querySelector('#view h1');
if(h&&/^H[1-3]$/.test(h.tagName)&&t&&h.textContent.trim()===t.textContent.trim())h.style.display='none';
}
function build(){
var toc=document.querySelector('.post-wrap--toc .toc');
var fab=document.getElementById('tocFab'),dr=document.getElementById('tocDrawer'),mask=document.getElementById('tocMask');
hideDupTitle();
if(!toc){if(fab)fab.remove();if(dr)dr.remove();if(mask)mask.remove();return;}
if(!fab){
fab=document.createElement('button');fab.id='tocFab';fab.type='button';fab.className='btn btn--ghost';document.body.appendChild(fab);
mask=document.createElement('div');mask.id='tocMask';document.body.appendChild(mask);
dr=document.createElement('div');dr.id='tocDrawer';document.body.appendChild(dr);
fab.addEventListener('click',function(){dr.classList.add('open');mask.classList.add('open');sync();});
mask.addEventListener('click',close);
dr.addEventListener('click',function(e){if(e.target.closest('a'))close();});
addEventListener('keydown',function(e){if(e.key==='Escape')close();});
}
fab.textContent='☰ '+(isEn()?'Contents':'目录');
var links='';toc.querySelectorAll('a').forEach(function(a){links+='<a href="'+a.getAttribute('href')+'" class="'+(a.className||'')+'">'+a.innerHTML+'</a>';});
dr.innerHTML='<b>'+(isEn()?'CONTENTS':'目录')+'</b>'+links;
sync();
}
var t1=false,t2=false;
new MutationObserver(function(){if(t1)return;t1=true;requestAnimationFrame(function(){t1=false;build();});}).observe(document.getElementById('view')||document.body,{childList:true,subtree:true});
new MutationObserver(function(){if(t2)return;t2=true;requestAnimationFrame(function(){t2=false;sync();});}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
addEventListener('hashchange',function(){close();setTimeout(build,0);});
build();
})();