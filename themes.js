/* ========== 主题舱 v4：主流外观 + 海报画境 + 粒子风格 ========== */
(function(){
'use strict';
window.__skinFX=true;window.__starfield=true;
function get(k,d){try{var v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function cl(v,a,b){return Math.max(a,Math.min(b,v));}
var ACCENTS=[{id:'vermilion',h:12,zh:'朱',en:'Vermilion'},{id:'amber',h:38,zh:'琥珀',en:'Amber'},{id:'moss',h:80,zh:'苔',en:'Moss'},{id:'teal',h:170,zh:'青',en:'Teal'},{id:'blue',h:210,zh:'蓝',en:'Blue'},{id:'violet',h:262,zh:'紫',en:'Violet'},{id:'magenta',h:320,zh:'品红',en:'Magenta'},{id:'rose',h:345,zh:'玫',en:'Rose'}];
var DK={zh:{dock:'主题舱',light:'亮',dark:'暗',system:'跟随系统',rand:'随机',reset:'重置',accent:'强调色',fx:'粒子风格',art:'海报画境',sat:'饱和度',lit:'明度偏移',poster:'海报浓度',dim:'背景压暗',dens:'粒子密度',glow:'辉光强度',scan:'扫描线',motion:'动态粒子',urlL:'亮色海报 URL（留空用程序海报）',urlD:'暗色海报 URL（留空用程序海报）',fit:'海报适配',close:'收起',rail:'切换亮暗',open:'主题舱',fitCover:'cover 铺满裁切',fitContain:'contain 完整留边',fitWidth:'width 满宽滚动',fxStars:'星野',fxFire:'萤火',fxSnow:'落雪',fxNone:'无',artStars:'星野',artEva:'NERV 力场画',artDecade:'Decade 条码画'},
en:{dock:'Theme Dock',light:'Light',dark:'Dark',system:'System',rand:'Random',reset:'Reset',accent:'Accent',fx:'Particles',art:'Poster art',sat:'Saturation',lit:'Lightness',poster:'Poster opacity',dim:'Backdrop dim',dens:'Particle density',glow:'Glow',scan:'Scanlines',motion:'Motion',urlL:'Light poster URL (empty = procedural)',urlD:'Dark poster URL (empty = procedural)',fit:'Poster fit',close:'Collapse',rail:'Toggle light/dark',open:'Theme dock',fitCover:'cover crop',fitContain:'contain full',fitWidth:'width scroll',fxStars:'Stars',fxFire:'Fireflies',fxSnow:'Snow',fxNone:'None',artStars:'Starscape',artEva:'NERV field',artDecade:'Decade bars'}};
function poster(art,mode,A,B,C){
var s='';
if(art==='eva'&&mode==='dark'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx="50%" cy="88%" r="75%"><stop offset="0%" stop-color="'+B+'" stop-opacity=".55"/><stop offset="60%" stop-color="#0B0714" stop-opacity="0"/></radialGradient><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="'+A+'" stop-opacity="0"/><stop offset="45%" stop-color="#E9FFE4" stop-opacity=".8"/><stop offset="100%" stop-color="'+A+'" stop-opacity="0"/></linearGradient><pattern id="h" width="56" height="64" patternUnits="userSpaceOnUse"><path d="M28 2 52 16v32L28 62 4 48V16Z" fill="none" stroke="'+A+'" stroke-opacity=".14"/></pattern><pattern id="w" width="48" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="24" height="24" fill="'+C+'"/><rect x="24" width="24" height="24" fill="#12081F"/></pattern></defs><rect width="1600" height="900" fill="#0B0714"/><rect width="1600" height="900" fill="url(#h)"/><rect width="1600" height="900" fill="url(#g)"/><rect x="770" y="0" width="60" height="900" fill="url(#p)"/><rect x="640" y="330" width="320" height="46" fill="url(#p)" opacity=".7"/><path d="M800 180 860 300 830 470 800 520 770 470 740 300Z" fill="#2A1548"/><path d="M760 250 700 150 745 260Z" fill="'+B+'"/><path d="M840 250 900 150 855 260Z" fill="'+B+'"/><rect x="772" y="330" width="22" height="8" fill="'+A+'"/><rect x="806" y="330" width="22" height="8" fill="'+A+'"/><text x="80" y="820" font-family="Georgia,serif" font-size="200" fill="#FF3B30" opacity=".10">NERV</text><rect y="860" width="1600" height="40" fill="url(#w)" opacity=".8"/></svg>';
}else if(art==='eva'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><pattern id="h" width="56" height="64" patternUnits="userSpaceOnUse"><path d="M28 2 52 16v32L28 62 4 48V16Z" fill="none" stroke="#141216" stroke-opacity=".06"/></pattern><pattern id="w" width="48" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="24" height="24" fill="#141216"/><rect x="24" width="24" height="24" fill="#EFE9DF"/></pattern></defs><rect width="1600" height="900" fill="#EFE9DF"/><rect width="1600" height="900" fill="url(#h)"/><path d="M1180 120c150 60 220 210 180 360-90-30-160-110-180-200-20 90-90 170-180 200-40-150 30-300 180-360Z" fill="none" stroke="'+A+'" stroke-width="10" opacity=".55"/><path d="M1180 150v300" stroke="'+A+'" stroke-width="8" opacity=".55"/><text x="70" y="760" font-family="Georgia,serif" font-size="150" fill="#141216" opacity=".06">EVANGELION</text><rect x="70" y="120" width="120" height="10" fill="'+C+'"/><rect x="70" y="140" width="60" height="10" fill="'+B+'"/><rect width="1600" height="26" fill="url(#w)" opacity=".5"/></svg>';
}else if(art==='decade'&&mode==='dark'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx="20%" cy="30%" r="80%"><stop offset="0%" stop-color="'+A+'" stop-opacity=".35"/><stop offset="70%" stop-color="#0E0A10" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="#0E0A10"/><rect width="1600" height="900" fill="url(#g)"/><g fill="'+A+'" opacity=".5"><rect x="90" y="0" width="10" height="900"/><rect x="112" y="0" width="4" height="900"/><rect x="126" y="0" width="16" height="900"/><rect x="152" y="0" width="6" height="900"/><rect x="168" y="0" width="22" height="900"/><rect x="200" y="0" width="4" height="900"/><rect x="214" y="0" width="10" height="900"/></g><g fill="'+B+'" opacity=".35"><rect x="1420" y="0" width="8" height="900"/><rect x="1438" y="0" width="18" height="900"/><rect x="1466" y="0" width="5" height="900"/><rect x="1482" y="0" width="12" height="900"/></g><g stroke="#F2EAF0" stroke-opacity=".12" fill="none"><rect x="1050" y="180" width="150" height="210" rx="10"/><rect x="1230" y="240" width="150" height="210" rx="10"/><rect x="1120" y="460" width="150" height="210" rx="10"/></g><path d="M700 420q60-70 120 0-60 40-120 0Z" fill="'+A+'" opacity=".8"/><path d="M840 420q60-70 120 0-60 40-120 0Z" fill="'+B+'" opacity=".8"/></svg>';
}else if(art==='decade'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="#F6F2F6"/><g fill="'+A+'" opacity=".75"><rect x="90" y="0" width="10" height="900"/><rect x="112" y="0" width="4" height="900"/><rect x="126" y="0" width="16" height="900"/><rect x="152" y="0" width="6" height="900"/><rect x="168" y="0" width="22" height="900"/><rect x="200" y="0" width="4" height="900"/><rect x="214" y="0" width="10" height="900"/></g><g fill="'+B+'" opacity=".5"><rect x="1420" y="0" width="8" height="900"/><rect x="1438" y="0" width="18" height="900"/><rect x="1466" y="0" width="5" height="900"/></g><g stroke="#1A1218" stroke-opacity=".10" fill="none"><rect x="1050" y="180" width="150" height="210" rx="10"/><rect x="1230" y="240" width="150" height="210" rx="10"/></g><path d="M700 420q60-70 120 0-60 40-120 0Z" fill="'+A+'" opacity=".7"/><path d="M840 420q60-70 120 0-60 40-120 0Z" fill="'+B+'" opacity=".7"/><text x="70" y="820" font-family="Georgia,serif" font-size="120" fill="#1A1218" opacity=".05">DECADE</text></svg>';
}else if(mode==='dark'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx="78%" cy="18%" r="60%"><stop offset="0%" stop-color="'+A+'" stop-opacity=".28"/><stop offset="70%" stop-color="#120D18" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="#120D18"/><rect width="1600" height="900" fill="url(#g)"/><circle cx="1240" cy="160" r="86" fill="'+A+'" opacity=".85"/><circle cx="1210" cy="140" r="86" fill="#120D18"/><g fill="#EFE9E2"><circle cx="200" cy="140" r="2"/><circle cx="420" cy="90" r="1.5"/><circle cx="640" cy="200" r="2"/><circle cx="900" cy="120" r="1.5"/><circle cx="1100" cy="320" r="2"/><circle cx="300" cy="360" r="1.5"/><circle cx="760" cy="420" r="2"/><circle cx="1400" cy="420" r="1.5"/></g><path d="M0 760q300-120 560-40t520-60 520 30v210H0Z" fill="#1B1424"/><path d="M0 820q400-90 760-30t840-40v150H0Z" fill="#241A38"/><rect x="120" y="620" width="86" height="86" rx="14" fill="'+A+'" opacity=".9"/><text x="163" y="682" font-size="52" text-anchor="middle" fill="#F7F4EE" font-family="serif">墨</text></svg>';
}else{
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="#F7F4EE"/><path d="M0 700q320-140 600-50t540-70 460 40v280H0Z" fill="#EFE7D8"/><path d="M0 780q420-100 780-40t820-50v210H0Z" fill="#E4DCCC"/><g fill="'+A+'" opacity=".18"><circle cx="240" cy="160" r="3"/><circle cx="520" cy="110" r="2"/><circle cx="820" cy="220" r="3"/><circle cx="1180" cy="140" r="2"/><circle cx="1420" cy="300" r="3"/></g><rect x="1250" y="120" width="96" height="96" rx="16" fill="'+A+'" opacity=".9"/><text x="1298" y="188" font-size="58" text-anchor="middle" fill="#F7F4EE" font-family="serif">墨</text><path d="M120 260q180-60 360 0" stroke="#221A16" stroke-opacity=".12" stroke-width="6" fill="none"/></svg>';
}
return 'data:image/svg+xml,'+encodeURIComponent(s);
}
var rawU={};try{rawU=JSON.parse(get('skin-urls','{}'))||{};}catch(e){}
var urls={light:'',dark:''};
if(rawU.light||rawU.dark){urls.light=rawU.light||'';urls.dark=rawU.dark||'';}
else{Object.keys(rawU).forEach(function(k){var v=rawU[k]||{};if(v.light&&!urls.light)urls.light=v.light;if(v.dark&&!urls.dark)urls.dark=v.dark;});}
var mq=matchMedia('(prefers-color-scheme: dark)');
var cfg={mode:get('skin-mode','system'),accent:get('skin-accent','teal'),fx:get('skin-fx','stars'),art:get('skin-art','stars'),sat:+get('skin-sat','78'),lOff:+get('skin-lit','0'),poster:+get('skin-poster','0.55'),dim:+get('skin-dim','0'),fit:get('skin-fit','cover'),density:+get('skin-density','1'),glow:+get('skin-glow','0.6'),scan:get('skin-scan','0')==='1',motion:get('skin-motion','1')==='1'};
if(['stars','firefly','snow','none'].indexOf(cfg.fx)<0)cfg.fx='stars';
if(['stars','eva','decade'].indexOf(cfg.art)<0)cfg.art='stars';
if(!ACCENTS.some(function(a){return a.id===cfg.accent;}))cfg.accent='teal';
var root=document.documentElement;
function resolved(){return cfg.mode==='system'?(mq.matches?'dark':'light'):cfg.mode;}
function el(id,tag){var e=document.getElementById(id);if(!e){e=document.createElement(tag||'div');e.id=id;document.body.appendChild(e);}return e;}
var bg=el('skinBg','div'),bg2=el('skinBg2','div'),dim=el('skinDim','div'),scan=el('skinScan','div'),cv=el('starfield','canvas');
var BGCSS='position:fixed;inset:0;z-index:-2;pointer-events:none;background-position:center;background-repeat:no-repeat;transition:opacity .45s ease';
bg.style.cssText=BGCSS;bg2.style.cssText=BGCSS;bg2.style.opacity='0';
dim.style.cssText='position:fixed;inset:0;z-index:-1;pointer-events:none;background:rgba(8,6,12,0)';
scan.style.cssText='position:fixed;inset:0;z-index:40;pointer-events:none;display:none';
cv.style.cssText='position:fixed;inset:0;z-index:-1;pointer-events:none';
var bgFront=bg;
function hue(){var a=ACCENTS.filter(function(x){return x.id===cfg.accent;})[0]||ACCENTS[0];return a.h;}
function accent(){return 'hsl('+hue()+', '+cfg.sat+'%, '+cl((resolved()==='dark'?62:42)+cfg.lOff,8,92)+'%)';}
function acc2(){return 'hsl('+((hue()+160)%360)+', '+cfg.sat+'%, '+(resolved()==='dark'?60:40)+'%)';}
function acc3(){return 'hsl('+((hue()+45)%360)+', '+cfg.sat+'%, '+(resolved()==='dark'?62:45)+'%)';}
function neutrals(){var h=hue();
if(resolved()==='dark')return{paper:'hsl('+h+',18%,'+cl(7+cfg.lOff*.3,2,20)+'%)',surface:'hsl('+h+',16%,'+cl(11+cfg.lOff*.3,4,26)+'%)',ink:'hsl('+h+',12%,92%)',muted:'hsl('+h+',8%,64%)',line:'hsl('+h+',14%,20%)'};
return{paper:'hsl('+h+',26%,'+cl(96+cfg.lOff*.2,80,99)+'%)',surface:'hsl('+h+',30%,'+cl(99+cfg.lOff*.1,84,100)+'%)',ink:'hsl('+h+',20%,12%)',muted:'hsl('+h+',10%,40%)',line:'hsl('+h+',18%,86%)'};}
var posterCache={},spriteCache={},loadedUrls={},heavyTimer=0;
function applyBg(){
var m=resolved();
var u=urls[m];
var size=cfg.fit==='contain'?'contain':(cfg.fit==='width'?'100% auto':'cover');
var target=null;
if(u&&loadedUrls[u]===1){target='url("'+u+'")';}
else if(u&&loadedUrls[u]===undefined){var im=new Image();im.onload=function(){loadedUrls[u]=1;applyBg();};im.onerror=function(){loadedUrls[u]=-1;if(typeof toast==='function')toast('海报链接失效，已回退程序海报','err');applyBg();};im.src=u;return;}
if(!target){
var key=cfg.art+'|'+m+'|'+hue()+'|'+cfg.sat+'|'+cfg.lOff;
if(!posterCache[key]){posterCache[key]=poster(cfg.art,m,accent(),acc2(),acc3());}
target='url("'+posterCache[key]+'")';}
var back=(bgFront===bg)?bg2:bg;
back.style.backgroundImage=target;
back.style.backgroundSize=size;
back.style.opacity=String(cfg.poster);
requestAnimationFrame(function(){back.style.opacity=String(cfg.poster);bgFront.style.opacity='0';bgFront=back;});
}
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
dispatchEvent(new CustomEvent('skinchange',{detail:cfg.accent}));
}
function heavy(){posterCache={};spriteCache={};applyBg();buildParticles();paint();}
function scheduleHeavy(){clearTimeout(heavyTimer);heavyTimer=setTimeout(heavy,160);}
function scheduleParticles(){clearTimeout(heavyTimer);heavyTimer=setTimeout(function(){spriteCache={};buildParticles();paint();},60);}
function apply(){applyLive();scheduleHeavy();}
var rail=el('skinRail','div');rail.style.cssText='position:fixed;right:10px;top:50%;transform:translateY(-50%);z-index:60;display:flex;flex-direction:column;gap:8px;padding:8px 6px;border-radius:999px;background:color-mix(in srgb,var(--sk-surface) 82%,transparent);border:1px solid var(--sk-line);backdrop-filter:blur(8px)';
var dock=el('skinDock','div');dock.style.cssText='position:fixed;right:56px;top:50%;transform:translateY(-50%);z-index:61;width:280px;max-height:84vh;overflow:auto;padding:16px;border-radius:16px;background:var(--sk-surface);border:1px solid var(--sk-line);box-shadow:0 24px 70px rgba(0,0,0,.35);display:none';
dock.innerHTML='<h3 data-dk="dock" style="margin:0 0 10px;font-size:1rem">主题舱</h3>'
+'<div class="row gap" style="margin-bottom:12px"><button class="btn btn--ghost" id="skLight" data-dk="light">亮</button><button class="btn btn--ghost" id="skDark" data-dk="dark">暗</button><button class="btn btn--ghost" id="skSys" data-dk="system">跟随系统</button></div>'
+'<div class="field"><label data-dk="accent">强调色</label><div id="skAccents" style="display:flex;gap:6px;flex-wrap:wrap"></div></div>'
+'<div class="field"><label data-dk="art">海报画境</label><select id="skArt" class="input"><option value="stars" data-dk="artStars">星野</option><option value="eva" data-dk="artEva">NERV 力场画</option><option value="decade" data-dk="artDecade">Decade 条码画</option></select></div>'
+'<div class="field"><label data-dk="fx">粒子风格</label><select id="skFx" class="input"><option value="stars" data-dk="fxStars">星野</option><option value="firefly" data-dk="fxFire">萤火</option><option value="snow" data-dk="fxSnow">落雪</option><option value="none" data-dk="fxNone">无</option></select></div>'
+'<div class="field"><label><span data-dk="sat">饱和度</span> <span id="skSatV"></span></label><input id="skSat" type="range" min="0" max="100" value="78"></div>'
+'<div class="field"><label><span data-dk="lit">明度偏移</span> <span id="skLitV"></span></label><input id="skLit" type="range" min="-12" max="12" value="0"></div>'
+'<div class="field"><label data-dk="urlL">亮色海报 URL（留空用程序海报）</label><input id="skUrlL" class="input" type="url" placeholder="https://…"></div>'
+'<div class="field"><label data-dk="urlD">暗色海报 URL（留空用程序海报）</label><input id="skUrlD" class="input" type="url" placeholder="https://…"></div>'
+'<div class="field"><label data-dk="fit">海报适配</label><select id="skFit" class="input"><option value="cover" data-dk="fitCover">cover 铺满裁切</option><option value="contain" data-dk="fitContain">contain 完整留边</option><option value="width" data-dk="fitWidth">width 满宽滚动</option></select></div>'
+'<div class="field"><label><span data-dk="poster">海报浓度</span> <span id="skPosterV"></span></label><input id="skPoster" type="range" min="0" max="100" value="55"></div>'
+'<div class="field"><label><span data-dk="dim">背景压暗</span> <span id="skDimV"></span></label><input id="skDim" type="range" min="0" max="70" value="0"></div>'
+'<div class="field"><label><span data-dk="dens">粒子密度</span> <span id="skDensV"></span></label><input id="skDens" type="range" min="0" max="150" value="100"></div>'
+'<div class="field"><label><span data-dk="glow">辉光强度</span> <span id="skGlowV"></span></label><input id="skGlow" type="range" min="0" max="100" value="60"></div>'
+'<div class="field"><label class="check"><input type="checkbox" id="skScan"> <span data-dk="scan">扫描线</span></label></div>'
+'<div class="field"><label class="check"><input type="checkbox" id="skMotion"> <span data-dk="motion">动态粒子</span></label></div>'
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
function setMode(m){cfg.mode=m;set('skin-mode',m);applyLive();heavy();dispatchEvent(new CustomEvent('themechange',{detail:resolved()}));}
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
dock.querySelector('#skArt').value=cfg.art;
dock.querySelector('#skSat').value=cfg.sat;dock.querySelector('#skSatV').textContent=cfg.sat+'%';
dock.querySelector('#skLit').value=cfg.lOff;dock.querySelector('#skLitV').textContent=cfg.lOff;
dock.querySelector('#skUrlL').value=urls.light;dock.querySelector('#skUrlD').value=urls.dark;
dock.querySelector('#skFit').value=cfg.fit;
dock.querySelector('#skPoster').value=Math.round(cfg.poster*100);dock.querySelector('#skPosterV').textContent=Math.round(cfg.poster*100)+'%';
dock.querySelector('#skDim').value=cfg.dim;dock.querySelector('#skDimV').textContent=cfg.dim+'%';
dock.querySelector('#skDens').value=Math.round(cfg.density*100);dock.querySelector('#skDensV').textContent=Math.round(cfg.density*100)+'%';
dock.querySelector('#skGlow').value=Math.round(cfg.glow*100);dock.querySelector('#skGlowV').textContent=Math.round(cfg.glow*100)+'%';
dock.querySelector('#skScan').checked=cfg.scan;dock.querySelector('#skMotion').checked=cfg.motion;
modeBtn.textContent=resolved()==='dark'?'☀':'🌙';
}
function slider(id,key,div,store,live){dock.querySelector(id).addEventListener('input',function(e){cfg[key]=+e.target.value/div;set(store,String(cfg[key]));applyLive();if(live)scheduleParticles();});
if(!live){dock.querySelector(id).addEventListener('change',function(){scheduleHeavy();});}}
slider('#skSat','sat',1,'skin-sat',false);
slider('#skLit','lOff',1,'skin-lit',false);
slider('#skPoster','poster',100,'skin-poster',false);
slider('#skDim','dim',1,'skin-dim',true);
slider('#skDens','density',100,'skin-density',true);
slider('#skGlow','glow',100,'skin-glow',true);
dock.querySelector('#skFx').addEventListener('change',function(e){cfg.fx=e.target.value;set('skin-fx',cfg.fx);applyLive();scheduleParticles();});
dock.querySelector('#skArt').addEventListener('change',function(e){cfg.art=e.target.value;set('skin-art',cfg.art);applyLive();scheduleHeavy();});
dock.querySelector('#skFit').addEventListener('change',function(e){cfg.fit=e.target.value;set('skin-fit',cfg.fit);applyBg();});
function setUrl(m,v){urls[m]=v;set('skin-urls',JSON.stringify(urls));loadedUrls={};scheduleHeavy();}
dock.querySelector('#skUrlL').addEventListener('change',function(e){setUrl('light',e.target.value.trim());});
dock.querySelector('#skUrlD').addEventListener('change',function(e){setUrl('dark',e.target.value.trim());});
dock.querySelector('#skScan').addEventListener('change',function(e){cfg.scan=e.target.checked;set('skin-scan',cfg.scan?'1':'0');applyLive();});
dock.querySelector('#skMotion').addEventListener('change',function(e){cfg.motion=e.target.checked;set('skin-motion',cfg.motion?'1':'0');if(cfg.motion)requestAnimationFrame(loop);else paint();});
dock.querySelector('#skLight').addEventListener('click',function(){setMode('light');});
dock.querySelector('#skDark').addEventListener('click',function(){setMode('dark');});
dock.querySelector('#skSys').addEventListener('click',function(){setMode('system');});
dock.querySelector('#skClose').addEventListener('click',function(){dock.style.display='none';});
dock.querySelector('#skReset').addEventListener('click',function(){['skin-mode','skin-accent','skin-fx','skin-art','skin-sat','skin-lit','skin-poster','skin-dim','skin-fit','skin-density','skin-glow','skin-scan','skin-motion','skin-urls'].forEach(function(k){try{localStorage.removeItem(k);}catch(e){}});urls={light:'',dark:''};cfg={mode:'system',accent:'teal',fx:'stars',art:'stars',sat:78,lOff:0,poster:.55,dim:0,fit:'cover',density:1,glow:.6,scan:false,motion:true};apply();});
dock.querySelector('#skRand').addEventListener('click',function(){cfg.accent=ACCENTS[Math.floor(Math.random()*ACCENTS.length)].id;cfg.fx=['stars','firefly','snow'][Math.floor(Math.random()*3)];cfg.art=['stars','eva','decade'][Math.floor(Math.random()*3)];set('skin-accent',cfg.accent);set('skin-fx',cfg.fx);set('skin-art',cfg.art);apply();});
document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#customToggle')){e.preventDefault();e.stopPropagation();dock.style.display=dock.style.display==='none'?'block':'none';}},true);
addEventListener('themechange',function(e){if(e.detail&&e.detail!==resolved()&&cfg.mode!=='system'){cfg.mode=e.detail;set('skin-mode',cfg.mode);}applyLive();scheduleHeavy();});
if(mq.addEventListener){mq.addEventListener('change',function(){if(cfg.mode==='system'){applyLive();heavy();dispatchEvent(new CustomEvent('themechange',{detail:resolved()}));}});}
var ctx=cv.getContext('2d'),W=0,H=0,DPR=Math.min(1.5,devicePixelRatio||1),parts=[],last=0;
function resize(){W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);buildParticles();}
function buildParticles(){parts=[];if(cfg.fx==='none')return;var n=Math.min(260,Math.round(Math.min(220,(W*H)/11000)*cfg.density));
for(var i=0;i<n;i++){parts.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8+.5,a:Math.random()*6.28,s:Math.random()*.02+.005,v:Math.random()*.6+.25,l:Math.random()*40+14});}}
function sprite(color,r){var pad=Math.round(2+cfg.glow*10);var key=color+'|'+r+'|'+pad;if(spriteCache[key])return spriteCache[key];
var c=document.createElement('canvas');var sz=(r+pad)*2;c.width=sz;c.height=sz;var g=c.getContext('2d');
var gr=g.createRadialGradient(sz/2,sz/2,0,sz/2,sz/2,sz/2);gr.addColorStop(0,color);gr.addColorStop(.4,color);gr.addColorStop(1,'rgba(0,0,0,0)');
g.globalAlpha=.9;g.fillStyle=gr;g.fillRect(0,0,sz,sz);spriteCache[key]=c;return c;}
function paint(){
ctx.clearRect(0,0,W,H);
if(cfg.fx==='none')return;
var dark=resolved()==='dark',A=accent(),B=acc2(),C=acc3();
for(var i=0;i<parts.length;i++){var p=parts[i];var al=(dark?.5:.24)+Math.abs(Math.sin(p.a))*(dark?.45:.2);ctx.globalAlpha=al;
if(cfg.fx==='snow'){ctx.fillStyle=dark?'#FFFFFF':B;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();}
else{var col=cfg.fx==='firefly'?C:((i%7===0)?C:(dark?'#FFFFFF':B));var spr=sprite(col,Math.round(p.r*2)/2);var sz=spr.width;ctx.drawImage(spr,p.x-sz/2,p.y-sz/2);}
}
ctx.globalAlpha=1;
}
function loop(ts){requestAnimationFrame(loop);if(!cfg.motion||document.hidden||cfg.fx==='none')return;if(ts&&ts-last<33)return;last=ts||0;
for(var i=0;i<parts.length;i++){var p=parts[i];p.a+=p.s;
if(cfg.fx==='snow'){p.y+=p.v;p.x+=Math.sin(p.a)*.4;if(p.y>H+8){p.y=-8;p.x=Math.random()*W;}}
else if(cfg.fx==='firefly'){p.x+=Math.sin(p.a)*.5;p.y-=p.v*.25;if(p.y<-10){p.y=H+10;}if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10;}}
paint();}
addEventListener('resize',function(){resize();paint();});
resize();dockLang();applyLive();heavy();if(cfg.motion)requestAnimationFrame(loop);
})();