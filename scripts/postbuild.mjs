// GitHub Pages answers unknown paths with a 404 status, which is bad for SEO.
// So every real route (in both languages) gets its own static index.html with its own title,
// description, canonical and hreflang links; 404.html is the app shell with noindex; and the
// sitemap is generated from the same data. Each page also ships a plain-HTML copy of its content
// inside #app for crawlers and no-JS visitors (visually hidden; Vue replaces it on mount).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const seo = read('../src/seo.json')
const ui = { en: read('../src/locales/en.json'), tr: read('../src/locales/tr.json') }
const projects = read('../src/data/projects.json')
const projectsTr = read('../src/data/projects.tr.json')
const bp = { en: read('../src/data/bloody-pineapple.json') }
bp.tr = { ...bp.en, ...read('../src/data/bloody-pineapple.tr.json') }
const shell = readFileSync(join(dist, 'index.html'), 'utf8')
const ORIGIN = 'https://tunaworks.site'
const LANGS = ['en', 'tr']
const LOCALE = { en: 'en_US', tr: 'tr_TR' }
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// GitHub Pages serves /games as a 301 to /games/, so the trailing slash is the real URL
const pathFor = (key, lang) => {
  const p = lang === 'tr' ? (key === '/' ? '/tr' : `/tr${key}`) : key
  return p.endsWith('/') ? p : `${p}/`
}
const urlFor = (key, lang) => `${ORIGIN}${pathFor(key, lang)}`

const category = { '/games': 'game', '/websites': 'website' }
const heading = (key, lang) =>
  ({
    '/': `${ui[lang]['home.line1']} ${ui[lang]['home.line2']}`,
    '/games': ui[lang]['col.game.title'],
    '/websites': ui[lang]['col.website.title'],
    '/bloody-pineapple': 'Bloody Pineapple',
  })[key]

function fallback(key, lang) {
  const u = ui[lang]
  const nav =
    `<nav><a href="${pathFor('/', lang)}">${esc(u['nav.home'])}</a> <a href="${pathFor('/games', lang)}">${esc(u['nav.games'])}</a> ` +
    `<a href="${pathFor('/websites', lang)}">${esc(u['nav.websites'])}</a> <a href="https://www.tunahanakargul.site">${esc(u['nav.portfolio'])}</a></nav>`
  let body
  if (key === '/bloody-pineapple') {
    const g = bp[lang]
    body =
      `<p>${esc(g.tagline)} ${esc(g.studio)}. ${esc(g.release)}.</p>` +
      g.sections.map((x) => `<h2>${esc(x.heading)}</h2>${x.paragraphs.map((t) => `<p>${esc(t)}</p>`).join('')}`).join('') +
      `<h2>${esc(u['bp.features'])}</h2><ul>${g.features.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` +
      `<p>${esc(g.closing)}</p><p><a href="${esc(g.steamUrl)}">Bloody Pineapple Steam</a></p>`
  } else {
    const items = projects
      .filter((p) => !category[key] || p.category === category[key])
      .map((p) => {
        const description = lang === 'tr' ? (projectsTr[p.id]?.description ?? p.description) : p.description
        const name = lang === 'tr' ? (projectsTr[p.id]?.title ?? p.title) : p.title
        const href = p.url && p.url.startsWith('/') && Object.keys(seo.en).includes(p.url) ? pathFor(p.url, lang) : p.url
        return `<li>${href ? `<a href="${esc(href)}">${esc(name)}</a>` : esc(name)}: ${esc(description)}</li>`
      })
      .join('')
    body = `<p>${esc(seo[lang][key].description)}</p><ul>${items}</ul>`
  }
  return `<div class="seo-fallback">${nav}<h1>${esc(heading(key, lang))}</h1>${body}</div>`
}

function page(key, lang) {
  const { title, description } = seo[lang][key]
  const url = urlFor(key, lang)
  const alternates =
    LANGS.map((l) => `    <link rel="alternate" hreflang="${l}" href="${urlFor(key, l)}" />\n`).join('') +
    `    <link rel="alternate" hreflang="x-default" href="${urlFor(key, 'en')}" />\n` +
    `    <meta property="og:locale" content="${LOCALE[lang]}" />\n` +
    LANGS.filter((l) => l !== lang)
      .map((l) => `    <meta property="og:locale:alternate" content="${LOCALE[l]}" />\n`)
      .join('')
  return shell
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace('</head>', `${alternates}  </head>`)
    .replace('<div id="app"></div>', `<div id="app">${fallback(key, lang)}</div>`)
}

const keys = Object.keys(seo.en)
for (const lang of LANGS) {
  for (const key of keys) {
    const html = page(key, lang)
    const dir = join(dist, pathFor(key, lang))
    if (pathFor(key, lang) !== '/') mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), html)
  }
}

// 404.html: the English app shell, not indexed (the app switches to Turkish itself for /tr/ paths)
const notFound = shell
  .replace(/<title>.*?<\/title>/, '<title>Page not found | Tunaworks</title>')
  .replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>')
writeFileSync(join(dist, '404.html'), notFound)

const today = new Date().toISOString().slice(0, 10)
const entry = (key, lang) =>
  `  <url>\n    <loc>${urlFor(key, lang)}</loc>\n    <lastmod>${today}</lastmod>\n` +
  LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlFor(key, l)}"/>\n`).join('') +
  `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor(key, 'en')}"/>\n  </url>`
const urls = LANGS.flatMap((lang) => keys.map((key) => entry(key, lang))).join('\n')
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
)

console.log(`postbuild: ${LANGS.length * keys.length} route pages, 404.html, sitemap.xml`)
