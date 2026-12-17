import type { Router } from 'vue-router'
import { isInternal, type Project } from './data/projects'

export function openProject(p: Project | undefined, router: Router) {
  if (!p?.url) return
  if (isInternal(p.url)) router.push(p.url)
  else if (p.url.includes('.tunaworks.site')) location.href = p.url
  else window.open(p.url, '_blank', 'noopener')
}
