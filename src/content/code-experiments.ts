export type CodeExperiment = {
  slug: string
  title: string
  blurb: string
  href: string
  kind: 'embed' | 'external'
  date: string
}

export const CODE_EXPERIMENTS: CodeExperiment[] = []
