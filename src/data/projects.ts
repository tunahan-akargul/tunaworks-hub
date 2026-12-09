export interface Project {
  id: string
  title: string
  description: string
  tags: string[]
  /** Live URL, usually https://<name>.tunaworks.site */
  url: string
  /** Optional screenshot path under /public, e.g. /images/my-project.png */
  image?: string
  status: 'live' | 'in-progress'
}

// Add one entry per project. The grid renders from this list.
export const projects: Project[] = []
