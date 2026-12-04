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
dispatchEvent(new CustomEvent('themechange',{detail:r.dataset.theme}));}
sync();b.addEventListener('click',()=>{r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';lsSet(LS.theme,r.dataset.theme);sync();});})();
(function(){const b=$('#burger'),n=$('#nav');if(!b||!n)return;
b.addEventListener('click',()=>{const open=n.classList.toggle('open');b.setAttribute('aria-expanded',String(open));});})();
function toast(msg,type){const w=$('#toasts');if(!w)return;const t=document.createElement('div');
t.className='toast toast--'+(type||'info');t.textContent=msg;w.appendChild(t);
setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),300);},2600);}
async function api(path,opts){opts=opts||{};const h=opts.headers||{};const tk=getToken();
if(tk&&!h.Authorization)h.Authorization='Bearer '+tk;
if(opts.json){h['Content-Type']='application/json';opts.body=JSON.stringify(opts.json);delete opts.json;}
const res=await fetch('https://api.github.com'+path,{method:opts.method,headers:h,body:opts.body});
if(!res.ok){let m='API '+res.status;try{const j=await res.json();m=j.message||m;}catch(e){}
const err=new Error(m);err.status=res.status;throw err;}
return res.status===204?null:res.json();}
async function fetchPosts(repo){const list=await api('/repos/'+repo+'/issues?state=open&per_page=100&sort=created&direction=desc');
return list.filter(i=>!i.pull_request);}
const SYS_LABELS=['draft','pinned'];
const isDraft=i=>i.labels.some(l=>l.name==='draft');
const isPinned=i=>i.labels.some(l=>l.name==='pinned');
const tagsOf=i=>i.labels.map(l=>l.name).filter(n=>SYS_LABELS.indexOf(n)<0&&n.indexOf('meta:')!==0&&!STAGES.some(s=>s.id===n));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function wordCount(t){t=t||'';return (t.match(/[\u4e00-\u9fa5]/g)||[]).length+(t.match(/[a-zA-Z0-9_]+/g)||[]).length}
function readMin(t){return Math.max(1,Math.round(wordCount(t)/400))}
function fmtDate(s){const d=new Date(s);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function renderMD(src){const wrap=document.createElement('div');wrap.className='post-body';
if(window.marked){wrap.innerHTML=marked.parse(src||'');}else{wrap.innerHTML='<pre>'+esc(src||'')+'</pre>';}
$$('pre code',wrap).forEach(b=>{if(window.hljs)hljs.highlightElement(b);
const btn=document.createElement('button');btn.className='code-copy';btn.type='button';btn.textContent='复制';
b.parentElement.appendChild(btn);});
$$('img',wrap).forEach(im=>{im.loading='lazy';im.addEventListener('click',()=>openLightbox(im.src));});
$$('h2,h3',wrap).forEach((h,idx)=>{h.id='sec-'+idx;});
return wrap;}
function openLightbox(src){const lb=$('#lightbox');if(!lb)return;lb.querySelector('img').src=src;lb.hidden=false;}
(function(){const lb=$('#lightbox');if(lb)lb.addEventListener('click',()=>{lb.hidden=true;});})();
const REACT_EMO={'+1':'👍','-1':'👎',laugh:'😄',hooray:'🎉',confused:'😕',heart:'❤️',rocket:'🚀',eyes:'👀'};
async function fetchReactions(repo,n){try{const r=await api('/repos/'+repo+'/issues/'+n+'/reactions?per_page=100');
const m={};r.forEach(x=>{m[x.content]=(m[x.content]||0)+1;});return m;}catch(e){return {};}}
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
{kind:'action',title:'随机文章',sub:'random',act:'random'}];
const filtered=q?actions.filter(a=>(a.title+a.sub).toLowerCase().indexOf(q.toLowerCase())>=0):actions;
CMDK.items=out.concat(filtered);CMDK.selected=CMDK.items.length?0:-1;renderCmdKResults();}
function renderCmdKResults(){const q=CMDK.input.value.trim();
if(!CMDK.items.length){CMDK.results.innerHTML='<div class="cmdk-empty">'+(q?'没有匹配结果':'暂无内容，先发布一篇文章')+'</div>';return;}
let html='',lastKind='';CMDK.items.forEach((it,i)=>{
if(it.kind!==lastKind){lastKind=it.kind;html+='<div class="cmdk-group-title">'+(it.kind==='article'?'文章':'快捷动作')+'</div>';}
html+='<a class="cmdk-item'+(i===CMDK.selected?' selected':'')+'" data-idx="'+i+'" data-href="'+(it.href||'')+'" data-act="'+(it.act||'')+'"><span>'+highlightText(it.title,q)+'</span><span class="sub">'+esc(it.sub)+'</span></a>';});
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
hb.textContent='已闪耀 '+d+'天 '+h+'时 '+m+'分 '+s+'秒';
}catch(e){hb.textContent='';}
}
let firstDate=null;
function render(){
if(!firstDate){hb.textContent='刚刚诞生';return;}
const diff=Date.now()-firstDate.getTime();
const d=Math.floor(diff/864e5);
const h=Math.floor((diff%864e5)/36e5);
const m=Math.floor((diff%36e5)/6e4);
const s=Math.floor((diff%6e4)/1e3);
hb.textContent='已闪耀 '+d+'天 '+h+'时 '+m+'分 '+s+'秒';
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
if(!btn||!panel){return;}
function apply(){
const raw=lsGet(KEY);
if(!raw){return;}
const data=JSON.parse(raw);
document.documentElement.style.setProperty('--accent','hsl('+data.hue+', '+data.sat+'%, 45%)');
document.documentElement.style.setProperty('--accent-rgb',data.hue+', '+data.sat+'%, 45%');
slider.value=data.hue;
val.textContent=data.hue;
sat.checked=data.sat<50;
}
apply();
btn.addEventListener('click',function(){panel.hidden=false;});
$('#customClose').addEventListener('click',function(){panel.hidden=true;});
panel.addEventListener('click',function(e){if(e.target===panel){panel.hidden=true;}});
function save(){
const data={hue:+slider.value,sat:sat.checked?30:70};
lsSet(KEY,JSON.stringify(data));
document.documentElement.style.setProperty('--accent','hsl('+data.hue+', '+data.sat+'%, 45%)');
}
slider.addEventListener('input',function(){val.textContent=slider.value;save();});
sat.addEventListener('change',save);
})();