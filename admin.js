/* ============ 管理页逻辑：Token 存储 + Issue 增删改查 ============ */
(() => {
  const { $, gh, getRepo, setRepo, isValidRepo, renderMarkdown, excerpt, fmtDate, escapeHtml, toast } = Blog;

  const LS_TOKEN = 'blog.token';
  const LS_REPO_KEY = 'blog.repo';
  let token = localStorage.getItem(LS_TOKEN) || '';
  let editingNumber = null;   // null = 新建
  let items = [];
  let page = 1, lastPage = 1, loading = false;

  /* ---------- 配置区 ---------- */
  function fillConfig() {
    $('#cfg-repo').value = getRepo();
    $('#cfg-token').value = token;
  }

  async function connect() {
    const repo = $('#cfg-repo').value.trim();
    token = $('#cfg-token').value.trim();
    if (!isValidRepo(repo)) { toast('仓库格式应为 owner/repo', 'error'); return; }
    if (!token) { toast('请填写 Token', 'error'); return; }
    localStorage.setItem(LS_REPO_KEY, repo);
    localStorage.setItem(LS_TOKEN, token);
    setRepo(repo);
    try {
      const me = await gh('/user', { token });
      toast('已连接：@' + me.login, 'success');
      $('#config-view').classList.add('hidden');
      $('#admin-view').classList.remove('hidden');
      loadList(true);
    } catch (e) {
      if (e.status === 401) toast('Token 无效或已过期，请重新生成', 'error');
      else toast('连接失败：' + e.message, 'error');
    }
  }

  $('#cfg-save').addEventListener('click', connect);
  $('#toggle-token').addEventListener('click', () => {
    const t = $('#cfg-token');
    t.type = t.type === 'password' ? 'text' : 'password';
  });
  $('#cfg-clear').addEventListener('click', () => {
    localStorage.removeItem(LS_TOKEN);
    token = '';
    $('#cfg-token').value = '';
    toast('已清除本机保存的 Token', 'success');
  });

  /* ---------- 列表 ---------- */
  async function loadList(reset) {
    if (loading) return;
    loading = true;
    if (reset) { page = 1; items = []; }
    const state = $('#state-filter').value;
    try {
      const res = await fetch(
        `https://api.github.com/repos/${getRepo()}/issues?state=${state}&sort=created&direction=desc&per_page=20&page=${page}`,
        { headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token } }
      );
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) || {}).message || ('HTTP ' + res.status));
      const data = await res.json();
      items = items.concat(data.filter(i => !i.pull_request));
      // 计算最后一页
      const link = res.headers.get('Link') || '';
      lastPage = 1;
      link.split(',').forEach(p => { const m = p.match(/[?&]page=(\d+).*rel="last"/); if (m) lastPage = Math.max(lastPage, +m[1]); });
      renderAdminList();
    } catch (e) {
      toast('加载列表失败：' + e.message, 'error');
    } finally {
      loading = false;
    }
  }

  function renderAdminList() {
    const wrap = $('#admin-list');
    if (!items.length) {
      wrap.innerHTML = '<div class="empty">暂无文章，点击右上角「＋ 新建文章」开始写作 ✍️</div>';
      $('#admin-load-more').classList.add('hidden');
      return;
    }
    wrap.innerHTML = items.map(it => `
      <div class="admin-item card" data-n="${it.number}">
        <div class="admin-item-main">
          <a class="admin-item-title" href="./index.html#/post/${it.number}" target="_blank" rel="noopener">${escapeHtml(it.title)}</a>
          <p class="post-excerpt">${escapeHtml(excerpt(it.body, 80))}</p>
          <div class="post-meta">
            <span class="badge ${it.state === 'open' ? 'badge-open' : 'badge-closed'}">${it.state === 'open' ? '已发布' : '草稿'}</span>
            <span>#${it.number}</span>
            <span>📅 ${fmtDate(it.created_at)}</span>
            <span>💬 ${it.comments}</span>
          </div>
        </div>
        <div class="admin-item-actions">
          <button class="btn btn-sm" data-act="edit">✏️ 编辑</button>
          <button class="btn btn-sm" data-act="toggle">${it.state === 'open' ? '📥 转草稿' : '🚀 发布'}</button>
          <button class="btn btn-sm btn-danger" data-act="delete">🗑 删除</button>
        </div>
      </div>`).join('');
    $('#admin-load-more').classList.toggle('hidden', page >= lastPage);
  }

  $('#admin-list').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const n = parseInt(btn.closest('.admin-item').dataset.n, 10);
    const it = items.find(i => i.number === n);
    const act = btn.dataset.act;
    if (act === 'edit') openEditor(it);
    else if (act === 'toggle') {
      btn.disabled = true;
      try {
        await gh(`/repos/${getRepo()}/issues/${n}`, {
          method: 'PATCH', token, body: JSON.stringify({ state: it.state === 'open' ? 'closed' : 'open' })
        });
        toast(it.state === 'open' ? '已转为草稿' : '已发布', 'success');
        loadList(true);
      } catch (err) { toast('操作失败：' + err.message, 'error'); btn.disabled = false; }
    }
    else if (act === 'delete') {
      if (!confirm(`确定删除《${it.title}》？此操作将永久删除该 Issue，不可恢复！`)) return;
      btn.disabled = true;
      try {
        await gh(`/repos/${getRepo()}/issues/${n}`, { method: 'DELETE', token });
        toast('已删除', 'success');
        loadList(true);
      } catch (err) { toast('删除失败：' + err.message, 'error'); btn.disabled = false; }
    }
  });

  $('#state-filter').addEventListener('change', () => loadList(true));
  $('#admin-more').addEventListener('click', () => { page += 1; loadList(false); });

  /* ---------- 编辑器 ---------- */
  function openEditor(it) {
    editingNumber = it ? it.number : null;
    $('#editor-title').textContent = it ? `编辑文章 #${it.number}` : '新建文章';
    $('#ed-title').value = it ? it.title : '';
    $('#ed-labels').value = it ? (it.labels || []).map(l => l.name).join(', ') : '';
    $('#ed-body').value = it ? (it.body || '') : '';
    $('#ed-publish').checked = it ? it.state === 'open' : true;
    $('#ed-preview').innerHTML = '<em class="muted">在上方输入内容后点击「预览」</em>';
    $('#editor').classList.remove('hidden');
    $('#editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#ed-title').focus();
  }
  function closeEditor() { $('#editor').classList.add('hidden'); editingNumber = null; }

  $('#new-post').addEventListener('click', () => openEditor(null));
  $('#editor-close').addEventListener('click', closeEditor);
  $('#ed-preview-btn').addEventListener('click', () => {
    $('#ed-preview').innerHTML = renderMarkdown($('#ed-body').value || '_（空）_');
  });

  $('#ed-save').addEventListener('click', async () => {
    const title = $('#ed-title').value.trim();
    const body = $('#ed-body').value;
    const labels = $('#ed-labels').value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
    const publish = $('#ed-publish').checked;
    if (!title) { toast('请填写标题', 'error'); return; }
    const saveBtn = $('#ed-save');
    saveBtn.disabled = true;
    try {
      if (editingNumber == null) {
        const created = await gh(`/repos/${getRepo()}/issues`, {
          method: 'POST', token, body: JSON.stringify({ title, body, labels })
        });
        if (!publish) await gh(`/repos/${getRepo()}/issues/${created.number}`, { method: 'PATCH', token, body: JSON.stringify({ state: 'closed' }) });
        toast('已创建 #' + created.number, 'success');
      } else {
        await gh(`/repos/${getRepo()}/issues/${editingNumber}`, {
          method: 'PATCH', token,
          body: JSON.stringify({ title, body, labels, state: publish ? 'open' : 'closed' })
        });
        toast('已更新 #' + editingNumber, 'success');
      }
      closeEditor();
      loadList(true);
    } catch (e) {
      if (e.status === 403) toast('403：Token 权限不足（需要 Issues: Read and write）', 'error');
      else toast('保存失败：' + e.message, 'error');
    } finally {
      saveBtn.disabled = false;
    }
  });

  /* ---------- 启动 ---------- */
  fillConfig();
  if (token && isValidRepo(getRepo())) {
    // 已有凭据：先验证再进入管理界面
    (async () => {
      try {
        const me = await gh('/user', { token });
        toast('欢迎回来，@' + me.login, 'success');
        $('#config-view').classList.add('hidden');
        $('#admin-view').classList.remove('hidden');
        loadList(true);
      } catch (e) {
        toast('Token 已失效，请重新填写', 'error');
        localStorage.removeItem(LS_TOKEN);
        token = '';
        fillConfig();
      }
    })();
  }
})();
