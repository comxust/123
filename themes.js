/* ========== 主题舱 v7：墨 / 柯南 / 迪迦 三预设 + 海报层，无粒子层 ========== */
(function(){
'use strict';
window.__skinFX=true;window.__starfield=true;
function get(k,d){try{var v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function cl(v,a,b){return Math.max(a,Math.min(b,v));}
var css=document.createElement('style');css.id='skinCss';
css.textContent='#skinBg,#skinBg2{overflow:hidden}.skinLayer{position:absolute;inset:0;background-size:cover;background-position:center;background-repeat:no-repeat}';
document.head.appendChild(css);
var PRESETS={mo:{h:12,sat:78,art:'ink',zh:'墨 · 群星',en:'Ink · Stars'},conan:{h:215,sat:72,art:'conan',zh:'柯南',en:'Conan'},tiga:{h:268,sat:66,art:'tiga',zh:'迪迦',en:'Tiga'}};
var SWATCHES=[{h:12,zh:'朱',en:'Vermilion'},{h:38,zh:'琥珀',en:'Amber'},{h:80,zh:'苔',en:'Moss'},{h:170,zh:'青',en:'Teal'},{h:210,zh:'蓝',en:'Blue'},{h:262,zh:'紫',en:'Violet'},{h:320,zh:'品红',en:'Magenta'},{h:345,zh:'玫',en:'Rose'}];
var DK={zh:{dock:'主题舱',light:'亮',dark:'暗',system:'跟随系统',preset:'主题',rand:'随机',reset:'重置',accent:'强调色',sat:'饱和度',lit:'明度偏移',poster:'背景浓度',dim:'背景压暗',scan:'扫描线',urlL:'亮色海报 URLs（每行一个，最多 3 张，留空用主题海报）',urlD:'暗色海报 URLs（每行一个，最多 3 张，留空用主题海报）',collage:'多张拼接',fit:'单张适配',close:'收起',rail:'切换亮暗',open:'主题舱',fitCover:'cover 铺满裁切',fitContain:'contain 完整留边',fitWidth:'width 满宽滚动',cAuto:'自动（按张数）',cSingle:'单张',cDuo:'双联 · 左右',cTri:'三联 · 左中右',cStack:'上下双联'},
en:{dock:'Theme Dock',light:'Light',dark:'Dark',system:'System',preset:'Theme',rand:'Random',reset:'Reset',accent:'Accent',sat:'Saturation',lit:'Lightness',poster:'Backdrop strength',dim:'Backdrop dim',scan:'Scanlines',urlL:'Light poster URLs (one per line, max 3, empty = theme art)',urlD:'Dark poster URLs (one per line, max 3, empty = theme art)',collage:'Collage',fit:'Single fit',close:'Collapse',rail:'Toggle light/dark',open:'Theme dock',fitCover:'cover crop',fitContain:'contain full',fitWidth:'width scroll',cAuto:'Auto (by count)',cSingle:'Single',cDuo:'Duo · side',cTri:'Trio · side',cStack:'Duo · stacked'}};
function poster(art,mode,A,B,C){
var s='';
if(art==='conan'&&mode==='dark'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0E1B33"/><stop offset="100%" stop-color="#080F1E"/></linearGradient></defs><rect width="1600" height="900" fill="url(#sky)"/>'
+'<g fill="#060B16"><rect x="0" y="640" width="180" height="260"/><rect x="200" y="560" width="140" height="340"/><rect x="360" y="680" width="220" height="220"/><rect x="620" y="600" width="160" height="300"/><rect x="820" y="660" width="240" height="240"/><rect x="1100" y="580" width="150" height="320"/><rect x="1290" y="650" width="310" height="250"/></g>'
+'<circle cx="1180" cy="250" r="150" fill="none" stroke="'+A+'" stroke-width="14" opacity=".75"/><rect x="1286" y="356" width="26" height="150" rx="13" transform="rotate(-45 1299 431)" fill="'+A+'" opacity=".75"/>'
+'<circle cx="1130" cy="210" r="34" fill="#FFFFFF" opacity=".9"/><circle cx="1230" cy="210" r="34" fill="#FFFFFF" opacity=".9"/><rect x="1120" y="196" width="52" height="10" rx="5" fill="#0E1B33"/><rect x="1220" y="196" width="52" height="10" rx="5" fill="#0E1B33"/>'
+'<path d="M420 760q60-70 120 0-60 46-120 0Z" fill="'+C+'" opacity=".9"/><circle cx="480" cy="742" r="14" fill="'+A+'"/>'
+'<text x="80" y="180" font-family="Georgia,serif" font-size="88" fill="#FFFFFF" opacity=".07">真実はいつもひとつ</text></svg>';
}else if(art==='conan'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="#F2F5FA"/>'
+'<g stroke="#0E1B33" stroke-opacity=".08"><path d="M0 220h1600M0 440h1600M0 660h1600M320 0v900M720 0v900M1120 0v900"/></g>'
+'<circle cx="1180" cy="250" r="150" fill="none" stroke="#0E1B33" stroke-width="14" opacity=".5"/><rect x="1286" y="356" width="26" height="150" rx="13" transform="rotate(-45 1299 431)" fill="#0E1B33" opacity=".5"/>'
+'<circle cx="1130" cy="210" r="34" fill="#FFFFFF" stroke="#0E1B33" stroke-width="6"/><circle cx="1230" cy="210" r="34" fill="#FFFFFF" stroke="#0E1B33" stroke-width="6"/><rect x="1120" y="196" width="52" height="10" rx="5" fill="'+A+'"/><rect x="1220" y="196" width="52" height="10" rx="5" fill="'+A+'"/>'
+'<path d="M420 760q60-70 120 0-60 46-120 0Z" fill="'+C+'" opacity=".95"/><circle cx="480" cy="742" r="14" fill="'+A+'"/>'
+'<text x="80" y="180" font-family="Georgia,serif" font-size="88" fill="#0E1B33" opacity=".06">真実はいつもひとつ</text></svg>';
}else if(art==='tiga'&&mode==='dark'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="col" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="'+C+'" stop-opacity="0"/><stop offset="50%" stop-color="'+C+'" stop-opacity=".55"/><stop offset="100%" stop-color="'+C+'" stop-opacity="0"/></linearGradient><radialGradient id="g" cx="50%" cy="80%" r="70%"><stop offset="0%" stop-color="'+B+'" stop-opacity=".4"/><stop offset="70%" stop-color="#17092B" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="#17092B"/><rect width="1600" height="900" fill="url(#g)"/>'
+'<rect x="760" y="0" width="80" height="900" fill="url(#col)"/><rect x="560" y="0" width="26" height="900" fill="url(#col)" opacity=".6"/><rect x="1014" y="0" width="26" height="900" fill="url(#col)" opacity=".6"/>'
+'<path d="M800 620 1040 860 560 860Z" fill="'+C+'" opacity=".35"/><path d="M800 620 920 860 680 860Z" fill="'+C+'" opacity=".5"/>'
+'<path d="M800 180 838 260 800 340 762 260Z" fill="'+C+'"/><ellipse cx="742" cy="300" rx="34" ry="16" fill="'+A+'"/><ellipse cx="858" cy="300" rx="34" ry="16" fill="'+A+'"/>'
+'<g fill="#FFFFFF" opacity=".7"><circle cx="220" cy="160" r="2"/><circle cx="460" cy="90" r="1.5"/><circle cx="1300" cy="140" r="2"/><circle cx="1440" cy="320" r="1.5"/><circle cx="300" cy="380" r="1.5"/></g></svg>';
}else if(art==='tiga'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="#F6EFE3"/>'
+'<circle cx="1240" cy="200" r="110" fill="'+C+'" opacity=".5"/><g stroke="'+C+'" stroke-opacity=".5" stroke-width="6"><path d="M1240 40v-0M1240 60V20M1080 200h-40M1400 200h40M1120 80l-28-28M1360 80l28-28"/></g>'
+'<path d="M800 560 1080 860 520 860Z" fill="none" stroke="'+C+'" stroke-width="10" opacity=".7"/><path d="M800 640 960 860 640 860Z" fill="'+C+'" opacity=".35"/>'
+'<path d="M800 160 838 240 800 320 762 240Z" fill="'+B+'"/><ellipse cx="742" cy="280" rx="34" ry="16" fill="'+A+'"/><ellipse cx="858" cy="280" rx="34" ry="16" fill="'+A+'"/>'
+'<text x="80" y="820" font-family="Georgia,serif" font-size="96" fill="#3B2A12" opacity=".06">ULTRAMAN TIGA</text></svg>';
}else if(mode==='dark'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx="78%" cy="18%" r="60%"><stop offset="0%" stop-color="'+A+'" stop-opacity=".28"/><stop offset="70%" stop-color="#120D18" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="#120D18"/><rect width="1600" height="900" fill="url(#g)"/><circle cx="1240" cy="160" r="86" fill="'+A+'" opacity=".85"/><circle cx="1210" cy="140" r="86" fill="#120D18"/><g fill="#EFE9E2"><circle cx="200" cy="140" r="2"/><circle cx="420" cy="90" r="1.5"/><circle cx="640" cy="200" r="2"/><circle cx="900" cy="120" r="1.5"/><circle cx="1100" cy="320" r="2"/><circle cx="300" cy="360" r="1.5"/><circle cx="760" cy="420" r="2"/><circle cx="1400" cy="420" r="1.5"/></g><path d="M0 760q300-120 560-40t520-60 520 30v210H0Z" fill="#1B1424"/><path d="M0 820q400-90 760-30t840-40v150H0Z" fill="#241A38"/><rect x="120" y="620" width="86" height="86" rx="14" fill="'+A+'" opacity=".9"/><text x="163" y="682" font-size="52" text-anchor="middle" fill="#F7F4EE" font-family="serif">墨</text></svg>';
}else{
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="#F7F4EE"/><path d="M0 700q320-140 600-50t540-70 460 40v280H0Z" fill="#EFE7D8"/><path d="M0 780q420-100 780-40t820-50v210H0Z" fill="#E4DCCC"/><g fill="'+A+'" opacity=".18"><circle cx="240" cy="160" r="3"/><circle cx="520" cy="110" r="2"/><circle cx="820" cy="220" r="3"/><circle cx="1180" cy="140" r="2"/><circle cx="1420" cy="300" r="3"/></g><rect x="1250" y="120" width="96" height="96" rx="16" fill="'+A+'" opacity=".9"/><text x="1298" y="188" font-size="58" text-anchor="middle" fill="#F7F4EE" font-family="serif">墨</text><path d="M120 260q180-60 360 0" stroke="#221A16" stroke-opacity=".12" stroke-width="6" fill="none"/></svg>';
}
return 'data:image/svg+xml,'+encodeURIComponent(s);
}
var rawU={};try{rawU=JSON.parse(get('skin-urls','{}'))||{};}catch(e){}
function toArr(v){if(Array.isArray(v))return v.filter(Boolean).slice(0,3);if(typeof v==='string'&&v)return [v];return [];}
var urls={light:toArr(rawU.light),dark:toArr(rawU.dark)};
if(!urls.light.length&&!urls.dark.length){Object.keys(rawU).forEach(function(k){var v=rawU[k]||{};if(!urls.light.length)urls.light=toArr(v.light);if(!urls.dark.length)urls.dark=toArr(v.dark);});}
var mq=matchMedia('(prefers-color-scheme: dark)');
var cfg={mode:get('skin-mode','system'),preset:get('skin-preset','mo'),hueC:get('skin-huec','')===''?null:+get('skin-huec','0'),sat:+get('skin-sat','78'),lOff:+get('skin-lit','0'),poster:+get('skin-poster','0.55'),dim:+get('skin-dim','0'),fit:get('skin-fit','cover'),collage:get('skin-collage','auto'),scan:get('skin-scan','0')==='1'};
if(!PRESETS[cfg.preset])cfg.preset='mo';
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
function accent(){return 'hsl('+hue()+', '+cfg.sat+'%, '+cl((resolved()==='dark'?62:42)+cfg.lOff,8,92)+'%)';}
function acc2(){return 'hsl('+((hue()+160)%360)+', '+cfg.sat+'%, '+(resolved()==='dark'?60:40)+'%)';}
function acc3(){return 'hsl('+((hue()+45)%360)+', '+cfg.sat+'%, '+(resolved()==='dark'?62:45)+'%)';}
function neutrals(){var h=hue();
if(resolved()==='dark')return{paper:'hsl('+h+',18%,'+cl(7+cfg.lOff*.3,2,20)+'%)',surface:'hsl('+h+',16%,'+cl(11+cfg.lOff*.3,4,26)+'%)',ink:'hsl('+h+',12%,92%)',muted:'hsl('+h+',8%,64%)',line:'hsl('+h+',14%,20%)'};
return{paper:'hsl('+h+',26%,'+cl(96+cfg.lOff*.2,80,99)+'%)',surface:'hsl('+h+',30%,'+cl(99+cfg.lOff*.1,84,100)+'%)',ink:'hsl('+h+',20%,12%)',muted:'hsl('+h+',10%,40%)',line:'hsl('+h+',18%,86%)'};}
var posterCache={},loadedUrls={},heavyTimer=0;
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
function themeArt(){var m=resolved();var key=PRESETS[cfg.preset].art+'|'+m+'|'+hue()+'|'+cfg.sat+'|'+cfg.lOff;
if(!posterCache[key]){posterCache[key]=poster(PRESETS[cfg.preset].art,m,accent(),acc2(),acc3());}
return posterCache[key];}
function applyBg(){
var list=urls[resolved()].filter(Boolean);
var pending=null;
for(var i=0;i<list.length;i++){if(loadedUrls[list[i]]===undefined){pending=list[i];break;}}
if(pending){var im=new Image();im.onload=function(){loadedUrls[pending]=1;applyBg();};im.onerror=function(){loadedUrls[pending]=-1;if(typeof toast==='function')toast('海报链接失效：'+pending,'err');applyBg();};im.src=pending;return;}
list=list.filter(function(u){return loadedUrls[u]!== -1;});
var back=(bgFront===bg)?bg2:bg;
if(!list.length){var L=layersOf(back);for(var k=0;k<3;k++){L[k].style.display=k===0?'block':'none';L[k].style.inset='0';L[k].style.backgroundSize='cover';}
L[0].style.backgroundImage=themeArt();}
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
function heavy(){posterCache={};applyBg();}
function scheduleHeavy(){clearTimeout(heavyTimer);heavyTimer=setTimeout(heavy,160);}
function apply(){applyLive();scheduleHeavy();}
var rail=el('skinRail','div');rail.style.cssText='position:fixed;right:10px;top:50%;transform:translateY(-50%);z-index:60;display:flex;flex-direction:column;gap:8px;padding:8px 6px;border-radius:999px;background:var(--sk-surface);border:1px solid var(--sk-line)';
var dock=el('skinDock','div');dock.style.cssText='position:fixed;right:56px;top:50%;transform:translateY(-50%);z-index:61;width:280px;max-height:84vh;overflow:auto;padding:16px;border-radius:16px;background:var(--sk-surface);border:1px solid var(--sk-line);box-shadow:0 24px 70px rgba(0,0,0,.35);display:none';
dock.innerHTML='<h3 data-dk="dock" style="margin:0 0 10px;font-size:1rem">主题舱</h3>'
+'<div class="row gap" style="margin-bottom:12px"><button class="btn btn--ghost" id="skLight" data-dk="light">亮</button><button class="btn btn--ghost" id="skDark" data-dk="dark">暗</button><button class="btn btn--ghost" id="skSys" data-dk="system">跟随系统</button></div>'
+'<div class="field"><label data-dk="preset">主题</label><div id="skPresets" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px"></div></div>'
+'<div class="field"><label data-dk="accent">强调色</label><div id="skAccents" style="display:flex;gap:6px;flex-wrap:wrap"></div></div>'
+'<div class="field"><label><span data-dk="sat">饱和度</span> <span id="skSatV"></span></label><input id="skSat" type="range" min="0" max="100" value="78"></div>'
+'<div class="field"><label><span data-dk="lit">明度偏移</span> <span id="skLitV"></span></label><input id="skLit" type="range" min="-12" max="12" value="0"></div>'
+'<div class="field"><label data-dk="urlL">亮色海报 URLs（每行一个，最多 3 张，留空用主题海报）</label><textarea id="skUrlL" class="input input--mono" rows="2" placeholder="https://…"></textarea></div>'
+'<div class="field"><label data-dk="urlD">暗色海报 URLs（每行一个，最多 3 张，留空用主题海报）</label><textarea id="skUrlD" class="input input--mono" rows="2" placeholder="https://…"></textarea></div>'
+'<div class="field"><label data-dk="collage">多张拼接</label><select id="skCol" class="input"><option value="auto" data-dk="cAuto">自动（按张数）</option><option value="single" data-dk="cSingle">单张</option><option value="duo" data-dk="cDuo">双联 · 左右</option><option value="tri" data-dk="cTri">三联 · 左中右</option><option value="stack" data-dk="cStack">上下双联</option></select></div>'
+'<div class="field"><label data-dk="fit">单张适配</label><select id="skFit" class="input"><option value="cover" data-dk="fitCover">cover 铺满裁切</option><option value="contain" data-dk="fitContain">contain 完整留边</option><option value="width" data-dk="fitWidth">width 满宽滚动</option></select></div>'
+'<div class="field"><label><span data-dk="poster">背景浓度</span> <span id="skPosterV"></span></label><input id="skPoster" type="range" min="0" max="100" value="55"></div>'
+'<div class="field"><label><span data-dk="dim">背景压暗</span> <span id="skDimV"></span></label><input id="skDim" type="range" min="0" max="70" value="0"></div>'
+'<div class="field"><label class="check"><input type="checkbox" id="skScan"> <span data-dk="scan">扫描线</span></label></div>'
+'<div class="row gap" style="margin:10px 0"><button class="btn btn--ghost" id="skRand" data-dk="rand">随机</button><button class="btn btn--ghost" id="skReset" data-dk="reset">重置</button></div>'
+'<button class="btn btn--ghost" id="skClose" data-dk="close" style="width:100%">收起</button>';
var preBox=dock.querySelector('#skPresets');
Object.keys(PRESETS).forEach(function(id){
var P=PRESETS[id];
var b=document.createElement('button');b.type='button';b.dataset.pre=id;
b.style.cssText='height:46px;border-radius:10px;border:2px solid var(--sk-line);cursor:pointer;font-size:.78rem;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55);background:linear-gradient(135deg,hsl('+P.h+',70%,38%),hsl('+((P.h+160)%360)+',70%,46%))';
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
dock.querySelector('#skReset').addEventListener('click',function(){['skin-mode','skin-preset','skin-huec','skin-sat','skin-lit','skin-poster','skin-dim','skin-fit','skin-collage','skin-scan','skin-urls','skin-fx','skin-art','skin-density','skin-glow','skin-motion'].forEach(function(k){try{localStorage.removeItem(k);}catch(e){}});urls={light:[],dark:[]};cfg={mode:'system',preset:'mo',hueC:null,sat:78,lOff:0,poster:.55,dim:0,fit:'cover',collage:'auto',scan:false};apply();});
dock.querySelector('#skRand').addEventListener('click',function(){var ks=Object.keys(PRESETS);cfg.preset=ks[Math.floor(Math.random()*ks.length)];cfg.hueC=null;localStorage.removeItem('skin-huec');set('skin-preset',cfg.preset);apply();});
document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#customToggle')){e.preventDefault();e.stopPropagation();dock.style.display=dock.style.display==='none'?'block':'none';}},true);
addEventListener('themechange',function(e){
if(__internal)return;
if(e.detail&&e.detail!==resolved()){cfg.mode=e.detail;set('skin-mode',cfg.mode);}
applyLive();scheduleHeavy();
});
if(mq.addEventListener){mq.addEventListener('change',function(){if(cfg.mode==='system'){__internal=true;applyLive();heavy();dispatchEvent(new CustomEvent('themechange',{detail:resolved()}));__internal=false;}});}
dockLang();applyLive();heavy();
})();