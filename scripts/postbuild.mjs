// GitHub Pages answers unknown paths with a 404 status, which is bad for SEO.
// So every real route gets its own static index.html (own title, description, canonical),
// 404.html is the app shell with noindex, and the sitemap is generated from the same data.
// Each page also ships a plain-HTML copy of its content inside #app for crawlers and
// no-JS visitors (visually hidden; Vue replaces it when the app mounts).
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const seo = read('../src/seo.json')
const projects = read('../src/data/projects.json')
const bp = read('../src/data/bloody-pineapple.json')
const shell = readFileSync(join(dist, 'index.html'), 'utf8')
const ORIGIN = 'https://tunaworks.site'
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const heading = {
  '/': 'Games and web apps, built by Tunahan.',
  '/games': 'Games I made.',
  '/websites': 'Websites and web apps.',
  '/bloody-pineapple': 'Bloody Pineapple',
}
const category = { '/games': 'game', '/websites': 'website' }

function fallback(path) {
  const nav =
    `<nav><a href="/">Home</a> <a href="/games/">Games</a> <a href="/websites/">Websites</a> ` +
    `<a href="https://www.tunahanakargul.site">Portfolio</a></nav>`
  let body
  if (path === '/bloody-pineapple') {
    body =
      `<p>${esc(bp.tagline)} By ${esc(bp.studio)}. ${esc(bp.release)} on Steam.</p>` +
      bp.sections.map((x) => `<h2>${esc(x.heading)}</h2>${x.paragraphs.map((t) => `<p>${esc(t)}</p>`).join('')}`).join('') +
      `<h2>Features</h2><ul>${bp.features.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` +
      `<p>${esc(bp.closing)}</p><p><a href="${esc(bp.steamUrl)}">Bloody Pineapple on Steam</a></p>`
  } else {
    const list = projects.filter((p) => !category[path] || p.category === category[path])
    const items = list
      .map((p) => `<li>${p.url ? `<a href="${esc(p.url.startsWith('/') && !p.url.endsWith('/') ? p.url + '/' : p.url)}">${esc(p.title)}</a>` : esc(p.title)}: ${esc(p.description)}</li>`)
      .join('')
    body = `<p>${esc(seo[path].description)}</p><ul>${items}</ul>`
  }
  return `<div class="seo-fallback">${nav}<h1>${esc(heading[path])}</h1>${body}</div>`
}

function page(path, { title, description }, extra = '') {
  // GitHub Pages serves /games as a 301 to /games/, so the trailing slash is the real URL
  const url = `${ORIGIN}${path === '/' ? '/' : `${path}/`}`
  return shell
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace('</head>', `${extra}</head>`)
}

for (const path of Object.keys(seo)) {
  let html = page(path, seo[path])
  html = html.replace('<div id="app"></div>', `<div id="app">${fallback(path)}</div>`)
  if (path === '/') writeFileSync(join(dist, 'index.html'), html)
  else {
    mkdirSync(join(dist, path), { recursive: true })
    writeFileSync(join(dist, path, 'index.html'), html)
  }
}

const notFound = page('/', { title: 'Page not found | Tunaworks', description: 'This page does not exist.' }, '<meta name="robots" content="noindex" />\n')
writeFileSync(join(dist, '404.html'), notFound)

const today = new Date().toISOString().slice(0, 10)
const urls = Object.keys(seo)
  .map((p) => `  <url><loc>${ORIGIN}${p === '/' ? '/' : `${p}/`}</loc><lastmod>${today}</lastmod></url>`)
  .join('\n')
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)

console.log('postbuild: route pages, 404.html, sitemap.xml')
