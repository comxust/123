/* ============ 通用工具 & GitHub API（前台无需 Token） ============ */
const Blog = (() => {
  const LS_REPO = 'blog.repo';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ---- 仓库配置 ---- */
  function getRepo() {
    // URL ?repo=owner/repo 优先，其次 localStorage
    const fromUrl = new URLSearchParams(location.search).get('repo');
    if (fromUrl && /^\S+\/\S+$/.test(fromUrl)) return fromUrl.trim();
    return localStorage.getItem(LS_REPO) || '';
  }
  function setRepo(repo) { localStorage.setItem(LS_REPO, repo.trim()); }
  function isValidRepo(r) { return /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test((r || '').trim()); }

  /* ---- 基础请求 ---- */
  async function gh(path, options = {}) {
    const headers = Object.assign({ Accept: 'application/vnd.github+json' }, options.headers || {});
    if (options.token) headers.Authorization = 'Bearer ' + options.token;
    const res = await fetch('https://api.github.com' + path, Object.assign({}, options, { headers }));
    if (res.status === 204) return null;
    let data = null;
    try { data = await res.json(); } catch (e) { /* ignore */ }
    if (!res.ok) {
      const msg = (data && data.message) ? data.message : ('HTTP ' + res.status);
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  /* ---- 解析 Link 头，取最后一页页码 ---- */
  function lastPage(linkHeader) {
    if (!linkHeader) return 1;
    let max = 1;
    linkHeader.split(',').forEach(part => {
      const m = part.match(/[?&]page=(\d+).*rel=["']?last["']?/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return max;
  }

  /* ---- 前台读取（公开 API，无 Token） ---- */
  async function listIssues(page = 1, per = 20) {
    const repo = getRepo();
    const res = await fetch(
      `https://api.github.com/repos/${repo}/issues?state=open&sort=created&direction=desc&per_page=${per}&page=${page}`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );
    if (!res.ok) {
      const err = new Error(((await res.json().catch(() => ({}))) || {}).message || ('HTTP ' + res.status));
      err.status = res.status;
      throw err;
    }
    return { items: (await res.json()).filter(i => !i.pull_request), lastPage: lastPage(res.headers.get('Link')) };
  }

  async function getIssue(number) {
    const issue = await gh(`/repos/${getRepo()}/issues/${number}`);
    if (issue.pull_request) return null;
    let body = issue.body || '';
    // 正文为空时尝试获取原文（偶发缓存问题兜底）
    if (!body && issue.url) {
      try { body = (await gh(issue.url.replace('https://api.github.com', ''))).body || ''; } catch (e) {}
    }
    return issue;
  }

  /* ---- Markdown 渲染 ---- */
  function renderMarkdown(md) {
    if (typeof marked === 'undefined') {
      // CDN 加载失败的兜底：纯文本展示
      const pre = document.createElement('pre');
      pre.textContent = md;
      return pre.outerHTML;
    }
    marked.setOptions({ gfm: true, breaks: true });
    // marked.parse 输出为 HTML；GitHub Issue 内容视为可信来源
    return marked.parse(md || '');
  }

  /* ---- 摘要：去 Markdown 标记，截断 ---- */
  function excerpt(body, len = 120) {
    let text = (body || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`[^`]*`/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^[>\-*+]\s+/gm, '')
      .replace(/[*_~#>|]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return text.length > len ? text.slice(0, len) + '…' : text;
  }

  function fmtDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function escapeHtml(s) {
    return (s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ---- Toast ---- */
  function toast(msg, type = 'info', ms = 2600) {
    let box = $('#toast-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'toast-box';
      document.body.appendChild(box);
    }
    const t = document.createElement('div');
    t.className = 'toast toast-' + type;
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.classList.add('fade'); setTimeout(() => t.remove(), 300); }, ms);
  }

  return { $, $$, getRepo, setRepo, isValidRepo, gh, listIssues, getIssue, renderMarkdown, excerpt, fmtDate, escapeHtml, toast };
})();
