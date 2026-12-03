'use strict';
const connectCard=$('#connectCard'),adminRoot=$('#adminRoot'),listBox=$('#list'),editorBox=$('#editor'),
filterSel=$('#filter'),repoInput=$('#repoInput'),tokenInput=$('#tokenInput');
let POSTS=[],editing=null;
function showConnect(){connectCard.hidden=false;adminRoot.hidden=true;}
function showManage(){connectCard.hidden=true;adminRoot.hidden=false;loadList();}
repoInput.value=lsGet(LS.repo)||DEFAULT_REPO;tokenInput.value=getToken();
$('#eye').addEventListener('click',()=>{tokenInput.type=tokenInput.type==='password'?'text':'password';});
$('#clearToken').addEventListener('click',()=>{lsDel(LS.token);tokenInput.value='';toast('已清除本机 Token');showConnect();});
$('#saveConnect').addEventListener('click',async()=>{
const r=repoInput.value.trim();if(!/^[^/\s]+\/[^/\s]+$/.test(r))return toast('仓库格式应为 owner/repo','err');
const t=tokenInput.value.trim();
if(t){try{await api('/user',{headers:{Authorization:'Bearer '+t}});}catch(e){return toast('Token 校验失败：'+e.message,'err');}}
try{await api('/repos/'+r);}catch(e){return toast('仓库不可访问：'+e.message,'err');}
lsSet(LS.repo,r);if(t)lsSet(LS.token,t);toast('已连接');showManage();});
$('#newPost').addEventListener('click',()=>openEditor(null));
filterSel.addEventListener('change',()=>renderList());
async function loadList(){listBox.innerHTML='<div class="sk sk-line w60"></div>';
try{POSTS=await fetchPosts(getRepo());}catch(e){POSTS=[];toast('加载失败：'+e.message,'err');}
renderList();}
function renderList(){const f=filterSel.value;
let list=POSTS.slice().sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
if(f==='pub')list=list.filter(p=>!isDraft(p));if(f==='draft')list=list.filter(isDraft);
listBox.innerHTML=list.length?list.map(rowHTML).join(''):'<div class="empty"><p>这里还没有文章</p></div>';}
function rowHTML(p){const d=isDraft(p);
return '<div class="panel row-card"><div class="row-main">'+
'<span class="badge '+(d?'badge--draft':'badge--pub')+'">'+(d?'草稿':'已发布')+'</span>'+
'<h3><a href="index.html#/post/'+p.number+'" target="_blank" rel="noopener">'+esc(p.title)+'</a></h3>'+
'<div class="meta"><span>#'+p.number+'</span><time>'+fmtDate(p.created_at)+'</time><span>💬 '+p.comments+'</span></div></div>'+
'<div class="row-actions"><button class="btn btn--ghost" data-act="edit" data-n="'+p.number+'">✏️ 编辑</button>'+
'<button class="btn btn--ghost" data-act="draft" data-n="'+p.number+'">'+(d?'🚀 发布':'📥 转草稿')+'</button>'+
'<button class="btn btn--danger" data-act="del" data-n="'+p.number+'">🗑 删除</button></div></div>';}
listBox.addEventListener('click',async ev=>{const b=ev.target.closest('button[data-act]');if(!b)return;
const n=+b.dataset.n,p=POSTS.find(x=>x.number===n);if(!p)return;
if(b.dataset.act==='edit')return openEditor(p);
if(b.dataset.act==='draft'){const toDraft=!isDraft(p);
let labels=p.labels.map(l=>l.name);labels=toDraft?labels.concat(['draft']):labels.filter(x=>x!=='draft');
try{await api('/repos/'+getRepo()+'/issues/'+n,{method:'PATCH',json:{labels}});toast(toDraft?'已转为草稿':'已发布');loadList();}catch(e){toast('操作失败：'+e.message,'err');}return;}
if(b.dataset.act==='del'){if(!confirm('确认删除《'+p.title+'》？将关闭对应 Issue 且不再展示。'))return;
try{await api('/repos/'+getRepo()+'/issues/'+n,{method:'PATCH',json:{state:'closed'}});toast('已删除');loadList();}catch(e){toast('删除失败：'+e.message,'err');}}});
function openEditor(p){editing=p;editorBox.hidden=false;
const tags=p?tagsOf(p).join(', '):'';const pinned=p?isPinned(p):false;
editorBox.innerHTML='<h3>'+(p?'编辑文章':'新建文章')+'</h3>'+
'<div class="field"><label for="eTitle">标题</label><input id="eTitle" class="input" value="'+esc(p?p.title:'')+'"></div>'+
'<div class="field"><label for="eTags">标签（逗号分隔）</label><input id="eTags" class="input" value="'+esc(tags)+'"></div>'+
'<div class="field"><label class="check"><input type="checkbox" id="ePin"'+(pinned?' checked':'')+'> 置顶（首页大卡展示）</label></div>'+
'<div class="field"><label for="eBody">正文（Markdown）</label><textarea id="eBody" class="input input--mono">'+esc(p?p.body:'')+'</textarea></div>'+
'<div class="row gap"><button class="btn btn--primary" id="ePub">发布</button>'+
'<button class="btn btn--ghost" id="eDraft">存为草稿</button>'+
'<button class="btn btn--ghost" id="eCancel">取消</button></div>';
$('#eCancel').addEventListener('click',()=>{editorBox.hidden=true;editing=null;});
$('#ePub').addEventListener('click',()=>save(false));
$('#eDraft').addEventListener('click',()=>save(true));
editorBox.scrollIntoView({behavior:'smooth',block:'start'});}
async function save(asDraft){const title=$('#eTitle').value.trim(),bodyTxt=$('#eBody').value;
if(!title)return toast('标题不能为空','err');
let labels=$('#eTags').value.split(/[,，\s]+/).filter(Boolean);
if($('#ePin').checked)labels.push('pinned');
if(asDraft)labels.push('draft');
labels=[...new Set(labels)];
try{if(editing){await api('/repos/'+getRepo()+'/issues/'+editing.number,{method:'PATCH',json:{title,body:bodyTxt,labels}});}
else{await api('/repos/'+getRepo()+'/issues',{method:'POST',json:{title,body:bodyTxt,labels}});}
toast(asDraft?'已存为草稿':'已发布');editorBox.hidden=true;editing=null;loadList();}
catch(e){toast('保存失败：'+e.message,'err');}}
if(getToken())showManage();else showConnect();
