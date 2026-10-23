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
  /** Listen-now URLs. Any of these can be the primary embed target;
   *  the music page prefers SoundCloud for the visual iframe player. */
  bandcampUrl?: string
  /** Numeric Bandcamp ID needed to build the EmbeddedPlayer iframe URL.
   *  Without this we can only link out, not embed. Scrape it from the
   *  release page's `/EmbeddedPlayer/(track|album)=ID/size` block. */
  bandcampEmbedId?: number
  bandcampEmbedType?: 'album' | 'track'
  soundcloudUrl?: string
  spotifyUrl?: string
  youtubeUrl?: string
  tidalUrl?: string
  tiktokUrl?: string
  /** Optional press / review link for a release. */
  pressUrl?: string
  pressQuote?: string
  pressSource?: string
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
//  Content
// ──────────────────────────────────────────────────────────────────────

export const CODE_PROJECTS: CodeProject[] = [
  {
    id: 'mazhermon-portfolio',
    category: 'code',
    title: 'mazhermon.com',
    year: 2026,
    status: 'live',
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
    id: 'nzstats',
    category: 'code',
    title: 'Mazmatics Stats Playground',
    year: 2026,
    status: 'live',
    summary:
      'Interactive charts of New Zealand school maths results — NCEA achievement, primary data, and literacy & numeracy trends.',
    tags: ['data viz', 'education'],
    stack: ['Next.js', 'D3'],
    liveUrl: 'https://nzstats.mazmatics.com/',
  },
  {
    id: 'mazmatics-site',
    category: 'code',
    title: 'Mazmatics',
    year: 2022,
    status: 'live',
    summary:
      'The home of the Mazmatics book — fun maths for kids aged 7–10, with activities, stories, codes and drawing prompts.',
    tags: ['education'],
    stack: ['Next.js', 'React', 'TypeScript'],
    liveUrl: 'https://mazmatics.com/',
    repoUrl: 'https://github.com/mazhermon/mazmatics',
  },
  {
    id: '9cups-site',
    category: 'code',
    title: '9cups website',
    year: 2026,
    status: 'live',
    summary:
      'Site for my DJ alias 9cups — play with the stems of Catching a Feeling, then listen on your platform of choice.',
    tags: ['music', 'WebAudio'],
    stack: ['Next.js', 'Three.js', 'React Three Fiber', 'Motion'],
    liveUrl: 'https://9cups.mazhermon.com/',
    repoUrl: 'https://github.com/mazhermon/9cupsWebsite',
  },
  {
    id: 'hitme',
    category: 'code',
    title: 'HitMe chord suggester',
    year: 2026,
    status: 'live',
    summary:
      'A songwriting tool: build a chord progression and swap chords for theory-correct substitutions.',
    tags: ['music', 'tool'],
    stack: ['Next.js'],
    liveUrl: 'https://hitme.mazhermon.com/',
  },
]

export const MUSIC_PROJECTS: MusicProject[] = [
  // ── 9cups — Wellington-based house, current focus ────────────
  {
    id: '9cups-catching-a-feeling',
    category: 'music',
    title: 'Catching a Feeling',
    year: 2026,
    status: 'released',
    featured: true,
    alias: '9cups',
    format: 'single',
    summary:
      '138 BPM UKG single. Soulful house with its heart on its sleeve — debut from the Tee Time 9pm EP.',
    tags: ['UKG', 'house', 'single'],
    bandcampUrl: 'https://9cups.bandcamp.com/track/catching-a-feeling',
    bandcampEmbedId: 3909551488,
    bandcampEmbedType: 'track',
    soundcloudUrl: 'https://soundcloud.com/dj9cups/catching-a-feeling',
    spotifyUrl: 'https://open.spotify.com/artist/1VExMsPShzwuXk7zMDHbDJ',
    youtubeUrl: 'https://www.youtube.com/@DJ9Cups',
    tidalUrl: 'https://tidal.com/artist/55881504',
    pressUrl: 'https://www.emptyspaces.co.nz/9cups-tee-time-9pm/',
    pressQuote: 'House music with its heart on its sleeve.',
    pressSource: 'Empty Spaces — July 2025',
  },
  {
    id: '9cups-catching-a-feeling-radio',
    category: 'music',
    title: 'Catching a Feeling — Radio Mix',
    year: 2026,
    status: 'released',
    alias: '9cups',
    format: 'single',
    summary: 'Shorter radio edit of the lead single.',
    tags: ['UKG', 'radio edit'],
    bandcampUrl: 'https://9cups.bandcamp.com/track/catching-a-feeling-radio-mix',
    bandcampEmbedId: 1168693830,
    bandcampEmbedType: 'track',
    soundcloudUrl: 'https://soundcloud.com/dj9cups',
  },
  {
    id: '9cups-work-set-you-free',
    category: 'music',
    title: 'Work (Set You Free)',
    year: 2025,
    status: 'released',
    alias: '9cups',
    format: 'single',
    summary: 'Late-2025 single. Groove-focused soulful house.',
    tags: ['house', 'single'],
    bandcampUrl: 'https://9cups.bandcamp.com/track/work-set-you-free',
    bandcampEmbedId: 1604628874,
    bandcampEmbedType: 'track',
    soundcloudUrl: 'https://soundcloud.com/dj9cups',
  },
  {
    id: '9cups-your-love',
    category: 'music',
    title: 'Your Love',
    year: 2025,
    status: 'released',
    alias: '9cups',
    format: 'single',
    summary:
      'Built for kitchen parties, late-night mixes, or that golden-hour moment when the dancefloor suddenly feels like home.',
    tags: ['house', 'single'],
    bandcampUrl: 'https://9cups.bandcamp.com/track/your-love',
    bandcampEmbedId: 2750545246,
    bandcampEmbedType: 'track',
    soundcloudUrl: 'https://soundcloud.com/dj9cups',
    pressUrl: 'https://www.emptyspaces.co.nz/9cups-tee-time-9pm/',
  },
  {
    id: '9cups-and-it-goes-like',
    category: 'music',
    title: 'And It Goes Like',
    year: 2025,
    status: 'released',
    alias: '9cups',
    format: 'single',
    summary: 'Early 2025 single. The 9cups palette finding its shape.',
    tags: ['house', 'single'],
    bandcampUrl: 'https://9cups.bandcamp.com/track/and-it-goes-like',
    bandcampEmbedId: 508395939,
    bandcampEmbedType: 'track',
    soundcloudUrl: 'https://soundcloud.com/dj9cups',
  },
  // ── Roy G and the BIVinators — Wellington-era band, 2007–2012 ──
  {
    id: 'royg-how-many-ways',
    category: 'music',
    title: 'How Many Ways',
    year: 2012,
    status: 'released',
    alias: 'Roy G and the BIVinators',
    format: 'single',
    summary: 'Last release before the band wound down. Catchy, brass-led, sun-on-the-deck single.',
    tags: ['single', 'soul', 'NZ'],
    bandcampUrl: 'https://royg.bandcamp.com/track/how-many-ways',
    bandcampEmbedId: 1921795704,
    bandcampEmbedType: 'track',
    href: 'https://royg.co.nz',
  },
  {
    id: 'royg-golden-fresh-one',
    category: 'music',
    title: 'Golden Fresh One',
    year: 2011,
    status: 'released',
    alias: 'Roy G and the BIVinators',
    format: 'album',
    summary:
      'Soul, funk, ska, folk, reggae and rock — the full-band Wellington record. Self-engineered + self-illustrated cover.',
    tags: ['soul', 'funk', 'NZ'],
    bandcampUrl: 'https://royg.bandcamp.com/album/golden-fresh-one',
    bandcampEmbedId: 1099745210,
    bandcampEmbedType: 'album',
    href: 'https://royg.co.nz',
  },
  {
    id: 'royg-the-rainbow-throw',
    category: 'music',
    title: 'The Rainbow Throw',
    year: 2010,
    status: 'released',
    alias: 'Roy G and the BIVinators',
    format: 'album',
    summary: 'Debut LP. Conscious lyrics over up-beat grooves; drums, lead guitar, vocals.',
    tags: ['debut', 'reggae', 'rock'],
    bandcampUrl: 'https://royg.bandcamp.com/album/the-rainbow-throw',
    bandcampEmbedId: 296563551,
    bandcampEmbedType: 'album',
    href: 'https://royg.co.nz',
  },
  {
    id: 'royg-save-the-whale',
    category: 'music',
    title: 'Save The Whale',
    year: 2010,
    status: 'released',
    alias: 'Roy G and the BIVinators',
    format: 'EP',
    summary: 'Mid-year EP — looser, more reggae-leaning sessions between the two LPs.',
    tags: ['EP', 'reggae'],
    bandcampUrl: 'https://royg.bandcamp.com/album/save-the-whale',
    bandcampEmbedId: 4287012272,
    bandcampEmbedType: 'album',
    href: 'https://royg.co.nz',
  },
  {
    id: 'royg-for-the-people',
    category: 'music',
    title: 'For The People',
    year: 2007,
    status: 'released',
    alias: 'Roy G and the BIVinators',
    format: 'album',
    summary: 'The earliest record under the name. Rough, energetic, written young.',
    tags: ['album', 'archive'],
    bandcampUrl: 'https://royg.bandcamp.com/album/for-the-people',
    bandcampEmbedId: 4233475118,
    bandcampEmbedType: 'album',
    href: 'https://royg.co.nz',
  },
  {
    id: 'mazroy-shed-beats',
    category: 'music',
    title: 'Shed Beats',
    year: 2024,
    status: 'released',
    alias: 'Mazroy',
    format: 'mix',
    summary:
      'Beats made in a shed in New Zealand. Loose, lo-fi, mostly improvised.',
    tags: ['beats', 'lo-fi'],
    soundcloudUrl: 'https://soundcloud.com/mazroy',
    href: 'https://soundcloud.com/mazroy',
  },
  // ── Felix Fielding — indie folk / indie pop solo project ────
  {
    id: 'felix-fielding-golden-line',
    category: 'music',
    title: 'Golden Line',
    year: 2023,
    status: 'released',
    alias: 'Felix Fielding',
    format: 'single',
    summary:
      'Indie folk single — quiet, song-led, Creative Commons BY-SA. The Felix Fielding palette finding its first shape.',
    tags: ['indie folk', 'indie pop'],
    bandcampUrl: 'https://felixfielding.bandcamp.com/track/golden-line',
    bandcampEmbedId: 1569715895,
    bandcampEmbedType: 'track',
    href: 'https://felixfielding.bandcamp.com/',
  },
  {
    id: 'felix-fielding-not-fly-but',
    category: 'music',
    title: 'Not Fly But',
    year: 2018,
    status: 'released',
    alias: 'Felix Fielding',
    format: 'single',
    summary: 'Earliest Felix Fielding track. Folk-leaning, sparse, written in one sitting.',
    tags: ['indie folk'],
    bandcampUrl: 'https://felixfielding.bandcamp.com/track/not-fly-but',
    bandcampEmbedId: 3026437860,
    bandcampEmbedType: 'track',
    href: 'https://felixfielding.bandcamp.com/',
  },
  // ── Western Dip — duo w/ Tim Gittos, Chicago house + Detroit techno ──
  {
    id: 'western-dip-warm-ups',
    category: 'music',
    title: 'Warm Ups',
    year: 2022,
    status: 'released',
    alias: 'Western Dip',
    format: 'album',
    trackCount: 8,
    duration: '40 min',
    summary:
      'Eight live-synth jams archived from 2021. Chicago House and Detroit Techno inspired, hip-hop bones. Digital album + a limited cassette (sold out).',
    tags: ['house', 'techno', 'collab', 'NZ'],
    bandcampUrl: 'https://westerndip.bandcamp.com/album/warm-ups',
    bandcampEmbedId: 254902571,
    bandcampEmbedType: 'album',
    soundcloudUrl: 'https://soundcloud.com/westerndip',
    href: 'https://westerndip.bandcamp.com/',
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
