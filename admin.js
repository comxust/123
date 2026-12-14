'use strict';
const connectCard=$('#connectCard'),adminRoot=$('#adminRoot'),listBox=$('#list'),editorBox=$('#editor'),
filterSel=$('#filter'),repoInput=$('#repoInput'),tokenInput=$('#tokenInput');
let POSTS=[],editing=null;
/* ========== 运行时兜底 ========== */
function pubOk(p){try{return isPublished(p)&&!isMeta(p);}catch(e){return !isDraft(p)&&!isMeta(p)&&!p.labels.some(function(l){return l.name==='submission';});}}
function unrevOk(p){try{return isUnreviewed(p);}catch(e){return !pubOk(p)&&!isDraft(p)&&!isMeta(p);}}
try{t('site');}catch(e){window.t=function(k){return k;};}
try{stageOf({labels:[]});}catch(e){window.stageOf=function(){return null;};}
try{isGuest({labels:[]});}catch(e){window.isGuest=function(){return false;};}
try{penOf({body:''});}catch(e){window.penOf=function(){return '';};}
function showConnect(){connectCard.hidden=false;adminRoot.hidden=true;}
function showManage(){connectCard.hidden=true;adminRoot.hidden=false;switchTab('articles');loadList();refreshGuestCount();}
repoInput.value=lsGet(LS.repo)||DEFAULT_REPO;
tokenInput.value=getToken();
$('#eye').addEventListener('click',function(){tokenInput.type=tokenInput.type==='password'?'text':'password';});
$('#clearToken').addEventListener('click',function(){lsDel(LS.token);tokenInput.value='';var nm0=$('#impNames');if(nm0){nm0.textContent=t('importNone');}toast(t('tokenCleared'));showConnect();});
$('#saveConnect').addEventListener('click',async function(){
const r=repoInput.value.trim();
if(!/^[^/\s]+\/[^/\s]+$/.test(r)){toast('仓库格式应为 owner/repo','err');return;}
const tk=tokenInput.value.trim();
if(tk){
try{await api('/user',{headers:{Authorization:'Bearer '+tk}});}catch(e){toast('Token 校验失败: '+e.message,'err');return;}
}
try{await api('/repos/'+r);}catch(e){toast('仓库不可访问: '+e.message,'err');return;}
lsSet(LS.repo,r);
if(tk){lsSet(LS.token,tk);}
toast(t('connected'));
showManage();
});
function switchTab(name){
$$('.admin-tab',adminRoot).forEach(function(t){t.classList.toggle('active',t.dataset.tab===name);});
$('#tab-articles').hidden=(name!=='articles');
$('#tab-import').hidden=(name!=='import');
$('#tab-backup').hidden=(name!=='backup');
$('#tab-dash').hidden=(name!=='dash');
$('#tab-guest').hidden=(name!=='guest');
if(name==='dash'){renderDash();}
if(name==='guest'){renderGuest();}
}
$$('.admin-tab',adminRoot).forEach(function(t){t.addEventListener('click',function(){switchTab(t.dataset.tab);});});
$('#newPost').addEventListener('click',function(){openEditor(null);});
filterSel.addEventListener('change',function(){renderList();});
async function loadList(){
listBox.innerHTML='<div class="sk sk-line w60"></div>';
try{POSTS=await fetchPosts(getRepo(),true);}catch(e){POSTS=[];toast('加载失败: '+e.message,'err');}
renderList();
}
function renderList(){
const f=filterSel.value;
let list=POSTS.slice().sort(function(a,b){return new Date(b.created_at)-new Date(a.created_at);});
if(f==='pub'){list=list.filter(isPublished);}
if(f==='draft'){list=list.filter(isDraft);}
if(f==='pending'){list=list.filter(unrevOk);}
listBox.innerHTML=list.length?list.map(rowHTML).join(''):'<div class="empty"><p>'+t('noPosts')+'</p></div>';
}
function rowHTML(p){const d=isDraft(p);const pub=pubOk(p);const st=d?'draft':(pub?'pub':'pending');
return '<div class="panel row-card"><div class="row-main">'+
'<span class="badge '+(st==='pub'?'badge--pub':'badge--draft')+'">'+(st==='draft'?t('draft'):(st==='pub'?t('published'):t('pending')))+'</span>'+
'<h3><a href="index.html#/post/'+p.number+'" target="_blank" rel="noopener">'+esc(p.title)+'</a></h3>'+
'<div class="meta"><span>#'+p.number+'</span><time>'+fmtDate(p.created_at)+'</time><span>💬 '+p.comments+'</span></div></div>'+
'<div class="row-actions"><button class="btn btn--ghost" data-act="edit" data-n="'+p.number+'">✏️ '+t('edit')+'</button>'+
'<button class="btn btn--ghost" data-act="draft" data-n="'+p.number+'">'+(pub?'📥 '+t('toDraft'):'🚀 '+t('toPub'))+'</button>'+
'<button class="btn btn--danger" data-act="del" data-n="'+p.number+'">🗑 '+t('delete')+'</button></div></div>';}
listBox.addEventListener('click',async function(ev){
const b=ev.target.closest('button[data-act]');
if(!b){return;}
const n=+b.dataset.n;
const p=POSTS.find(function(x){return x.number===n;});
if(!p){return;}
if(b.dataset.act==='edit'){openEditor(p);return;}
if(b.dataset.act==='draft'){
const toDraft=!isDraft(p);
let labels=p.labels.map(function(l){return l.name;});
if(toDraft){labels.push('draft');labels=labels.filter(function(x){return x!=='published';});}else{labels=labels.filter(function(x){return x!=='draft';});labels.push('published');}
try{
await api('/repos/'+getRepo()+'/issues/'+n,{method:'PATCH',json:{labels:labels}});
toast(toDraft?t('toDraft'):t('toPub'));
loadList();
}catch(e){toast(t('opFail')+e.message,'err');}
return;
}
if(b.dataset.act==='del'){
if(!confirm(t('delConfirm').replace('{t}',p.title))){return;}
try{
await api('/repos/'+getRepo()+'/issues/'+n,{method:'PATCH',json:{state:'closed'}});
toast(t('deleted'));
loadList();
}catch(e){toast(t('opFail')+e.message,'err');}
}
});
function draftKey(){return 'admin-draft-'+(editing?editing.number:'new');}
function readDraft(){
try{const raw=localStorage.getItem(draftKey());return raw?JSON.parse(raw):null;}catch(e){return null;}
}
function clearDraft(){localStorage.removeItem(draftKey());}
function autosave(){
const data={t:Date.now(),title:$('#eTitle').value,tags:$('#eTags').value,pin:$('#ePin').checked,body:$('#eBody').value,stage:$('#eStage').value,slug:$('#eSlug').value};
localStorage.setItem(draftKey(),JSON.stringify(data));
const d=new Date();
$('#autosave-hint').textContent='✓ 已暂存 '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
}
function updatePreview(){
const box=$('#ePreview');
const src=$('#eBody').value||'';
const raw=window.marked?marked.parse(normalizeImageMD(src)):esc(src);
box.innerHTML=window.DOMPurify?DOMPurify.sanitize(raw,{ADD_ATTR:['target','rel']}):esc(src);
$$('pre code',box).forEach(function(b){if(window.hljs){hljs.highlightElement(b);}});
if(typeof armImageRetry==='function')armImageRetry(box);
}
function applyMd(kind){
const ta=$('#eBody');
const s=ta.selectionStart;
const e=ta.selectionEnd;
const sel=ta.value.slice(s,e);
let ins='';
if(kind==='h2'){ins='\n## '+(sel||'小标题')+'\n';}
else if(kind==='h3'){ins='\n### '+(sel||'小标题')+'\n';}
else if(kind==='bold'){ins='**'+(sel||'加粗文字')+'**';}
else if(kind==='italic'){ins='*'+(sel||'斜体文字')+'*';}
else if(kind==='code'){ins='`'+(sel||'代码')+'`';}
else if(kind==='pre'){ins='\n```\n'+(sel||'代码块')+'\n```\n';}
else if(kind==='link'){ins='['+(sel||'链接文字')+'](https://)';}
else if(kind==='quote'){ins='\n> '+(sel||'引用')+'\n';}
else if(kind==='list'){ins='\n- '+(sel||'列表项')+'\n';}
ta.value=ta.value.slice(0,s)+ins+ta.value.slice(e);
ta.focus();
ta.selectionStart=ta.selectionEnd=s+ins.length;
updatePreview();
autosave();
}
function stageOptions(cur){
let html='<option value="none"'+(cur?'':' selected')+'>未分类</option>';
STAGES.forEach(function(s){
html+='<option value="'+s.id+'"'+((cur&&cur.id===s.id)?' selected':'')+'>'+s.emoji+' '+s.name+'</option>';
});
return html;
}
function openEditor(p){
editing=p;
editorBox.hidden=false;
const tags=p?tagsOf(p).join(', '):'';
const pinned=p?isPinned(p):false;
const saved=readDraft();
const title=saved?saved.title:(p?p.title:'');
const tagsV=saved?saved.tags:tags;
const pin=saved?saved.pin:pinned;
const body=saved?saved.body:(p?p.body:'');
const stageV=saved?saved.stage:(p?stageOf(p):null);
const slugFn=(typeof slugFromBody==='function')?slugFromBody:function(b){var m=(b||'').match(/^<!--\s*slug[：:]\s*([A-Za-z0-9][A-Za-z0-9-]{0,60})\s*-->/mi);return m?m[1].toLowerCase():'';};
const slugV=saved?(saved.slug||''):slugFn(p?p.body:'');
editorBox.innerHTML='<h3>'+(p?t('edit')+'：'+esc(p.title):t('newPost'))+'</h3>'+
'<div class="field"><label for="eTitle">标题</label><input id="eTitle" class="input" value="'+esc(title)+'"></div>'+
'<div class="field"><label for="eSlug">永久链接 slug（留空则用编号）</label><input id="eSlug" class="input" placeholder="如 kamen-rider-order" value="'+esc(slugV)+'"></div>'+
'<div class="field"><label for="eTags">标签（逗号分隔）</label><input id="eTags" class="input" value="'+esc(tagsV)+'"></div>'+
'<div class="field"><label class="check"><input type="checkbox" id="ePin"'+(pin?' checked':'')+'> 置顶（首页大卡展示）</label><span id="autosave-hint" class="autosave-hint"></span></div>'+
'<div class="field"><label for="eStage">生长阶段</label><select id="eStage" class="input">'+stageOptions(stageV)+'</select></div>'+
'<div class="md-toolbar">'+
'<button type="button" data-md="h2">H2</button>'+
'<button type="button" data-md="h3">H3</button>'+
'<button type="button" data-md="bold">加粗</button>'+
'<button type="button" data-md="italic">斜体</button>'+
'<button type="button" data-md="code">行内码</button>'+
'<button type="button" data-md="pre">代码块</button>'+
'<button type="button" data-md="link">链接</button>'+
'<button type="button" data-md="quote">引用</button>'+
'<button type="button" data-md="list">列表</button>'+
'</div>'+
'<div class="editor-split"><textarea id="eBody" class="input input--mono">'+esc(body)+'</textarea><div id="ePreview" class="preview-pane post-body"></div></div>'+
'<div class="img-tip row gap"><button type="button" class="btn btn--ghost" id="eImgBtn">🖼 上传图片</button><input type="file" id="eImgFile" accept="image/*" multiple hidden><span class="muted" id="eImgLog">拖拽 / 粘贴图片到编辑区自动上传入库</span></div>'+
'<div class="row gap"><button class="btn btn--primary" id="ePub">'+t('toPub')+'</button>'+
'<button class="btn btn--ghost" id="eDraft">'+t('draft')+'</button>'+
'<button class="btn btn--ghost" id="eCancel">取消</button></div>';
$$('.md-toolbar button',editorBox).forEach(function(b){b.addEventListener('click',function(){applyMd(b.dataset.md);});});
$('#eBody').addEventListener('input',function(){updatePreview();autosave();});
var slugEl=$('#eSlug');if(slugEl){slugEl.addEventListener('input',autosave);}
$('#eTitle').addEventListener('input',autosave);
$('#eTags').addEventListener('input',autosave);
$('#ePin').addEventListener('change',autosave);
$('#eStage').addEventListener('change',autosave);
$('#eCancel').addEventListener('click',function(){editorBox.hidden=true;editing=null;});
$('#ePub').addEventListener('click',function(){save(false);});
$('#eDraft').addEventListener('click',function(){save(true);});
if(typeof bindImageUpload==='function'){bindImageUpload($('#eBody'),$('#eImgBtn'),$('#eImgFile'),$('#eImgLog')||{textContent:''});}
updatePreview();
if(saved){
const d=new Date(saved.t);
$('#autosave-hint').textContent='已恢复暂存 '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
}
editorBox.scrollIntoView({behavior:'smooth',block:'start'});
}
async function save(asDraft){
const title=$('#eTitle').value.trim();
let bodyTxt=normalizeImageMD($('#eBody').value);
const slugRaw=($('#eSlug').value||'').trim().toLowerCase();
const slugClean=/^[a-z0-9][a-z0-9-]{0,60}$/.test(slugRaw)?slugRaw:'';
bodyTxt=bodyTxt.replace(/^<!--\s*slug[：:][^\n]*-->\n?/gmi,'');
if(slugClean){bodyTxt='<!-- slug: '+slugClean+' -->\n'+bodyTxt;}
if(!title){toast(t('needTitle'),'err');return;}
let labels=$('#eTags').value.split(/[,，\s]+/).filter(Boolean);
if($('#ePin').checked){labels.push('pinned');}
labels=labels.filter(function(x){return !STAGES.some(function(s){return s.id===x;});});
if($('#eStage').value!=='none'){labels.push($('#eStage').value);}
if(asDraft){labels.push('draft');labels=labels.filter(function(x){return x!=='published';});}
else{labels.push('published');labels=labels.filter(function(x){return x!=='draft'&&x!=='submission';});}
if((editing&&isGuest(editing))||/<!--\s*投稿人[：:]/.test(bodyTxt)){if(labels.indexOf('guest')<0){labels.push('guest');}}
if(editing){editing.labels.forEach(function(l){if(l.name.indexOf('meta:')===0&&labels.indexOf(l.name)<0){labels.push(l.name);}});}
labels=Array.from(new Set(labels));
try{
if(editing){
await api('/repos/'+getRepo()+'/issues/'+editing.number,{method:'PATCH',json:{title:title,body:bodyTxt,labels:labels}});
}else{
await api('/repos/'+getRepo()+'/issues',{method:'POST',json:{title:title,body:bodyTxt,labels:labels}});
}
clearDraft();
toast(asDraft?t('draft'):t('published'));
editorBox.hidden=true;
editing=null;
loadList();
}catch(e){toast(t('saveFail')+e.message,'err');}
}
$('#impStart').addEventListener('click',async function(){
const input=$('#impFile');
const files=Array.from(input.files||[]);
if(!files.length){toast('请先选择 .md 文件','err');return;}
const bar=$('#impBar')?$('#impBar'):document.querySelector('#tab-import .progress-bar');
const fill=bar.firstElementChild;
const log=$('#impLog');
log.textContent='';
let ok=0,fail=0;
for(let i=0;i<files.length;i++){
const f=files[i];
fill.style.width=Math.round(i/files.length*100)+'%';
const title=f.name.replace(/\.(md|markdown|txt)$/i,'');
try{
const text=await f.text();
const labels=['published'];
const tgm=text.match(/^<!--\s*tags[：:]\s*(.+?)\s*-->/m);
if(tgm){tgm[1].split(/[,，\s]+/).filter(Boolean).forEach(function(x){if(labels.indexOf(x)<0)labels.push(x);});}
await api('/repos/'+getRepo()+'/issues',{method:'POST',json:{title:title,body:text,labels:labels}});
ok++;
log.textContent+='✓ '+title+'\n';
}catch(e){
fail++;
log.textContent+='✗ '+title+' : '+e.message+'\n';
}
await new Promise(function(r){setTimeout(r,1000);});
}
fill.style.width='100%';
toast('导入完成：成功 '+ok+' / 失败 '+fail);
input.value='';var nm0=$('#impNames');if(nm0){nm0.textContent=t('importNone');}
loadList();
});
$('#bkStart').addEventListener('click',async function(){
if(!window.JSZip){toast('JSZip 未加载，请检查网络','err');return;}
const status=$('#bkStatus');
status.textContent='正在拉取文章与评论…';
try{
const posts=await fetchPosts(getRepo(),true);
const zip=new JSZip();
const index=[];
for(let i=0;i<posts.length;i++){
const p=posts[i];
status.textContent='打包 '+(i+1)+'/'+posts.length+'：'+p.title;
let comments=[];
let reactions=[];
try{comments=await api('/repos/'+getRepo()+'/issues/'+p.number+'/comments?per_page=100');}catch(e){}
try{reactions=await cachedGet('/repos/'+getRepo()+'/issues/'+p.number+'/reactions?per_page=100',300000);}catch(e){}
const slug=String(p.number).padStart(4,'0')+'-'+p.title.replace(/[\\/:*?"<>|\s]+/g,'_').slice(0,40);
const fm='---\ntitle: '+JSON.stringify(p.title)+'\ndate: '+p.created_at+'\nlabels: ['+tagsOf(p).map(function(t){return JSON.stringify(t);}).join(', ')+']\nstate: '+(isDraft(p)?'draft':'published')+'\nnumber: '+p.number+'\n---\n\n';
zip.file('posts/'+slug+'.md',fm+(p.body||''));
zip.file('json/'+slug+'.json',JSON.stringify({issue:p,comments:comments,reactions:reactions},null,2));
index.push({number:p.number,title:p.title,file:slug});
}
zip.file('index.json',JSON.stringify(index,null,2));
const blob=await zip.generateAsync({type:'blob'});
const a=document.createElement('a');
a.href=URL.createObjectURL(blob);
a.download='blog-backup-'+fmtDate(new Date().toISOString())+'.zip';
document.body.appendChild(a);
a.click();
a.remove();
status.textContent='备份完成：共 '+posts.length+' 篇';
toast('备份 zip 已下载');
}catch(e){
status.textContent='备份失败: '+e.message;
toast('备份失败: '+e.message,'err');
}
});
async function renderDash(){
const box=$('#dashBox');
box.innerHTML='<div class="sk sk-line w60"></div>';
let posts;
try{posts=await fetchPosts(getRepo(),true);}catch(e){box.innerHTML='<div class="empty"><p>加载失败: '+esc(e.message)+'</p></div>';return;}
const pub=posts.filter(isPublished);
const drafts=posts.filter(isDraft);
const words=posts.reduce(function(s,p){return s+wordCount(p.body);},0);
const comments=posts.reduce(function(s,p){return s+p.comments;},0);
const rxPerPost=[];
let rxSum=0;
for(let i=0;i<posts.length;i++){
const r=await fetchReactions(getRepo(),posts[i].number);
const sum=Object.keys(r).reduce(function(s,k){return s+r[k];},0);
rxSum+=sum;
rxPerPost.push({p:posts[i],sum:sum});
}
box.innerHTML='<div class="dash-cards">'+
dashCard(pub.length,t('posts'))+dashCard(drafts.length,t('draft'))+dashCard(words.toLocaleString(),t('words'))+dashCard(comments,t('comments'))+dashCard(rxSum,t('reactions'))+
'</div><h3>'+t('dashHeat')+'</h3><div class="heat-wall" id="heatWall"></div><h3>'+t('dashTop')+'</h3>'+top5HTML(rxPerPost);
renderHeat(posts);
}
function dashCard(num,label){return '<div class="dash-card"><div class="dash-num">'+num+'</div><div class="dash-label">'+label+'</div></div>';}
function top5HTML(list){
const top=list.slice().sort(function(a,b){return b.sum-a.sum;}).filter(function(x){return x.sum>0;}).slice(0,5);
if(!top.length){return '<div class="empty"><p>'+t('dashNoRx')+'</p></div>';}
return '<ol class="top5-list">'+top.map(function(x,i){return '<li><span class="top5-rank">'+(i+1)+'</span><a href="index.html#/post/'+x.p.number+'" target="_blank" rel="noopener">'+esc(x.p.title)+'</a><span class="top5-count">'+x.sum+' '+t('reactions')+'</span></li>';}).join('')+'</ol>';
}
function renderHeat(posts){
const wall=$('#heatWall');
if(!wall){return;}
const counts={};
posts.forEach(function(p){const k=fmtDate(p.created_at);counts[k]=(counts[k]||0)+1;});
const today=new Date();
const start=new Date(today);
start.setDate(start.getDate()-364);
start.setDate(start.getDate()-start.getDay());
const days=[];
const cur=new Date(start);
while(cur<=today){days.push(new Date(cur));cur.setDate(cur.getDate()+1);}
let html='';
for(let i=0;i<days.length;i+=7){
html+='<div class="heat-col">';
for(let j=i;j<i+7&&j<days.length;j++){
const k=fmtDate(days[j]);
const c=counts[k]||0;
const lv=c===0?'':(c===1?' heat-l1':(c===2?' heat-l2':(c<5?' heat-l3':' heat-l4')));
html+='<div class="heat-cell'+lv+'" title="'+k+'：'+c+' 篇"></div>';
}
html+='</div>';
}
wall.innerHTML=html;
}
if(getToken()){showManage();}else{showConnect();}
/* ========== 投稿箱 ========== */
async function renderGuest(){
var box=$('#guestList');
box.innerHTML='<div class="sk sk-line w60"></div>';
var posts;
try{posts=await fetchPosts(getRepo(),true);}catch(e){box.innerHTML='<div class="empty"><p>'+t('loadFail')+esc(e.message)+'</p></div>';return;}
var pend=posts.filter(unrevOk);
var gc=$('#guestCount');
if(gc){gc.textContent=String(pend.length);gc.hidden=!pend.length;}
if(!pend.length){box.innerHTML='<div class="empty"><p>'+t('noPending')+'</p></div>';return;}
box.innerHTML=pend.map(function(p){
return '<div class="panel row-card"><div class="row-main"><span class="badge badge--draft">'+t('pending')+'</span><h3>'+esc(p.title)+'</h3><div class="meta"><span>'+esc(penOf(p)||t('guestDefault'))+'</span><span>IP '+esc(ipOf(p)||'-')+'</span><time>'+fmtDate(p.created_at)+'</time><span>'+wordCount(p.body)+' '+t('chars')+'</span></div><div class="guest-preview" id="gp-'+p.number+'" hidden></div></div><div class="row-actions"><button class="btn btn--ghost" data-gact="view" data-n="'+p.number+'">'+t('preview')+'</button><button class="btn btn--primary" data-gact="ok" data-n="'+p.number+'">'+t('approve')+'</button><button class="btn btn--danger" data-gact="no" data-n="'+p.number+'">'+t('reject')+'</button></div></div>';
}).join('');
}
document.addEventListener('click',async function(e){
var b=e.target.closest('button[data-gact]');
if(!b){return;}
var n=+b.getAttribute('data-n');
var act=b.getAttribute('data-gact');
var p=null;
try{var posts=await fetchPosts(getRepo(),true);p=posts.find(function(x){return x.number===n;});}catch(err){toast(t('loadFail')+err.message,'err');return;}
if(!p){return;}
if(act==='view'){
var box=document.getElementById('gp-'+n);
if(box){
if(box.hidden){box.innerHTML='';box.appendChild(renderMD(p.body||''));box.hidden=false;}
else{box.hidden=true;}
}
return;
}
if(act==='ok'){
var labels=p.labels.map(function(l){return l.name;}).filter(function(x){return x!=='submission'&&x!=='draft';});
if(labels.indexOf('published')<0){labels.push('published');}
if(penOf(p)&&labels.indexOf('guest')<0){labels.push('guest');}
var tm=(p.body||'').match(/^<!--\s*标签[：:]\s*(.+?)\s*-->/m);
if(tm){tm[1].split(/[,，\s]+/).filter(Boolean).forEach(function(x){if(labels.indexOf(x)<0){labels.push(x);}});}
try{await api('/repos/'+getRepo()+'/labels',{method:'POST',json:{name:'published',color:'1D76DB'}});}catch(e){}
var cleanBody=(p.body||'').replace(/^<!--\s*IP[：:][\s\S]*?-->\n?/gm,'');
b.disabled=true;
try{
await api('/repos/'+getRepo()+'/issues/'+n,{method:'PATCH',json:{labels:labels,body:cleanBody}});
var row=b.closest('.row-card');if(row){row.style.opacity='.35';row.style.pointerEvents='none';}
toast(t('approved'));
setTimeout(function(){renderGuest();loadList();},400);
setTimeout(function(){renderGuest();loadList();},2000);
}catch(err){b.disabled=false;toast(t('opFail')+err.message,'err');}
return;
}
if(act==='no'){
if(!confirm(t('rejectConfirm').replace('{t}',p.title))){return;}
b.disabled=true;
try{
await api('/repos/'+getRepo()+'/issues/'+n,{method:'PATCH',json:{state:'closed'}});
var row2=b.closest('.row-card');if(row2){row2.style.opacity='.35';row2.style.pointerEvents='none';}
toast(t('rejected'));
setTimeout(function(){renderGuest();loadList();},400);
setTimeout(function(){renderGuest();loadList();},2000);
}catch(err){b.disabled=false;toast(t('opFail')+err.message,'err');}
}
});
var guestInit=$('#guestInit');
if(guestInit){
guestInit.addEventListener('click',async function(){
try{await api('/repos/'+getRepo()+'/labels',{method:'POST',json:{name:'submission',color:'FBCA04',description:'访客投稿待审'}});}catch(e){}
try{await api('/repos/'+getRepo()+'/labels',{method:'POST',json:{name:'guest',color:'0E8A16',description:'访客已采纳文章'}});}catch(e){}
try{await api('/repos/'+getRepo()+'/labels',{method:'POST',json:{name:'published',color:'1D76DB',description:'站长已发布'}});}catch(e){}
toast(t('labelsReady'));
});
}
addEventListener('langchange',function(){
if(!$('#tab-guest').hidden){renderGuest();}
renderList();
});
/* ========== 导航/标签页兜底翻译 ========== */
Object.assign(I18N.zh,{submit:'投稿',guestTab:'投稿箱'});
Object.assign(I18N.en,{submit:'Submit',guestTab:'Inbox'});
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
addEventListener('langchange',applyNavLang);
/* ========== 存量投稿清理（显式按钮） ========== */
(function(){
function label(){return getLang()==='en'?'Sweep legacy submissions':'清理存量投稿（抹除 IP / 补 guest 标签）';}
function addBtn(){
var tab=document.querySelector('#tab-guest');
if(!tab||tab.querySelector('#sweepBtn')){return;}
var b=document.createElement('button');
b.type='button';b.className='btn btn--ghost';b.id='sweepBtn';b.textContent=label();
b.addEventListener('click',async function(){
if(!confirm(getLang()==='en'?'Sweep all posts: strip IP comments and fix guest labels. Continue?':'将遍历全部文章：抹除 IP 注释、补齐 guest/标签。继续？')){return;}
b.disabled=true;var any=false;
try{
var ps=await fetchPosts(getRepo(),true);
for(var i=0;i<ps.length;i++){
var p=ps[i],bdy=p.body||'',changed=false;
var nb=bdy.replace(/^<!--\s*IP[：:][\s\S]*?-->\n?/gm,'');
if(nb!==bdy){changed=true;}
var labels=p.labels.map(function(l){return l.name;});
if(!isGuest(p)&&/<!--\s*投稿人[：:]/.test(nb)){if(labels.indexOf('guest')<0){labels.push('guest');changed=true;}}
if(isGuest(p)||labels.indexOf('guest')>=0){
var tm=bdy.match(/^<!--\s*标签[：:]\s*(.+?)\s*-->/m);
if(tm){tm[1].split(/[,，\s]+/).filter(Boolean).forEach(function(x){if(labels.indexOf(x)<0){labels.push(x);changed=true;}});}
}
if(changed){await api('/repos/'+getRepo()+'/issues/'+p.number,{method:'PATCH',json:{body:nb,labels:labels}});any=true;}
}
toast(any?(getLang()==='en'?'Sweep done':'清理完成'):(getLang()==='en'?'Nothing to sweep':'无需清理'));
if(any){loadList();}
}catch(e){toast(t('opFail')+e.message,'err');}
b.disabled=false;
});
tab.appendChild(b);
}
if(getToken()){addEventListener('load',addBtn);addEventListener('langchange',function(){var b=document.querySelector('#sweepBtn');if(b){b.textContent=label();}});}
})();
/* ========== 投稿计数徽章 ========== */
async function refreshGuestCount(){
var el=$('#guestCount');
if(!el){return;}
try{
var ps=await fetchPosts(getRepo(),true);
var n=ps.filter(unrevOk).length;
el.textContent=String(n);
el.hidden=(n===0);
}catch(e){}
}
setInterval(function(){if(!adminRoot.hidden){refreshGuestCount();}},600000);
/* ========== ipNote 直写 ========== */
Object.assign(I18N.zh,{ipNote:'IP 由投稿页自动记录，仅待审期间存在于 Issue 源码；采纳时自动抹除。'});
Object.assign(I18N.en,{ipNote:'IP is captured on the submit page and lives in the issue source only while pending; it is stripped on approval.'});
function paintIpNote(){
var el=$('#ipNoteLine');
if(el){el.textContent=t('ipNote');}
}
paintIpNote();
addEventListener('langchange',paintIpNote);
/* ===== IMG MODULE START ===== */
const IMG_MAX_BYTES=5*1024*1024;
const SITE_BASE=location.origin+location.pathname.replace(/[^/]*$/,'');
window.__imgBlobs=window.__imgBlobs||{};
function imgExt(file){
  const map={'image/png':'png','image/jpeg':'jpg','image/gif':'gif','image/webp':'webp','image/avif':'avif','image/svg+xml':'svg'};
  if(map[file.type])return map[file.type];
  const m=(file.name||'').match(/\.([a-z0-9]+)$/i);
  return m?m[1].toLowerCase():'png';
}
function fileToBase64(file){
  return new Promise(function(res,rej){
    const r=new FileReader();
    r.onload=function(){res(String(r.result).split(',')[1]||'');};
    r.onerror=function(){rej(new Error('读取文件失败'));};
    r.readAsDataURL(file);
  });
}
function compressImage(file){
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
        cv.toBlob(function(blob){
          URL.revokeObjectURL(url);
          res(blob&&blob.size<file.size?new File([blob],file.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):file);
        },'image/jpeg',0.85);
      }catch(e){URL.revokeObjectURL(url);res(file);}
    };
    im.onerror=function(){URL.revokeObjectURL(url);res(file);};
    im.src=url;
  });
}
function insertAtCursor(ta,text){
  const s=ta.selectionStart||0,e=ta.selectionEnd||0;
  ta.value=normalizeImageMD(ta.value.slice(0,s)+text+ta.value.slice(e));
  ta.focus();
  ta.selectionStart=ta.selectionEnd=s+text.length;
  ta.dispatchEvent(new Event('input'));
}
function probePages(url,key,log){
  var n=0;
  (function tick(){
    n++;
    fetch(url+'?p='+Date.now(),{cache:'no-store'}).then(function(r){
      if(r.ok){log.textContent='✓ Pages 已生效：'+key;return;}
      if(n<30)setTimeout(tick,4000);else log.textContent='⚠ Pages 仍在部署，链接已插入，稍后自动显示';
    }).catch(function(){if(n<30)setTimeout(tick,4000);});
  })();
}
async function uploadOneImage(file,log){
  if(!/^image\//.test(file.type)){toast('仅支持图片文件：'+file.name,'err');return '';}
  if(file.size>IMG_MAX_BYTES){toast('图片超过 5MB：'+file.name,'err');return '';}
  if(!getToken()){toast('请先连接 Token 再上传图片','err');return '';}
  const f=await compressImage(file);
  const key=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+imgExt(f);
  const path='assets/img/'+key;
  log.textContent='⏳ 上传中：'+file.name;
  var res;
  try{
    res=await api('/repos/'+getRepo()+'/contents/'+path,{method:'PUT',json:{message:'assets: upload '+(file.name||key),content:await fileToBase64(f)}});
  }catch(e){log.textContent='✗ '+file.name+'：'+e.message;toast('上传失败：'+e.message,'err');return '';}
  if(!res||!res.content||!res.content.path){log.textContent='✗ 提交未返回文件路径';toast('上传异常：提交未返回路径','err');return '';}
  window.__imgBlobs[key]=URL.createObjectURL(f);
  log.textContent='✓ 已入库 '+(res.commit&&res.commit.sha?res.commit.sha.slice(0,7):'')+'，等待 Pages 部署…';
  probePages(SITE_BASE+path,key,log);
  return SITE_BASE+path;
}
function bindImageUpload(ta,btn,input,log){
  if(!ta||ta.__imgBound)return;
  ta.__imgBound=true;
  let busy=false;
  async function handle(files){
    const list=Array.from(files||[]).filter(function(f){return /^image\//.test(f.type);});
    if(!list.length)return;
    if(busy){toast('上一批图片还在上传，请稍候','err');return;}
    busy=true;if(btn)btn.disabled=true;
    for(const f of list){
      const url=await uploadOneImage(f,log);
      if(url)insertAtCursor(ta,'!['+(f.name||'image').replace(/\.\w+$/,'')+']('+url+')\n');
    }
    busy=false;if(btn)btn.disabled=false;
  }
  if(btn&&input){
    btn.addEventListener('click',function(){input.click();});
    input.addEventListener('change',function(){handle(input.files);input.value='';});
  }
  ta.addEventListener('paste',function(e){
    const items=e.clipboardData&&e.clipboardData.files;
    if(items&&items.length){e.preventDefault();handle(items);}
  });
  ta.addEventListener('dragover',function(e){e.preventDefault();ta.classList.add('img-drop');});
  ta.addEventListener('dragleave',function(){ta.classList.remove('img-drop');});
  ta.addEventListener('drop',function(e){
    if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){
      e.preventDefault();ta.classList.remove('img-drop');handle(e.dataTransfer.files);
    }
  });
}
/* ===== IMG MODULE END ===== */
if(typeof bindImageUpload!=='function'){window.bindImageUpload=function(){toast('图片上传模块缺失：请确认 admin.js 末尾已追加上传模块','err');};}
/* ========== AI 助手（人审：只产草稿，填入编辑器由你发布） ========== */
(function(){
var AI_URL='https://guest-upload.3037039869.workers.dev/ai';
var panel=null,btn=null;
function ensure(){
if(panel)return;
panel=document.createElement('div');panel.className='ai-panel';panel.hidden=true;
panel.innerHTML='<div class="ai-box"><h3>AI 助手 · 草稿</h3>'+
'<div class="field"><label>模式</label><select id="aiMode" class="input"><option value="draft">写全文</option><option value="outline">标题+大纲</option><option value="meta">摘要+标签</option><option value="quote">原文抓取（维基文库·公版）</option></select></div>'+
'<div class="field"><label>选题 / 提示</label><textarea id="aiPrompt" class="input input--mono" rows="3" placeholder="例：假面骑士 Decade 的叙事结构考据"></textarea></div>'+
'<div class="row gap"><button class="btn btn--primary" id="aiGo">生成</button><button class="btn btn--ghost" id="aiFill">填入编辑器</button><button class="btn btn--ghost" id="aiCopy">复制</button><button class="btn btn--ghost" id="aiClose">关闭</button></div>'+
'<pre id="aiOut" class="ai-out"></pre><p class="muted">AI 只产草稿；填入编辑器后仍需你审核并点发布。</p></div>';
document.body.appendChild(panel);
panel.addEventListener('click',function(e){if(e.target===panel){panel.hidden=true;}});
panel.querySelector('#aiClose').addEventListener('click',function(){panel.hidden=true;});
panel.querySelector('#aiGo').addEventListener('click',async function(){
var out=panel.querySelector('#aiOut');out.textContent='生成中…';
var mode=panel.querySelector('#aiMode').value;
var prompt=panel.querySelector('#aiPrompt').value;
if(mode==='quote'){
try{out.textContent=await fetchWikisource(prompt);}catch(e){out.textContent='抓取失败: '+e.message;}
return;
}
try{
var r=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+getToken()},body:JSON.stringify({prompt:prompt,mode:mode})});
var j=await r.json();
out.textContent=r.ok?(j.text||'(空)'):('错误: '+(j.error||r.status)+(j.detail?'\n'+j.detail:''));
}catch(e){out.textContent='网络错误: '+e.message;}
});
panel.querySelector('#aiFill').addEventListener('click',function(){
var txt=panel.querySelector('#aiOut').textContent||'';
if(!txt||txt==='生成中…'){toast('先生成内容','err');return;}
var lines=txt.split('\n');var title='';var body=txt;
if(/^#\s+/.test(lines[0])){title=lines[0].replace(/^#\s+/,'').trim();body=lines.slice(1).join('\n').replace(/^\n+/,'');}
if(typeof openEditor==='function'){openEditor(null);}
var tEl=$('#eTitle'),bEl=$('#eBody');
if(tEl&&title){tEl.value=title;tEl.dispatchEvent(new Event('input'));}
if(bEl){bEl.value=body;bEl.dispatchEvent(new Event('input'));}
panel.hidden=true;toast('已填入编辑器，请审核后再发布');
});
panel.querySelector('#aiCopy').addEventListener('click',function(){
var txt=panel.querySelector('#aiOut').textContent||'';
if(navigator.clipboard){navigator.clipboard.writeText(txt).then(function(){toast('已复制');});}
});
btn=document.createElement('button');btn.type='button';btn.className='btn btn--primary ai-fab';btn.textContent='🤖 AI';
btn.addEventListener('click',function(){if(!getToken()){toast('先连接 Token','err');return;}ensure();panel.hidden=false;});
document.body.appendChild(btn);
var st=document.createElement('style');
st.textContent='.ai-fab{position:fixed;right:18px;bottom:64px;z-index:65}.ai-panel{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.5);display:grid;place-items:center}.ai-panel[hidden]{display:none}.ai-box{width:min(680px,92vw);max-height:86vh;overflow:auto;background:var(--sk-surface,var(--card));border:1px solid var(--sk-line,var(--border));border-radius:16px;padding:20px}.ai-out{white-space:pre-wrap;max-height:40vh;overflow:auto;background:var(--sk-paper,var(--paper));border:1px solid var(--sk-line,var(--border));border-radius:10px;padding:12px;font-family:var(--mono);font-size:13px}';
document.head.appendChild(st);
}
if(getToken()){ensure();}
addEventListener('load',function(){if(getToken()){ensure();}});
})();
/* ========== 原文抓取（维基文库·公版，多候选择优） ========== */
function cleanWikitext(w){
return String(w)
.replace(/<!--[\s\S]*?-->/g,'')
.replace(/<pages[^>]*\/?>/gi,'')
.replace(/<section[^>]*\/?>/gi,'')
.replace(/\{\{[^{}]*\}\}/g,'')
.replace(/\[\[(?:File|Image):[^\]]*\]\]/gi,'')
.replace(/\[\[Category:[^\]]*\]\]/gi,'')
.replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g,'$1')
.replace(/\[\[([^\]]*)\]\]/g,'$1')
.replace(/'''([^']*)'''/g,'$1')
.replace(/''([^']*)''/g,'$1')
.replace(/^=+\s*([^=\n]+?)\s*=+\s*$/gm,'## $1')
.replace(/\n{3,}/g,'\n\n')
.trim();
}
/* ========== 维基文库抓取（含章节目录解析） ========== */
async function parsePage(title){
var api='https://zh.wikisource.org/w/api.php';
var p=await fetch(api+'?action=parse&page='+encodeURIComponent(title)+'&prop=text&variant=zh-hans&format=json&origin=*').then(function(r){return r.json();}).catch(function(){return null;});
if(!p||!p.parse||!p.parse.text){return null;}
return {title:p.parse.title||title,html:p.parse.text['*']||''};
}
function textOf(html){
var doc=new DOMParser().parseFromString(html,'text/html');
doc.querySelectorAll('.mw-editsection,sup.reference,style,script').forEach(function(n){n.remove();});
return (doc.body.textContent||'').replace(/\n{3,}/g,'\n\n').trim();
}
async function grab(title){var pp=await parsePage(title);return pp?textOf(pp.html):'';}
function zh2num(s){
if(/^\d+$/.test(s))return parseInt(s,10);
var D={零:0,一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,两:2};var n=0,sec=0;
for(var i=0;i<s.length;i++){var c=s[i];
if(c==='百'){sec=(sec||1)*100;n+=sec;sec=0;}
else if(c==='千'){sec=(sec||1)*1000;n+=sec;sec=0;}
else if(c==='十'){sec=(sec||1)*10;n+=sec;sec=0;}
else if(D[c]!=null){sec=sec*10+D[c];}}
return n+sec;
}
function chapNum(str){var m=String(str).match(/第([零一二三四五六七八九十百千两\d]+)[回章节卷]/);return m?zh2num(m[1]):-1;}
async function fetchWikisource(q){
var api='https://zh.wikisource.org/w/api.php';
q=String(q||'').trim();
function wrap(title,b2){return '# '+title+'\n\n> 来源：维基文库（公版/自由版权） https://zh.wikisource.org/wiki/'+encodeURIComponent(title)+'\n\n'+b2;}
var direct='';
var mUrl=q.match(/wikisource\.org\/wiki\/([^?#]+)/);
if(mUrl){try{direct=decodeURIComponent(mUrl[1].replace(/_/g,' '));}catch(e){direct=mUrl[1];}}
else if(q.indexOf(' ')<0&&q.length<=60){direct=q;}
if(direct){var t0=await grab(direct);if(t0&&t0.length>=300){return wrap(direct,t0);}}
var badLite=/考證|校勘|詳注|详注|評注|评注|批注/;
var need=chapNum(q);
if(need>0){
var book=q.replace(/第[零一二三四五六七八九十百千两\d]+[回章节卷]/g,'').trim();
var bookTitle='';
var bp=await parsePage(book);
if(bp&&bp.html){bookTitle=bp.title;}
if(!bookTitle){
var cv=await fetch(api+'?action=query&titles='+encodeURIComponent(book)+'&converttitles=1&format=json&origin=*').then(function(r){return r.json();}).catch(function(){return null;});
if(cv&&cv.query&&cv.query.pages){for(var ck in cv.query.pages){if(cv.query.pages[ck].title){bookTitle=cv.query.pages[ck].title;break;}}}
}
if(!bookTitle){
var bs=await fetch(api+'?action=query&list=search&srsearch='+encodeURIComponent(book)+'&srlimit=5&format=json&origin=*').then(function(r){return r.json();});
var bh=(bs&&bs.query&&bs.query.search)||[];
for(var bi=0;bi<bh.length;bi++){if(bh[bi].title.indexOf('/')<0&&!badLite.test(bh[bi].title)){bookTitle=bh[bi].title;break;}}
}
if(bookTitle){
var mp=await parsePage(bookTitle);
if(mp){
var doc=new DOMParser().parseFromString(mp.html,'text/html');
var as=doc.querySelectorAll('a[href^="/wiki/"]');
for(var ai=0;ai<as.length;ai++){
var ht=as[ai].getAttribute('href').slice(6);
try{ht=decodeURIComponent(ht);}catch(e){}
ht=ht.replace(/_/g,' ');
if(ht.indexOf(bookTitle+'/')!==0){continue;}
var cn=chapNum(ht);if(cn<0){cn=chapNum(as[ai].textContent);}
if(cn===need){var ct=await grab(ht);if(ct&&ct.length>=300){return wrap(ht,ct);}}
}
}
}
}
var s=await fetch(api+'?action=query&list=search&srsearch='+encodeURIComponent(q)+'&srlimit=20&format=json&origin=*').then(function(r){return r.json();});
var hits=(s&&s.query&&s.query.search)||[];
if(!hits.length){return '未找到：'+q+'\n（维基文库无此条目；若是在售网文则受版权保护，不会被收录。）';}
var cands=[];
for(var i=0;i<hits.length&&cands.length<6;i++){
var ext=await grab(hits[i].title);
if(ext.length<300){continue;}
cands.push({title:hits[i].title,txt:ext});
}
if(!cands.length){return '命中条目但正文为空（纯扫描页）：\n'+hits.slice(0,8).map(function(h){return '· '+h.title+' https://zh.wikisource.org/wiki/'+encodeURIComponent(h.title);}).join('\n');}
var chapRe=/第[零一二三四五六七八九十百两\d]+[回章节卷]/;
var badRe=/判決|判决|裁定|民事|刑事|行政|公告|條例|条例|辦法|办法|合同|通知|聲明|声明|決議|决议|報告|报告|考證|校勘|詳注|详注|評注|评注|批注|注$|註$|序$|跋$|目錄$|目录$/;
function score(c){var s2=0;
if(chapRe.test(q)){if(c.title.indexOf('/')>=0)s2+=2;if(chapRe.test(c.title))s2+=2;}
else{if(c.title.indexOf('/')<0)s2+=2;}
if(!badRe.test(c.title))s2+=1;
return s2;}
var pick=cands.slice().sort(function(a,b){return score(b)-score(a);})[0];
var body=pick.txt.length>30000?pick.txt.slice(0,30000)+'\n\n……（过长已截断，全文见来源链接）':pick.txt;
return wrap(pick.title,body);
}