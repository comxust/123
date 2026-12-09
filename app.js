'use strict';
const DEFAULT_REPO='comxust/123';
const LS={theme:'theme',repo:'gh_repo',token:'gh_token'};
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
function repoFromURL(){const p=new URLSearchParams(location.search).get('repo');return p&&/^[^/\s]+\/[^/\s]+$/.test(p)?p:null}
function getRepo(){return repoFromURL()||lsGet(LS.repo)||DEFAULT_REPO}
function getToken(){return lsGet(LS.token)||''}
(function(){const r=document.documentElement,b=$('#themeToggle');if(!b)return;
function sync(){b.textContent=r.dataset.theme==='dark'?'☀️':'🌙';
const l=$('#hljs-light'),d=$('#hljs-dark');if(l)l.disabled=r.dataset.theme==='dark';if(d)d.disabled=r.dataset.theme!=='dark';
const gf=document.querySelector('iframe.giscus-frame');
if(gf&&gf.contentWindow){gf.contentWindow.postMessage({giscus:{setTheme:r.dataset.theme==='dark'?'dark':'light'}},'https://giscus.app');}
dispatchEvent(new CustomEvent('themechange',{detail:r.dataset.theme}));}
sync();b.addEventListener('click',()=>{r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';lsSet(LS.theme,r.dataset.theme);sync();});})();
(function(){const b=$('#burger'),n=$('#nav');if(!b||!n)return;
b.addEventListener('click',()=>{const open=n.classList.toggle('open');b.setAttribute('aria-expanded',String(open));});})();
function toast(msg,type){const w=$('#toasts');if(!w)return;const t=document.createElement('div');
t.className='toast toast--'+(type||'info');t.textContent=msg;w.appendChild(t);
setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),300);},2600);}
async function api(path,opts){
opts=opts||{};
const h=opts.headers||{};
const tk=getToken();
if(tk&&!h.Authorization){h.Authorization='Bearer '+tk;}
if(opts.json){h['Content-Type']='application/json';opts.body=JSON.stringify(opts.json);delete opts.json;}
const ctl=('AbortController' in window)?new AbortController():null;
const timer=ctl?setTimeout(function(){ctl.abort();},15000):null;
let res;
try{
res=await fetch('https://api.github.com'+path,{method:opts.method,headers:h,body:opts.body,signal:ctl?ctl.signal:undefined});
}catch(e){
if(timer){clearTimeout(timer);}
throw new Error(e&&e.name==='AbortError'?'网络超时（15 秒）':('网络错误: '+e.message));
}
if(timer){clearTimeout(timer);}
if(!res.ok){
let m='API '+res.status;
try{const j=await res.json();m=j.message||m;}catch(e){}
const err=new Error(m);
err.status=res.status;
throw err;
}
return res.status===204?null:res.json();
}
async function cachedGet(path,ttl,force){
const key='cache:'+path;
let box=null;
const raw=lsGet(key);
if(raw){try{box=JSON.parse(raw);}catch(e){box=null;}}
if(!force&&box&&Date.now()-box.t<(ttl||300000)){return box.d;}
try{
const data=await api(path);
lsSet(key,JSON.stringify({t:Date.now(),d:data}));
return data;
}catch(e){
if(box){return box.d;}
throw e;
}
}
let __postsInflight=null;
async function fetchPosts(repo,force){
  if(__postsInflight&&!force)return __postsInflight;
  const job=(async function(){
    if(!force&&repo===DEFAULT_REPO&&!repoFromURL()){
      try{
        const res=await fetch('posts.json',{cache:'no-cache'});
        if(res.ok){
          const data=await res.json();
          if(Array.isArray(data.posts)){
            return data.posts.map(function(p){
              return {number:p.number,title:p.title,created_at:p.created_at,updated_at:p.updated_at,comments:p.comments,gc:(p.gc!=null?p.gc:p.comments),body:p.body,slug:p.slug||'',labels:(p.labels||[]).map(function(name){return {name:name};}),user:p.user};
            });
          }
        }
      }catch(e){}
    }
    let all=[],page=1;
    for(;;){
      const chunk=await cachedGet('/repos/'+repo+'/issues?state=open&per_page=100&sort=created&direction=desc&page='+page,300000,force);
      all=all.concat(chunk.filter(function(i){return !i.pull_request;}));
      if(chunk.length<100||page>=10)break;
      page++;
    }
    return all;
  })();
  __postsInflight=job;
  try{return await job;}finally{__postsInflight=null;}
}
const SYS_LABELS=['draft','pinned'];
const isDraft=i=>i.labels.some(l=>l.name==='draft');
const isPinned=i=>i.labels.some(l=>l.name==='pinned');
const tagsOf=i=>i.labels.map(l=>l.name).filter(n=>SYS_LABELS.indexOf(n)<0&&n.indexOf('meta:')!==0&&!STAGES.some(s=>s.id===n)&&n!=='guest'&&n!=='submission'&&n!=='published');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function wordCount(t){t=t||'';return (t.match(/[\u4e00-\u9fa5]/g)||[]).length+(t.match(/[a-zA-Z0-9_]+/g)||[]).length}
function readMin(t){return Math.max(1,Math.round(wordCount(t)/400))}
function fmtDate(s){const d=new Date(s);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function renderMD(src){const wrap=document.createElement('div');wrap.className='post-body';
const raw=window.marked?marked.parse(normalizeImageMD(src||'')):('<pre>'+esc(src||'')+'</pre>');
wrap.innerHTML=window.DOMPurify?DOMPurify.sanitize(raw,{ADD_ATTR:['target','rel']}):'<pre>'+esc(src||'')+'</pre>';
$$('pre code',wrap).forEach(b=>{if(window.hljs)hljs.highlightElement(b);
const btn=document.createElement('button');btn.className='code-copy';btn.type='button';btn.textContent='复制';
b.parentElement.appendChild(btn);});
$$('img',wrap).forEach(im=>{im.loading='lazy';im.addEventListener('click',()=>openLightbox(im.src));});armImageRetry(wrap);
$$('h2,h3',wrap).forEach((h,idx)=>{h.id='sec-'+idx;});
return wrap;}
function openLightbox(src){
  var lb=document.getElementById('lightbox');
  if(!lb)return;
  lb.querySelector('img').src=src;
  lb.hidden=false;
  document.body.style.overflow='hidden';
}
(function(){var lb=document.getElementById('lightbox');if(lb)lb.addEventListener('click',closeLightbox);})();
const REACT_EMO={'+1':'👍','-1':'👎',laugh:'😄',hooray:'🎉',confused:'😕',heart:'❤️',rocket:'🚀',eyes:'👀'};
async function fetchReactions(repo,n){try{const r=await cachedGet('/repos/'+repo+'/issues/'+n+'/reactions?per_page=100',300000);
const m={};r.forEach(function(x){m[x.content]=(m[x.content]||0)+1;});return m;}catch(e){return {};}}
(function(){const b=$('#totop');if(!b)return;b.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
addEventListener('scroll',()=>{b.hidden=scrollY<600;},{passive:true});})();
function bindProgress(){const p=$('#progress');if(!p)return;p.hidden=false;
if(window.__progBound)return;window.__progBound=true;
const on=()=>{const h=document.documentElement;const max=h.scrollHeight-innerHeight;
p.style.width=(max>0?scrollY/max*100:0)+'%';};
addEventListener('scroll',on,{passive:true});on();}
/* ========== P1-2: ⌘K / Ctrl+K 命令面板 ========== */
const CMDK={overlay:null,input:null,results:null,selected:-1,items:[]};
function openCmdK(initialQuery){CMDK.overlay=$('#cmdk');CMDK.input=$('#cmdk-input');CMDK.results=$('#cmdk-results');
if(!CMDK.overlay||!CMDK.input||!CMDK.results)return;
CMDK.overlay.hidden=false;CMDK.input.value=initialQuery||'';CMDK.input.focus();CMDK.input.select();
runCmdKSearch();bindCmdKEvents();}
function closeCmdK(){if(CMDK.overlay)CMDK.overlay.hidden=true;unbindCmdKEvents();}
function runCmdKSearch(q){q=q===undefined?CMDK.input.value.trim():q;const out=[];
if(typeof window.getPublishedPosts==='function'){const posts=window.getPublishedPosts();
if(q){const fuse=buildFuseIndex(posts);fuse.search(q).slice(0,20).forEach(r=>out.push({kind:'article',title:r.item.title,sub:fmtDate(r.item.created_at),href:'#/post/'+r.item.number}));
}else{posts.slice(0,8).forEach(p=>out.push({kind:'article',title:p.title,sub:fmtDate(p.created_at),href:'#/post/'+p.number}));}}
const actions=[
{kind:'action',title:'切换暗亮主题',sub:'theme',act:'toggle-theme'},
{kind:'action',title:'回到首页',sub:'/',act:'goto',href:'#/'},
{kind:'action',title:'标签页',sub:'#/tags',act:'goto',href:'#/tags'},
{kind:'action',title:'归档页',sub:'#/archive',act:'goto',href:'#/archive'},
{kind:'action',title:'管理后台',sub:'admin',act:'goto-admin'},
{kind:'action',title:'透明数据',sub:'data',act:'goto',href:'data.html'},
{kind:'action',title:t('submitTitle'),sub:'submit',act:'goto',href:'#/submit'},
{kind:'action',title:'随机文章',sub:'random',act:'random'}];
const filtered=q?actions.filter(a=>(a.title+a.sub).toLowerCase().indexOf(q.toLowerCase())>=0):actions;
CMDK.items=out.concat(filtered);CMDK.selected=CMDK.items.length?0:-1;renderCmdKResults();}
function renderCmdKResults(){const q=CMDK.input.value.trim();
if(!CMDK.items.length){CMDK.results.innerHTML='<div class="cmdk-empty">'+(q?'没有匹配结果':'暂无内容，先发布一篇文章')+'</div>';return;}
let html='',lastKind='';CMDK.items.forEach((it,i)=>{
if(it.kind!==lastKind){lastKind=it.kind;html+='<div class="cmdk-group-title">'+(it.kind==='article'?t('cmdkArticles'):t('cmdkActions'))+'</div>';}
html+='<a class="cmdk-item'+(i===CMDK.selected?' selected':'')+'" role="option" aria-selected="'+(i===CMDK.selected)+'" data-idx="'+i+'" data-href="'+(it.href||'')+'" data-act="'+(it.act||'')+'"><span>'+highlightText(it.title,q)+'</span><span class="sub">'+esc(it.sub)+'</span></a>';});
CMDK.results.innerHTML=html;
CMDK.results.querySelectorAll('.cmdk-item').forEach(el=>{el.addEventListener('click',ev=>{ev.preventDefault();activateItem(+el.dataset.idx);});});}
function activateItem(i){const it=CMDK.items[i];if(!it)return;
if(it.act==='toggle-theme'){document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';lsSet(LS.theme,document.documentElement.dataset.theme);$('#themeToggle').textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';closeCmdK();return;}
if(it.act==='goto-admin'){location.href='admin.html';return;}
if(it.act==='random'&&typeof window.getPublishedPosts==='function'){const ps=window.getPublishedPosts();if(ps.length){location.hash='/post/'+ps[Math.floor(Math.random()*ps.length)].number;}}
else if(it.href){if(it.href.indexOf('#')===0)location.hash=it.href.slice(1);else location.href=it.href;}
closeCmdK();}
function moveCmdK(dir){if(!CMDK.items.length)return;CMDK.selected=(CMDK.selected+dir+CMDK.items.length)%CMDK.items.length;renderCmdKResults();
const sel=CMDK.results.querySelector('.cmdk-item.selected');if(sel)sel.scrollIntoView({block:'nearest'});}
let __cmdkOnKey=null,__cmdkOnInput=null,__cmdkOnOverlay=null;
function bindCmdKEvents(){
__cmdkOnKey=ev=>{if(ev.key==='Escape'){ev.preventDefault();closeCmdK();}
else if(ev.key==='ArrowDown'){ev.preventDefault();moveCmdK(1);}
else if(ev.key==='ArrowUp'){ev.preventDefault();moveCmdK(-1);}
else if(ev.key==='Enter'){ev.preventDefault();activateItem(CMDK.selected);}};
__cmdkOnInput=()=>runCmdKSearch();
__cmdkOnOverlay=ev=>{if(ev.target===CMDK.overlay)closeCmdK();};
CMDK.input.addEventListener('keydown',__cmdkOnKey);CMDK.input.addEventListener('input',__cmdkOnInput);CMDK.overlay.addEventListener('click',__cmdkOnOverlay);}
function unbindCmdKEvents(){if(__cmdkOnKey)CMDK.input.removeEventListener('keydown',__cmdkOnKey);
if(__cmdkOnInput)CMDK.input.removeEventListener('input',__cmdkOnInput);
if(__cmdkOnOverlay)CMDK.overlay.removeEventListener('click',__cmdkOnOverlay);}
document.addEventListener('keydown',ev=>{if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();
const o=$('#cmdk');if(o&&!o.hidden)closeCmdK();else openCmdK();}});
/* ========== P1-2: Fuse.js 索引 ========== */
let __fuseIndex=null,__fuseIndexPosts=[];
function buildFuseIndex(posts){if(__fuseIndex&&__fuseIndexPosts===posts)return __fuseIndex;
if(!window.Fuse){__fuseIndex=null;return null;}
__fuseIndex=new Fuse(posts,{keys:[{name:'title',weight:0.7},{name:'body',weight:0.2},{name:'labels',weight:0.1}],includeMatches:true,threshold:0.3,ignoreLocation:true});
__fuseIndexPosts=posts;return __fuseIndex;}
function highlightText(text,q){if(!q||!text)return esc(text);const re=new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');
return esc(text).replace(re,'<mark>$1</mark>');}
window.buildFuseIndex=buildFuseIndex;window.highlightText=highlightText;
/* ========== P2: 生长阶段 / 终端模式 / 墨章彩蛋 ========== */
const STAGES=[{id:'seedling',emoji:'🌱',name:'幼苗'},{id:'growing',emoji:'🌿',name:'生长'},{id:'evergreen',emoji:'🌲',name:'常青'}];
function stageOf(i){
return STAGES.find(function(s){return i.labels.some(function(l){return l.name===s.id;});})||null;
}
function isMeta(i){
return i.labels.some(function(l){return l.name.indexOf('meta:')===0;});
}
(function(){
const KEY='term';
const b=$('#termToggle');
function apply(on){
document.body.classList.toggle('crt',on);
if(b){b.textContent=on?'🖥':'▮';b.setAttribute('aria-pressed',String(on));}
}
apply(lsGet(KEY)==='1');
if(b){b.addEventListener('click',function(){const on=!document.body.classList.contains('crt');lsSet(KEY,on?'1':'0');apply(on);});}
})();
(function(){
const seal=document.querySelector('.seal');
if(!seal){return;}
seal.style.cursor='pointer';
seal.addEventListener('click',function(){
const n=(+lsGet('seal-count')||0)+1;
lsSet('seal-count',String(n));
const s=document.createElement('span');
s.className='stamp-anim';
s.textContent='墨';
document.body.appendChild(s);
setTimeout(function(){s.remove();},900);
if(n===5){toast('已钤墨 · 你与本站同钤');}
});
})();
/* ========== Batch A: 心跳 & 自定义器 ========== */
(function(){
const hb=$('#heartbeat');
if(!hb){return;}
async function tick(){
try{
const posts=await fetchPosts(getRepo());
const pub=posts.filter(function(p){return !isDraft(p)&&!isMeta(p);});
if(!pub.length){hb.textContent='刚刚诞生';return;}
const first=new Date(pub[pub.length-1].created_at);
const now=new Date();
const diff=now-first;
const d=Math.floor(diff/864e5);
const h=Math.floor((diff%864e5)/36e5);
const m=Math.floor((diff%36e5)/6e4);
const s=Math.floor((diff%6e4)/1e3);
hb.textContent=(getLang()==='en'?'Shining for '+d+'d '+h+'h '+m+'m '+s+'s':'已闪耀 '+d+'天 '+h+'时 '+m+'分 '+s+'秒');
}catch(e){hb.textContent='';}
}
let firstDate=null;
function render(){
if(!firstDate){hb.textContent=(getLang()==='en'?'Just born':'刚刚诞生');return;}
const diff=Date.now()-firstDate.getTime();
const d=Math.floor(diff/864e5);
const h=Math.floor((diff%864e5)/36e5);
const m=Math.floor((diff%36e5)/6e4);
const s=Math.floor((diff%6e4)/1e3);
hb.textContent=(getLang()==='en'?'Shining for '+d+'d '+h+'h '+m+'m '+s+'s':'已闪耀 '+d+'天 '+h+'时 '+m+'分 '+s+'秒');
}
(async function(){
try{
const posts=await fetchPosts(getRepo());
const pub=posts.filter(function(p){return !isDraft(p)&&!isMeta(p);});
if(pub.length){firstDate=new Date(pub[pub.length-1].created_at);}
}catch(e){}
render();
})();
setInterval(render,1000);
})();
(function(){
const btn=$('#customToggle');
const panel=$('#customPanel');
const slider=$('#hueSlider');
const val=$('#hueVal');
const sat=$('#satToggle');
const KEY='custom-theme';
function apply(){
const raw=lsGet(KEY);
if(!raw){return;}
const data=JSON.parse(raw);
if(!window.__skinFX){
document.documentElement.style.setProperty('--accent','hsl('+data.hue+', '+data.sat+'%, '+accentL(data.hue)+'%)');
document.documentElement.style.setProperty('--accent-rgb',data.hue+', '+data.sat+'%, 45%');
}
if(slider){slider.value=data.hue;}
if(val){val.textContent=data.hue;}
if(sat){sat.checked=data.sat<50;}
}
apply();
if(!btn||!panel){return;}
btn.addEventListener('click',function(){panel.hidden=false;});
$('#customClose').addEventListener('click',function(){panel.hidden=true;});
panel.addEventListener('click',function(e){if(e.target===panel){panel.hidden=true;}});
function save(){
const data={hue:+slider.value,sat:sat.checked?30:70};
lsSet(KEY,JSON.stringify(data));
document.documentElement.style.setProperty('--accent','hsl('+data.hue+', '+data.sat+'%, '+accentL(data.hue)+'%)');
}
slider.addEventListener('input',function(){val.textContent=slider.value;save();});
sat.addEventListener('change',save);
})();
/* ========== Batch B: 交互与无障碍 ========== */
(function(){
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var hoverable=matchMedia('(hover: hover)').matches;
var tiltEl=null;
if(hoverable&&!reduced){
var tiltPend=null;
document.addEventListener('mousemove',function(e){
tiltPend=e;
if(window.__tiltRaf)return;
window.__tiltRaf=requestAnimationFrame(function(){
window.__tiltRaf=0;
var ev=tiltPend;tiltPend=null;
if(!ev)return;
var card=(ev.target&&ev.target.closest)?ev.target.closest('.card'):null;
if(card!==tiltEl){
if(tiltEl){tiltEl.style.transform='';}
tiltEl=card;
}
if(!card){return;}
var r=card.getBoundingClientRect();
var px=(ev.clientX-r.left)/r.width-0.5;
var py=(ev.clientY-r.top)/r.height-0.5;
card.style.transform='perspective(900px) rotateX('+(-py*6).toFixed(2)+'deg) rotateY('+(px*8).toFixed(2)+'deg) translateY(-4px)';
card.style.setProperty('--gx',((px+0.5)*100).toFixed(1)+'%');
card.style.setProperty('--gy',((py+0.5)*100).toFixed(1)+'%');
});
},{passive:true});
document.addEventListener('mouseout',function(e){
if(tiltEl&&!tiltEl.contains(e.relatedTarget)){tiltEl.style.transform='';tiltEl=null;}
});
}
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
es.forEach(function(en){
if(en.isIntersecting){
en.target.classList.add('in');
en.target.style.transitionDelay='';
io.unobserve(en.target);
}
});
},{threshold:0.06}):null;
function revealScan(){
var els=document.querySelectorAll('.card:not([data-rv]),.arch-month:not([data-rv]),.dash-card:not([data-rv])');
var i=0;
els.forEach(function(el){
el.setAttribute('data-rv','1');
el.classList.add('reveal');
if(reduced||!io){el.classList.add('in');return;}
el.style.transitionDelay=(i%6)*70+'ms';
io.observe(el);
i++;
});
}
new MutationObserver(revealScan).observe(document.body,{childList:true,subtree:true});
revealScan();
var spyTick=false;
function spy(){
var links=document.querySelectorAll('.toc a[data-sec]');
if(!links.length){return;}
var cur=null;
links.forEach(function(a){
var el=document.getElementById(a.getAttribute('data-sec'));
if(el&&el.getBoundingClientRect().top<=130){cur=a;}
});
links.forEach(function(a){a.classList.toggle('active',a===cur);});
}
addEventListener('scroll',function(){
if(spyTick){return;}
spyTick=true;
requestAnimationFrame(function(){spyTick=false;spy();});
},{passive:true});
var randBtn=$('#randBtn');
if(randBtn){
randBtn.addEventListener('click',async function(){
var ps=(typeof window.getPublishedPosts==='function')?window.getPublishedPosts():[];
if(!ps.length){
try{ps=(await fetchPosts(getRepo())).filter(function(p){return !isDraft(p)&&!isMeta(p);});}catch(e){toast('加载失败: '+e.message,'err');return;}
}
if(!ps.length){toast('还没有文章','err');return;}
var p=ps[Math.floor(Math.random()*ps.length)];
if(location.pathname.indexOf('admin.html')>=0){location.href='index.html#/post/'+p.number;}
else{location.hash='/post/'+p.number;}
});
}
var help=$('#helpOverlay');
function openHelp(){if(!help){return;}help.hidden=false;var b=$('#helpClose');if(b){b.focus();}}
function closeHelp(){if(help){help.hidden=true;}}
var helpBtn=$('#helpBtn');
if(helpBtn){helpBtn.addEventListener('click',openHelp);}
var helpClose=$('#helpClose');
if(helpClose){helpClose.addEventListener('click',closeHelp);}
if(help){help.addEventListener('click',function(e){if(e.target===help){closeHelp();}});}
function trap(container,e){
var f=container.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
if(!f.length){return;}
var first=f[0];
var last=f[f.length-1];
if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
}
var selIdx=-1;
function cards(){
return Array.prototype.slice.call(document.querySelectorAll('#view .card')).filter(function(c){return c.style.display!=='none';});
}
function markSel(){
var cs=cards();
cs.forEach(function(c,i){c.classList.toggle('kbd-sel',i===selIdx);});
if(cs[selIdx]){cs[selIdx].scrollIntoView({block:'nearest',behavior:'smooth'});}
}
addEventListener('hashchange',function(){selIdx=-1;});
document.addEventListener('keydown',function(e){
var t=e.target;
var editable=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
if(e.key==='Escape'){
closeHelp();
var cp=$('#customPanel');if(cp){cp.hidden=true;}
var lb=$('#lightbox');if(lb){lb.hidden=true;}
var fd=$('#favDrawer');if(fd){fd.hidden=true;}
if(document.body.classList.contains('zen')){document.body.classList.remove('zen');var ze=$('#zenExit');if(ze){ze.hidden=true;}}
var ck=$('#cmdk');if(ck&&!ck.hidden&&typeof closeCmdK==='function'){closeCmdK();}
selIdx=-1;markSel();
return;
}
if(e.key==='Tab'){
if(help&&!help.hidden){trap(help,e);return;}
var ck2=$('#cmdk');if(ck2&&!ck2.hidden){trap(ck2,e);return;}
var cp2=$('#customPanel');if(cp2&&!cp2.hidden){trap(cp2,e);return;}
return;
}
if(editable||e.metaKey||e.ctrlKey||e.altKey){return;}
var ck3=$('#cmdk');if(ck3&&!ck3.hidden){return;}
if(e.key==='?'){
e.preventDefault();
if(help&&!help.hidden){closeHelp();}else{openHelp();}
return;
}
if(help&&!help.hidden){return;}
if(e.key==='t'){var tb=$('#themeToggle');if(tb){tb.click();}return;}
if(e.key==='/'){
e.preventDefault();
var q=$('#q');
if(q){q.focus();}else if(typeof openCmdK==='function'){openCmdK();}
return;
}
if(e.key==='j'||e.key==='k'){
var cs=cards();
if(!cs.length){return;}
e.preventDefault();
if(e.key==='j'){selIdx=Math.min(cs.length-1,selIdx+1);}else{selIdx=Math.max(0,selIdx-1);}
markSel();
return;
}
if(e.key==='Enter'&&selIdx>=0){
if(t&&t.closest&&t.closest('a,button,input,select,textarea')){return;}
var cs2=cards();
var c=cs2[selIdx];
if(c){var a=c.querySelector('h2 a');if(a){a.click();}}
}
});
})();
/* ========== Batch C: 统计 watcher & 界面中英 ========== */
var LANG=lsGet('lang')||'zh';
var I18N={
zh:{
    home:'首页',tags:'标签',archive:'归档',about:'关于',admin:'管理',data:'数据',
    site:'群星闪耀', siteTitle:'我的博客', sub:'一个生长在 GitHub Issues 上的个人博客',
    posts:'文章',words:'总字数',days:'运行天数',
    search:'搜索标题或正文…',min:'分钟',chars:'字',
    clearTag:'清除标签', tagsTitle:'标签', archiveTitle:'归档', aboutTitle:'关于', nowTitle:'Now', friendsTitle:'友链',
    fav:'收藏', zen:'沉浸', visits:'访问', visitors:'访客',
    adminEntry:'管理入口', cmdkHint:'按 ⌘K 呼出命令面板',
    articles:'文章管理', import:'批量导入', backup:'备份导出', dash:'数据看板',
    random:'随机文章', help:'快捷键', theme:'主题', term:'终端',
    comments:'评论', allPosts:'全部文章', zenMode:'沉浸',
    published:'已发布', draft:'草稿', toDraft:'转草稿', toPub:'发布',
    edit:'编辑', delete:'删除', newPost:'新建文章',
    filterPub:'已发布', filterDraft:'草稿', filterAll:'全部（含草稿）',
    readEntry:'阅读入口', friends:'友链',
    noPosts:'还没有文章，去管理页写第一篇吧。', noPostsTag:'该标签下暂无文章。',
    signIn:'登录以评论'
},
en:{
    home:'Home',tags:'Tags',archive:'Archive',about:'About',admin:'Admin',data:'Data',
    site:'Stars Ablaze', siteTitle:'My Blog', sub:'A personal blog growing on GitHub Issues',
    posts:'Posts',words:'Words',days:'Days',
    search:'Search titles or body…',min:'min',chars:'words',
    clearTag:'Clear', tagsTitle:'Tags', archiveTitle:'Archive', aboutTitle:'About', nowTitle:'Now', friendsTitle:'Friends',
    fav:'Fav', zen:'Zen', visits:'Visits', visitors:'Visitors',
    adminEntry:'Admin', cmdkHint:'Press ⌘K for Commands',
    articles:'Articles', import:'Import', backup:'Backup', dash:'Dashboard',
    random:'Random', help:'Help', theme:'Theme', term:'Term',
    comments:'Comments', allPosts:'All Posts', zenMode:'Zen Mode',
    published:'Published', draft:'Draft', toDraft:'To Draft', toPub:'Publish',
    edit:'Edit', delete:'Delete', newPost:'New Post',
    filterPub:'Published', filterDraft:'Draft', filterAll:'All (incl. Draft)',
    readEntry:'Read', friends:'Friends',
    noPosts:'No posts yet. Write your first one in admin.', noPostsTag:'No posts under this tag.',
    signIn:'Sign in to comment'
}
};
function getLang(){return LANG;}
function t(k){return (I18N[LANG]&&I18N[LANG][k])||I18N.zh[k]||k;}
function applyLang(){
    document.documentElement.lang=LANG==='en'?'en':'zh-CN';
    // 1. 处理所有带 data-i18n 标签的元素
    $$('[data-i18n]').forEach(function(el){
        var key=el.getAttribute('data-i18n');
        if(I18N[LANG]&&I18N[LANG][key]){el.textContent=I18N[LANG][key];}
    });
    // 2. 切换按钮文字
    var b=$('#langBtn');
    if(b){b.textContent=LANG==='en'?'中':'EN';}
    // 3. 强制修补：命令面板提示（因为它在 footer 里，结构特殊）
    var hint=document.querySelector('.foot-hint');
    if(hint){
        if(LANG==='en'){hint.innerHTML='Press <kbd>⌘K</kbd> for Commands';}
        else{hint.innerHTML='按 <kbd>⌘K</kbd> 呼出命令面板';}
    }
}
(function(){
var b=$('#langBtn');
if(!b){return;}
b.addEventListener('click',function(){
LANG=LANG==='en'?'zh':'en';
lsSet('lang',LANG);
applyLang();
dispatchEvent(new CustomEvent('langchange'));
});
})();
applyLang();
/* ========== Batch D: PWA 注册 ========== */
if('serviceWorker' in navigator&&location.protocol==='https:'){
addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
}
/* ========== 访客投稿：公共判定 ========== */
const PENDING_LABEL='submission';
const GUEST_LABEL='guest';
function isPending(i){return i.labels.some(function(l){return l.name===PENDING_LABEL;});}
function isGuest(i){return i.labels.some(function(l){return l.name===GUEST_LABEL;});}
function penOf(i){var m=(i.body||'').match(/^<!--\s*投稿人[：:]\s*(.+?)\s*-->/m);return m?m[1].trim():'';}
/* ========== 投稿功能中英字典 ========== */
Object.assign(I18N.zh,{
submit:'投稿',submitTitle:'访客投稿',submitSub:'任何人都可以写文章：在本站起草 → 一键跳转 GitHub 确认 → 站长采纳后公开署名发布。',
step1:'起草与实时预览',step2:'GitHub 确认提交',step3:'站长采纳发布',
pen:'笔名',penPh:'访客',tagsOpt:'标签（逗号分隔，可选）',titleLabel:'标题',bodyPh:'用 Markdown 写正文…',
goGithub:'去 GitHub 提交 →',copyAll:'复制全文',downloadMd:'下载 .md',clearDraft:'清空草稿',
doneTitle:'已打开 GitHub 提交页',doneDesc:'在打开的页面检查内容并点击 <b>Submit new issue</b>；站长会在管理页「投稿箱」采纳，采纳后文章出现在首页并署名你的笔名。',backHome:'返回首页',
savedAt:'✓ 已暂存',restoredAt:'已恢复暂存',copied:'全文已复制',copyFail:'复制失败',draftCleared:'草稿已清空',needTitle:'标题不能为空',needBody:'正文不能为空',tooLong:'正文过长：已复制，请在 GitHub 正文框粘贴',guestDefault:'访客',
guestTab:'投稿箱',guestDesc:'访客投稿带 submission 标签，公众不可见；采纳后自动加 guest 标签并公开署名。',guestInit:'初始化投稿标签',
pending:'待审',preview:'预览',approve:'采纳发布',reject:'拒绝',noPending:'暂无待审投稿',approved:'已采纳发布',rejected:'已拒绝',rejectConfirm:'拒绝投稿《{t}》？将关闭该 Issue。',labelsReady:'投稿标签已就绪',loadFail:'加载失败: ',opFail:'操作失败: ',
mdBold:'加粗',mdItalic:'斜体',mdCode:'行内码',mdPre:'代码块',mdLink:'链接',mdQuote:'引用',mdList:'列表'
});
Object.assign(I18N.en,{
submit:'Submit',submitTitle:'Guest Submission',submitSub:'Anyone can write: draft here → confirm on GitHub → publish with your pen name after approval.',
step1:'Draft & live preview',step2:'Confirm on GitHub',step3:'Editor approves',
pen:'Pen name',penPh:'Guest',tagsOpt:'Tags (comma separated, optional)',titleLabel:'Title',bodyPh:'Write in Markdown…',
goGithub:'Submit via GitHub →',copyAll:'Copy all',downloadMd:'Download .md',clearDraft:'Clear draft',
doneTitle:'GitHub submission page opened',doneDesc:'Review and click <b>Submit new issue</b> on the opened page; the editor approves it in the Inbox, then it appears on the home page with your pen name.',backHome:'Back home',
savedAt:'✓ Saved',restoredAt:'Restored draft',copied:'Copied',copyFail:'Copy failed',draftCleared:'Draft cleared',needTitle:'Title required',needBody:'Body required',tooLong:'Body too long: copied — paste it into the GitHub body box',guestDefault:'Guest',
guestTab:'Inbox',guestDesc:'Guest posts carry the submission label and stay hidden; approval adds the guest label and publishes with credit.',guestInit:'Init submission labels',
pending:'Pending',preview:'Preview',approve:'Approve',reject:'Reject',noPending:'No pending submissions',approved:'Approved & published',rejected:'Rejected',rejectConfirm:'Reject "{t}"? The issue will be closed.',labelsReady:'Labels ready',loadFail:'Load failed: ',opFail:'Operation failed: ',
mdBold:'Bold',mdItalic:'Italic',mdCode:'Code',mdPre:'Block',mdLink:'Link',mdQuote:'Quote',mdList:'List'
});
applyLang();
/* ========== 投稿字典兜底合并 + 导航兜底翻译 ========== */
Object.assign(I18N.zh,{
submit:'投稿',submitTitle:'访客投稿',submitSub:'任何人都可以写文章：在本站起草 → 一键跳转 GitHub 确认 → 站长采纳后公开署名发布。',
step1:'起草与实时预览',step2:'GitHub 确认提交',step3:'站长采纳发布',
pen:'笔名',penPh:'访客',tagsOpt:'标签（逗号分隔，可选）',titleLabel:'标题',bodyPh:'用 Markdown 写正文…',
goGithub:'去 GitHub 提交 →',copyAll:'复制全文',downloadMd:'下载 .md',clearDraft:'清空草稿',
doneTitle:'已打开 GitHub 提交页',doneDesc:'在打开的页面检查内容并点击 <b>Submit new issue</b>；站长会在管理页「投稿箱」采纳，采纳后文章出现在首页并署名你的笔名。',backHome:'返回首页',
savedAt:'✓ 已暂存',restoredAt:'已恢复暂存',copied:'全文已复制',copyFail:'复制失败',draftCleared:'草稿已清空',needTitle:'标题不能为空',needBody:'正文不能为空',tooLong:'正文过长：已复制，请在 GitHub 正文框粘贴',guestDefault:'访客',
guestTab:'投稿箱',guestDesc:'访客投稿带 submission 标签，公众不可见；采纳后自动加 guest 标签并公开署名。',guestInit:'初始化投稿标签',
pending:'待审',preview:'预览',approve:'采纳发布',reject:'拒绝',noPending:'暂无待审投稿',approved:'已采纳发布',rejected:'已拒绝',rejectConfirm:'拒绝投稿《{t}》？将关闭该 Issue。',labelsReady:'投稿标签已就绪',loadFail:'加载失败: ',opFail:'操作失败: ',
mdBold:'加粗',mdItalic:'斜体',mdCode:'行内码',mdPre:'代码块',mdLink:'链接',mdQuote:'引用',mdList:'列表'
});
Object.assign(I18N.en,{
submit:'Submit',submitTitle:'Guest Submission',submitSub:'Anyone can write: draft here → confirm on GitHub → publish with your pen name after approval.',
step1:'Draft & live preview',step2:'Confirm on GitHub',step3:'Editor approves',
pen:'Pen name',penPh:'Guest',tagsOpt:'Tags (comma separated, optional)',titleLabel:'Title',bodyPh:'Write in Markdown…',
goGithub:'Submit via GitHub →',copyAll:'Copy all',downloadMd:'Download .md',clearDraft:'Clear draft',
doneTitle:'GitHub submission page opened',doneDesc:'Review and click <b>Submit new issue</b> on the opened page; the editor approves it in the Inbox, then it appears on the home page with your pen name.',backHome:'Back home',
savedAt:'✓ Saved',restoredAt:'Restored draft',copied:'Copied',copyFail:'Copy failed',draftCleared:'Draft cleared',needTitle:'Title required',needBody:'Body required',tooLong:'Body too long: copied — paste it into the GitHub body box',guestDefault:'Guest',
guestTab:'Inbox',guestDesc:'Guest posts carry the submission label and stay hidden; approval adds the guest label and publishes with credit.',guestInit:'Init submission labels',
pending:'Pending',preview:'Preview',approve:'Approve',reject:'Reject',noPending:'No pending submissions',approved:'Approved & published',rejected:'Rejected',rejectConfirm:'Reject "{t}"? The issue will be closed.',labelsReady:'Labels ready',loadFail:'Load failed: ',opFail:'Operation failed: ',
mdBold:'Bold',mdItalic:'Italic',mdCode:'Code',mdPre:'Block',mdLink:'Link',mdQuote:'Quote',mdList:'List'
});
function applyNavLang(){
var NAVMAP={'index.html':'home','index.html#/tags':'tags','index.html#/archive':'archive','index.html#/about':'about','index.html#/submit':'submit','admin.html':'admin','data.html':'data'};
$$('.nav-links a').forEach(function(a){
var k=NAVMAP[a.getAttribute('href')];
if(k){a.textContent=t(k);}
});
var TABMAP={articles:'articles',import:'import',backup:'backup',dash:'dash',guest:'guestTab'};
$$('.admin-tab').forEach(function(b){
var k=TABMAP[b.getAttribute('data-tab')];
if(k){b.textContent=t(k);}
});
}
applyNavLang();
applyLang();
addEventListener('langchange',applyNavLang);
/* ========== 全界面中英收尾 ========== */
Object.assign(I18N.zh,{
importTitle:'批量导入',importDesc:'多选 .md / .txt 文件：文件名作标题、文件内容作正文，限速顺序发布（约 1 秒/篇）。',importPick:'选择文件',importNone:'未选择文件',importStart:'开始导入',
backupTitle:'备份导出',backupDesc:'打包全部文章（含草稿）为 zip：每篇输出 Markdown（带 front-matter）+ JSON（含评论与反应），附 index.json 清单。已删除文章不包含。',backupStart:'生成并下载备份',
dashHeat:'发文热力 · 近一年',dashTop:'反应 Top5',dashNoRx:'暂无反应数据',comments:'评论',reactions:'反应',
metaEmpty:'尚未创建：在管理页新建文章、标签填 {label}（或直接在 GitHub 建带该标签的 Issue），正文 Markdown 即本页内容。',
noFav:'还没有收藏，点卡片右上角 ☆',faved:'已收藏',unfaved:'已取消收藏',connected:'已连接',tokenCleared:'已清除本机 Token',deleted:'已删除',saveFail:'保存失败: ',delConfirm:'确认删除《{t}》？将关闭对应 Issue 且不再展示。',
cmdkArticles:'文章',cmdkActions:'快捷动作'
});
Object.assign(I18N.en,{
importTitle:'Batch Import',importDesc:'Pick .md / .txt files: filename becomes title, content becomes body; rate-limited sequential publishing (~1s each).',importPick:'Choose files',importNone:'No files chosen',importStart:'Start import',
backupTitle:'Backup & Export',backupDesc:'Zip all posts (incl. drafts): each as Markdown (front-matter) + JSON (comments & reactions), plus index.json. Deleted posts excluded.',backupStart:'Generate & download',
dashHeat:'Posting heat · last year',dashTop:'Top 5 reactions',dashNoRx:'No reactions yet',comments:'Comments',reactions:'Reactions',
metaEmpty:'Not created yet: publish a post labeled {label} in admin (or open a GitHub issue with that label); its Markdown body becomes this page.',
noFav:'No bookmarks yet. Tap ☆ on a card.',faved:'Bookmarked',unfaved:'Bookmark removed',connected:'Connected',tokenCleared:'Local token cleared',deleted:'Deleted',saveFail:'Save failed: ',delConfirm:'Delete "{t}"? The issue will be closed and hidden.',
cmdkArticles:'Articles',cmdkActions:'Quick actions'
});
function unit(n,kind){
var en=getLang()==='en';
if(kind==='tag'){return en?(n+' '+(n===1?'tag':'tags')):(n+' 个标签');}
return en?(n+' '+(n===1?'post':'posts')):(n+' 篇');
}
function sweepStatic(){
var pairs=[
['键盘快捷键','Keyboard shortcuts'],['命令面板','Command palette'],['聚焦搜索','Focus search'],['下 / 上一张卡片','Next / previous card'],['打开选中文章','Open selected post'],['切换暗亮主题','Toggle dark / light'],['打开 / 关闭本帮助','Open / close this help'],['关闭所有弹层','Close all overlays'],
['主题自定义','Theme customizer'],['主色色相 (0-360)','Accent hue (0-360)'],['降低饱和度（柔和模式）','Desaturate (soft mode)'],['我的收藏','My bookmarks'],['退出沉浸','Exit zen'],['关闭','Close'],
['批量导入','Batch Import'],['多选 .md / .txt 文件：文件名作标题、文件内容作正文，限速顺序发布（约 1 秒/篇）。','Pick .md / .txt files: filename becomes title, content becomes body; rate-limited sequential publishing (~1s each).'],['选择文件','Choose files'],['未选择文件','No files chosen'],['开始导入','Start import'],['备份导出','Backup & Export'],['打包全部文章（含草稿）为 zip：每篇输出 Markdown（带 front-matter）+ JSON（含评论与反应），附 index.json 清单。已删除文章不包含。','Zip all posts (incl. drafts): each as Markdown (front-matter) + JSON (comments & reactions), plus index.json. Deleted posts excluded.'],['生成并下载备份','Generate & download'],['IP 由投稿页自动记录，仅待审期间存在于 Issue 源码；采纳时自动抹除。','IP is captured on the submit page and lives in the issue source only while pending; it is stripped on approval.']
];
var toEn={},toZh={};
pairs.forEach(function(p){toEn[p[0]]=p[1];toZh[p[1]]=p[0];});
var map=getLang()==='en'?toEn:toZh;
['.help-panel','.custom-inner','.fav-panel','#zenExit','#tab-import','#tab-backup','#tab-guest'].forEach(function(sel){
var root=document.querySelector(sel);
if(!root){return;}
var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
var nodes=[];
while(walker.nextNode()){nodes.push(walker.currentNode);}
nodes.forEach(function(n){
if(n.parentElement&&n.parentElement.closest('.fav-item,a')){return;}
var v=n.nodeValue.trim();
if(map[v]){n.nodeValue=n.nodeValue.replace(v,map[v]);}
});
});
}
sweepStatic();
addEventListener('langchange',sweepStatic);
var impFile=$('#impFile');
if(impFile){
impFile.addEventListener('change',function(){
var nm=$('#impNames');
if(!nm){return;}
var fs=Array.from(impFile.files||[]);
nm.textContent=fs.length?fs.map(function(f){return f.name;}).join(', '):t('importNone');
});
}
addEventListener('langchange',function(){
var nm=$('#impNames');
var f=$('#impFile');
if(nm&&f&&!(f.files||[]).length){nm.textContent=t('importNone');}
});
/* ========== 投稿 IP ========== */
function ipOf(i){var m=(i.body||'').match(/^<!--\s*IP[：:]\s*(.+?)\s*-->/m);return m?m[1].trim():'';}
Object.assign(I18N.zh,{ipNote:'IP 由投稿页自动记录，仅待审期间存在于 Issue 源码；采纳时自动抹除。'});
Object.assign(I18N.en,{ipNote:'IP is captured on the submit page and lives in the issue source only while pending; it is stripped on approval.'});
/* ========== 全站星空 ========== */
(function(){
if(window.__starfield){return;}
window.__starfield=true;
const canvas=$('#starfield');
if(!canvas){return;}
const ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let stars=[];
let w=0,h=0,mx=0,my=0;
function resize(){
w=canvas.width=innerWidth;
h=canvas.height=innerHeight;
stars=[];
const count=Math.min(140,Math.floor((w*h)/12000));
for(let i=0;i<count;i++){
stars.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.2+0.3,a:Math.random()*6.28,s:Math.random()*0.02+0.005});
}
}
function paint(){
ctx.clearRect(0,0,w,h);
if(document.documentElement.dataset.theme!=='dark'){return;}
for(let i=0;i<stars.length;i++){
const s=stars[i];
const alpha=0.25+Math.abs(Math.sin(s.a))*0.75;
ctx.beginPath();
ctx.arc(s.x+mx*18,s.y+my*18,s.r,0,6.283);
ctx.fillStyle='rgba(255,255,255,'+alpha.toFixed(2)+')';
ctx.fill();
}
}
let last=0;
function loop(ts){
if(!document.hidden&&ts-last>33){
last=ts;
for(let i=0;i<stars.length;i++){stars[i].a+=stars[i].s;}
paint();
}
requestAnimationFrame(loop);
}
resize();
addEventListener('resize',function(){resize();paint();});
addEventListener('mousemove',function(e){mx=(e.clientX-w/2)/w;my=(e.clientY-h/2)/h;});
addEventListener('themechange',paint);
if(reduced){paint();}else{requestAnimationFrame(loop);}
})();
/* ========== 发布白名单 ========== */
const PUB_LABEL='published';
function isPublished(i){return i.labels.some(function(l){return l.name===PUB_LABEL;});}
function isUnreviewed(i){return !isPublished(i)&&!isDraft(i)&&!isMeta(i);}
Object.assign(I18N.zh,{filterPending:'待审'});
Object.assign(I18N.en,{filterPending:'Pending'});
applyLang();
applyNavLang();
sweepStatic();
/* ========== slug 永久链接 ========== */
function slugFromBody(b){var m=(b||'').match(/^<!--\s*slug[：:]\s*([A-Za-z0-9][A-Za-z0-9-]{0,60})\s*-->/mi);return m?m[1].toLowerCase():'';}
function slugOf(i){return slugFromBody(i&&i.body);}
/* ========== slug helper 兜底 ========== */
if(typeof slugFromBody!=='function'){
  window.slugFromBody=function(b){var m=(b||'').match(/^<!--\s*slug[：:]\s*([A-Za-z0-9][A-Za-z0-9-]{0,60})\s*-->/mi);return m?m[1].toLowerCase():'';};
}
if(typeof slugOf!=='function'){
  window.slugOf=function(i){return window.slugFromBody(i&&i.body);};
}
/* ========== 图片部署期兜底 ========== */
window.__imgBlobs=window.__imgBlobs||{};
function armImageRetry(root){
  if(!root)return;
  $$('img',root).forEach(function(im){
    if(im.__armed)return;im.__armed=true;
    var src=im.getAttribute('src')||'';
    if(src.indexOf('/assets/img/')<0)return;
    im.addEventListener('error',function(){
      var key=src.split('/assets/img/')[1].split('?')[0];
      var blob=window.__imgBlobs[key];
      if(blob){if(im.src!==blob)im.src=blob;return;}
      var n=+(im.dataset.retry||0);
      if(n>=30)return;
      im.dataset.retry=String(n+1);
      setTimeout(function(){im.src=src+(src.indexOf('?')<0?'?':'&')+'r='+Date.now();},4000);
    });
  });
}
/* ========== 图链拆行修复 ========== */
function normalizeImageMD(s){
  return String(s==null?'':s)
    .replace(/(!?\[[^\]\n]*\])[ \t]*\r?\n[ \t]*\(/g,'$1(')
    .replace(/(!?\[[^\]\n]*\]\()[ \t]*\r?\n[ \t]*/g,'$1')
    .replace(/(!?\[[^\]\n]*\]\([^)\n]*?)[ \t]*\r?\n[ \t]*([^)\n]*\))/g,'$1$2)');
}
/* ========== 首页摘要清洗 ========== */
function excerptOf(b){
  var s=String(b==null?'':b);
  s=s.replace(/<!--[\s\S]*?-->/g,'');
  s=s.replace(/(!?\[[^\]\n]*\])[ \t]*\r?\n[ \t]*\(/g,'$1(');
  s=s.replace(/(!?\[[^\]\n]*\]\()[ \t]*\r?\n[ \t]*/g,'$1');
  s=s.replace(/(!?\[[^\]\n]*\]\([^)\n]*?)[ \t]*\r?\n[ \t]*([^)\n]*\))/g,'$1$2)');
  s=s.replace(/!\[[^\]]*\]\([^)]*\)/g,'');
  s=s.replace(/!\[[^\]]*\]\[[^\]]*\]/g,'');
  s=s.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1');
  s=s.replace(/\[([^\]]*)\]\[[^\]]*\]/g,'$1');
  s=s.replace(/https?:\/\/\S+/g,'');
  s=s.replace(/[#`>*_~|]/g,'');
  s=s.replace(/\s+/g,' ').trim();
  return s.slice(0,110);
}
/* ========== 摘要清洗（兜底定义） ========== */
if(typeof excerptOf!=='function'){
  window.excerptOf=function(b){
    var s=String(b==null?'':b);
    s=s.replace(/<!--[\s\S]*?-->/g,'');
    s=s.replace(/(!?\[[^\]\n]*\])[ \t]*\r?\n[ \t]*\(/g,'$1(');
    s=s.replace(/(!?\[[^\]\n]*\]\()[ \t]*\r?\n[ \t]*/g,'$1');
    s=s.replace(/(!?\[[^\]\n]*\]\([^)\n]*?)[ \t]*\r?\n[ \t]*([^)\n]*\))/g,'$1$2)');
    s=s.replace(/!\[[^\]]*\]\([^)]*\)/g,'');
    s=s.replace(/!\[[^\]]*\]\[[^\]]*\]/g,'');
    s=s.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1');
    s=s.replace(/\[([^\]]*)\]\[[^\]]*\]/g,'$1');
    s=s.replace(/https?:\/\/\S+/g,'');
    s=s.replace(/[#`>*_~|]/g,'');
    s=s.replace(/\s+/g,' ').trim();
    return s.slice(0,110);
  };
}
/* ========== 灯箱：路由切换即关闭 + 滚动锁 ========== */
function closeLightbox(){
  var lb=document.getElementById('lightbox');
  if(lb){lb.hidden=true;}
  document.body.style.overflow='';
}
addEventListener('hashchange',closeLightbox);
function accentL(h){return (h>=40&&h<=100)?32:((h>=180&&h<=260)?40:45);}
/* ========== 品牌色同步：favicon / theme-color 跟随主色 ========== */
(function(){
function accent(){
var v=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
return v||'#C8401A';
}
function brandSync(){
var c=accent();
var meta=document.querySelector('meta[name="theme-color"]');
if(meta){meta.setAttribute('content',c);}
var icon=document.querySelector('link[rel="icon"]');
var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="'+c+'"/><text x="32" y="42" font-size="34" text-anchor="middle" fill="#fff" font-family="serif">墨</text></svg>';
if(icon){icon.setAttribute('href','data:image/svg+xml,'+encodeURIComponent(svg));}
}
brandSync();
addEventListener('themechange',brandSync);
new MutationObserver(brandSync).observe(document.documentElement,{attributes:true,attributeFilter:['style','data-theme']});
})();