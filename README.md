# 奶蛙盲盒圣诞树 · GitHub Pages 测试版

本仓库里的游戏内容与 Cloudflare 线上版一致（89 个静态文件），只用于 GitHub Pages 的单独部署，不影响 Cloudflare 上的 `naiwa-xmas-2026` Worker。

## 部署方式

1. 仓库 Settings → Pages → Build and deployment → Source 选 **GitHub Actions**。
2. 推送到 `main` 分支（或在 Actions 页面点 Run workflow）后，`.github/workflows/pages.yml` 会自动：
   - 运行 `scripts/prepare-pages.cjs`，把 89 个站点文件复制到 `_site`；
   - 按当前 GitHub Pages 地址（`https://<用户名>.github.io/<仓库名>/` 或 `https://<用户名>.github.io/`）把 `index.html` 里的 `og:image`、`twitter:image` 改写为完整网址；
   - 发布到 GitHub Pages。
3. 打开 `https://<用户名>.github.io/<仓库名>/` 即可。

> 如果改用 Settings → Pages → Deploy from a branch（main / 根目录），游戏也能运行，但 `index.html` 里的分享图还是相对地址 `./art/share.jpg`，推特/微信不会显示预览图；需要的话在部署成功后把网址发出来，让 `index.html` 里的两个地址改成完整网址再上传一次即可。

## 本地检查

```powershell
node scripts/prepare-pages.cjs https://你的用户名.github.io/仓库名/
```
生成的 `_site/` 就是 GitHub Pages 实际发布的文件。
