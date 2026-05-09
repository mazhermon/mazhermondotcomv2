/**
 * Project content for the four category pages.
 *
 * Design notes:
 *  - All projects share a small core (title, year, summary, tags, status).
 *    Per-category fields live on each typed extension so we don't compromise
 *    one category to fit another.
 *  - Sample data is honest enough to ship as scaffolding; replace items as
 *    real projects come online without changing the page layouts.
 */

export type Category = 'code' | 'music' | 'mazmatics' | 'drawing'

export type ProjectStatus = 'live' | 'released' | 'wip' | 'archive' | 'upcoming'

interface ProjectBase {
  id: string
  category: Category
  title: string
  year: number
  status: ProjectStatus
  /** ~1 sentence headline summary for cards. */
  summary: string
  /** Optional longer description for detail / case-study contexts. */
  description?: string
  /** Free-form tags shown as chips. */
  tags: string[]
  /** Optional cover image (path under /public, or full URL). */
  cover?: string
  /** External primary link, when relevant. */
  href?: string
  /** Mark a small set as visually featured (hero treatment). */
  featured?: boolean
}

export interface CodeProject extends ProjectBase {
  category: 'code'
  stack: string[]
  liveUrl?: string
  repoUrl?: string
  caseStudy?: { problem: string; approach: string; outcome: string }
}

export interface MusicProject extends ProjectBase {
  category: 'music'
  /** Project / artist alias the work was released under. */
  alias: string
  /** "EP", "single", "mix", "live set", etc. */
  format: string
  trackCount?: number
  /** Human-readable runtime e.g. "32 min". */
  duration?: string
  /** Listen-now URLs. */
  bandcampUrl?: string
  soundcloudUrl?: string
  spotifyUrl?: string
}

export type MazmaticsFormat = 'book' | 'activity' | 'tool' | 'game' | 'event'

export interface MazmaticsProject extends ProjectBase {
  category: 'mazmatics'
  format: MazmaticsFormat
  /** Recommended age band, e.g. "7–10". */
  ageRange?: string
  buyUrl?: string
}

export interface DrawingProject extends ProjectBase {
  category: 'drawing'
  /** "ink", "pencil", "marker on paper" etc. */
  medium: string
  /** Optional physical size, e.g. "A5 sketchbook". */
  size?: string
  /** Series / sketchbook this entry belongs to. */
  series?: string
  /** ISO yyyy-mm-dd if a specific date is meaningful. */
  date?: string
}

export type Project =
  | CodeProject
  | MusicProject
  | MazmaticsProject
  | DrawingProject

// ──────────────────────────────────────────────────────────────────────
//  Sample content — replace with real projects as they come online.
// ──────────────────────────────────────────────────────────────────────

export const CODE_PROJECTS: CodeProject[] = [
  {
    id: 'mazhermon-portfolio',
    category: 'code',
    title: 'mazhermon.com',
    year: 2026,
    status: 'wip',
    featured: true,
    summary:
      'This site — a hand-built portfolio with an interactive face, four mood animations, and a torus knot you can throw into orbit.',
    description:
      'Designed and built front-to-back. The face is an interactive SVG with mouse tracking, mood transitions, and synthesised audio per scheme. Each section is its own composition.',
    tags: ['Next.js 16', 'Three.js', 'GSAP', 'WebAudio'],
    stack: ['Next.js 16', 'TypeScript', 'Three.js', 'GSAP', 'WebAudio'],
    liveUrl: 'https://mazhermon.com',
    repoUrl: 'https://github.com/mazhermon/mazhermondotcomv2',
    caseStudy: {
      problem:
        'Most portfolio sites are read once and forgotten. Generic dark-on-white grid, three case studies, the same CV.',
      approach:
        'Treated it as a small interactive game. The face responds to clicks, glasses appear when thinking, the colour scheme cycles. Sound is synthesised live so it never repeats.',
      outcome:
        '4 mood lockups, 6 colour schemes, dual-voice traveller collisions in the Code section, mobile lockup that reads as one composition.',
    },
  },
  {
    id: 'face-of-the-month',
    category: 'code',
    title: 'Face of the Month',
    year: 2025,
    status: 'live',
    summary:
      'Twelve hand-illustrated faces, one per month, swapped in via an SVG morph.',
    tags: ['SVG', 'GSAP', 'illustration'],
    stack: ['SVG', 'GSAP', 'Vite'],
  },
  {
    id: 'cup-quartet',
    category: 'code',
    title: 'Cup Quartet',
    year: 2024,
    status: 'archive',
    summary:
      'Four web-audio cups you tap to play notes. Originally a conference talk demo.',
    tags: ['WebAudio', 'talk'],
    stack: ['Vanilla TS', 'WebAudio'],
  },
  {
    id: 'kete',
    category: 'code',
    title: 'kete',
    year: 2024,
    status: 'live',
    summary:
      'A tiny utility for collecting and labelling browser screenshots while reviewing pull requests.',
    tags: ['DX', 'tool', 'open source'],
    stack: ['TypeScript', 'Tauri'],
    repoUrl: 'https://github.com/mazhermon/kete',
  },
  {
    id: 'smart-grid-talk',
    category: 'code',
    title: 'CSS Grid is the smartest part of CSS',
    year: 2023,
    status: 'archive',
    summary:
      'Conference talk. 35 minutes of grid examples that still hold up.',
    tags: ['talk', 'CSS'],
    stack: ['CSS', 'slides'],
  },
]

export const MUSIC_PROJECTS: MusicProject[] = [
  {
    id: 'arc-lights-slow-country',
    category: 'music',
    title: 'Slow Country',
    year: 2024,
    status: 'released',
    featured: true,
    alias: 'arc·lights',
    format: 'EP',
    trackCount: 5,
    duration: '24 min',
    summary: 'Five quiet tracks recorded over a long winter. Alt-country at half speed.',
    description:
      'Written and tracked in the kitchen of a rented house outside town. Mostly acoustic. One track is just a tape loop and a kettle.',
    tags: ['alt-country', 'lo-fi'],
  },
  {
    id: 'witmer-year-of-weeks',
    category: 'music',
    title: 'A Year of Weeks',
    year: 2023,
    status: 'released',
    alias: 'witmer',
    format: 'album',
    trackCount: 11,
    duration: '48 min',
    summary: 'A song a week for a year, then the best eleven.',
    tags: ['singer-songwriter', 'long-form'],
  },
  {
    id: '9cups-catching-a-feeling',
    category: 'music',
    title: 'Catching a Feeling',
    year: 2026,
    status: 'released',
    alias: '9cups',
    format: 'single',
    trackCount: 1,
    duration: '5:12',
    summary: 'First 9cups single — UKG, a steady kick, a vocal hook stuck in my head all summer.',
    tags: ['UKG', 'house'],
    soundcloudUrl: 'https://soundcloud.com/dj9cups',
  },
  {
    id: '9cups-tape-lab',
    category: 'music',
    title: 'Tape Lab Mix · September',
    year: 2025,
    status: 'released',
    alias: '9cups',
    format: 'mix',
    duration: '60 min',
    summary: 'A guest hour for Tape Lab — UKG bangers and bassline curveballs.',
    tags: ['mix', 'UKG', 'bassline'],
    soundcloudUrl: 'https://soundcloud.com/dj9cups',
  },
  {
    id: 'arc-lights-untitled-2026',
    category: 'music',
    title: 'untitled · 2026',
    year: 2026,
    status: 'upcoming',
    alias: 'arc·lights',
    format: 'EP',
    summary: 'Working notes only — drums tracked, vocals coming.',
    tags: ['wip'],
  },
]

export const MAZMATICS_PROJECTS: MazmaticsProject[] = [
  {
    id: 'mazmatics-volume-1',
    category: 'mazmatics',
    title: 'Mazmatics — Fun Maths 4 Kids · Volume 1',
    year: 2025,
    status: 'released',
    featured: true,
    format: 'book',
    ageRange: '7–10',
    summary:
      'A 96-page activity-and-story book that nudges curious kids past their first wobble with maths.',
    description:
      'Written, illustrated, and self-published. Built around story-led activities so the maths sneaks up on the reader.',
    tags: ['book', 'self-published'],
    buyUrl: 'https://mazmatics.com',
    href: 'https://mazmatics.com',
  },
  {
    id: 'mazmatics-number-line',
    category: 'mazmatics',
    title: 'The Number Line Hop',
    year: 2025,
    status: 'live',
    format: 'activity',
    ageRange: '6–9',
    summary:
      'A printable activity sheet for practising hops on a number line. Free download.',
    tags: ['printable', 'free'],
  },
  {
    id: 'mazmatics-times-table-game',
    category: 'mazmatics',
    title: 'Times Table Cup Game',
    year: 2025,
    status: 'wip',
    format: 'game',
    ageRange: '7–10',
    summary:
      'A small board game that drills times tables without anyone realising they\'re drilling.',
    tags: ['game', 'wip'],
  },
  {
    id: 'mazmatics-festival-table',
    category: 'mazmatics',
    title: 'Festival Maths Table',
    year: 2026,
    status: 'upcoming',
    format: 'event',
    ageRange: '5–11',
    summary: 'A Mazmatics activity table at Newtown Festival — bring a kid, leave with a sticker.',
    tags: ['event', '2026'],
  },
]

export const DRAWING_PROJECTS: DrawingProject[] = [
  {
    id: 'kitchen-window-oct-24',
    category: 'drawing',
    title: 'Kitchen window',
    year: 2024,
    date: '2024-10-14',
    status: 'archive',
    featured: true,
    medium: 'ink',
    size: 'A5',
    series: 'Sketchbook 04',
    summary: 'Late-afternoon light through the kitchen window. Inks ran a bit.',
    tags: ['ink', 'still life'],
  },
  {
    id: 'train-ride-home',
    category: 'drawing',
    title: 'Train ride home',
    year: 2024,
    date: '2024-09-02',
    status: 'archive',
    medium: 'pencil',
    size: 'A6',
    series: 'Sketchbook 04',
    summary: 'Quick studies of strangers asleep on a long train.',
    tags: ['pencil', 'travel'],
  },
  {
    id: 'study-14',
    category: 'drawing',
    title: 'Study #14',
    year: 2024,
    date: '2024-08-21',
    status: 'archive',
    medium: 'ink',
    size: 'A4',
    series: 'Sketchbook 04',
    summary: 'A self-portrait redrawn fourteen times. This is the one I kept.',
    tags: ['ink', 'self-portrait'],
  },
  {
    id: 'beach-bones',
    category: 'drawing',
    title: 'Beach bones',
    year: 2025,
    date: '2025-02-08',
    status: 'archive',
    medium: 'marker on paper',
    size: 'A4',
    series: 'Sketchbook 05',
    summary: 'Driftwood and old fishing line on the western beach.',
    tags: ['marker', 'landscape'],
  },
  {
    id: 'kitchen-jar',
    category: 'drawing',
    title: 'Jar of pens',
    year: 2025,
    date: '2025-04-12',
    status: 'archive',
    medium: 'ballpoint',
    size: 'A6',
    series: 'Sketchbook 05',
    summary: 'A studio jar drawn with the cheapest pen on the desk.',
    tags: ['ballpoint', 'still life'],
  },
  {
    id: 'pohutukawa',
    category: 'drawing',
    title: 'Pōhutukawa',
    year: 2026,
    date: '2026-01-04',
    status: 'archive',
    medium: 'ink + watercolour',
    size: 'A4',
    series: 'Sketchbook 06',
    summary: 'Pōhutukawa in bloom. The reds bled in just right.',
    tags: ['ink', 'watercolour', 'flora'],
  },
]

// ──────────────────────────────────────────────────────────────────────
//  Lookups
// ──────────────────────────────────────────────────────────────────────

export const CATEGORY_LABELS: Record<Category, string> = {
  code: 'Code',
  music: 'Music',
  mazmatics: 'Mazmatics',
  drawing: 'Drawing',
}

export const CATEGORY_BLURBS: Record<Category, string> = {
  code: 'Front-end experiments, shipped tools, and conference talks. Things I built because the question wouldn’t leave me alone.',
  music: 'Aliases I record under and the projects behind each name. Mostly slow, often loud — sometimes both at once.',
  mazmatics:
    'Books, activities, and small things that help kids feel braver about maths. The bit of this site that’s not really about me.',
  drawing:
    'A slow, ongoing sketchbook. Pen and paper, mostly. Filed in chronological order — the early ones are not the good ones.',
}

export function projectsByCategory<C extends Category>(
  category: C,
): Extract<Project, { category: C }>[] {
  switch (category) {
    case 'code':
      return CODE_PROJECTS as Extract<Project, { category: C }>[]
    case 'music':
      return MUSIC_PROJECTS as Extract<Project, { category: C }>[]
    case 'mazmatics':
      return MAZMATICS_PROJECTS as Extract<Project, { category: C }>[]
    case 'drawing':
      return DRAWING_PROJECTS as Extract<Project, { category: C }>[]
  }
  // exhaustive — TS guarantees all four cases
  throw new Error(`Unknown category: ${category as string}`)
}

export function featuredProject<C extends Category>(
  category: C,
): Extract<Project, { category: C }> | undefined {
  const all = projectsByCategory(category)
  return (all.find((p) => p.featured) ?? all[0]) as
    | Extract<Project, { category: C }>
    | undefined
}
