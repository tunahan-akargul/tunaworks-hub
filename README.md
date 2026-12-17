# tunaworks-hub

The home of Tunahan Akargül's games and websites: [tunaworks.site](https://tunaworks.site).
Web projects live on their own subdomains (`name.tunaworks.site`) and are listed here.

Built with Vue 3, Vue Router, Vite and TypeScript. Deployed to GitHub Pages by GitHub Actions on every push to `main`.

## Pages

| Route               | What it is                                            |
| ------------------- | ----------------------------------------------------- |
| `/`                 | Hero, screenshot slider, skills row                   |
| `/bloody-pineapple` | Dedicated page for the Steam game (not in the navbar) |
| `/games`            | Game cards (live first, archived last) with search    |
| `/websites`         | Website cards with search                             |
| anything else       | 404 page                                              |

Every page also exists in Turkish under `/tr/` (`/tr/`, `/tr/games/`, ...). A Turkish browser landing on `/` for the first time is sent to `/tr/` unless the visitor already picked a language with the nav switch.

## Develop

```
npm install
npm run dev
```

## Checks

```
npm run lint          # ESLint (TypeScript + Vue)
npm run format        # Prettier, writes changes
npm run format:check  # what CI runs
```

The deploy workflow runs lint, the format check and the build (which includes the type check) before publishing, so a broken push never goes live.

## Add a project

1. Add the screenshot to `public/images/` (WebP, about 1100px wide). Any shape works, it is never cropped.
2. Add an entry to `src/data/projects.json` and its Turkish text to `src/data/projects.tr.json` (same `id`). It shows up in the slider, on its Games/Websites page, in the `⌘K` palette and in the sitemap content automatically.
   - `category`: `game` or `website`
   - `status`: `live`, `archived` (no link) or `soon`
   - `glow`: optional color, e.g. `"#22c55e"`, for a special project with a glowing border
   - `story` / `gallery`: optional, opens the story overlay (text in `src/data/stories.json`, English and Turkish)

Slider order = order in the file.

## Languages

- Interface texts: `src/locales/en.json` and `src/locales/tr.json`.
- Page titles and descriptions: `src/seo.json` (`en` and `tr`).
- The Bloody Pineapple page: `src/data/bloody-pineapple.json` (English) and `bloody-pineapple.tr.json` (Turkish overrides).

## Build

```
npm run build
```

After Vite, `scripts/postbuild.mjs` writes a real `index.html` for each route in both languages (own title, description, canonical and hreflang links), `404.html` (noindex), `sitemap.xml`, and puts a plain-HTML copy of each page's content inside `#app` for crawlers and no-JS visitors. GitHub Pages has no server rewrites, so this is what makes `/games` return a 200 instead of a 404.

The To Do List is a plain static page in `public/todo/` (not part of the Vue app).
