# 冬夜星光 · 2026 圣诞树

交互式竖屏圣诞树单页，支持：

- 火漆信封开场、Canvas 星空、树体粒子、雪花、烟花和星愿
- 访客扫码后上传照片与祝福
- 本地 Node 服务预览；生产环境使用 Netlify Functions + Netlify Blobs

线上站点：[spellsnow-winter-starlight-tree.netlify.app](https://spellsnow-winter-starlight-tree.netlify.app)

GitHub `main` 分支的 push 会自动触发 Netlify 生产构建部署。

## 本地预览

需要 Node.js 22+：

```bash
npm install
npm run dev
# 浏览器打开 http://127.0.0.1:18766
```

本地服务把留言存在 `data/wishes.json`，照片存在 `data/uploads/`。

## 部署到 GitHub 仓库 + Netlify

GitHub Pages 只能托管静态文件，无法运行 `/api/wishes`，也不能跨访客保存照片。
要保留完整的“扫码上传照片和祝福”功能，请使用 GitHub 存源码、Netlify 运行 Functions：

1. 在 GitHub 新建一个空仓库，例如 `winter-starlight-tree`。
2. 把本目录提交并推送到该仓库：

   ```bash
   cd christmas-tree
   git init -b main
   git add .
   git commit -m "feat: winter starlight christmas tree"
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```

3. 打开 <https://app.netlify.com> 登录 → **Add new project / Add new site** → **Import from Git** → 授权 GitHub → 选择这个仓库。
4. 构建设置会被 `netlify.toml` 自动读取：

   - Build command：`node scripts/build.mjs`
   - Publish directory：`dist`
   - Functions directory：`netlify/functions`

5. 点击 Deploy，拿到公网 HTTPS 地址（形如 `https://xxxx.netlify.app`）。
6. 打开地址测试：
   - `/api/wishes` 应返回 `[]` 或已有留言的 JSON
   - 填写祝福、选择图片、提交后刷新，内容应仍在

Netlify Functions 内调用 `getStore()` 时会自动注入站点存储上下文，**不需要手动配置数据库地址、密钥或环境变量**。照片和留言会保存在该 Netlify 站点的两个 Blob store 中：`christmas-wishes`、`christmas-photos`。

## 注意事项

- Netlify buffered function 的请求体约 6 MB，图片经 multipart 编码会带开销，所以页面将图片限制为 **4 MB**。
- 当前未加入后台管理、内容审核、频率限制或图片压缩；公开发布前建议补充（例如 Netlify Forms/Cloudflare Turnstile/后台删除）。
- 照片和留言是公开的，请不要上传敏感个人照片。
- `netlify.toml` 中的 Functions 依赖 `@netlify/blobs`，Netlify 构建时会按 `package.json` 安装。
