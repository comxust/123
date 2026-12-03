/* ============ 首页逻辑：列表 + 详情（hash 路由） ============ */
(() => {
  const { $, getRepo, setRepo, isValidRepo, listIssues, getIssue, renderMarkdown, excerpt, fmtDate, escapeHtml, toast } = Blog;

  let page = 1;
  let lastPage = 1;
  let items = [];       // 已加载的文章（issue 对象）
  let loading = false;

  /* ---------- 视图切换 ---------- */
  function show(viewId) {
    ['setup-view', 'list-view', 'detail-view'].forEach(id => {
      $('#' + id).classList.toggle('hidden', id !== viewId);
    });
    window.scrollTo(0, 0);
  }

  /* ---------- 列表渲染 ---------- */
  function postCard(it) {
    const tags = (it.labels || []).map(l =>
      `<span class="tag" style="background:${l.color === 'ededed' ? '#f1f0f0' : '#' + l.color + '22'};color:#${l.color === 'ededed' ? '6b7280' : l.color}">${escapeHtml(l.name)}</span>`
    ).join('');
    return `
      <a class="post-card" href="#/post/${it.number}">
        <h3 class="post-title">${escapeHtml(it.title)}</h3>
        <p class="post-excerpt">${escapeHtml(excerpt(it.body)) || '<em>（无正文）</em>'}</p>
        <div class="post-meta">
          <span>📅 ${fmtDate(it.created_at)}</span>
          <span>💬 ${it.comments}</span>
          ${tags}
        </div>
      </a>`;
  }

  function renderList() {
    const kw = ($('#search-input').value || '').trim().toLowerCase();
    const filtered = kw ? items.filter(i => (i.title || '').toLowerCase().includes(kw)) : items;
    $('#post-list').innerHTML = filtered.length
      ? filtered.map(postCard).join('')
      : `<div class="empty">${kw ? '没有匹配「' + escapeHtml(kw) + '」的文章' : '还没有文章，去 <a href="./admin.html">管理页</a> 写一篇吧 ✍️'}</div>`;
    $('#load-more-wrap').classList.toggle('hidden', page >= lastPage || !!kw);
  }

  async function loadPage(reset) {
    if (loading) return;
    loading = true;
    if (reset) { page = 1; items = []; }
    try {
      const data = await listIssues(page);
      items = items.concat(data.items);
      lastPage = data.lastPage;
      renderList();
    } catch (e) {
      if (e.status === 404) toast('仓库不存在或不可访问，请检查 owner/repo', 'error');
      else if (e.status === 403) toast('GitHub API 匿名限流，请稍后再试', 'error');
      else toast('加载失败：' + e.message, 'error');
    } finally {
      loading = false;
    }
  }

  /* ---------- 详情渲染 ---------- */
  async function renderDetail(number) {
    show('detail-view');
    const body = $('#detail-body');
    body.innerHTML = '<div class="loading">加载中…</div>';
    try {
      const it = await getIssue(number);
      if (!it) { body.innerHTML = '<div class="empty">未找到该文章</div>'; return; }
      document.title = it.title + ' · 我的博客';
      const tags = (it.labels || []).map(l => `<span class="tag">#${escapeHtml(l.name)}</span>`).join(' ');
      body.innerHTML = `
        <h1 class="detail-title">${escapeHtml(it.title)}</h1>
        <div class="post-meta detail-meta">
          <img class="avatar" src="${it.user.avatar_url}" alt="">
          <span>${escapeHtml(it.user.login)}</span>
          <span>📅 ${fmtDate(it.created_at)}</span>
          <span>🔄 ${fmtDate(it.updated_at)}</span>
          ${tags}
        </div>
        <hr class="divider">
        <div class="prose-content">${renderMarkdown(it.body || '_（暂无内容）_')}</div>`;
      const c = $('#detail-comments');
      c.href = it.html_url;
    } catch (e) {
      body.innerHTML = `<div class="empty">加载失败：${escapeHtml(e.message)}${e.status === 404 ? '（Issue 可能已被删除）' : ''}</div>`;
    }
  }

  /* ---------- hash 路由 ---------- */
  function route() {
    const m = location.hash.match(/^#\/post\/(\d+)/);
    document.title = '我的博客 · 基于 GitHub Issues';
    if (m) { renderDetail(parseInt(m[1], 10)); return; }
    if (!getRepo() || !isValidRepo(getRepo())) { showSetup(); return; }
    show('list-view');
    if (!items.length) loadPage(true); else renderList();
  }

  function showSetup() {
    show('setup-view');
    $('#setup-repo').value = getRepo();
  }

  /* ---------- 事件绑定 ---------- */
  $('#setup-save').addEventListener('click', () => {
    const v = $('#setup-repo').value.trim();
    if (!isValidRepo(v)) { toast('格式应为 owner/repo', 'error'); return; }
    setRepo(v);
    location.hash = '';
    route();
  });
  $('#setup-repo').addEventListener('keydown', e => { if (e.key === 'Enter') $('#setup-save').click(); });

  $('#load-more').addEventListener('click', () => { page += 1; loadPage(false); });
  $('#search-input').addEventListener('input', renderList);
  window.addEventListener('hashchange', route);

  /* ---------- 启动 ---------- */
  route();
})();
