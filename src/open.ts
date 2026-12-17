import type { Router } from 'vue-router'
import { isInternal, isSameSite, type Project } from './data/projects'

export function openProject(p: Project | undefined, router: Router, path: (key: string) => string) {
  if (!p?.url) return
  if (isInternal(p.url)) router.push(path(p.url))
  else if (isSameSite(p.url)) location.href = p.url
  else window.open(p.url, '_blank', 'noopener')
}
