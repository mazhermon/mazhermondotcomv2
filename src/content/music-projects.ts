export type MusicProject = {
  slug: string
  name: string
  blurb: string
  featured: boolean
  links: { label: string; href: string }[]
  cover?: string
}

export const MUSIC_PROJECTS: MusicProject[] = []
