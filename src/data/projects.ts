import raw from './projects.json'

export type Category = 'game' | 'website'
export type Platform = 'android' | 'pc' | 'web'
export type Status = 'live' | 'archived'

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
}

export const platformLabel: Record<Platform, string> = {
  android: 'Android',
  pc: 'PC',
  web: 'Web',
}

// The data lives in projects.json so the build script can read it too (sitemap, crawler content)
export const projects = raw as unknown as Project[]
