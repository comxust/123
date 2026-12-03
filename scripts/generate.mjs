#!/usr/bin/env node
/* 站点生成器：feed.xml / sitemap.xml / robots.txt / posts/{n}/index.html（OG 快照）/ tags.html
 * 运行环境：GitHub Actions（Node 20，内置 fetch）。本地也可：GITHUB_REPOSITORY=comxust/123 node scripts/generate.mjs */
import { writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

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
    all = all.concat(items.filter(i => !i.pull_request && !i.labels.some(l => l.name === 'draft')));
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
function plain(md) {
  return (md || '')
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
    const cats = (p.labels || []).map(l => '    <category term="' + esc(l.name) + '" />').join('\n');
    return '  <entry>\n' +
      '    <title>' + esc(p.title) + '</title>\n' +
      '    <link href="' + SITE_URL + '/posts/' + p.number + '/" rel="alternate" />\n' +
      '    <id>' + SITE_URL + '/posts/' + p.number + '/</id>\n' +
      '    <published>' + esc(p.created_at) + '</published>\n' +
      '    <updated>' + esc(p.updated_at) + '</updated>\n' +
      '    <author><name>' + esc(p.user && p.user.login) + '</name></author>\n' + cats + '\n' +
      '    <summary>' + esc(content.slice(0, 300)) + '</summary>\n' +
      '    <content type="html">' + esc('<p>' + content.replace(/\n/g, '<br/>') + '</p><p><a href="' + SITE_URL + '/posts/' + p.number + '/">阅读全文 →</a></p>') + '</content>\n' +
      '  </entry>';
  }).join('\n');
  return '<?xml version="1.0" encoding="utf-8"?>\n' +
    '<feed xmlns="http://www.w3.org/2005/Atom">\n' +
    '  <title>墨与朱印</title>\n' +
    '  <subtitle>以 GitHub Issues 为数据库的纯静态博客</subtitle>\n' +
    '  <link href="' + SITE_URL + '/" rel="alternate" />\n' +
    '  <link href="' + SITE_URL + '/feed.xml" rel="self" />\n' +
    '  <id>' + SITE_URL + '/</id>\n' +
    '  <updated>' + esc(updated) + '</updated>\n' + entries + '\n</feed>\n';
}

function genSitemap(posts) {
  const urls = [{ loc: SITE_URL + '/', pri: '1.0' }, { loc: SITE_URL + '/index.html', pri: '1.0' }, { loc: SITE_URL + '/tags.html', pri: '0.6' }]
    .concat(posts.map(p => ({ loc: SITE_URL + '/posts/' + p.number + '/', pri: '0.8' })));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => '  <url><loc>' + u.loc + '</loc><changefreq>weekly</changefreq><priority>' + u.pri + '</priority></url>').join('\n') +
    '\n</urlset>\n';
}

function genRobots() {
  return 'User-agent: *\nAllow: /\nDisallow: /admin.html\nSitemap: ' + SITE_URL + '/sitemap.xml\n';
}

function snapshot(p) {
  const desc = plain(p.body).slice(0, 160) || p.title;
  const url = SITE_URL + '/posts/' + p.number + '/';
  const spa = SITE_URL + '/index.html#/post/' + p.number;
  const ld = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: p.title, description: desc, datePublished: p.created_at, dateModified: p.updated_at,
    author: { '@type': 'Person', name: p.user && p.user.login },
    mainEntityOfPage: url, url: url
  });
  return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n' +
    '<title>' + esc(p.title) + ' · 墨与朱印</title>\n' +
    '<meta name="description" content="' + esc(desc) + '">\n' +
    '<link rel="canonical" href="' + spa + '">\n' +
    '<meta property="og:type" content="article">\n' +
    '<meta property="og:title" content="' + esc(p.title) + '">\n' +
    '<meta property="og:description" content="' + esc(desc) + '">\n' +
    '<meta property="og:url" content="' + url + '">\n' +
    '<meta property="og:site_name" content="墨与朱印">\n' +
    '<meta property="article:published_time" content="' + esc(p.created_at) + '">\n' +
    '<meta name="twitter:card" content="summary">\n' +
    '<meta name="twitter:title" content="' + esc(p.title) + '">\n' +
    '<meta name="twitter:description" content="' + esc(desc) + '">\n' +
    '<script type="application/ld+json">' + ld + '</script>\n' +
    '<script>location.replace("' + spa + '");</script>\n' +
    '<meta http-equiv="refresh" content="0;url=' + spa + '">\n' +
    '</head>\n<body>\n<article>\n<h1>' + esc(p.title) + '</h1>\n<p>' + esc(desc) + '…</p>\n' +
    '<p><a href="' + spa + '">阅读全文 →</a></p>\n</article>\n</body>\n</html>\n';
}

function tagsPage(posts) {
  const counts = {};
  posts.forEach(p => (p.labels || []).forEach(l => { counts[l.name] = (counts[l.name] || 0) + 1; }));
  const spa = SITE_URL + '/index.html#/tags';
  return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n<title>标签 · 墨与朱印</title>\n' +
    '<link rel="canonical" href="' + spa + '">\n<script>location.replace("' + spa + '");</script>\n</head>\n<body>\n<h1>标签</h1>\n<ul>\n' +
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

async function main() {
  console.log('[site-gen] repo=' + REPO + ' site=' + SITE_URL);
  const posts = await fetchAllIssues();
  console.log('[site-gen] ' + posts.length + ' published posts');
  writeFileSync(join(OUT, 'feed.xml'), genFeed(posts));
  writeFileSync(join(OUT, 'sitemap.xml'), genSitemap(posts));
  writeFileSync(join(OUT, 'robots.txt'), genRobots());
  writeFileSync(join(OUT, 'tags.html'), tagsPage(posts));
  for (const p of posts) {
    const d = join(OUT, 'posts', String(p.number));
    mkdirSync(d, { recursive: true });
    writeFileSync(join(d, 'index.html'), snapshot(p));
  }
  cleanup(posts);
  console.log('[site-gen] done: feed.xml, sitemap.xml, robots.txt, tags.html, posts/*');
}
main().catch(e => { console.error('[site-gen] FAILED:', e.message); process.exit(1); });