export interface Project {
  id: string
  title: string
  description: string
  tags: string[]
  /** Live URL, usually https://<name>.tunaworks.site */
  url: string
  /** Optional screenshot path under /public, e.g. /images/my-project.png */
  image?: string
  /** 'contain' for logos and icons, 'cover' (default) for screenshots */
  imageFit?: 'cover' | 'contain'
  status: 'live' | 'in-progress'
}

// Add one entry per project. The grid renders from this list.
export const projects: Project[] = [
  {
    id: 'wordwise',
    title: 'WordWise',
    description:
      'Improve your vocabulary. Write words with their meanings, save them in your browser and review them anytime. Hide either side to test yourself.',
    tags: ['JavaScript', 'HTML/CSS', 'Vocabulary'],
    url: 'https://wordwise.tunaworks.site',
    image: '/images/wordwise.webp',
    imageFit: 'contain',
    status: 'live',
  },
]
