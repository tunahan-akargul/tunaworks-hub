// GitHub Pages serves a 404 status for unknown paths, which is bad for SEO.
// So every real route gets its own static index.html (with its own title, description
// and canonical), and 404.html is a copy of the app shell for everything else.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname
const seo = JSON.parse(readFileSync(new URL('../src/seo.json', import.meta.url), 'utf8'))
const shell = readFileSync(join(dist, 'index.html'), 'utf8')
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

for (const [path, { title, description }] of Object.entries(seo)) {
  if (path === '/') continue
  const url = `https://tunaworks.site${path}`
  const html = shell
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(description)}"`)
  mkdirSync(join(dist, path), { recursive: true })
  writeFileSync(join(dist, path, 'index.html'), html)
}
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'))
console.log('postbuild: wrote route pages and 404.html')
