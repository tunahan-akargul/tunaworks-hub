import raw from './projects.json'
import seo from '../seo.json'

export type Category = 'game' | 'website'
export type Platform = 'android' | 'pc' | 'web'
export type Status = 'live' | 'archived' | 'soon'

export interface Project {
  id: string
  title: string
  description: string
  tags: string[]
  category: Category
  platform: Platform
  status: Status
  image: string
  url?: string
  /** Special projects get a glowing border in this color */
  glow?: string
  /** Opens the story overlay (key into stories.json) */
  story?: string
  /** Extra screenshots shown in the story overlay */
  gallery?: string[]
}

export const platformLabel: Record<Platform, string> = {
  android: 'Android',
  pc: 'PC',
  web: 'Web',
}

// The data lives in projects.json so the build script can read it too (sitemap, crawler content)
export const projects = raw as unknown as Project[]

/** SPA routes (from seo.json) use the router; anything else is a normal link */
export const isInternal = (url?: string) => !!url && Object.keys(seo.en).includes(url)
/** Same-site links (other subdomains or static pages like /todo/) open in the same tab */
export const isSameSite = (url?: string) => !!url && (url.startsWith('/') || url.includes('.tunaworks.site'))
