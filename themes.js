/* ========== 主题舱 v8：纸温预设 + 主色晕染 + 用户海报，无内置装饰画 ========== */
(function(){
'use strict';
window.__skinFX=true;window.__starfield=true;
function get(k,d){try{var v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function cl(v,a,b){return Math.max(a,Math.min(b,v));}
var css=document.createElement('style');css.id='skinCss';
css.textContent='#skinBg,#skinBg2{overflow:hidden}.skinLayer{position:absolute;inset:0;background-size:cover;background-position:center;background-repeat:no-repeat}';
document.head.appendChild(css);
var PRESETS={warm:{h:24,ns:26,zh:'暖纸',en:'Warm paper'},cool:{h:212,ns:20,zh:'冷纸',en:'Cool paper'},ink:{h:12,ns:8,zh:'墨',en:'Ink'}};
var SWATCHES=[{h:12,zh:'朱',en:'Vermilion'},{h:38,zh:'琥珀',en:'Amber'},{h:80,zh:'苔',en:'Moss'},{h:170,zh:'青',en:'Teal'},{h:210,zh:'蓝',en:'Blue'},{h:262,zh:'紫',en:'Violet'},{h:320,zh:'品红',en:'Magenta'},{h:345,zh:'玫',en:'Rose'}];
var DK={zh:{dock:'主题舱',light:'亮',dark:'暗',system:'跟随系统',preset:'纸温',rand:'随机',reset:'重置',accent:'强调色',sat:'饱和度',lit:'明度偏移',poster:'背景浓度',dim:'背景压暗',scan:'扫描线',urlL:'亮色海报 URLs（每行一个，最多 3 张，留空用纸面晕染）',urlD:'暗色海报 URLs（每行一个，最多 3 张，留空用纸面晕染）',collage:'多张拼接',fit:'单张适配',close:'收起',rail:'切换亮暗',open:'主题舱',fitCover:'cover 铺满裁切',fitContain:'contain 完整留边',fitWidth:'width 满宽滚动',cAuto:'自动（按张数）',cSingle:'单张',cDuo:'双联 · 左右',cTri:'三联 · 左中右',cStack:'上下双联'},
en:{dock:'Theme Dock',light:'Light',dark:'Dark',system:'System',preset:'Paper',rand:'Random',reset:'Reset',accent:'Accent',sat:'Saturation',lit:'Lightness',poster:'Backdrop strength',dim:'Backdrop dim',scan:'Scanlines',urlL:'Light poster URLs (one per line, max 3, empty = paper tint)',urlD:'Dark poster URLs (one per line, max 3, empty = paper tint)',collage:'Collage',fit:'Single fit',close:'Collapse',rail:'Toggle light/dark',open:'Theme dock',fitCover:'cover crop',fitContain:'contain full',fitWidth:'width scroll',cAuto:'Auto (by count)',cSingle:'Single',cDuo:'Duo · side',cTri:'Trio · side',cStack:'Duo · stacked'}};
var rawU={};try{rawU=JSON.parse(get('skin-urls','{}'))||{};}catch(e){}
function toArr(v){if(Array.isArray(v))return v.filter(Boolean).slice(0,3);if(typeof v==='string'&&v)return [v];return [];}
var urls={light:toArr(rawU.light),dark:toArr(rawU.dark)};
if(!urls.light.length&&!urls.dark.length){Object.keys(rawU).forEach(function(k){var v=rawU[k]||{};if(!urls.light.length)urls.light=toArr(v.light);if(!urls.dark.length)urls.dark=toArr(v.dark);});}
var mq=matchMedia('(prefers-color-scheme: dark)');
var cfg={mode:get('skin-mode','system'),preset:PRESETS[get('skin-preset','ink')]?get('skin-preset','ink'):'ink',hueC:get('skin-huec','')===''?null:+get('skin-huec','0'),sat:+get('skin-sat','72'),lOff:+get('skin-lit','0'),poster:+get('skin-poster','0.6'),dim:+get('skin-dim','0'),fit:get('skin-fit','cover'),collage:get('skin-collage','auto'),scan:get('skin-scan','0')==='1'};
var root=document.documentElement;
function resolved(){return cfg.mode==='system'?(mq.matches?'dark':'light'):cfg.mode;}
function el(id,tag){var e=document.getElementById(id);if(!e){e=document.createElement(tag||'div');e.id=id;document.body.appendChild(e);}return e;}
var bg=el('skinBg','div'),bg2=el('skinBg2','div'),dim=el('skinDim','div'),scan=el('skinScan','div');
var BGCSS='position:fixed;inset:0;z-index:-2;pointer-events:none;transition:opacity .45s ease';
bg.style.cssText=BGCSS;bg2.style.cssText=BGCSS;bg2.style.opacity='0';
dim.style.cssText='position:fixed;inset:0;z-index:-1;pointer-events:none;background:rgba(8,6,12,0)';
scan.style.cssText='position:fixed;inset:0;z-index:40;pointer-events:none;display:none';
var bgFront=bg;
function layersOf(buf){while(buf.children.length<3){var d=document.createElement('div');d.className='skinLayer';buf.appendChild(d);}return buf.children;}
function hue(){return cfg.hueC!=null?cfg.hueC:PRESETS[cfg.preset].h;}
function ns(){return PRESETS[cfg.preset].ns;}
function accent(){return 'hsl('+hue()+', '+cfg.sat+'%, '+cl((resolved()==='dark'?62:42)+cfg.lOff,8,92)+'%)';}
function acc2(){return 'hsl('+((hue()+160)%360)+', '+cfg.sat+'%, '+(resolved()==='dark'?60:40)+'%)';}
function acc3(){return 'hsl('+((hue()+45)%360)+', '+cfg.sat+'%, '+(resolved()==='dark'?62:45)+'%)';}
function neutrals(){var h=hue(),s=ns();
if(resolved()==='dark')return{paper:'hsl('+h+','+s+'%,'+cl(7+cfg.lOff*.3,2,20)+'%)',surface:'hsl('+h+','+Math.max(4,s-4)+'%,'+cl(11+cfg.lOff*.3,4,26)+'%)',ink:'hsl('+h+',10%,92%)',muted:'hsl('+h+',6%,64%)',line:'hsl('+h+','+Math.max(4,s-2)+'%,20%)'};
return{paper:'hsl('+h+','+s+'%,'+cl(96+cfg.lOff*.2,80,99)+'%)',surface:'hsl('+h+','+Math.min(40,s+6)+'%,'+cl(99+cfg.lOff*.1,84,100)+'%)',ink:'hsl('+h+',16%,12%)',muted:'hsl('+h+',8%,40%)',line:'hsl('+h+','+Math.max(6,s-6)+'%,86%)'};}
function tint(){var h=hue(),m=resolved(),N=neutrals();
var a='hsla('+h+','+cfg.sat+'%,'+(m==='dark'?55:65)+'%,'+(m==='dark'?.10:.13)+')';
var b='hsla('+((h+160)%360)+','+cfg.sat+'%,'+(m==='dark'?48:55)+'%,'+(m==='dark'?.07:.09)+')';
return 'radial-gradient(120% 85% at 50% -12%,'+a+',transparent 62%),radial-gradient(90% 70% at 108% 108%,'+b+',transparent 60%),linear-gradient('+N.paper+','+N.paper+')';}
var loadedUrls={},heavyTimer=0;
var LAYOUTS={single:[[0,0,0,0]],duo:[[0,50,0,0],[0,0,0,50]],tri:[[0,66.666,0,0],[0,33.334,0,33.333],[0,0,0,66.666]],stack:[[0,0,50,0],[50,0,0,0]]};
function layoutFor(n){if(n<=1)return 'single';var c=cfg.collage;if(c==='auto')return n===2?'duo':'tri';if(c==='single')return 'single';if(c==='stack')return n===2?'stack':'tri';if(c==='duo')return n===2?'duo':'tri';return n===3?'tri':'duo';}
function paintLayers(buf,list,lay){
var L=layersOf(buf);var rects=LAYOUTS[lay];
for(var i=0;i<3;i++){var d=L[i];
if(i>=list.length||i>=rects.length){d.style.display='none';continue;}
d.style.display='block';var r=rects[i];
d.style.inset=r[0]+'% '+r[1]+'% '+r[2]+'% '+r[3]+'%';
d.style.backgroundImage='url("'+list[i]+'")';
d.style.backgroundSize=(lay==='single'?(cfg.fit==='contain'?'contain':(cfg.fit==='width'?'100% auto':'cover')):'cover');}}
function applyBg(){
var list=urls[resolved()].filter(Boolean);
var pending=null;
for(var i=0;i<list.length;i++){if(loadedUrls[list[i]]===undefined){pending=list[i];break;}}
if(pending){var im=new Image();im.onload=function(){loadedUrls[pending]=1;applyBg();};im.onerror=function(){loadedUrls[pending]=-1;if(typeof toast==='function')toast('海报链接失效：'+pending,'err');applyBg();};im.src=pending;return;}
list=list.filter(function(u){return loadedUrls[u]!== -1;});
var back=(bgFront===bg)?bg2:bg;
var L=layersOf(back);
if(!list.length){for(var k=0;k<3;k++){L[k].style.display=k===0?'block':'none';L[k].style.inset='0';L[k].style.backgroundSize='cover';}
L[0].style.backgroundImage=tint();}
else{paintLayers(back,list,layoutFor(list.length));}
back.style.opacity=String(cfg.poster);
requestAnimationFrame(function(){back.style.opacity=String(cfg.poster);bgFront.style.opacity='0';bgFront=back;});
}
var tuneRaf=0;
function queueApplyLive(){if(tuneRaf)return;tuneRaf=requestAnimationFrame(function(){tuneRaf=0;applyLive();});}
function applyLive(){
var N=neutrals();
root.dataset.theme=resolved();
root.style.setProperty('--sk-paper',N.paper);root.style.setProperty('--sk-surface',N.surface);root.style.setProperty('--sk-ink',N.ink);root.style.setProperty('--sk-muted',N.muted);root.style.setProperty('--sk-line',N.line);
root.style.setProperty('--sk-accent2',acc2());root.style.setProperty('--sk-accent3',acc3());
root.style.setProperty('--accent',accent());
bg.style.opacity=String(cfg.poster);bg2.style.opacity=String(cfg.poster);
dim.style.background='rgba(8,6,12,'+(cfg.dim/100)+')';
scan.style.display=cfg.scan?'block':'none';
scan.style.opacity=resolved()==='dark'?'.18':'.08';
scan.style.background=resolved()==='dark'?'repeating-linear-gradient(0deg,rgba(0,0,0,.5) 0 1px,transparent 1px 3px)':'repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px)';
window.__skinCfg=cfg;
syncUI();
dispatchEvent(new CustomEvent('skinchange',{detail:cfg.preset}));
}
function heavy(){applyBg();}
function scheduleHeavy(){clearTimeout(heavyTimer);heavyTimer=setTimeout(heavy,160);}
function apply(){applyLive();scheduleHeavy();}
var rail=el('skinRail','div');rail.style.cssText='position:fixed;right:10px;top:50%;transform:translateY(-50%);z-index:60;display:flex;flex-direction:column;gap:8px;padding:8px 6px;border-radius:999px;background:var(--sk-surface);border:1px solid var(--sk-line)';
var dock=el('skinDock','div');dock.style.cssText='position:fixed;right:56px;top:50%;transform:translateY(-50%);z-index:61;width:280px;max-height:84vh;overflow:auto;padding:16px;border-radius:16px;background:var(--sk-surface);border:1px solid var(--sk-line);box-shadow:0 24px 70px rgba(0,0,0,.35);display:none';
dock.innerHTML='<h3 data-dk="dock" style="margin:0 0 10px;font-size:1rem">主题舱</h3>'
+'<div class="row gap" style="margin-bottom:12px"><button class="btn btn--ghost" id="skLight" data-dk="light">亮</button><button class="btn btn--ghost" id="skDark" data-dk="dark">暗</button><button class="btn btn--ghost" id="skSys" data-dk="system">跟随系统</button></div>'
+'<div class="field"><label data-dk="preset">纸温</label><div id="skPresets" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px"></div></div>'
+'<div class="field"><label data-dk="accent">强调色</label><div id="skAccents" style="display:flex;gap:6px;flex-wrap:wrap"></div></div>'
+'<div class="field"><label><span data-dk="sat">饱和度</span> <span id="skSatV"></span></label><input id="skSat" type="range" min="0" max="100" value="72"></div>'
+'<div class="field"><label><span data-dk="lit">明度偏移</span> <span id="skLitV"></span></label><input id="skLit" type="range" min="-12" max="12" value="0"></div>'
+'<div class="field"><label data-dk="urlL">亮色海报 URLs（每行一个，最多 3 张，留空用纸面晕染）</label><textarea id="skUrlL" class="input input--mono" rows="2" placeholder="https://…"></textarea></div>'
+'<div class="field"><label data-dk="urlD">暗色海报 URLs（每行一个，最多 3 张，留空用纸面晕染）</label><textarea id="skUrlD" class="input input--mono" rows="2" placeholder="https://…"></textarea></div>'
+'<div class="field"><label data-dk="collage">多张拼接</label><select id="skCol" class="input"><option value="auto" data-dk="cAuto">自动（按张数）</option><option value="single" data-dk="cSingle">单张</option><option value="duo" data-dk="cDuo">双联 · 左右</option><option value="tri" data-dk="cTri">三联 · 左中右</option><option value="stack" data-dk="cStack">上下双联</option></select></div>'
+'<div class="field"><label data-dk="fit">单张适配</label><select id="skFit" class="input"><option value="cover" data-dk="fitCover">cover 铺满裁切</option><option value="contain" data-dk="fitContain">contain 完整留边</option><option value="width" data-dk="fitWidth">width 满宽滚动</option></select></div>'
+'<div class="field"><label><span data-dk="poster">背景浓度</span> <span id="skPosterV"></span></label><input id="skPoster" type="range" min="0" max="100" value="60"></div>'
+'<div class="field"><label><span data-dk="dim">背景压暗</span> <span id="skDimV"></span></label><input id="skDim" type="range" min="0" max="70" value="0"></div>'
+'<div class="field"><label class="check"><input type="checkbox" id="skScan"> <span data-dk="scan">扫描线</span></label></div>'
+'<div class="row gap" style="margin:10px 0"><button class="btn btn--ghost" id="skRand" data-dk="rand">随机</button><button class="btn btn--ghost" id="skReset" data-dk="reset">重置</button></div>'
+'<button class="btn btn--ghost" id="skClose" data-dk="close" style="width:100%">收起</button>';
var preBox=dock.querySelector('#skPresets');
Object.keys(PRESETS).forEach(function(id){
var P=PRESETS[id];
var b=document.createElement('button');b.type='button';b.dataset.pre=id;
b.style.cssText='height:44px;border-radius:10px;border:2px solid var(--sk-line);cursor:pointer;font-size:.78rem;color:hsl('+P.h+',20%,16%);background:linear-gradient(160deg,hsl('+P.h+','+P.ns+'%,97%),hsl('+P.h+','+P.ns+'%,88%))';
b.addEventListener('click',function(){cfg.preset=id;cfg.hueC=null;set('skin-preset',id);localStorage.removeItem('skin-huec');apply();});
preBox.appendChild(b);
});
var accBox=dock.querySelector('#skAccents');
SWATCHES.forEach(function(a){
var b=document.createElement('button');b.type='button';b.dataset.hue=String(a.h);
b.style.cssText='width:24px;height:24px;border-radius:50%;border:2px solid var(--sk-line);cursor:pointer;background:hsl('+a.h+',78%,52%)';
b.addEventListener('click',function(){cfg.hueC=a.h;set('skin-huec',String(a.h));apply();});
accBox.appendChild(b);
var d=document.createElement('button');d.type='button';d.dataset.railhue=String(a.h);
d.style.cssText='width:20px;height:20px;border-radius:50%;border:2px solid transparent;cursor:pointer;background:hsl('+a.h+',78%,52%)';
d.addEventListener('click',function(){cfg.hueC=a.h;set('skin-huec',String(a.h));apply();});
if([12,170,262,320].indexOf(a.h)>=0)rail.appendChild(d);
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
preBox.querySelectorAll('button').forEach(function(b){b.textContent=L==='en'?PRESETS[b.dataset.pre].en:PRESETS[b.dataset.pre].zh;});
accBox.querySelectorAll('button').forEach(function(b){var a=SWATCHES.filter(function(x){return String(x.h)===b.dataset.hue;})[0];if(a)b.title=L==='en'?a.en:a.zh;});
rail.querySelectorAll('[data-railhue]').forEach(function(b){var a=SWATCHES.filter(function(x){return String(x.h)===b.dataset.railhue;})[0];if(a)b.title=L==='en'?a.en:a.zh;});
modeBtn.title=D.rail;dockBtn.title=D.open;}
addEventListener('langchange',dockLang);
function syncUI(){
dock.querySelector('#skLight').classList.toggle('btn--primary',cfg.mode==='light');
dock.querySelector('#skDark').classList.toggle('btn--primary',cfg.mode==='dark');
dock.querySelector('#skSys').classList.toggle('btn--primary',cfg.mode==='system');
preBox.querySelectorAll('button').forEach(function(b){b.style.borderColor=b.dataset.pre===cfg.preset?'var(--sk-ink)':'var(--sk-line)';});
accBox.querySelectorAll('button').forEach(function(b){b.style.borderColor=(cfg.hueC!=null&&+b.dataset.hue===cfg.hueC)?'var(--sk-ink)':'var(--sk-line)';});
rail.querySelectorAll('[data-railhue]').forEach(function(b){b.style.borderColor=(cfg.hueC!=null&&+b.dataset.railhue===cfg.hueC)?'var(--sk-ink)':'transparent';});
dock.querySelector('#skSat').value=cfg.sat;dock.querySelector('#skSatV').textContent=cfg.sat+'%';
dock.querySelector('#skLit').value=cfg.lOff;dock.querySelector('#skLitV').textContent=cfg.lOff;
dock.querySelector('#skUrlL').value=urls.light.join('\n');
dock.querySelector('#skUrlD').value=urls.dark.join('\n');
dock.querySelector('#skCol').value=cfg.collage;
dock.querySelector('#skFit').value=cfg.fit;
dock.querySelector('#skPoster').value=Math.round(cfg.poster*100);dock.querySelector('#skPosterV').textContent=Math.round(cfg.poster*100)+'%';
dock.querySelector('#skDim').value=cfg.dim;dock.querySelector('#skDimV').textContent=cfg.dim+'%';
dock.querySelector('#skScan').checked=cfg.scan;
modeBtn.textContent=resolved()==='dark'?'☀':'🌙';
}
function slider(id,key,div,store){
var node=dock.querySelector(id);
node.addEventListener('input',function(e){cfg[key]=+e.target.value/div;set(store,String(cfg[key]));queueApplyLive();});
node.addEventListener('change',function(){scheduleHeavy();});
node.addEventListener('pointerdown',function(){document.body.classList.add('tuning');});
}
addEventListener('pointerup',function(){if(document.body.classList.contains('tuning')){document.body.classList.remove('tuning');applyLive();scheduleHeavy();}});
addEventListener('pointercancel',function(){document.body.classList.remove('tuning');});
slider('#skSat','sat',1,'skin-sat');
slider('#skLit','lOff',1,'skin-lit');
slider('#skPoster','poster',100,'skin-poster');
slider('#skDim','dim',1,'skin-dim');
dock.querySelector('#skCol').addEventListener('change',function(e){cfg.collage=e.target.value;set('skin-collage',cfg.collage);applyBg();});
dock.querySelector('#skFit').addEventListener('change',function(e){cfg.fit=e.target.value;set('skin-fit',cfg.fit);applyBg();});
function setUrl(m,text){urls[m]=text.split(/\s*\n+\s*/).map(function(s){return s.trim();}).filter(Boolean).slice(0,3);set('skin-urls',JSON.stringify(urls));loadedUrls={};scheduleHeavy();}
dock.querySelector('#skUrlL').addEventListener('change',function(e){setUrl('light',e.target.value);});
dock.querySelector('#skUrlD').addEventListener('change',function(e){setUrl('dark',e.target.value);});
dock.querySelector('#skScan').addEventListener('change',function(e){cfg.scan=e.target.checked;set('skin-scan',cfg.scan?'1':'0');applyLive();});
dock.querySelector('#skLight').addEventListener('click',function(){setMode('light');});
dock.querySelector('#skDark').addEventListener('click',function(){setMode('dark');});
dock.querySelector('#skSys').addEventListener('click',function(){setMode('system');});
dock.querySelector('#skClose').addEventListener('click',function(){dock.style.display='none';});
dock.querySelector('#skReset').addEventListener('click',function(){['skin-mode','skin-preset','skin-huec','skin-sat','skin-lit','skin-poster','skin-dim','skin-fit','skin-collage','skin-scan','skin-urls','skin-fx','skin-art','skin-density','skin-glow','skin-motion'].forEach(function(k){try{localStorage.removeItem(k);}catch(e){}});urls={light:[],dark:[]};cfg={mode:'system',preset:'ink',hueC:null,sat:72,lOff:0,poster:.6,dim:0,fit:'cover',collage:'auto',scan:false};apply();});
dock.querySelector('#skRand').addEventListener('click',function(){var ks=Object.keys(PRESETS);cfg.preset=ks[Math.floor(Math.random()*ks.length)];cfg.hueC=SWATCHES[Math.floor(Math.random()*SWATCHES.length)].h;set('skin-preset',cfg.preset);set('skin-huec',String(cfg.hueC));apply();});
document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#customToggle')){e.preventDefault();e.stopPropagation();dock.style.display=dock.style.display==='none'?'block':'none';}},true);
addEventListener('themechange',function(e){
if(__internal)return;
if(e.detail&&e.detail!==resolved()){cfg.mode=e.detail;set('skin-mode',cfg.mode);}
applyLive();scheduleHeavy();
});
if(mq.addEventListener){mq.addEventListener('change',function(){if(cfg.mode==='system'){__internal=true;applyLive();heavy();dispatchEvent(new CustomEvent('themechange',{detail:resolved()}));__internal=false;}});}
dockLang();applyLive();heavy();
})();