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
  /** Gives the project its own full-width row on /code, with a screenshot,
   *  instead of a line in the list. */
  spotlight?: CodeSpotlight
}

export interface CodeSpotlight {
  /** Screenshot under /public, with its intrinsic size for next/image. */
  image: { src: string; alt: string; width: number; height: number }
  /** What it does, in a few sentences. */
  lede: string
  /** Three or four things worth noticing. */
  highlights: string[]
  /** Section colours: background and text, plus the link accent. */
  palette: { background: string; ink: string; accent: string }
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

export type Project = CodeProject | MusicProject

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
      'My home on the web: a hand-drawn face you can play with, sound made live in the browser, and four rooms for the things I make.',
    tags: ['animation', 'sound'],
    stack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'GSAP',
      'Three.js / React Three Fiber',
      'Web Audio',
      'Vitest',
      'Playwright',
    ],
    liveUrl: 'https://mazhermon.com',
    repoUrl: 'https://github.com/mazhermon/mazhermondotcomv2',
    caseStudy: {
      problem:
        'Portfolio sites tend to be read once and forgotten. I wanted mine to be something you play with, and to show the kind of front-end work I love: animation, interaction and sound.',
      approach:
        "I treated the face as a small instrument. It's an SVG animated with GSAP, every part of it moves on its own, and the sounds are generated live in the browser with the Web Audio API, so nothing is a recording. The same idea runs through the site: a WebGL dot figure where every collision is a note, and an 8×8 step sequencer you can play.",
      outcome:
        "Playful, but still fast and accessible. Loading the 3D only when it's needed took the mobile Lighthouse score from about 40 to about 85. Accessibility, best practices and SEO all score 100, and the face works by keyboard and screen reader.",
    },
  },
  {
    id: 'hitme',
    category: 'code',
    title: 'HitMe chord suggester',
    year: 2026,
    status: 'live',
    summary:
      'A songwriting tool. Punch in a chord progression, hit Suggest, and swap in substitutions that make music-theory sense, flavoured jazz, folk, pop or house. Plays back and exports MIDI.',
    tags: ['music', 'tool'],
    stack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Web Audio',
      'tonal',
      'Vitest',
      'Playwright',
    ],
    liveUrl: 'https://hitme.mazhermon.com/',
    spotlight: {
      image: {
        src: '/img/code/hitme.webp',
        alt: 'HitMe showing a four-chord progression in C major: A minor 9, D flat 9, A minor 9 and F major 9, with the first two labelled as diatonic third and tritone substitutions.',
        width: 1600,
        height: 1013,
      },
      lede: "A songwriting tool I built for myself. Type a progression as numbers (I, V, VI, IV), and it spells out the real chords in any key. Press Suggest and it swaps in one or two substitutions that make music-theory sense, so you can hear options you wouldn't have reached for.",
      highlights: [
        'Genre presets change the rules: jazz reaches for tritone subs and secondary dominants, house for planed minor 9 stabs, folk for suspensions.',
        'Every substitution is labelled, and clicking the label explains why it works.',
        'Each chord can be swapped, locked, revoiced or played on its own, with guitar and piano diagrams.',
        'Plays back through a Web Audio synth and exports MIDI to drop into Logic or Ableton.',
      ],
      palette: { background: '#26332a', ink: '#eef1ea', accent: '#8fd6b4' },
    },
  },
  {
    id: 'nzstats',
    category: 'code',
    title: 'Mazmatics Stats Playground',
    year: 2026,
    status: 'wip',
    // TODO(content): refresh this summary once the Stats Playground redesign ships.
    summary:
      'Interactive charts of NZ school maths results, from primary through to NCEA. Early beta, with a bigger redesign on the way.',
    tags: ['data viz', 'education'],
    stack: ['Next.js', 'React', 'Three.js', 'D3'],
    liveUrl: 'https://nzstats.mazmatics.com/',
  },
  {
    id: 'mazmatics-site',
    category: 'code',
    title: 'Mazmatics website',
    year: 2022,
    status: 'live',
    summary:
      "The home of my kids' maths book: what's inside, who it's for, and where to get it.",
    tags: ['education'],
    stack: ['Next.js'],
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
      'The home of my DJ alias. One play button, a WebGL landscape that moves with the music, and a four-stem mixer so you can pull Catching a Feeling apart yourself.',
    tags: ['music'],
    stack: [
      'Next.js 16',
      'React 19',
      'Three.js / React Three Fiber',
      'Web Audio',
      'Vitest',
      'Playwright',
    ],
    liveUrl: 'https://9cups.mazhermon.com/',
    repoUrl: 'https://github.com/mazhermon/9cupsWebsite',
    spotlight: {
      image: {
        src: '/img/code/9cups.webp',
        alt: 'The 9cups stem mixer playing Catching a Feeling: a violet-washed photo of leaves on the left; on the right the 9CUPS wordmark, toggles for bass, drums, main and vox, and an orange and violet wireframe landscape rising with the music.',
        width: 1600,
        height: 1000,
      },
      lede: 'The home of my DJ alias. Press play and a wireframe landscape starts moving with the music. Open the mixer and you can pull my track Catching a Feeling apart stem by stem, then head off to stream or buy it.',
      highlights: [
        'Four stems (bass, drums, main and vox) play sample-locked through the Web Audio API, so they stay in time however you mute and unmute them.',
        'The WebGL terrain is driven by the live audio, not a recording of it.',
        'On the landing page, the loop plays through giant knockout type.',
        'Built to a written brand system for colour, type and motion.',
      ],
      palette: { background: '#1d1030', ink: '#f0ebe0', accent: '#d4aaee' },
    },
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
    summary: '138 BPM UKG single. Play with its stems on the 9cups site.',
    tags: ['UKG', 'house', 'single'],
    bandcampUrl: 'https://9cups.bandcamp.com/track/catching-a-feeling',
    bandcampEmbedId: 3909551488,
    bandcampEmbedType: 'track',
    soundcloudUrl: 'https://soundcloud.com/dj9cups/catching-a-feeling',
    spotifyUrl: 'https://open.spotify.com/artist/1VExMsPShzwuXk7zMDHbDJ',
    youtubeUrl: 'https://www.youtube.com/@DJ9Cups',
    tidalUrl: 'https://tidal.com/artist/55881504',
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
    bandcampUrl:
      'https://9cups.bandcamp.com/track/catching-a-feeling-radio-mix',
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
      'Warm, steady soulful house. The first single ahead of the Tee Time 9pm EP.',
    tags: ['house', 'single'],
    bandcampUrl: 'https://9cups.bandcamp.com/track/your-love',
    bandcampEmbedId: 2750545246,
    bandcampEmbedType: 'track',
    soundcloudUrl: 'https://soundcloud.com/dj9cups',
    pressUrl: 'https://www.emptyspaces.co.nz/9cups-tee-time-9pm/',
    // The Empty Spaces piece (30 July 2025) reviews Your Love.
    pressQuote: 'House music with its heart on its sleeve.',
    pressSource: 'Empty Spaces — July 2025',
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
    summary:
      'Last release before the band wound down. Catchy, brass-led, sun-on-the-deck single.',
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
      'The full-band Wellington record. Self-engineered, with a self-illustrated cover.',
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
    summary:
      'Debut LP. Conscious lyrics over up-beat grooves; drums, lead guitar, vocals.',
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
    summary:
      'Mid-year EP — looser, more reggae-leaning sessions between the two LPs.',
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
    summary:
      'The earliest record under the name. Rough, energetic, written young.',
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
    summary: 'Quiet, song-led indie folk. Creative Commons BY-SA.',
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
    summary:
      'Earliest Felix Fielding track. Folk-leaning, sparse, written in one sitting.',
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

// ──────────────────────────────────────────────────────────────────────
//  Lookups
// ──────────────────────────────────────────────────────────────────────

/** The featured code project (hero treatment on /code). */
/** Projects with a row of their own on /code, in list order. */
export function spotlightCodeProjects(): CodeProject[] {
  return CODE_PROJECTS.filter((p) => p.spotlight)
}

export function featuredCodeProject(): CodeProject | undefined {
  return CODE_PROJECTS.find((p) => p.featured) ?? CODE_PROJECTS[0]
}
