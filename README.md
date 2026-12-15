# English · 每日英语

纯静态英语学习站：文章存储在 GitHub Issues，托管于 GitHub Pages，零服务器零成本。

## 功能（P0）
- 首页：主视觉统计条（文章数/总字数/运行天数）、标签云、置顶大卡、标题搜索、骨架屏、空状态
- 文章页：阅读进度条、侧边目录、阅读时长与字数、代码高亮+一键复制、图片灯箱、上一篇/下一篇、相关文章、反应统计
- 管理页：Token 连接、文章增删改查、草稿/发布/置顶、标签编辑
- 全局：暗亮双主题（跟随系统+手动切换+持久化）、移动端汉堡导航、toast、回到顶部、reduced-motion 适配

## 标签约定
| 标签 | 含义 |
|---|---|
| `draft` | 草稿（首页不展示） |
| `pinned` | 置顶（首页大卡） |
| 其他 | 正文标签（展示为 chips） |

删除 = 关闭 Issue；发布/草稿 = 增删 `draft` 标签。

## 管理 Token 权限（最小化）
Fine-grained Token：仅本仓库，Issues = Read and write。Token 只存浏览器 localStorage。

## 本地预览
python3 -m http.server 8000 后访问 http://localhost:8000

## 文件结构
index.html / index.js（首页+文章页）· admin.html / admin.js（后台）· app.js（公共：主题/API/Markdown/toast）· style.css（设计系统）

## 部署与回滚
GitHub Pages：Settings → Pages → main + /(root)。改崩时把 Source 切到备份分支即可回滚。