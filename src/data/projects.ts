import raw from './projects.json'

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

/** Internal links (like /bloody-pineapple) use the router, everything else opens in a new tab */
export const isInternal = (url?: string) => !!url && url.startsWith('/')
