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

export const projects: Project[] = [
  {
    id: 'apimeet',
    title: 'ApiMeet',
    description:
      'One platform for API connections: ready-made templates, workflows and automation with schedulers.',
    tags: ['Vue.js', 'API Integration', 'SaaS'],
    category: 'website',
    platform: 'web',
    status: 'live',
    image: '/images/apimeet.webp',
    url: 'https://apimeet.com',
    glow: '#22c55e',
  },
  {
    id: 'picsap',
    title: 'Picsap',
    description:
      'Edit your photos online. Change the file type, resize, crop and round the corners. No ads, no payments, everything runs in your browser.',
    tags: ['JavaScript', 'Canvas API', 'Web App'],
    category: 'website',
    platform: 'web',
    status: 'live',
    image: '/images/picsap.webp',
    url: 'https://picsap.tunaworks.site',
  },
  {
    id: 'alt-f4-2d',
    title: 'ALT F4 2D',
    description:
      'Looks innocent but tests your patience. It reached 5,000 downloads in 1.5 months. No longer on Google Play.',
    tags: ['Unity', 'C#', 'Android'],
    category: 'game',
    platform: 'android',
    status: 'archived',
    image: '/images/alt-f4-2d.webp',
    glow: '#3b9eff',
  },
  {
    id: 'wordwise',
    title: 'WordWise',
    description:
      'Write down words with their meanings and review them any time. A simple vocabulary notebook for language learners.',
    tags: ['JavaScript', 'HTML/CSS', 'Mobile Web'],
    category: 'website',
    platform: 'web',
    status: 'live',
    image: '/images/wordwise.webp',
    url: 'https://wordwise.tunaworks.site',
  },
  {
    id: 'bunny-hop',
    title: 'Bunny Hop',
    description:
      'A sweet little game for a tiring day. It fits into a busy workday, but it is not as easy as it looks.',
    tags: ['Unity', 'C#', 'PC'],
    category: 'game',
    platform: 'pc',
    status: 'live',
    image: '/images/bunny-hop.webp',
    url: 'https://tunahan-akargul.itch.io/bunny-hop',
  },
  {
    id: 'mulayim-firarda',
    title: 'Mülayim Firarda',
    description:
      'Mülayim escapes from prison and faces a long, dangerous road. My first game. No longer on Google Play.',
    tags: ['Unity', 'C#', 'Android'],
    category: 'game',
    platform: 'android',
    status: 'archived',
    image: '/images/mulayim-firarda.webp',
  },
  {
    id: 'todo-list',
    title: 'To Do List',
    description:
      'My first website. A simple, clean to-do list to organize your tasks.',
    tags: ['JavaScript', 'HTML/CSS', 'Utility'],
    category: 'website',
    platform: 'web',
    status: 'live',
    image: '/images/todo.webp',
    url: 'https://www.tunahanakargul.site/todo/index.html',
  },
]
