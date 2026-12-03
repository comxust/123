'use strict';
const view=$('#view');
const CACHE={posts:null,repo:null};
async function loadPosts(force){
if(!force&&CACHE.posts&&CACHE.repo===getRepo())return CACHE.posts;
view.innerHTML=skeletonHTML();CACHE.repo=getRepo();CACHE.posts=await fetchPosts(getRepo());return CACHE.posts;}
function skeletonHTML(){return '<div class="hero"><div class="sk sk-line w60"></div><div class="sk sk-line w40"></div></div>'+
'<div class="cards">'+Array(4).fill('<div class="card"><div class="sk sk-line w80"></div><div class="sk sk-line w100"></div><div class="sk sk-line w40"></div></div>').join('')+'</div>';}
function emptyHTML(msg){return '<div class="empty"><svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">'+
'<rect x="14" y="14" width="36" height="36" rx="6" fill="none" stroke="currentColor" stroke-width="3"/>'+
'<text x="32" y="41" text-anchor="middle" font-size="20" fill="currentColor">Loading</text></svg><p>'+esc(msg)+'</p></div>';}
function cardHTML(p,big){const tags=tagsOf(p).map(t=>'<a class="chip" href="#/tag/'+encodeURIComponent(t)+'">'+esc(t)+'</a>').join('');
const ex=(p.body||'').replace(/[#`>*\[\]!]/g,'').replace(/\s+/g,' ').slice(0,110);
return '<article class="card'+(big?' card--big':'')+'" data-title="'+esc(p.title)+'">'+
'<h2><a href="#/post/'+p.number+'">'+esc(p.title)+'</a></h2>'+
'<p class="excerpt">'+esc(ex)+'…</p>'+
'<div class="meta"><time>'+fmtDate(p.created_at)+'</time><span>💬 '+p.comments+'</span><span>'+readMin(p.body)+' 分钟</span></div>'+
(tags?'<div class="chips">'+tags+'</div>':'')+'</article>';}
async function renderHome(tag){const bar=$('#progress');if(bar)bar.hidden=true;scrollTo(0,0);
let posts;try{posts=await loadPosts();}catch(e){
view.innerHTML='<div class="empty"><p>加载文章失败：'+esc(e.message)+'</p><p class="muted">请确认仓库为公开且名称正确（当前：'+esc(getRepo())+'）</p></div>';return;}
const pub=posts.filter(p=>!isDraft(p));
const list=(tag?pub.filter(p=>tagsOf(p).indexOf(tag)>=0):pub).slice().sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
const words=pub.reduce((s,p)=>s+wordCount(p.body),0);
const first=pub.length?pub.map(p=>p.created_at).sort()[0]:new Date().toISOString();
const days=Math.max(1,Math.ceil((Date.now()-new Date(first))/864e5));
const tc={};pub.forEach(p=>tagsOf(p).forEach(t=>{tc[t]=(tc[t]||0)+1;}));
const chips=Object.keys(tc).sort((a,b)=>tc[b]-tc[a]).map(t=>'<a class="chip'+(t===tag?' chip--on':'')+'" href="#/tag/'+encodeURIComponent(t)+'">'+esc(t)+' <span>'+tc[t]+'</span></a>').join('');
const pinned=list.find(isPinned);const rest=list.filter(p=>p!==pinned);
view.innerHTML='<section class="hero"><h1>消灭人类暴政，世界属于三体！</h1><p class="hero-sub">最初，没有人在意这场灾难，直到这场灾难和每个人息息相关。</p>'+
'<div class="stats"><span><b>'+pub.length+'</b> 文章</span><span><b>'+words.toLocaleString()+'</b> 总字数</span><span><b>'+days+'</b> 运行天数</span></div>'+
(chips?'<div class="chips">'+chips+'</div>':'')+'</section>'+
'<div class="toolbar"><input id="q" class="input" type="search" placeholder="搜索标题…" aria-label="搜索标题">'+
(tag?'<a class="btn btn--ghost" href="#/">清除标签</a>':'')+'</div>'+
(list.length?(pinned?cardHTML(pinned,true):'')+'<div class="cards">'+rest.map(p=>cardHTML(p,false)).join('')+'</div>'
:emptyHTML(tag?'该标签下暂无文章':'还没有文章，去管理页写第一篇吧。'));
const q=$('#q');if(q)q.addEventListener('input',()=>{const v=q.value.trim();
$$('.card',view).forEach(c=>{c.style.display=c.dataset.title.indexOf(v)>=0?'':'none';});});}
async function renderPost(n){let posts;try{posts=await loadPosts();}catch(e){view.innerHTML=emptyHTML('加载失败：'+e.message);return;}
const pub=posts.filter(p=>!isDraft(p)).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
const p=pub.find(x=>x.number===n);
if(!p){const bar=$('#progress');if(bar)bar.hidden=true;view.innerHTML=emptyHTML('文章不存在或尚未发布');return;}
bindProgress();scrollTo(0,0);
const body=renderMD(p.body||'');
const hs=$$('h2,h3',body).map(h=>'<a class="toc-'+h.tagName.toLowerCase()+'" href="#'+h.id+'" data-sec="'+h.id+'">'+esc(h.textContent)+'</a>').join('');
const rx=await fetchReactions(getRepo(),n);
const rxHTML=Object.keys(rx).map(k=>'<a class="chip" href="'+p.html_url+'" target="_blank" rel="noopener">'+(REACT_EMO[k]||k)+' '+rx[k]+'</a>').join('');
const idx=pub.indexOf(p),prev=pub[idx-1],next=pub[idx+1];
const rel=pub.filter(x=>x!==p&&tagsOf(p).some(t=>tagsOf(x).indexOf(t)>=0)).slice(0,3);
view.innerHTML='<nav class="crumb"><a href="#/">← 全部文章</a></nav>'+
'<article class="post"><header class="post-head"><h1>'+esc(p.title)+'</h1>'+
'<div class="meta"><time>'+fmtDate(p.created_at)+'</time><span>'+readMin(p.body)+' 分钟</span><span>'+wordCount(p.body).toLocaleString()+' 字</span><span>💬 '+p.comments+'</span></div>'+
(rxHTML?'<div class="chips">'+rxHTML+'</div>':'')+'</header>'+
'<div class="post-wrap">'+(hs?'<aside class="toc"><b>目录</b>'+hs+'</aside>':'')+'<div class="post-main"></div></div>'+
'<footer class="post-foot"><div class="pn">'+
(prev?'<a class="btn btn--ghost" href="#/post/'+prev.number+'">← '+esc(prev.title)+'</a>':'<span></span>')+
(next?'<a class="btn btn--ghost" href="#/post/'+next.number+'">'+esc(next.title)+' →</a>':'<span></span>')+'</div>'+
(rel.length?'<div class="rel"><b>相关文章</b><div class="chips">'+rel.map(r=>'<a class="chip" href="#/post/'+r.number+'">'+esc(r.title)+'</a>').join('')+'</div></div>':'')+
'</footer></article>';
$('.post-main',view).appendChild(body);
$$('.toc a',view).forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();
const el=document.getElementById(a.dataset.sec);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}));}
function router(){const h=location.hash||'#/';
if(h.indexOf('#/post/')===0)return renderPost(+h.slice(7));
if(h.indexOf('#/tag/')===0)return renderHome(decodeURIComponent(h.slice(6)));
return renderHome(null);}
addEventListener('hashchange',router);
router();