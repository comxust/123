/* ========== 主题舱：皮肤 × 亮暗 × 海报背景 × 粒子特效 ========== */
(function(){
'use strict';
window.__skinFX=true;window.__starfield=true;
function get(k,d){try{var v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var SKINS={
ink:{name:'墨 · 群星',glyph:'墨',hue:12,fx:'stars',
 light:{paper:'#F7F4EE',surface:'#FFFDF8',ink:'#221A16',muted:'#6B5F55',line:'#E4DCCC',accent2:'#1F6F5C',accent3:'#B98A2F'},
 dark:{paper:'#120D18',surface:'#1B1424',ink:'#EFE9E2',muted:'#A79C90',line:'#2C2337',accent2:'#5FD0B0',accent3:'#E4B363'}},
eva:{name:'EVA · NERV',glyph:'NERV',hue:275,fx:'hex',
 light:{paper:'#EFE9DF',surface:'#F7F3EA',ink:'#141216',muted:'#5C5860',line:'#D8D2C4',accent2:'#5B2A86',accent3:'#3E9B4F'},
 dark:{paper:'#0B0714',surface:'#150E22',ink:'#E9E4F2',muted:'#9A93A8',line:'#241A38',accent2:'#8B4FD8',accent3:'#FF6A00'}},
rider:{name:'仮面 · Decade',glyph:'DCD',hue:320,fx:'barcode',
 light:{paper:'#F6F2F6',surface:'#FFFFFF',ink:'#1A1218',muted:'#635A60',line:'#E3DAE0',accent2:'#00A87E',accent3:'#C99700'},
 dark:{paper:'#0E0A10',surface:'#180F1A',ink:'#F2EAF0',muted:'#A396A0',line:'#2A1D2C',accent2:'#39FFC4',accent3:'#F2B705'}}
};
function poster(id,mode){
var s='';
if(id==='eva'&&mode==='dark'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">'
+'<defs><radialGradient id="g" cx="50%" cy="88%" r="75%"><stop offset="0%" stop-color="#5B2A86" stop-opacity=".55"/><stop offset="60%" stop-color="#0B0714" stop-opacity="0"/></radialGradient>'
+'<linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7CFF6B" stop-opacity="0"/><stop offset="45%" stop-color="#E9FFE4" stop-opacity=".8"/><stop offset="100%" stop-color="#7CFF6B" stop-opacity="0"/></linearGradient>'
+'<pattern id="h" width="56" height="64" patternUnits="userSpaceOnUse"><path d="M28 2 52 16v32L28 62 4 48V16Z" fill="none" stroke="#7CFF6B" stroke-opacity=".14"/></pattern>'
+'<pattern id="w" width="48" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="24" height="24" fill="#FF6A00"/><rect x="24" width="24" height="24" fill="#12081F"/></pattern></defs>'
+'<rect width="1600" height="900" fill="#0B0714"/><rect width="1600" height="900" fill="url(#h)"/><rect width="1600" height="900" fill="url(#g)"/>'
+'<rect x="770" y="0" width="60" height="900" fill="url(#p)"/><rect x="640" y="330" width="320" height="46" fill="url(#p)" opacity=".7"/>'
+'<path d="M800 180 860 300 830 470 800 520 770 470 740 300Z" fill="#2A1548"/><path d="M760 250 700 150 745 260Z" fill="#5B2A86"/><path d="M840 250 900 150 855 260Z" fill="#5B2A86"/>'
+'<rect x="772" y="330" width="22" height="8" fill="#7CFF6B"/><rect x="806" y="330" width="22" height="8" fill="#7CFF6B"/>'
+'<text x="80" y="820" font-family="Georgia,serif" font-size="200" fill="#FF3B30" opacity=".10">NERV</text>'
+'<rect y="860" width="1600" height="40" fill="url(#w)" opacity=".8"/></svg>';
}else if(id==='eva'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">'
+'<defs><pattern id="h" width="56" height="64" patternUnits="userSpaceOnUse"><path d="M28 2 52 16v32L28 62 4 48V16Z" fill="none" stroke="#141216" stroke-opacity=".06"/></pattern>'
+'<pattern id="w" width="48" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="24" height="24" fill="#141216"/><rect x="24" width="24" height="24" fill="#EFE9DF"/></pattern></defs>'
+'<rect width="1600" height="900" fill="#EFE9DF"/><rect width="1600" height="900" fill="url(#h)"/>'
+'<path d="M1180 120c150 60 220 210 180 360-90-30-160-110-180-200-20 90-90 170-180 200-40-150 30-300 180-360Z" fill="none" stroke="#C8102E" stroke-width="10" opacity=".55"/>'
+'<path d="M1180 150v300" stroke="#C8102E" stroke-width="8" opacity=".55"/>'
+'<text x="70" y="760" font-family="Georgia,serif" font-size="150" fill="#141216" opacity=".06">EVANGELION</text>'
+'<rect x="70" y="120" width="120" height="10" fill="#3E9B4F"/><rect x="70" y="140" width="60" height="10" fill="#5B2A86"/>'
+'<rect width="1600" height="26" fill="url(#w)" opacity=".5"/></svg>';
}else if(id==='rider'&&mode==='dark'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">'
+'<defs><radialGradient id="g" cx="20%" cy="30%" r="80%"><stop offset="0%" stop-color="#D6006E" stop-opacity=".35"/><stop offset="70%" stop-color="#0E0A10" stop-opacity="0"/></radialGradient></defs>'
+'<rect width="1600" height="900" fill="#0E0A10"/><rect width="1600" height="900" fill="url(#g)"/>'
+'<g fill="#FF2E9A" opacity=".5"><rect x="90" y="0" width="10" height="900"/><rect x="112" y="0" width="4" height="900"/><rect x="126" y="0" width="16" height="900"/><rect x="152" y="0" width="6" height="900"/><rect x="168" y="0" width="22" height="900"/><rect x="200" y="0" width="4" height="900"/><rect x="214" y="0" width="10" height="900"/></g>'
+'<g fill="#39FFC4" opacity=".35"><rect x="1420" y="0" width="8" height="900"/><rect x="1438" y="0" width="18" height="900"/><rect x="1466" y="0" width="5" height="900"/><rect x="1482" y="0" width="12" height="900"/></g>'
+'<g stroke="#F2EAF0" stroke-opacity=".12" fill="none"><rect x="1050" y="180" width="150" height="210" rx="10"/><rect x="1230" y="240" width="150" height="210" rx="10"/><rect x="1120" y="460" width="150" height="210" rx="10"/></g>'
+'<path d="M700 420q60-70 120 0-60 40-120 0Z" fill="#FF2E9A" opacity=".8"/><path d="M840 420q60-70 120 0-60 40-120 0Z" fill="#39FFC4" opacity=".8"/></svg>';
}else if(id==='rider'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">'
+'<rect width="1600" height="900" fill="#F6F2F6"/>'
+'<g fill="#D6006E" opacity=".75"><rect x="90" y="0" width="10" height="900"/><rect x="112" y="0" width="4" height="900"/><rect x="126" y="0" width="16" height="900"/><rect x="152" y="0" width="6" height="900"/><rect x="168" y="0" width="22" height="900"/><rect x="200" y="0" width="4" height="900"/><rect x="214" y="0" width="10" height="900"/></g>'
+'<g fill="#00A87E" opacity=".5"><rect x="1420" y="0" width="8" height="900"/><rect x="1438" y="0" width="18" height="900"/><rect x="1466" y="0" width="5" height="900"/></g>'
+'<g stroke="#1A1218" stroke-opacity=".10" fill="none"><rect x="1050" y="180" width="150" height="210" rx="10"/><rect x="1230" y="240" width="150" height="210" rx="10"/></g>'
+'<path d="M700 420q60-70 120 0-60 40-120 0Z" fill="#D6006E" opacity=".7"/><path d="M840 420q60-70 120 0-60 40-120 0Z" fill="#00A87E" opacity=".7"/>'
+'<text x="70" y="820" font-family="Georgia,serif" font-size="120" fill="#1A1218" opacity=".05">DECADE</text></svg>';
}else if(mode==='dark'){
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">'
+'<defs><radialGradient id="g" cx="78%" cy="18%" r="60%"><stop offset="0%" stop-color="#E86A3A" stop-opacity=".28"/><stop offset="70%" stop-color="#120D18" stop-opacity="0"/></radialGradient></defs>'
+'<rect width="1600" height="900" fill="#120D18"/><rect width="1600" height="900" fill="url(#g)"/>'
+'<circle cx="1240" cy="160" r="86" fill="#E86A3A" opacity=".85"/><circle cx="1210" cy="140" r="86" fill="#120D18"/>'
+'<g fill="#EFE9E2"><circle cx="200" cy="140" r="2"/><circle cx="420" cy="90" r="1.5"/><circle cx="640" cy="200" r="2"/><circle cx="900" cy="120" r="1.5"/><circle cx="1100" cy="320" r="2"/><circle cx="300" cy="360" r="1.5"/><circle cx="760" cy="420" r="2"/><circle cx="1400" cy="420" r="1.5"/></g>'
+'<path d="M0 760q300-120 560-40t520-60 520 30v210H0Z" fill="#1B1424"/><path d="M0 820q400-90 760-30t840-40v150H0Z" fill="#241A38"/>'
+'<rect x="120" y="620" width="86" height="86" rx="14" fill="#C8401A" opacity=".9"/><text x="163" y="682" font-size="52" text-anchor="middle" fill="#F7F4EE" font-family="serif">墨</text></svg>';
}else{
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">'
+'<rect width="1600" height="900" fill="#F7F4EE"/>'
+'<path d="M0 700q320-140 600-50t540-70 460 40v280H0Z" fill="#EFE7D8"/><path d="M0 780q420-100 780-40t820-50v210H0Z" fill="#E4DCCC"/>'
+'<g fill="#C8401A" opacity=".18"><circle cx="240" cy="160" r="3"/><circle cx="520" cy="110" r="2"/><circle cx="820" cy="220" r="3"/><circle cx="1180" cy="140" r="2"/><circle cx="1420" cy="300" r="3"/></g>'
+'<rect x="1250" y="120" width="96" height="96" rx="16" fill="#C8401A" opacity=".9"/><text x="1298" y="188" font-size="58" text-anchor="middle" fill="#F7F4EE" font-family="serif">墨</text>'
+'<path d="M120 260q180-60 360 0" stroke="#221A16" stroke-opacity=".12" stroke-width="6" fill="none"/></svg>';
}
var A=accent(),B=SKINS[id][mode].accent2,C=SKINS[id][mode].accent3;
s=s.split('#C8401A').join(A).split('#E86A3A').join(A).split('#C8102E').join(A).split('#7CFF6B').join(A).split('#3E9B4F').join(A).split('#D6006E').join(A).split('#FF2E9A').join(A);
s=s.split('#5B2A86').join(B).split('#8B4FD8').join(B).split('#00A87E').join(B).split('#39FFC4').join(B).split('#1F6F5C').join(B).split('#5FD0B0').join(B);
s=s.split('#FF6A00').join(C).split('#F2B705').join(C).split('#B98A2F').join(C).split('#E4B363').join(C).split('#C99700').join(C);
return 'data:image/svg+xml,'+encodeURIComponent(s);
}
var cfg={skin:get('skin','ink'),mode:document.documentElement.dataset.theme||'light',poster:+get('skin-poster','0.55'),density:+get('skin-density','1'),glow:+get('skin-glow','0.6'),scan:get('skin-scan','0')==='1',motion:get('skin-motion',matchMedia('(prefers-reduced-motion: reduce)').matches?'0':'1')==='1',hueOff:+get('skin-hue','0'),soft:get('skin-soft','0')==='1'};
if(!SKINS[cfg.skin])cfg.skin='ink';
var root=document.documentElement;
function el(id,tag,cls){var e=document.getElementById(id);if(!e){e=document.createElement(tag||'div');e.id=id;if(cls)e.className=cls;document.body.appendChild(e);}return e;}
var bg=el('skinBg','div'),scan=el('skinScan','div'),cv=el('starfield','canvas');
bg.style.cssText='position:fixed;inset:0;z-index:-2;pointer-events:none;background-size:cover;background-position:center;transition:opacity .4s';
scan.style.cssText='position:fixed;inset:0;z-index:-1;pointer-events:none;display:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 1px,transparent 1px 3px);mix-blend-mode:overlay';
cv.style.cssText='position:fixed;inset:0;z-index:-1;pointer-events:none';
function accent(){var h=(SKINS[cfg.skin].hue+cfg.hueOff+360)%360;var s=cfg.soft?32:78;var l=cfg.mode==='dark'?62:42;return 'hsl('+h+', '+s+'%, '+l+'%)';}
function apply(){
var P=SKINS[cfg.skin][cfg.mode];
root.dataset.skin=cfg.skin;
root.style.setProperty('--sk-paper',P.paper);root.style.setProperty('--sk-surface',P.surface);root.style.setProperty('--sk-ink',P.ink);root.style.setProperty('--sk-muted',P.muted);root.style.setProperty('--sk-line',P.line);root.style.setProperty('--sk-accent2',P.accent2);root.style.setProperty('--sk-accent3',P.accent3);
root.style.setProperty('--accent',accent());
bg.style.backgroundImage='url("'+poster(cfg.skin,cfg.mode)+'")';
bg.style.opacity=String(cfg.poster);
scan.style.display=cfg.scan?'block':'none';
window.__skinCfg=cfg;
buildParticles();
syncUI();
dispatchEvent(new CustomEvent('skinchange',{detail:cfg.skin}));
}
/* ---- 常驻皮肤轨 + 主题舱 ---- */
var rail=el('skinRail','div');rail.style.cssText='position:fixed;right:10px;top:50%;transform:translateY(-50%);z-index:60;display:flex;flex-direction:column;gap:8px;padding:8px 6px;border-radius:999px;background:color-mix(in srgb,var(--sk-surface) 82%,transparent);border:1px solid var(--sk-line);backdrop-filter:blur(8px)';
var dock=el('skinDock','div');dock.style.cssText='position:fixed;right:56px;top:50%;transform:translateY(-50%);z-index:61;width:272px;max-height:82vh;overflow:auto;padding:16px;border-radius:16px;background:var(--sk-surface);border:1px solid var(--sk-line);box-shadow:0 24px 70px rgba(0,0,0,.35);display:none';
dock.innerHTML='<h3 style="margin:0 0 10px;font-size:1rem">主题舱</h3>'
+'<div id="skSkins" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:12px"></div>'
+'<div class="row gap" style="margin-bottom:12px"><button class="btn btn--ghost" id="skLight">亮</button><button class="btn btn--ghost" id="skDark">暗</button><button class="btn btn--ghost" id="skRand">随机</button><button class="btn btn--ghost" id="skReset">重置</button></div>'
+'<div class="field"><label>主色偏移 <span id="skHueV"></span></label><input id="skHue" type="range" min="-180" max="180" value="0"></div>'
+'<div class="field"><label>海报浓度 <span id="skPosterV"></span></label><input id="skPoster" type="range" min="0" max="100" value="55"></div>'
+'<div class="field"><label>粒子密度 <span id="skDensV"></span></label><input id="skDens" type="range" min="0" max="200" value="100"></div>'
+'<div class="field"><label>辉光强度 <span id="skGlowV"></span></label><input id="skGlow" type="range" min="0" max="100" value="60"></div>'
+'<div class="field"><label class="check"><input type="checkbox" id="skScan"> 扫描线</label></div>'
+'<div class="field"><label class="check"><input type="checkbox" id="skSoft"> 柔和主色</label></div>'
+'<div class="field"><label class="check"><input type="checkbox" id="skMotion"> 动态粒子</label></div>'
+'<button class="btn btn--ghost" id="skClose" style="width:100%">收起</button>';
document.body.appendChild(dock);
var skinsBox=dock.querySelector('#skSkins');
Object.keys(SKINS).forEach(function(id){
var b=document.createElement('button');b.type='button';b.dataset.skin=id;b.title=SKINS[id].name;
b.style.cssText='height:44px;border-radius:10px;border:2px solid var(--sk-line);cursor:pointer;font-size:.72rem;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6);background:linear-gradient(135deg,'+SKINS[id].dark.paper+','+SKINS[id].dark.accent2+')';
b.textContent=SKINS[id].glyph;
b.addEventListener('click',function(){cfg.skin=id;set('skin',id);apply();});
skinsBox.appendChild(b);
var d=document.createElement('button');d.type='button';d.title=SKINS[id].name;d.dataset.railskin=id;
d.style.cssText='width:22px;height:22px;border-radius:50%;border:2px solid transparent;cursor:pointer;background:linear-gradient(135deg,'+SKINS[id].dark.paper+','+SKINS[id].dark.accent2+')';
d.addEventListener('click',function(){cfg.skin=id;set('skin',id);apply();});
rail.appendChild(d);
});
var modeBtn=document.createElement('button');modeBtn.type='button';modeBtn.id='skRailMode';modeBtn.title='切换亮暗';modeBtn.style.cssText='width:22px;height:22px;border-radius:50%;border:1px solid var(--sk-line);cursor:pointer;background:var(--sk-surface);color:var(--sk-ink);font-size:12px;line-height:1';
modeBtn.addEventListener('click',function(){var m=cfg.mode==='dark'?'light':'dark';root.dataset.theme=m;set('theme',m);cfg.mode=m;apply();dispatchEvent(new CustomEvent('themechange',{detail:m}));});
rail.appendChild(modeBtn);
var dockBtn=document.createElement('button');dockBtn.type='button';dockBtn.title='主题舱';dockBtn.textContent='🎭';dockBtn.style.cssText='width:22px;height:22px;border-radius:50%;border:1px solid var(--sk-line);cursor:pointer;background:var(--sk-surface);font-size:12px;line-height:1';
dockBtn.addEventListener('click',function(){dock.style.display=dock.style.display==='none'?'block':'none';});
rail.appendChild(dockBtn);
function syncUI(){
dock.querySelector('#skHue').value=cfg.hueOff;dock.querySelector('#skHueV').textContent=cfg.hueOff;
dock.querySelector('#skPoster').value=Math.round(cfg.poster*100);dock.querySelector('#skPosterV').textContent=Math.round(cfg.poster*100)+'%';
dock.querySelector('#skDens').value=Math.round(cfg.density*100);dock.querySelector('#skDensV').textContent=Math.round(cfg.density*100)+'%';
dock.querySelector('#skGlow').value=Math.round(cfg.glow*100);dock.querySelector('#skGlowV').textContent=Math.round(cfg.glow*100)+'%';
dock.querySelector('#skScan').checked=cfg.scan;dock.querySelector('#skSoft').checked=cfg.soft;dock.querySelector('#skMotion').checked=cfg.motion;
dock.querySelector('#skLight').classList.toggle('btn--primary',cfg.mode==='light');
dock.querySelector('#skDark').classList.toggle('btn--primary',cfg.mode==='dark');
skinsBox.querySelectorAll('button').forEach(function(b){b.style.borderColor=b.dataset.skin===cfg.skin?'var(--accent)':'var(--sk-line)';});
rail.querySelectorAll('[data-railskin]').forEach(function(b){b.style.borderColor=b.dataset.railskin===cfg.skin?'var(--accent)':'transparent';});
modeBtn.textContent=cfg.mode==='dark'?'☀':'🌙';
}
function bindRange(id,key,fmt,div){dock.querySelector(id).addEventListener('input',function(e){cfg[key]=+e.target.value/div;set('skin-'+key==='skin-hueOff'?'skin-hue':'skin-'+key,String(cfg[key]));if(key==='hueOff')set('skin-hue',String(cfg.hueOff));apply();});}
dock.querySelector('#skHue').addEventListener('input',function(e){cfg.hueOff=+e.target.value;set('skin-hue',String(cfg.hueOff));apply();});
dock.querySelector('#skPoster').addEventListener('input',function(e){cfg.poster=+e.target.value/100;set('skin-poster',String(cfg.poster));apply();});
dock.querySelector('#skDens').addEventListener('input',function(e){cfg.density=+e.target.value/100;set('skin-density',String(cfg.density));apply();});
dock.querySelector('#skGlow').addEventListener('input',function(e){cfg.glow=+e.target.value/100;set('skin-glow',String(cfg.glow));apply();});
dock.querySelector('#skScan').addEventListener('change',function(e){cfg.scan=e.target.checked;set('skin-scan',cfg.scan?'1':'0');apply();});
dock.querySelector('#skSoft').addEventListener('change',function(e){cfg.soft=e.target.checked;set('skin-soft',cfg.soft?'1':'0');apply();});
dock.querySelector('#skMotion').addEventListener('change',function(e){cfg.motion=e.target.checked;set('skin-motion',cfg.motion?'1':'0');apply();if(cfg.motion)loop();else paint();});
dock.querySelector('#skLight').addEventListener('click',function(){root.dataset.theme='light';set('theme','light');cfg.mode='light';apply();dispatchEvent(new CustomEvent('themechange',{detail:'light'}));});
dock.querySelector('#skDark').addEventListener('click',function(){root.dataset.theme='dark';set('theme','dark');cfg.mode='dark';apply();dispatchEvent(new CustomEvent('themechange',{detail:'dark'}));});
dock.querySelector('#skClose').addEventListener('click',function(){dock.style.display='none';});
dock.querySelector('#skReset').addEventListener('click',function(){['skin','skin-poster','skin-density','skin-glow','skin-scan','skin-motion','skin-hue','skin-soft'].forEach(function(k){try{localStorage.removeItem(k);}catch(e){}});cfg={skin:'ink',mode:root.dataset.theme||'light',poster:.55,density:1,glow:.6,scan:false,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,hueOff:0,soft:false};apply();});
dock.querySelector('#skRand').addEventListener('click',function(){var ks=Object.keys(SKINS);cfg.skin=ks[Math.floor(Math.random()*ks.length)];cfg.hueOff=Math.floor(Math.random()*360)-180;set('skin',cfg.skin);set('skin-hue',String(cfg.hueOff));apply();});
document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#customToggle')){e.preventDefault();e.stopPropagation();dock.style.display=dock.style.display==='none'?'block':'none';}},true);
addEventListener('themechange',function(e){cfg.mode=e.detail||root.dataset.theme;apply();});
/* ---- 皮肤粒子引擎 ---- */
var ctx=cv.getContext('2d'),W=0,H=0,DPR=Math.min(1.5,devicePixelRatio||1),parts=[],last=0;
function resize(){W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);buildParticles();}
function buildParticles(){
parts=[];var n=Math.round(Math.min(220,(W*H)/11000)*cfg.density);
for(var i=0;i<n;i++){parts.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.6+.4,a:Math.random()*6.28,s:Math.random()*.02+.005,v:Math.random()*.6+.2,l:Math.random()*40+14});}
}
function paint(){
ctx.clearRect(0,0,W,H);
var P=SKINS[cfg.skin][cfg.mode],dark=cfg.mode==='dark';
var col=dark?accent():P.accent2;
ctx.shadowBlur=cfg.glow*(dark?16:6);ctx.shadowColor=col;
for(var i=0;i<parts.length;i++){var p=parts[i];var al=(dark?.5:.22)+Math.abs(Math.sin(p.a))*(dark?.5:.18);
if(SKINS[cfg.skin].fx==='hex'){ctx.strokeStyle=col;ctx.globalAlpha=al*.7;ctx.beginPath();for(var k=0;k<6;k++){var an=Math.PI/3*k+p.a*.2;var px=p.x+Math.cos(an)*p.l*.4,py=p.y+Math.sin(an)*p.l*.4;k?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.stroke();}
else if(SKINS[cfg.skin].fx==='barcode'){ctx.fillStyle=(i%3===0)?P.accent3:col;ctx.globalAlpha=al*.8;ctx.fillRect(p.x,p.y,2,p.l);}
else{ctx.fillStyle=(i%7===0)?P.accent3:(dark?'#FFFFFF':P.accent2);ctx.globalAlpha=al;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();}
}
ctx.globalAlpha=1;ctx.shadowBlur=0;
}
function loop(ts){requestAnimationFrame(loop);if(!cfg.motion||document.hidden)return;if(ts&&ts-last<33)return;last=ts||0;
for(var i=0;i<parts.length;i++){var p=parts[i];p.a+=p.s;if(SKINS[cfg.skin].fx==='barcode'){p.y+=p.v*2;if(p.y>H+50){p.y=-50;p.x=Math.random()*W;}}else if(SKINS[cfg.skin].fx==='hex'){p.y-=p.v*.4;if(p.y<-60){p.y=H+60;p.x=Math.random()*W;}}}
paint();}
addEventListener('resize',function(){resize();paint();});
resize();apply();if(cfg.motion)requestAnimationFrame(loop);else paint();
})();