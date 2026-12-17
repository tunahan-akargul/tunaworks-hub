import { computed } from 'vue'
import { useRoute } from 'vue-router'
import en from './locales/en.json'
import tr from './locales/tr.json'
import trProjects from './data/projects.tr.json'
import { projects as baseProjects, type Project } from './data/projects'

export type Lang = 'en' | 'tr'

const dict = { en, tr } as unknown as Record<Lang, Record<string, string | string[]>>
const trOverlay = trProjects as Record<string, { description: string; tags: string[] }>

export const langOf = (path: string): Lang => (path === '/tr' || path.startsWith('/tr/') ? 'tr' : 'en')
/** '/tr/games/' -> '/games' (the language-free route key) */
export const keyOf = (path: string) => {
  const p = path.replace(/^\/tr(?=\/|$)/, '').replace(/\/+$/, '')
  return p === '' ? '/' : p
}
export const pathFor = (key: string, lang: Lang) => (lang === 'tr' ? (key === '/' ? '/tr/' : `/tr${key}`) : key)

export function useI18n() {
  const route = useRoute()
  const lang = computed<Lang>(() => langOf(route.path))
  const other = computed<Lang>(() => (lang.value === 'en' ? 'tr' : 'en'))

  /** UI string; {name} style placeholders are filled from `vars` */
  const t = (key: string, vars?: Record<string, string>): string => {
    const v = dict[lang.value][key] ?? dict.en[key] ?? key
    const s = Array.isArray(v) ? v.join(' ') : v
    return vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '') : s
  }
  const list = (key: string): string[] => {
    const v = dict[lang.value][key] ?? dict.en[key]
    return Array.isArray(v) ? v : []
  }
  /** A route key ('/games') as a path in the current language */
  const path = (key: string) => pathFor(key, lang.value)
  /** The same page in the other language (404s go to the other language's home) */
  const otherPath = computed(() => pathFor(route.meta.known ? (route.meta.key as string) : '/', other.value))

  const projects = computed<Project[]>(() =>
    lang.value === 'tr' ? baseProjects.map((p) => ({ ...p, ...(trOverlay[p.id] ?? {}) })) : baseProjects,
  )

  return { lang, other, t, list, path, otherPath, projects }
}
