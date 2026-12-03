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
const l=$('#hljs-light'),d=$('#hljs-dark');if(l)l.disabled=r.dataset.theme==='dark';if(d)d.disabled=r.dataset.theme!=='dark';}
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
const tagsOf=i=>i.labels.map(l=>l.name).filter(n=>SYS_LABELS.indexOf(n)<0);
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