#!/usr/bin/env node
/* 站点生成器：feed.xml / sitemap.xml / robots.txt / posts/{n}/index.html（OG 快照）/ tags.html
 * 运行环境：GitHub Actions（Node 20，内置 fetch）。本地也可：GITHUB_REPOSITORY=comxust/123 node scripts/generate.mjs */
import { writeFileSync, mkdirSync, readdirSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import { deflateSync } from 'node:zlib';

const REPO = process.env.GITHUB_REPOSITORY || 'comxust/123';
const SITE_URL = (process.env.SITE_URL || 'https://comxust.github.io/' + REPO.split('/')[1]).replace(/\/$/, '');
const OUT = process.env.OUTPUT_DIR || '.';
const TOKEN = process.env.GITHUB_TOKEN || '';
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'site-gen' };
if (TOKEN) headers.Authorization = 'Bearer ' + TOKEN;

async function fetchAllIssues() {
  let all = [], page = 1;
  for (;;) {
    const res = await fetch('https://api.github.com/repos/' + REPO + '/issues?state=open&sort=created&direction=desc&per_page=100&page=' + page, { headers });
    if (!res.ok) throw new Error('issues page ' + page + ' -> HTTP ' + res.status);
    const items = await res.json();
    // 白名单：只生成「已发布」文章；排除草稿 / 待审投稿 / meta 页（与前端 pubOk 口径一致）
    all = all.concat(items.filter(i =>
      !i.pull_request &&
      i.labels.some(l => l.name === 'published') &&
      !i.labels.some(l => l.name === 'draft' || l.name === 'submission' || l.name.indexOf('meta:') === 0)
    ));
    const link = res.headers.get('link') || '';
    if (!/rel="next"/.test(link) || page >= 20) break;
    page++;
  }
  return all;
}

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
}
function wordCountMd(t){t=t||'';return (t.match(/[\u4e00-\u9fa5]/g)||[]).length+(t.match(/[a-zA-Z0-9_]+/g)||[]).length;}
function readMinMd(t){return Math.max(1,Math.round(wordCountMd(t)/400));}
function plain(md) {
  return (md || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>`|]/g, '')
    .replace(/\s+/g, ' ').trim();
}

function genFeed(posts) {
  const updated = posts.length ? posts[0].updated_at : new Date().toISOString();
  const entries = posts.map(p => {
    const content = plain(p.body).slice(0, 4000);
    const fullHtml = marked.parse(normalizeImageMD(p.body || '').replace(/<!--[\s\S]*?-->/g, ''));
    const cats = (p.labels || []).map(l => '    <category term="' + esc(l.name) + '" />').join('\n');
    return '  <entry>\n' +
      '    <title>' + esc(p.title) + '</title>\n' +
      '    <link href="' + SITE_URL + '/posts/' + p.number + '/" rel="alternate" />\n' +
      '    <id>' + SITE_URL + '/posts/' + p.number + '/</id>\n' +
      '    <published>' + esc(p.created_at) + '</published>\n' +
      '    <updated>' + esc(p.updated_at) + '</updated>\n' +
      '    <author><name>' + esc(p.user && p.user.login === 'github-actions[bot]' ? '每日英语编辑部' : (p.user && p.user.login)) + '</name></author>\n' + cats + '\n' +
      '    <summary>' + esc(content.slice(0, 300)) + '</summary>\n' +
      '    <content type="html">' + esc(fullHtml) + '</content>\n' +
      '  </entry>';
  }).join('\n');
  return '<?xml version="1.0" encoding="utf-8"?>\n' +
    '<feed xmlns="http://www.w3.org/2005/Atom">\n' +
    '  <title>每日英语</title>\n' +
    '  <subtitle>以 GitHub Issues 为数据库的纯静态博客</subtitle>\n' +
    '  <link href="' + SITE_URL + '/" rel="alternate" />\n' +
    '  <link href="' + SITE_URL + '/feed.xml" rel="self" />\n' +
    '  <id>' + SITE_URL + '/</id>\n' +
    '  <updated>' + esc(updated) + '</updated>\n' + entries + '\n</feed>\n';
}

function genSitemap(posts) {
  const head = posts.length ? posts[0].updated_at : null;
  const urls = [{ loc: SITE_URL + '/', pri: '1.0', mod: head }, { loc: SITE_URL + '/tags.html', pri: '0.6', mod: null }]
    .concat(posts.map(p => ({ loc: SITE_URL + '/posts/' + p.number + '/', pri: '0.8', mod: p.updated_at })));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => '  <url><loc>' + u.loc + '</loc>' + (u.mod ? '<lastmod>' + esc(u.mod) + '</lastmod>' : '') + '<changefreq>weekly</changefreq><priority>' + u.pri + '</priority></url>').join('\n') +
    '\n</urlset>\n';
}

function genRobots() {
  return 'User-agent: *\nAllow: /\nDisallow: /admin.html\nSitemap: ' + SITE_URL + '/sitemap.xml\n';
}

const HEAD_BOOT = `<script>(function(){function g(k,d){try{var v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}}function cl(v,a,b){return Math.max(a,Math.min(b,v));}var P={warm:{h:24,ns:26},cool:{h:212,ns:20},ink:{h:12,ns:8},mo:{h:12,ns:8}};var pre=P[g('skin-preset','ink')]?g('skin-preset','ink'):'ink';var hc=g('skin-huec','');var h=hc===''?P[pre].h:(+hc);var ns=P[pre].ns;var sat=+g('skin-sat','72');var lit=+g('skin-lit','0');var mode=g('skin-mode','system');var dark=mode==='dark'?true:(mode==='light'?false:matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement.style;r.setProperty('--accent','hsl('+h+', '+sat+'%, '+cl((dark?62:42)+lit,8,92)+'%)');r.setProperty('--sk-accent2','hsl('+((h+160)%360)+', '+sat+'%, '+(dark?60:40)+'%)');r.setProperty('--sk-accent3','hsl('+((h+45)%360)+', '+sat+'%, '+(dark?62:45)+'%)');if(dark){r.setProperty('--sk-paper','hsl('+h+','+ns+'%,'+cl(7+lit*.3,2,20)+'%)');r.setProperty('--sk-surface','hsl('+h+','+Math.max(4,ns-4)+'%,'+cl(11+lit*.3,4,26)+'%)');r.setProperty('--sk-ink','hsl('+h+',10%,92%)');r.setProperty('--sk-muted','hsl('+h+',6%,64%)');r.setProperty('--sk-line','hsl('+h+','+Math.max(4,ns-2)+'%,20%)');}else{r.setProperty('--sk-paper','hsl('+h+','+ns+'%,'+cl(96+lit*.2,80,99)+'%)');r.setProperty('--sk-surface','hsl('+h+','+Math.min(40,ns+6)+'%,'+cl(99+lit*.1,84,100)+'%)');r.setProperty('--sk-ink','hsl('+h+',16%,12%)');r.setProperty('--sk-muted','hsl('+h+',8%,40%)');r.setProperty('--sk-line','hsl('+h+','+Math.max(6,ns-6)+'%,86%)');}var c='hsl('+h+', '+sat+'%, '+cl((dark?62:42)+lit,8,92)+'%)';var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="'+c+'"/><text x="32" y="42" font-size="34" text-anchor="middle" fill="#fff" font-family="serif">英</text></svg>';var old=document.querySelectorAll('link[rel~="icon"]');for(var i=0;i<old.length;i++){old[i].parentNode.removeChild(old[i]);}var l=document.createElement('link');l.rel='icon';l.href='data:image/svg+xml,'+encodeURIComponent(svg);document.head.appendChild(l);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',c);})();</script>\n`;

function postPage(p, slug) {
  const desc = plain(p.body).slice(0, 160) || p.title;
  const url = SITE_URL + '/posts/' + (slug || p.number) + '/';
  const spa = SITE_URL + '/index.html#/post/' + p.number;
  const penM = (p.body || '').match(/<!--\s*投稿人[：:]\s*(.+?)\s*-->/);
  const pen = penM ? penM[1] : '';
  const html = marked.parse(normalizeImageMD(p.body || '').replace(/<!--[\s\S]*?-->/g, ''));
  const ogImg = existsSync(join(OUT, 'assets/img/og-default.png')) ? SITE_URL + '/assets/img/og-default.png' : '';
  const jsonld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: desc, datePublished: p.created_at, dateModified: p.updated_at, author: { '@type': 'Person', name: (p.user && p.user.login === 'github-actions[bot]') ? '每日英语编辑部' : ((p.user && p.user.login) || 'comxust') }, mainEntityOfPage: url, url: url };
  if (ogImg) jsonld.image = ogImg;
  return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + esc(p.title) + ' · 每日英语</title>\n' +
    '<meta name="description" content="' + esc(desc) + '">\n' +
    '<link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:type" content="article">\n' +
    '<meta property="og:title" content="' + esc(p.title) + '">\n' +
    '<meta property="og:description" content="' + esc(desc) + '">\n' +
    '<meta property="og:url" content="' + url + '">\n' +
    '<meta property="og:site_name" content="每日英语">\n' +
    '<meta property="article:published_time" content="' + esc(p.created_at) + '">\n' +
    (ogImg ? '<meta property="og:image" content="' + ogImg + '">\n<meta name="twitter:card" content="summary_large_image">\n' : '<meta name="twitter:card" content="summary">\n') +
    '<script type="application/ld+json">' + JSON.stringify(jsonld).replace(/</g, '\\u003c') + '</script>\n' +
    '<style>\n' +
    '  body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; color: #333; background: #fff; }\n' +
    '  .post-head h1 { font-size: 2rem; margin-bottom: 0.5rem; }\n' +
    '  .meta { color: #666; font-size: 0.9rem; margin-bottom: 2rem; }\n' +
    '  .byline { color: #0066cc; font-weight: 600; }\n' +
    '  .post-body img { max-width: 100%; height: auto; }\n' +
    '  .post-body pre { background: #f6f8fa; padding: 1rem; border-radius: 6px; overflow-x: auto; }\n' +
    '  .post-body code { background: #f6f8fa; padding: 0.2em 0.4em; border-radius: 3px; }\n' +
    '  .post-body pre code { background: transparent; padding: 0; }\n' +
    '  .back-link { display: inline-block; margin-bottom: 2rem; color: #0066cc; text-decoration: none; }\n' +
    '  @media (prefers-color-scheme: dark) {\n' +
    '    body { background: #1a1a1a; color: #e0e0e0; }\n' +
    '    .post-body pre, .post-body code { background: #2d2d2d; }\n' +
    '    .byline { color: #79b8ff; }\n' +
    '  }\n' +
    '</style>\n' +
    '</head>\n<body>\n' +
    '<a href="../../index.html" class="back-link">← 返回首页</a>\n' +
    '<article class="post">\n' +
    '  <header class="post-head"><h1>' + esc(p.title) + '</h1>\n' +
    '  <div class="meta"><time>发布于 ' + p.created_at.slice(0,10) + '</time>' + (pen ? ' · 署名 <b class="byline">' + esc(pen) + '</b>（访客投稿）' : '') + '</div></header>\n' +
    '  <div class="post-body">' + html + '</div>\n' +
    '</article>\n' +
    '<section style="margin-top:3rem;"><h2 style="font-size:1.2rem;">评论</h2><div id="giscus-box"></div></section>\n' +
    '<script src="https://giscus.app/client.js" data-repo="comxust/123" data-repo-id="R_kgDOWE6FyA" data-category="Announcements" data-category-id="DIC_kwDOWE6FyM4DM8jv" data-mapping="specific" data-term="post-' + p.number + '" data-strict="1" data-reactions-enabled="0" data-emit-metadata="0" data-input-position="top" data-loading="lazy" data-theme="preferred_color_scheme" data-lang="zh-CN" crossorigin="anonymous" async></script>\n' +
    '<footer style="margin-top: 2rem; text-align: center; color: #999; font-size: 0.8rem;">\n' +
    '  <a href="' + spa + '">在博客中阅读 (目录 / 朗读 / 双语对照)</a>\n' +
    '</footer>\n' +
    '</body>\n</html>\n';
}

function tagsPage(posts) {
  const counts = {};
  posts.forEach(p => (p.labels || []).forEach(l => { counts[l.name] = (counts[l.name] || 0) + 1; }));
  const spa = SITE_URL + '/index.html#/tags';
  return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n<title>标签 · 每日英语</title>\n' +
    '<link rel="canonical" href="' + spa + '">\n<script>location.replace("' + spa + '");</script>\n' +
    '</head>\n<body>\n<h1>标签</h1>\n<ul>\n' +
    Object.keys(counts).map(t => '<li><a href="' + SITE_URL + '/index.html#/tag/' + encodeURIComponent(t) + '">' + esc(t) + ' (' + counts[t] + ')</a></li>').join('\n') +
    '\n</ul>\n</body>\n</html>\n';
}

function cleanup(posts) {
  const dir = join(OUT, 'posts');
  if (!existsSync(dir)) return;
  const keep = new Set(posts.map(p => String(p.number)));
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && !keep.has(entry.name)) rmSync(join(dir, entry.name), { recursive: true, force: true });
  }
}
/* ========== slug 永久链接 ========== */
function slugOfNode(p) {
  const m = (p.body || '').match(/^<!--\s*slug[：:]\s*([A-Za-z0-9][A-Za-z0-9-]{0,60})\s*-->/mi);
  if (!m) return '';
  const s = m[1].toLowerCase().replace(/-+$/, '');
  return /^[a-z0-9][a-z0-9-]*$/.test(s) ? s : '';
}
function assignSlugs(posts) {
  const map = new Map(), used = new Set(posts.map(p => String(p.number)));
  for (const p of posts) {
    let s = slugOfNode(p);
    if (!s) continue;
    const base = s; let i = 2;
    while (used.has(s)) s = base + '-' + (i++);
    used.add(s); map.set(p.number, s);
  }
  return map;
}
function redirectPage(p, slug) {
  const to = SITE_URL + '/posts/' + slug + '/';
  return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n' +
    '<title>' + esc(p.title) + ' · 每日英语</title>\n' +
    '<link rel="canonical" href="' + to + '">\n' +
    '<meta http-equiv="refresh" content="0;url=' + to + '">\n' +
    '<script>location.replace("' + to + '");</script>\n' +
    '</head>\n<body>\n<p>本文永久地址：<a href="' + to + '">' + to + '</a></p>\n</body>\n</html>\n';
}
function retargetLinks(posts, slugs) {
  for (const f of ['feed.xml', 'sitemap.xml']) {
    const path = join(OUT, f);
    if (!existsSync(path)) continue;
    let txt = readFileSync(path, 'utf8');
    for (const p of posts) {
      const s = slugs.get(p.number);
      if (s) txt = txt.split('/posts/' + p.number + '/').join('/posts/' + s + '/');
    }
    writeFileSync(path, txt);
  }
}
function cleanupDirs(posts, slugs) {
  const root = join(OUT, 'posts');
  if (!existsSync(root)) return;
  const keep = new Set();
  for (const p of posts) {
    keep.add(String(p.number));
    const s = slugs.get(p.number);
    if (s) keep.add(s);
  }
  for (const name of readdirSync(root)) {
    if (!keep.has(name)) rmSync(join(root, name), { recursive: true, force: true });
  }
}
function normalizeImageMD(s){
  return String(s==null?'':s)
    .replace(/(!?\[[^\]\n]*\])[ \t]*\r?\n[ \t]*\(/g,'$1(')
    .replace(/(!?\[[^\]\n]*\]\()[ \t]*\r?\n[ \t]*/g,'$1')
    .replace(/(!?\[[^\]\n]*\]\([^)\n]*?)[ \t]*\r?\n[ \t]*([^)\n]*\))/g,'$1$2)');
}
async function fetchGiscusCounts() {
  const parts = REPO.split('/');
  const query = '{ repository(owner:"' + parts[0] + '", name:"' + parts[1] + '") { discussions(first:100, orderBy:{field:CREATED_AT, direction:DESC}) { nodes { title comments { totalCount } } } } }';
  try {
    const r = await fetch('https://api.github.com/graphql', { method:'POST', headers:{ Authorization:'bearer ' + process.env.GITHUB_TOKEN, 'Content-Type':'application/json' }, body: JSON.stringify({ query }) });
    if (!r.ok) return {};
    const j = await r.json();
    const nodes = (j.data && j.data.repository && j.data.repository.discussions && j.data.repository.discussions.nodes) || [];
    const map = {};
    for (const n of nodes) {
      const t = n.title || '';
      const m = t.match(/^post-(\d+)$/) || t.match(/#(\d+)$/);
      if (m) map[+m[1]] = (n.comments && n.comments.totalCount) || 0;
    }
    return map;
  } catch (e) { return {}; }
}
/* ========== 首页静态注入（弱 JS 爬虫可见） ========== */
function injectHome(posts, slugs) {
  const path = join(OUT, 'index.html');
  if (!existsSync(path)) return;
  let html = readFileSync(path, 'utf8');
  const START = '<!--static-home:start-->', END = '<!--static-home:end-->';
  const items = posts.slice(0, 30).map(p =>
    '<li><a href="' + SITE_URL + '/posts/' + (slugs.get(p.number) || p.number) + '/">' + esc(p.title) + '</a> <time>' + esc(p.created_at.slice(0, 10)) + '</time></li>'
  ).join('');
  const block = START + '<section class="static-home" style="max-width:800px;margin:2rem auto;padding:0 1rem;"><h2>最新文章</h2><ul>' + items + '</ul><p><a href="' + SITE_URL + '/tags.html">标签</a> · <a href="' + SITE_URL + '/feed.xml">RSS 订阅</a></p></section><noscript><p style="text-align:center;">启用 JavaScript 可获得完整阅读体验。</p></noscript>' + END;
  const i = html.indexOf(START), j = html.indexOf(END);
  if (i >= 0 && j > i) html = html.slice(0, i) + block + html.slice(j + END.length);
  else html = html.replace('<main id="view" class="container">', '<main id="view" class="container">' + block);
  writeFileSync(path, html);
  console.log('[site-gen] static home injected');
}
async function fetchReactionsAll(posts) {
  const map = {};
  for (const p of posts) {
    try {
      const r = await fetch('https://api.github.com/repos/' + REPO + '/issues/' + p.number + '/reactions?per_page=100', { headers });
      if (!r.ok) continue;
      const arr = await r.json();
      const m = {};
      arr.forEach(x => { m[x.content] = (m[x.content] || 0) + 1; });
      map[p.number] = m;
    } catch (e) {}
  }
  return map;
}
async function fetchMeta() {
  const out = {};
  for (const label of ['meta:about', 'meta:now', 'meta:friends', 'meta:status']) {
    try {
      const r = await fetch('https://api.github.com/repos/' + REPO + '/issues?state=open&labels=' + encodeURIComponent(label) + '&per_page=1', { headers });
      if (!r.ok) continue;
      const arr = await r.json();
      if (arr.length) out[label] = { title: arr[0].title, body: (arr[0].body || '').replace(/^<!--\s*IP[：:][\s\S]*?-->\n?/gm, ''), updated_at: arr[0].updated_at };
    } catch (e) {}
  }
  return out;
}

async function main() {
  console.log('[site-gen] repo=' + REPO + ' site=' + SITE_URL);
  const posts = await fetchAllIssues();
  console.log('[site-gen] ' + posts.length + ' published posts');
  const slugs = assignSlugs(posts);
  const gc = await fetchGiscusCounts();
  const rx = await fetchReactionsAll(posts);
  const meta = await fetchMeta();
  writeFileSync(join(OUT, 'feed.xml'), genFeed(posts));
  writeFileSync(join(OUT, 'sitemap.xml'), genSitemap(posts));
  writeFileSync(join(OUT, 'robots.txt'), genRobots());
  writeFileSync(join(OUT, 'tags.html'), tagsPage(posts));
  injectHome(posts, slugs);

  // 生成 posts.json 供前端优先读取，避免 API 限流；body 抹除 IP 注释（双保险）
  const cleanBody = p => (p.body || '').replace(/^<!--\s*(IP|topic)[：:][\s\S]*?-->\n?/gm, '');
  const postsJson = posts.map(p => ({
    number: p.number,
    title: p.title,
    created_at: p.created_at,
    updated_at: p.updated_at,
    comments: p.comments,
    labels: p.labels.map(l => l.name),
    slug: slugs.get(p.number) || '',
    gc: gc[p.number] || 0,
    rx: rx[p.number] || {},
    words: wordCountMd(p.body),
    readmin: readMinMd(p.body),
    sum: plain(p.body).slice(0, 200),
    user: p.user ? { login: p.user.login } : null
  }));
  writeFileSync(join(OUT, 'posts.json'), JSON.stringify({ generated: new Date().toISOString(), posts: postsJson }));
  writeFileSync(join(OUT, 'meta.json'), JSON.stringify(meta));
  for (const p of posts) {
    const dn = join(OUT, 'posts', String(p.number));
    mkdirSync(dn, { recursive: true });
    writeFileSync(join(dn, 'post.json'), JSON.stringify({
      number: p.number, title: p.title, created_at: p.created_at, updated_at: p.updated_at,
      labels: p.labels.map(l => l.name), slug: slugs.get(p.number) || '',
      gc: gc[p.number] || 0, rx: rx[p.number] || {},
      words: wordCountMd(p.body), readmin: readMinMd(p.body),
      user: p.user ? { login: p.user.login } : null,
      body: cleanBody(p)
    }));
  }

  for (const p of posts) {
    const slug = slugs.get(p.number);
    const dn = join(OUT, 'posts', String(p.number));
    mkdirSync(dn, { recursive: true });
    if (slug) {
      writeFileSync(join(dn, 'index.html'), redirectPage(p, slug));
      const ds = join(OUT, 'posts', slug);
      mkdirSync(ds, { recursive: true });
      writeFileSync(join(ds, 'index.html'), postPage(p, slug));
    } else {
      writeFileSync(join(dn, 'index.html'), postPage(p));
    }
  }
  retargetLinks(posts, slugs);
  cleanupDirs(posts, slugs);
  console.log('[site-gen] done: feed.xml, sitemap.xml, robots.txt, tags.html, posts.json, posts/*');
}
main().catch(e => { console.error('[site-gen] FAILED:', e.message); process.exit(1); });
/* ========== OG 分享卡片（构建期出图，无依赖） ========== */
const CRC_T=(()=>{const t=new Int32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c;}return t;})();
function crc32(b){let c=-1;for(let i=0;i<b.length;i++)c=CRC_T[(c^b[i])&0xFF]^(c>>>8);return (c^-1)>>>0;}
function pchunk(type,data){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type,'ascii'),data]);const crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(td));return Buffer.concat([len,td,crc]);}
function encodePNG(w,h,px){const stride=w*4;const raw=Buffer.alloc(h*(stride+1));for(let y=0;y<h;y++){raw[y*(stride+1)]=0;Buffer.from(px.buffer,px.byteOffset+y*stride,stride).copy(raw,y*(stride+1)+1);}const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(w,0);ihdr.writeUInt32BE(h,4);ihdr[8]=8;ihdr[9]=6;return Buffer.concat([Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]),pchunk('IHDR',ihdr),pchunk('IDAT',deflateSync(raw)),pchunk('IEND',Buffer.alloc(0))]);}
function genOG(){
  const W=1200,H=630,px=new Uint8Array(W*H*4);
  const BG=[200,64,26],CREAM=[247,244,238],AMBER=[255,180,84];
  function set(x,y,c,a){x=x|0;y=y|0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;px[i]=c[0];px[i+1]=c[1];px[i+2]=c[2];px[i+3]=Math.round(255*(a==null?1:a));}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)set(x,y,BG);
  const cx=430,cy=315,a=210,b=210;
  for(let y=cy-b;y<=cy+b;y++)for(let x=cx-a;x<=cx+a;x++){const nx=Math.abs(x-cx)/a,ny=Math.abs(y-cy)/b;if(Math.pow(nx,2/3)+Math.pow(ny,2/3)<=1)set(x,y,CREAM);}
  const stars=[[760,150,10,CREAM],[880,240,6,AMBER],[960,330,12,CREAM],[880,430,7,AMBER],[760,500,9,CREAM],[1060,180,5,AMBER],[1080,470,6,CREAM]];
  for(const s of stars){for(let y=s[1]-s[2];y<=s[1]+s[2];y++)for(let x=s[0]-s[2];x<=s[0]+s[2];x++){if((x-s[0])*(x-s[0])+(y-s[1])*(y-s[1])<=s[2]*s[2])set(x,y,s[3]);}}
  for(let x=24;x<W-24;x++){set(x,24,CREAM,0.5);set(x,H-25,CREAM,0.5);}
  for(let y=24;y<H-24;y++){set(24,y,CREAM,0.5);set(W-25,y,CREAM,0.5);}
  mkdirSync(join(OUT,'assets','img'),{recursive:true});
  writeFileSync(join(OUT,'assets','img','og-default.png'),encodePNG(W,H,px));
  console.log('[site-gen] og card written');
}
genOG();
/* ========== PWA PNG 图标 ========== */
function genIcons() {
  function icon(S) {
    const px = new Uint8Array(S * S * 4);
    const BG = [200, 64, 26], CREAM = [247, 244, 238], AMBER = [255, 180, 84];
    function set(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= S || y >= S) return; const i = (y * S + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) set(x, y, BG);
    const cx = S / 2, cy = S / 2, r = S * 0.30;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const nx = Math.abs(x - cx) / r, ny = Math.abs(y - cy) / r;
      if (Math.pow(nx, 2 / 3) + Math.pow(ny, 2 / 3) <= 1) set(x, y, CREAM);
    }
    const sr = S * 0.05, sx = S * 0.72, sy = S * 0.28;
    for (let y = Math.floor(sy - sr); y <= sy + sr; y++) for (let x = Math.floor(sx - sr); x <= sx + sr; x++) {
      if ((x - sx) * (x - sx) + (y - sy) * (y - sy) <= sr * sr) set(x, y, AMBER);
    }
    return encodePNG(S, S, px);
  }
  mkdirSync(join(OUT, 'assets', 'img'), { recursive: true });
  writeFileSync(join(OUT, 'assets', 'img', 'icon-192.png'), icon(192));
  writeFileSync(join(OUT, 'assets', 'img', 'icon-512.png'), icon(512));
  writeFileSync(join(OUT, 'assets', 'img', 'apple-touch-icon.png'), icon(180));
  console.log('[site-gen] pwa icons written');
}
genIcons();