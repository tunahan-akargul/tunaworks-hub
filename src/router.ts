import { createRouter, createWebHistory, START_LOCATION, type RouteRecordRaw } from 'vue-router'
import { keyOf, langOf, pathFor, type Lang } from './i18n'
import seo from './seo.json'
import HomeView from './views/HomeView.vue'

const LANGS: Lang[] = ['en', 'tr']
const seoFor = (lang: Lang) => seo[lang] as Record<string, { title: string; description: string }>

const pages: { key: string; component: RouteRecordRaw['component']; props?: Record<string, unknown> }[] = [
  { key: '/', component: HomeView },
  { key: '/games', component: () => import('./views/CollectionView.vue'), props: { category: 'game' } },
  { key: '/websites', component: () => import('./views/CollectionView.vue'), props: { category: 'website' } },
  { key: '/bloody-pineapple', component: () => import('./views/BloodyPineappleView.vue') },
]

// every page exists once per language: /games and /tr/games
const routes: RouteRecordRaw[] = LANGS.flatMap((lang) =>
  pages.map(
    ({ key, component, props }) =>
      ({
        path: pathFor(key, lang) === '/tr/' ? '/tr' : pathFor(key, lang),
        component,
        props,
        meta: { lang, key, known: true, ...seoFor(lang)[key] },
      }) as RouteRecordRaw,
  ),
)
routes.push({
  path: '/:pathMatch(.*)*',
  component: () => import('./views/NotFoundView.vue'),
  meta: { known: false },
})

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, _from, saved) => saved ?? (to.hash ? { el: to.hash, behavior: 'smooth' } : { top: 0 }),
  routes,
})

const remembered = () => {
  try {
    return localStorage.getItem('lang')
  } catch {
    return null
  }
}

// Follow the browser: a first visit to the English home goes to Turkish for Turkish browsers,
// unless the visitor already chose a language with the switch.
router.beforeEach((to, from) => {
  if (from !== START_LOCATION || to.path !== '/') return
  const saved = remembered()
  const wantsTurkish = saved ? saved === 'tr' : (navigator.language || '').toLowerCase().startsWith('tr')
  if (wantsTurkish) return { path: '/tr/', replace: true }
})

router.afterEach((to) => {
  const lang = langOf(to.path)
  document.documentElement.lang = lang
  const m = to.meta as { title?: string; description?: string; known?: boolean }
  const fallback =
    lang === 'tr'
      ? { title: 'Sayfa bulunamadı | Tunaworks', description: 'Bu sayfa mevcut değil.' }
      : { title: 'Page not found | Tunaworks', description: 'This page does not exist.' }
  document.title = m.title ?? fallback.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', m.description ?? fallback.description)
  const key = keyOf(to.path)
  const p = pathFor(key, lang)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://tunaworks.site${p.endsWith('/') ? p : `${p}/`}`)
})
