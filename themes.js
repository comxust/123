/* ========== 主题舱 v6：自注入样式 + 微尘/极光可见 + 多海报拼接 + 调参合帧 ========== */
(function(){
'use strict';
window.__skinFX=true;window.__starfield=true;
function get(k,d){try{var v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function cl(v,a,b){return Math.max(a,Math.min(b,v));}
var IS_ADMIN=/admin\.html$/.test(location.pathname);
var css=document.createElement('style');css.id='skinCss';
css.textContent='#skinBg,#skinBg2{overflow:hidden}.skinLayer{position:absolute;inset:0;background-size:cover;background-position:center;background-repeat:no-repeat}'
+'#skinAurora{position:fixed;inset:-20%;z-index:-2;pointer-events:none;filter:blur(70px);opacity:.6;background:radial-gradient(38% 46% at 22% 28%,var(--aur1,transparent),transparent 70%),radial-gradient(42% 50% at 78% 62%,var(--aur2,transparent),transparent 72%);animation:auroraShift 26s ease-in-out infinite alternate}'
+'@keyframes auroraShift{from{transform:translate3d(-3%,-2%,0) scale(1)}to{transform:translate3d(4%,3%,0) scale(1.12)}}'
+'@media (prefers-reduced-motion: reduce){#skinAurora{animation:none}}'
+'.tuning #skinBg,.tuning #skinBg2,.tuning #skinAurora{transition:none!important}.tuning #skinAurora{animation-play-state:paused}';
document.head.appendChild(css);
var ACCENTS=[{id:'vermilion',h:12,zh:'朱',en:'Vermilion'},{id:'amber',h:38,zh:'琥珀',en:'Amber'},{id:'moss',h:80,zh:'苔',en:'Moss'},{id:'teal',h:170,zh:'青',en:'Teal'},{id:'blue',h:210,zh:'蓝',en:'Blue'},{id:'violet',h:262,zh:'紫',en:'Violet'},{id:'magenta',h:320,zh:'品红',en:'Magenta'},{id:'rose',h:345,zh:'玫',en:'Rose'}];
var DK={zh:{dock:'主题舱',light:'亮',dark:'暗',system:'跟随系统',rand:'随机',reset:'重置',accent:'强调色',fx:'氛围',sat:'饱和度',lit:'明度偏移',poster:'背景浓度',dim:'背景压暗',dens:'微尘密度',glow:'光晕强度',scan:'扫描线',motion:'动态',urlL:'亮色海报 URLs（每行一个，最多 3 张，留空用渐变）',urlD:'暗色海报 URLs（每行一个，最多 3 张，留空用渐变）',collage:'多张拼接',fit:'单张适配',close:'收起',rail:'切换亮暗',open:'主题舱',fitCover:'cover 铺满裁切',fitContain:'contain 完整留边',fitWidth:'width 满宽滚动',fxNone:'无',fxDust:'微尘',fxAurora:'极光',cAuto:'自动（按张数）',cSingle:'单张',cDuo:'双联 · 左右',cTri:'三联 · 左中右',cStack:'上下双联'},
en:{dock:'Theme Dock',light:'Light',dark:'Dark',system:'System',rand:'Random',reset:'Reset',accent:'Accent',fx:'Ambience',sat:'Saturation',lit:'Lightness',poster:'Backdrop strength',dim:'Backdrop dim',dens:'Dust density',glow:'Glow',scan:'Scanlines',motion:'Motion',urlL:'Light poster URLs (one per line, max 3, empty = gradient)',urlD:'Dark poster URLs (one per line, max 3, empty = gradient)',collage:'Collage',fit:'Single fit',close:'Collapse',rail:'Toggle light/dark',open:'Theme dock',fitCover:'cover crop',fitContain:'contain full',fitWidth:'width scroll',fxNone:'None',fxDust:'Dust',fxAurora:'Aurora',cAuto:'Auto (by count)',cSingle:'Single',cDuo:'Duo · side',cTri:'Trio · side',cStack:'Duo · stacked'}};
var rawU={};try{rawU=JSON.parse(get('skin-urls','{}'))||{};}catch(e){}
function toArr(v){if(Array.isArray(v))return v.filter(Boolean).slice(0,3);if(typeof v==='string'&&v)return [v];return [];}
var urls={light:toArr(rawU.light),dark:toArr(rawU.dark)};
if(!urls.light.length&&!urls.dark.length){Object.keys(rawU).forEach(function(k){var v=rawU[k]||{};if(!urls.light.length)urls.light=toArr(v.light);if(!urls.dark.length)urls.dark=toArr(v.dark);});}
var mq=matchMedia('(prefers-color-scheme: dark)');
var cfg={mode:get('skin-mode','system'),accent:get('skin-accent','teal'),fx:get('skin-fx','dust'),sat:+get('skin-sat','78'),lOff:+get('skin-lit','0'),poster:+get('skin-poster','0.55'),dim:+get('skin-dim','0'),fit:get('skin-fit','cover'),collage:get('skin-collage','auto'),density:+get('skin-density','1'),glow:+get('skin-glow','0.6'),scan:get('skin-scan','0')==='1',motion:get('skin-motion','1')==='1'};
if(['none','dust','aurora'].indexOf(cfg.fx)<0)cfg.fx='dust';
if(!ACCENTS.some(function(a){return a.id===cfg.accent;}))cfg.accent='teal';
var root=document.documentElement;
function resolved(){return cfg.mode==='system'?(mq.matches?'dark':'light'):cfg.mode;}
function el(id,tag){var e=document.getElementById(id);if(!e){e=document.createElement(tag||'div');e.id=id;document.body.appendChild(e);}return e;}
var bg=el('skinBg','div'),bg2=el('skinBg2','div'),aur=el('skinAurora','div'),dim=el('skinDim','div'),scan=el('skinScan','div'),cv=el('starfield','canvas');
var BGCSS='position:fixed;inset:0;z-index:-2;pointer-events:none;transition:opacity .45s ease';
bg.style.cssText=BGCSS;bg2.style.cssText=BGCSS;bg2.style.opacity='0';
dim.style.cssText='position:fixed;inset:0;z-index:-1;pointer-events:none;background:rgba(8,6,12,0)';
scan.style.cssText='position:fixed;inset:0;z-index:40;pointer-events:none;display:none';
cv.style.cssText='position:fixed;inset:0;z-index:-1;pointer-events:none';
var bgFront=bg;
function layersOf(buf){while(buf.children.length<3){var d=document.createElement('div');d.className='skinLayer';buf.appendChild(d);}return buf.children;}
function effPoster(){return IS_ADMIN?cfg.poster*0.25:cfg.poster;}
function effDim(){return IS_ADMIN?cl(cfg.dim+18,0,70):cfg.dim;}
function effDensity(){return IS_ADMIN?cfg.density*0.35:cfg.density;}
function hue(){var a=ACCENTS.filter(function(x){return x.id===cfg.accent;})[0]||ACCENTS[0];return a.h;}
function accent(){return 'hsl('+hue()+', '+cfg.sat+'%, '+cl((resolved()==='dark'?62:42)+cfg.lOff,8,92)+'%)';}
function acc2(){return 'hsl('+((hue()+160)%360)+', '+cfg.sat+'%, '+(resolved()==='dark'?60:40)+'%)';}
function acc3(){return 'hsl('+((hue()+45)%360)+', '+cfg.sat+'%, '+(resolved()==='dark'?62:45)+'%)';}
function neutrals(){var h=hue();
if(resolved()==='dark')return{paper:'hsl('+h+',18%,'+cl(7+cfg.lOff*.3,2,20)+'%)',surface:'hsl('+h+',16%,'+cl(11+cfg.lOff*.3,4,26)+'%)',ink:'hsl('+h+',12%,92%)',muted:'hsl('+h+',8%,64%)',line:'hsl('+h+',14%,20%)'};
return{paper:'hsl('+h+',26%,'+cl(96+cfg.lOff*.2,80,99)+'%)',surface:'hsl('+h+',30%,'+cl(99+cfg.lOff*.1,84,100)+'%)',ink:'hsl('+h+',20%,12%)',muted:'hsl('+h+',10%,40%)',line:'hsl('+h+',18%,86%)'};}
function mesh(){var h=hue(),s=cfg.sat,m=resolved(),N=neutrals();
var a1='hsla('+h+','+s+'%,'+(m==='dark'?58:62)+'%,'+(m==='dark'?.20:.16)+')';
var a2='hsla('+((h+160)%360)+','+s+'%,'+(m==='dark'?52:48)+'%,'+(m==='dark'?.16:.13)+')';
var a3='hsla('+((h+45)%360)+','+s+'%,'+(m==='dark'?56:55)+'%,'+(m==='dark'?.13:.10)+')';
return 'radial-gradient(58% 76% at 14% 8%,'+a1+',transparent 62%),radial-gradient(46% 64% at 86% 18%,'+a2+',transparent 64%),radial-gradient(72% 88% at 50% 104%,'+a3+',transparent 66%),linear-gradient('+N.paper+','+N.paper+')';}
var loadedUrls={},heavyTimer=0;
var LAYOUTS={single:[[0,0,0,0]],duo:[[0,50,0,0],[0,0,0,50]],tri:[[0,66.666,0,0],[0,33.334,0,33.333],[0,0,0,66.666]],stack:[[0,0,50,0],[50,0,0,0]]};
function layoutFor(n){if(n<=1)return 'single';var c=cfg.collage;if(c==='auto')return n===2?'duo':'tri';if(c==='single')return 'single';if(c==='stack')return n===2?'stack':'tri';if(c==='duo')return n===2?'duo':'tri';return n===3?'tri':'duo';}
function paintLayers(buf,list,lay){
var L=layersOf(buf);var rects=LAYOUTS[lay];
var sizeMap={single:(cfg.fit==='contain'?'contain':(cfg.fit==='width'?'100% auto':'cover'))};
for(var i=0;i<3;i++){
var d=L[i];
if(i>=list.length||i>=rects.length){d.style.display='none';continue;}
d.style.display='block';
var r=rects[i];
d.style.inset=r[0]+'% '+r[1]+'% '+r[2]+'% '+r[3]+'%';
d.style.backgroundImage='url("'+list[i]+'")';
d.style.backgroundSize=(lay==='single'?sizeMap.single:'cover');
}}
function applyBg(){
var m=resolved();
var list=urls[m].filter(Boolean);
var pending=null;
for(var i=0;i<list.length;i++){var u=list[i];
if(loadedUrls[u]===undefined){pending=u;break;}}
if(pending){var im=new Image();im.onload=function(){loadedUrls[pending]=1;applyBg();};im.onerror=function(){loadedUrls[pending]=-1;if(typeof toast==='function')toast('海报链接失效：'+pending,'err');applyBg();};im.src=pending;return;}
list=list.filter(function(u){return loadedUrls[u]!== -1;});
var back=(bgFront===bg)?bg2:bg;
if(!list.length){
var L=layersOf(back);for(var k=0;k<3;k++){L[k].style.display=k===0?'block':'none';L[k].style.inset='0';L[k].style.backgroundSize='cover';}
L[0].style.backgroundImage=mesh();
}else{
paintLayers(back,list,layoutFor(list.length));
}
back.style.opacity=String(effPoster());
requestAnimationFrame(function(){back.style.opacity=String(effPoster());bgFront.style.opacity='0';bgFront=back;});
}
var tuneRaf=0;
function queueApplyLive(){if(tuneRaf)return;tuneRaf=requestAnimationFrame(function(){tuneRaf=0;applyLive();});}
function applyLive(){
var N=neutrals();
root.dataset.theme=resolved();
root.style.setProperty('--sk-paper',N.paper);root.style.setProperty('--sk-surface',N.surface);root.style.setProperty('--sk-ink',N.ink);root.style.setProperty('--sk-muted',N.muted);root.style.setProperty('--sk-line',N.line);
root.style.setProperty('--sk-accent2',acc2());root.style.setProperty('--sk-accent3',acc3());
root.style.setProperty('--accent',accent());
root.style.setProperty('--aur1','hsla('+hue()+','+cfg.sat+'%,55%,'+(0.4*cfg.glow*(IS_ADMIN?0.4:1))+')');
root.style.setProperty('--aur2','hsla('+((hue()+160)%360)+','+cfg.sat+'%,50%,'+(0.36*cfg.glow*(IS_ADMIN?0.4:1))+')');
bg.style.opacity=String(effPoster());bg2.style.opacity=String(effPoster());
aur.style.display=(cfg.fx==='aurora')?'block':'none';
aur.style.animationPlayState=(cfg.motion)?'running':'paused';
dim.style.background='rgba(8,6,12,'+(effDim()/100)+')';
scan.style.display=cfg.scan?'block':'none';
scan.style.opacity=resolved()==='dark'?'.18':'.08';
scan.style.background=resolved()==='dark'?'repeating-linear-gradient(0deg,rgba(0,0,0,.5) 0 1px,transparent 1px 3px)':'repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px)';
window.__skinCfg=cfg;
syncUI();
dispatchEvent(new CustomEvent('skinchange',{detail:cfg.accent}));
}
function heavy(){applyBg();buildParticles();paint();}
function scheduleHeavy(){clearTimeout(heavyTimer);heavyTimer=setTimeout(heavy,160);}
function scheduleParticles(){clearTimeout(heavyTimer);heavyTimer=setTimeout(function(){buildParticles();paint();},60);}
function apply(){applyLive();scheduleHeavy();}
var rail=el('skinRail','div');rail.style.cssText='position:fixed;right:10px;top:50%;transform:translateY(-50%);z-index:60;display:flex;flex-direction:column;gap:8px;padding:8px 6px;border-radius:999px;background:var(--sk-surface);border:1px solid var(--sk-line)';
var dock=el('skinDock','div');dock.style.cssText='position:fixed;right:56px;top:50%;transform:translateY(-50%);z-index:61;width:280px;max-height:84vh;overflow:auto;padding:16px;border-radius:16px;background:var(--sk-surface);border:1px solid var(--sk-line);box-shadow:0 24px 70px rgba(0,0,0,.35);display:none';
dock.innerHTML='<h3 data-dk="dock" style="margin:0 0 10px;font-size:1rem">主题舱</h3>'
+'<div class="row gap" style="margin-bottom:12px"><button class="btn btn--ghost" id="skLight" data-dk="light">亮</button><button class="btn btn--ghost" id="skDark" data-dk="dark">暗</button><button class="btn btn--ghost" id="skSys" data-dk="system">跟随系统</button></div>'
+'<div class="field"><label data-dk="accent">强调色</label><div id="skAccents" style="display:flex;gap:6px;flex-wrap:wrap"></div></div>'
+'<div class="field"><label data-dk="fx">氛围</label><select id="skFx" class="input"><option value="none" data-dk="fxNone">无</option><option value="dust" data-dk="fxDust">微尘</option><option value="aurora" data-dk="fxAurora">极光</option></select></div>'
+'<div class="field"><label><span data-dk="sat">饱和度</span> <span id="skSatV"></span></label><input id="skSat" type="range" min="0" max="100" value="78"></div>'
+'<div class="field"><label><span data-dk="lit">明度偏移</span> <span id="skLitV"></span></label><input id="skLit" type="range" min="-12" max="12" value="0"></div>'
+'<div class="field"><label data-dk="urlL">亮色海报 URLs（每行一个，最多 3 张，留空用渐变）</label><textarea id="skUrlL" class="input input--mono" rows="2" placeholder="https://…"></textarea></div>'
+'<div class="field"><label data-dk="urlD">暗色海报 URLs（每行一个，最多 3 张，留空用渐变）</label><textarea id="skUrlD" class="input input--mono" rows="2" placeholder="https://…"></textarea></div>'
+'<div class="field"><label data-dk="collage">多张拼接</label><select id="skCol" class="input"><option value="auto" data-dk="cAuto">自动（按张数）</option><option value="single" data-dk="cSingle">单张</option><option value="duo" data-dk="cDuo">双联 · 左右</option><option value="tri" data-dk="cTri">三联 · 左中右</option><option value="stack" data-dk="cStack">上下双联</option></select></div>'
+'<div class="field"><label data-dk="fit">单张适配</label><select id="skFit" class="input"><option value="cover" data-dk="fitCover">cover 铺满裁切</option><option value="contain" data-dk="fitContain">contain 完整留边</option><option value="width" data-dk="fitWidth">width 满宽滚动</option></select></div>'
+'<div class="field"><label><span data-dk="poster">背景浓度</span> <span id="skPosterV"></span></label><input id="skPoster" type="range" min="0" max="100" value="55"></div>'
+'<div class="field"><label><span data-dk="dim">背景压暗</span> <span id="skDimV"></span></label><input id="skDim" type="range" min="0" max="70" value="0"></div>'
+'<div class="field"><label><span data-dk="dens">微尘密度</span> <span id="skDensV"></span></label><input id="skDens" type="range" min="0" max="150" value="100"></div>'
+'<div class="field"><label><span data-dk="glow">光晕强度</span> <span id="skGlowV"></span></label><input id="skGlow" type="range" min="0" max="100" value="60"></div>'
+'<div class="field"><label class="check"><input type="checkbox" id="skScan"> <span data-dk="scan">扫描线</span></label></div>'
+'<div class="field"><label class="check"><input type="checkbox" id="skMotion"> <span data-dk="motion">动态</span></label></div>'
+'<div class="row gap" style="margin:10px 0"><button class="btn btn--ghost" id="skRand" data-dk="rand">随机</button><button class="btn btn--ghost" id="skReset" data-dk="reset">重置</button></div>'
+'<button class="btn btn--ghost" id="skClose" data-dk="close" style="width:100%">收起</button>';
var accBox=dock.querySelector('#skAccents');
ACCENTS.forEach(function(a){
var b=document.createElement('button');b.type='button';b.dataset.acc=a.id;
b.style.cssText='width:26px;height:26px;border-radius:50%;border:2px solid var(--sk-line);cursor:pointer;background:hsl('+a.h+',78%,52%)';
b.addEventListener('click',function(){cfg.accent=a.id;set('skin-accent',a.id);apply();});
accBox.appendChild(b);
var d=document.createElement('button');d.type='button';d.dataset.railacc=a.id;
d.style.cssText='width:20px;height:20px;border-radius:50%;border:2px solid transparent;cursor:pointer;background:hsl('+a.h+',78%,52%)';
d.addEventListener('click',function(){cfg.accent=a.id;set('skin-accent',a.id);apply();});
if(['vermilion','teal','violet','magenta'].indexOf(a.id)>=0)rail.appendChild(d);
});
var modeBtn=document.createElement('button');modeBtn.type='button';modeBtn.style.cssText='width:22px;height:22px;border-radius:50%;border:1px solid var(--sk-line);cursor:pointer;background:var(--sk-surface);color:var(--sk-ink);font-size:12px;line-height:1';
var __internal=false;
function setMode(m){cfg.mode=m;set('skin-mode',m);__internal=true;applyLive();heavy();dispatchEvent(new CustomEvent('themechange',{detail:resolved()}));__internal=false;}
modeBtn.addEventListener('click',function(){setMode(resolved()==='dark'?'light':'dark');});
rail.appendChild(modeBtn);
var dockBtn=document.createElement('button');dockBtn.type='button';dockBtn.textContent='🎭';dockBtn.style.cssText='width:22px;height:22px;border-radius:50%;border:1px solid var(--sk-line);cursor:pointer;background:var(--sk-surface);font-size:12px;line-height:1';
dockBtn.addEventListener('click',function(){dock.style.display=dock.style.display==='none'?'block':'none';});
rail.appendChild(dockBtn);
function dockLang(){var L=get('lang','zh')==='en'?'en':'zh';var D=DK[L];
dock.querySelectorAll('[data-dk]').forEach(function(e){e.textContent=D[e.dataset.dk];});
accBox.querySelectorAll('button').forEach(function(b){var a=ACCENTS.filter(function(x){return x.id===b.dataset.acc;})[0];if(a)b.title=L==='en'?a.en:a.zh;});
rail.querySelectorAll('[data-railacc]').forEach(function(b){var a=ACCENTS.filter(function(x){return x.id===b.dataset.railacc;})[0];if(a)b.title=L==='en'?a.en:a.zh;});
modeBtn.title=D.rail;dockBtn.title=D.open;}
addEventListener('langchange',dockLang);
function syncUI(){
dock.querySelector('#skLight').classList.toggle('btn--primary',cfg.mode==='light');
dock.querySelector('#skDark').classList.toggle('btn--primary',cfg.mode==='dark');
dock.querySelector('#skSys').classList.toggle('btn--primary',cfg.mode==='system');
accBox.querySelectorAll('button').forEach(function(b){b.style.borderColor=b.dataset.acc===cfg.accent?'var(--sk-ink)':'var(--sk-line)';});
rail.querySelectorAll('[data-railacc]').forEach(function(b){b.style.borderColor=b.dataset.railacc===cfg.accent?'var(--sk-ink)':'transparent';});
dock.querySelector('#skFx').value=cfg.fx;
dock.querySelector('#skSat').value=cfg.sat;dock.querySelector('#skSatV').textContent=cfg.sat+'%';
dock.querySelector('#skLit').value=cfg.lOff;dock.querySelector('#skLitV').textContent=cfg.lOff;
dock.querySelector('#skUrlL').value=urls.light.join('\n');
dock.querySelector('#skUrlD').value=urls.dark.join('\n');
dock.querySelector('#skCol').value=cfg.collage;
dock.querySelector('#skFit').value=cfg.fit;
dock.querySelector('#skPoster').value=Math.round(cfg.poster*100);dock.querySelector('#skPosterV').textContent=Math.round(cfg.poster*100)+'%';
dock.querySelector('#skDim').value=cfg.dim;dock.querySelector('#skDimV').textContent=cfg.dim+'%';
dock.querySelector('#skDens').value=Math.round(cfg.density*100);dock.querySelector('#skDensV').textContent=Math.round(cfg.density*100)+'%';
dock.querySelector('#skGlow').value=Math.round(cfg.glow*100);dock.querySelector('#skGlowV').textContent=Math.round(cfg.glow*100)+'%';
dock.querySelector('#skScan').checked=cfg.scan;dock.querySelector('#skMotion').checked=cfg.motion;
modeBtn.textContent=resolved()==='dark'?'☀':'🌙';
}
function slider(id,key,div,store,live){
var node=dock.querySelector(id);
node.addEventListener('input',function(e){cfg[key]=+e.target.value/div;set(store,String(cfg[key]));queueApplyLive();if(live)scheduleParticles();});
if(!live){node.addEventListener('change',function(){scheduleHeavy();});}
node.addEventListener('pointerdown',function(){document.body.classList.add('tuning');});
}
addEventListener('pointerup',function(){if(document.body.classList.contains('tuning')){document.body.classList.remove('tuning');applyLive();scheduleHeavy();}});
addEventListener('pointercancel',function(){document.body.classList.remove('tuning');});
slider('#skSat','sat',1,'skin-sat',false);
slider('#skLit','lOff',1,'skin-lit',false);
slider('#skPoster','poster',100,'skin-poster',false);
slider('#skDim','dim',1,'skin-dim',true);
slider('#skDens','density',100,'skin-density',true);
slider('#skGlow','glow',100,'skin-glow',true);
dock.querySelector('#skFx').addEventListener('change',function(e){cfg.fx=e.target.value;set('skin-fx',cfg.fx);applyLive();scheduleParticles();});
dock.querySelector('#skCol').addEventListener('change',function(e){cfg.collage=e.target.value;set('skin-collage',cfg.collage);applyBg();});
dock.querySelector('#skFit').addEventListener('change',function(e){cfg.fit=e.target.value;set('skin-fit',cfg.fit);applyBg();});
function setUrl(m,text){urls[m]=text.split(/\s*\n+\s*/).map(function(s){return s.trim();}).filter(Boolean).slice(0,3);set('skin-urls',JSON.stringify(urls));loadedUrls={};scheduleHeavy();}
dock.querySelector('#skUrlL').addEventListener('change',function(e){setUrl('light',e.target.value);});
dock.querySelector('#skUrlD').addEventListener('change',function(e){setUrl('dark',e.target.value);});
dock.querySelector('#skScan').addEventListener('change',function(e){cfg.scan=e.target.checked;set('skin-scan',cfg.scan?'1':'0');applyLive();});
dock.querySelector('#skMotion').addEventListener('change',function(e){cfg.motion=e.target.checked;set('skin-motion',cfg.motion?'1':'0');applyLive();if(cfg.motion)requestAnimationFrame(loop);else paint();});
dock.querySelector('#skLight').addEventListener('click',function(){setMode('light');});
dock.querySelector('#skDark').addEventListener('click',function(){setMode('dark');});
dock.querySelector('#skSys').addEventListener('click',function(){setMode('system');});
dock.querySelector('#skClose').addEventListener('click',function(){dock.style.display='none';});
dock.querySelector('#skReset').addEventListener('click',function(){['skin-mode','skin-accent','skin-fx','skin-sat','skin-lit','skin-poster','skin-dim','skin-fit','skin-collage','skin-density','skin-glow','skin-scan','skin-motion','skin-urls','skin-art'].forEach(function(k){try{localStorage.removeItem(k);}catch(e){}});urls={light:[],dark:[]};cfg={mode:'system',accent:'teal',fx:'dust',sat:78,lOff:0,poster:.55,dim:0,fit:'cover',collage:'auto',density:1,glow:.6,scan:false,motion:true};apply();});
dock.querySelector('#skRand').addEventListener('click',function(){cfg.accent=ACCENTS[Math.floor(Math.random()*ACCENTS.length)].id;cfg.fx=['dust','aurora','none'][Math.floor(Math.random()*3)];set('skin-accent',cfg.accent);set('skin-fx',cfg.fx);apply();});
document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#customToggle')){e.preventDefault();e.stopPropagation();dock.style.display=dock.style.display==='none'?'block':'none';}},true);
addEventListener('themechange',function(e){
if(__internal)return;
if(e.detail&&e.detail!==resolved()){cfg.mode=e.detail;set('skin-mode',cfg.mode);}
applyLive();scheduleHeavy();
});
if(mq.addEventListener){mq.addEventListener('change',function(){if(cfg.mode==='system'){__internal=true;applyLive();heavy();dispatchEvent(new CustomEvent('themechange',{detail:resolved()}));__internal=false;}});}
/* ---- 微尘 ---- */
var ctx=cv.getContext('2d'),W=0,H=0,DPR=Math.min(1.5,devicePixelRatio||1),parts=[],last=0;
function resize(){W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);buildParticles();}
function buildParticles(){parts=[];if(cfg.fx!=='dust')return;var n=Math.min(220,Math.round(Math.min(180,(W*H)/12000)*effDensity()));
for(var i=0;i<n;i++){parts.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.8,a:Math.random()*6.28,s:Math.random()*.015+.005,v:Math.random()*.22+.08});}}
function paint(){
ctx.clearRect(0,0,W,H);
if(cfg.fx!=='dust')return;
var dark=resolved()==='dark';
for(var i=0;i<parts.length;i++){var p=parts[i];
var al=cl((dark?.20:.26)+Math.abs(Math.sin(p.a))*(dark?.30:.24)*(0.4+cfg.glow),0,.75);
ctx.globalAlpha=al;
ctx.fillStyle=(i%9===0)?acc3():(dark?'#FFFFFF':acc2());
ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();}
ctx.globalAlpha=1;
}
function loop(ts){requestAnimationFrame(loop);if(!cfg.motion||document.hidden||cfg.fx!=='dust')return;if(ts&&ts-last<33)return;last=ts||0;
for(var i=0;i<parts.length;i++){var p=parts[i];p.a+=p.s;p.y-=p.v;p.x+=Math.sin(p.a)*.15;if(p.y<-4){p.y=H+4;p.x=Math.random()*W;}}
paint();}
addEventListener('resize',function(){resize();paint();});
resize();dockLang();applyLive();heavy();if(cfg.motion)requestAnimationFrame(loop);
})();