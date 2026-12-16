# tunaworks-hub

The home of Tunahan Akargül's games and websites: [tunaworks.site](https://tunaworks.site).
Web projects live on their own subdomains (`name.tunaworks.site`) and are listed here.

Built with Vue 3, Vue Router, Vite and TypeScript. Deployed to GitHub Pages by GitHub Actions on every push to `main`.

## Pages

| Route | What it is |
|---|---|
| `/` | Hero, screenshot slider, skills row |
| `/games` | Game cards (live first, archived last) with search |
| `/websites` | Website cards with search |
| anything else | 404 page |

## Develop

```
npm install
npm run dev
```

## Add a project

1. Add the screenshot to `public/images/` (WebP, about 1100px wide).
2. Add an entry to `src/data/projects.json`. It shows up in the slider, on its Games/Websites page, in the `⌘K` palette and in the sitemap content automatically.
   - `category`: `game` or `website`
   - `status`: `live` or `archived` (archived cards have no link)
   - `glow`: optional color, e.g. `"#22c55e"`, for a special project with a glowing border

Slider order = order in the file.

## Build

```
npm run build
```

After Vite, `scripts/postbuild.mjs` writes a real `index.html` for each route (own title, description and canonical), `404.html` (noindex), `sitemap.xml`, and puts a plain-HTML copy of each page's content inside `#app` for crawlers and no-JS visitors. GitHub Pages has no server rewrites, so this is what makes `/games` return a 200 instead of a 404.

Page titles and descriptions live in `src/seo.json`.
