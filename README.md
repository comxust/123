# 📝 GitHub Issues 静态博客

一个**纯静态**个人博客：原生 HTML / CSS / JavaScript，无构建工具、无后端。
以本仓库的 **GitHub Issues 作为数据库**——每篇文章就是一个 Issue（标题 = 文章标题，正文 = Markdown），前台通过 GitHub 公开 API 读取，访客无需登录即可阅读。

## 文件结构

```
├── index.html   # 首页：文章列表 + 详情页（hash 路由 #/post/<issue号>）
├── admin.html   # 管理页：Token 配置 + 文章增删改查
├── app.js       # 公共工具 & GitHub API 封装
├── index.js     # 首页逻辑
├── admin.js     # 管理页逻辑
└── style.css    # Notion 风格浅色主题（移动端自适应）
```

Markdown 由 CDN 引入的 [marked.js](https://github.com/markedjs/marked) 渲染；所有本地资源均使用 `./` 相对路径，兼容 GitHub Pages 项目子路径部署（如 `https://user.github.io/repo/`）。

## 一、开启 GitHub Pages

1. 将本仓库推送到 GitHub（确保包含上述文件，默认分支一般为 `main`）。
2. 打开仓库页面 → **Settings** → 左侧 **Pages**。
3. **Build and deployment** → Source 选择 **Deploy from a branch**。
4. Branch 选择 `main`（或你的默认分支）+ 目录 `/ (root)` → 点击 **Save**。
5. 等待约 1 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/` 即可看到博客。

> 首次打开首页时会提示输入仓库名（`owner/repo`），填写后保存在浏览器 localStorage，之后所有访客直接可见文章列表。

## 二、创建 Fine-grained Token（仅本仓库 Issues 读写）

⚠️ Token 只用于「管理页」，且**只保存在你浏览器的 localStorage**，绝不写入代码、不会提交到仓库。前台读者完全不需要 Token。

1. 打开 <https://github.com/settings/personal-access-tokens/new>（GitHub → Settings → Developer settings → **Fine-grained tokens** → Generate new token）。
2. 按以下配置：
   - **Token name**：随意，例如 `blog-admin`
   - **Expiration**：建议 30/90 天，到期自动失效更安全
   - **Description**：可选
   - **Repository access**：选 **Only select repositories**，在下拉框中**只勾选本博客仓库**
   - **Permissions** → 展开 *Repository permissions*：
     - ✅ **Issues**: **Read and write**（唯一需要的权限）
     - 其余全部保持 **No access**（默认即是）
3. 点击 **Generate token**，复制以 `github_pat_` 开头的 Token。

## 三、写文章（admin.html 增删改查）

1. 访问 `https://<用户名>.github.io/<仓库名>/admin.html`（或首页右上角「管理」）。
2. 填入仓库名 `owner/repo` 和上一步的 Token → **保存并连接**（会调用 `/user` 接口验证 Token）。
3. 操作说明：
   - **新建文章**：点「＋ 新建文章」，填标题 / 标签（逗号分隔）/ Markdown 正文，可先点「预览」，再「💾 保存」。取消勾选「保存并发布」则以 Closed Issue 形式存为草稿。
   - **编辑**：列表中点「✏️ 编辑」，修改后保存（PATCH Issue）。
   - **发布 / 转草稿**：Open = 已发布（首页可见），Closed = 草稿（首页不展示）。用「🚀 发布 / 📥 转草稿」按钮切换。
   - **删除**：点「🗑 删除」（永久删除 Issue，二次确认，不可恢复）。
   - **清除本机 Token**：配置页底部按钮，或在浏览器 DevTools → Application → Local Storage 删除 `blog.token`。
4. 换电脑 / 清缓存后重新粘贴 Token 即可，无任何服务端存储。

## 四、约定与注意事项

- **文章 = Open 状态的 Issue**：PR 会被自动过滤，不会显示在博客里。
- **评论即留言**：访客可在文章详情页点「在 GitHub 上评论」跳转到 Issue 页面留言（需 GitHub 账号）。
- **API 限流**：匿名调用 GitHub API 每 IP 每小时 60 次；小流量个人博客足够。若被限流，稍后再试即可。
- **图片**：建议在 Issue 编辑框直接拖拽上传图片（GitHub 会托管），Markdown 中引用即可。
- **安全**：切勿把 Token 硬编码进任何 JS/HTML 文件；本项目的设计也无需如此。若 Token 泄露，请立即到 GitHub 撤销并重新生成。
- 自定义域名 / HTTPS 等进阶用法见 GitHub 官方文档 [About GitHub Pages](https://docs.github.com/pages)。

## 本地预览（可选）

纯静态文件，直接用浏览器打开 `index.html` 即可；或用 Python 起个本地服务器更接近线上环境：

```bash
python3 -m http.server 8000
# 访问 http://localhost:8000/index.html
```
