/* GitHub Actions 部署前调用：把站点复制到 _site，并把分享图地址改写为当前 GitHub Pages 的完整网址。
   用法: node scripts/prepare-pages.cjs https://<用户名>.github.io/<仓库名>/   */
const fs = require('node:fs')
const path = require('node:path')

const arg = process.argv[2]
if (!arg) {
  console.error('用法: node scripts/prepare-pages.cjs https://<用户名>.github.io/<仓库名>/')
  process.exit(1)
}
let site
try { site = new URL(arg) } catch {
  console.error('网址格式不对:', arg)
  process.exit(1)
}
if (!['http:', 'https:'].includes(site.protocol) || site.username || site.password || site.search || site.hash) {
  console.error('请传入不带参数和用户名的完整网址:', arg)
  process.exit(1)
}
if (!site.pathname.endsWith('/')) site.pathname += '/'

const root = path.resolve(__dirname, '..')
const out = path.join(root, '_site')
const ITEMS = ['index.html', 'deck.js', 'tree.js', 'snow.css', 'art', 'audio', 'charms', 'frogs', 'gif']

const copyDir = (from, to) => {
  fs.mkdirSync(to, { recursive: true })
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name)
    const b = path.join(to, entry.name)
    if (entry.isDirectory()) copyDir(a, b)
    else fs.copyFileSync(a, b)
  }
}

fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })
for (const name of ITEMS) {
  const from = path.join(root, name)
  const to = path.join(out, name)
  if (!fs.existsSync(from)) {
    console.error('缺少站点文件:', name)
    process.exit(1)
  }
  if (fs.statSync(from).isDirectory()) copyDir(from, to)
  else fs.copyFileSync(from, to)
}

const indexFile = path.join(out, 'index.html')
if (!fs.existsSync(path.join(out, 'art', 'share.jpg'))) {
  console.error('缺少 art/share.jpg')
  process.exit(1)
}
const imageURL = new URL('art/share.jpg', site).href.replaceAll('&', '&amp;').replaceAll('"', '%22')
let html = fs.readFileSync(indexFile, 'utf8')
let replaced = 0
html = html.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]+(">)/g, (_m, a, b) => {
  replaced++
  return a + imageURL + b
})
if (replaced < 2) {
  console.error('index.html 里没有找到 og:image / twitter:image')
  process.exit(1)
}
fs.writeFileSync(indexFile, html, 'utf8')

let files = 0
let bytes = 0
const walk = dir => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else { files++; bytes += fs.statSync(full).size }
  }
}
walk(out)
console.log('GitHub Pages 站点已就绪:', files, '个文件,', (bytes / 1048576).toFixed(2), 'MB')
console.log('分享图地址:', imageURL)
