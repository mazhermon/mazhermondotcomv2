import Link from 'next/link'
import SiteNav from '@/components/layout/SiteNav'
import MusicEmbed from '@/components/music/MusicEmbed'
import { MUSIC_PROJECTS, type MusicProject } from '@/lib/projects'
import styles from './MusicPage.module.css'

/* ── /music — atelier longform ─────────────────────────────
   Five aliases, several records. Each alias gets its own panel
   with a featured embed and a tight catalogue line. The same
   pentatonic synth lives at the top so the page makes noise
   on its own terms. */

const ALIAS_ORDER = [
  '9cups',
  'Mazroy',
  'Roy G and the BIVinators',
  'Felix Fielding',
  'Western Dip',
] as const

type AliasName = (typeof ALIAS_ORDER)[number]

/* Content-specific eyebrow per alias — replaces a generic "§ alias"
 * placeholder so each panel reads as its own chapter. */
const ALIAS_EYEBROW: Record<AliasName, string> = {
  '9cups': '§ 02·a — house / now',
  Mazroy: '§ 02·b — beats / shed',
  'Roy G and the BIVinators': '§ 02·c — band / catalogue',
  'Felix Fielding': '§ 02·d — indie folk',
  'Western Dip': '§ 02·e — duo / live synth',
}

const ALIAS_BLURB: Record<AliasName, string> = {
  '9cups':
    'Wellington-based house project. Soulful house with its heart on its sleeve — emotionally resonant, subtly nostalgic, built for modern dancefloors. Debut EP: Tee Time 9pm.',
  Mazroy:
    'Beats made in a shed. Loose, lo-fi, mostly improvised. Released as they land on SoundCloud.',
  'Roy G and the BIVinators':
    'Wellington-era band, 2007–2012. Soul, funk, ska, folk, reggae and rock — conscious lyrics over up-beat grooves. Five releases across the run.',
  'Felix Fielding':
    'Indie folk / indie pop solo project. Songs released as they finish — Creative Commons, quiet, song-led.',
  'Western Dip':
    'Wellington duo with Tim Gittos. Live-synth Chicago House and Detroit Techno jams over a hip-hop chassis. First album, Warm Ups, archives the 2021 sessions.',
}

/* Per-alias platform links rendered as a tight row of pill-buttons
 * under the alias header. Order matters — primary listening platforms
 * (Bandcamp / SoundCloud) come first, social last. */
interface AliasLinks {
  bandcamp?: string
  soundcloud?: string
  spotify?: string
  tidal?: string
  youtube?: string
  instagram?: string
  tiktok?: string
  /** Aggregator like bit.ly/m/9cups — shown as "all links". */
  rollup?: string
  /** Press / writeup. */
  press?: string
}

const ALIAS_LINKS: Partial<Record<AliasName, AliasLinks>> = {
  '9cups': {
    bandcamp: 'https://9cups.bandcamp.com/',
    soundcloud: 'https://soundcloud.com/dj9cups',
    spotify: 'https://open.spotify.com/artist/1VExMsPShzwuXk7zMDHbDJ',
    tidal: 'https://tidal.com/artist/55881504',
    youtube: 'https://www.youtube.com/@DJ9Cups',
    instagram: 'https://www.instagram.com/dj9cups',
    tiktok: 'https://www.tiktok.com/@dj9cups',
    rollup: 'https://bit.ly/m/9cups',
    press: 'https://www.emptyspaces.co.nz/9cups-tee-time-9pm/',
  },
  Mazroy: {
    soundcloud: 'https://soundcloud.com/mazroy',
  },
  'Roy G and the BIVinators': {
    bandcamp: 'https://royg.bandcamp.com/',
    rollup: 'https://royg.co.nz',
  },
  'Felix Fielding': {
    bandcamp: 'https://felixfielding.bandcamp.com/',
  },
  'Western Dip': {
    bandcamp: 'https://westerndip.bandcamp.com/',
    soundcloud: 'https://soundcloud.com/westerndip',
    instagram: 'https://www.instagram.com/westerndip/',
  },
}

function byYearDesc(a: MusicProject, b: MusicProject) {
  return b.year - a.year
}

/* PlatformLinks — tight pill row under each alias header. Each pill
 * is monospace + accent on hover. Order is curated, not alphabetical. */
const PLATFORM_LABEL: Record<keyof AliasLinks, string> = {
  bandcamp: 'Bandcamp',
  soundcloud: 'SoundCloud',
  spotify: 'Spotify',
  tidal: 'TIDAL',
  youtube: 'YouTube',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  rollup: 'All links',
  press: 'Press',
}

const PLATFORM_ORDER: (keyof AliasLinks)[] = [
  'bandcamp',
  'soundcloud',
  'spotify',
  'tidal',
  'youtube',
  'instagram',
  'tiktok',
  'rollup',
  'press',
]

function PlatformLinks({ links }: { links: AliasLinks }) {
  return (
    <ul className={styles.platforms} aria-label="Listen on">
      {PLATFORM_ORDER.map((key) => {
        const href = links[key]
        if (!href) return null
        // `rollup` is overloaded — show "Website" when the URL is a
        // bona-fide artist site, not an aggregator like bit.ly.
        const label =
          key === 'rollup' && !/bit\.ly|linktr\.ee|li\.sten\.to|songwhip/i.test(href)
            ? 'Website'
            : PLATFORM_LABEL[key]
        return (
          <li key={key}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className={styles.platformPill}
              data-kind={key}
            >
              {label}
            </a>
          </li>
        )
      })}
    </ul>
  )
}

interface AliasPanelProps {
  alias: AliasName
  projects: MusicProject[]
  tone: 'paper' | 'stone' | 'dark' | 'bone'
  accent: string
}

function AliasPanel({ alias, projects, tone, accent }: AliasPanelProps) {
  const sorted = [...projects].sort(byYearDesc)
  const featured = sorted[0]
  const rest = sorted.slice(1)
  const blurb = ALIAS_BLURB[alias]
  const links = ALIAS_LINKS[alias]
  // Pick a press release from any project under this alias (the most
  // recent that has a pressQuote wins).
  const press = sorted.find((p) => p.pressQuote && p.pressUrl && p.pressSource)

  return (
    <section
      className={styles.alias}
      data-tone={tone}
      style={{ '--accent': accent } as React.CSSProperties}
    >
      <header className={styles.aliasHead}>
        <div className={styles.plateRow}>
          <p className={styles.plate}>{ALIAS_EYEBROW[alias]}</p>
          <span className={styles.accentDot} aria-hidden="true" />
        </div>
        <h2 className={styles.aliasName}>{alias}</h2>
        <p className={styles.aliasBlurb}>{blurb}</p>
        {links && <PlatformLinks links={links} />}
        {press && (
          <blockquote className={styles.press}>
            <p className={styles.pressQuote}>&ldquo;{press.pressQuote}&rdquo;</p>
            <a
              className={styles.pressSource}
              href={press.pressUrl}
              target="_blank"
              rel="noreferrer"
            >
              {press.pressSource} <span aria-hidden="true">&nearr;</span>
            </a>
          </blockquote>
        )}
      </header>

      <div className={styles.aliasMain}>
        {featured ? (
          <>
            <p className={styles.featuredTag}>
              <span>LATEST</span>
              <span className={styles.featuredYear}>{featured.year}</span>
            </p>
            <h3 className={styles.featuredTitle}>{featured.title}</h3>
            <p className={styles.featuredMedium}>
              {featured.format}
              {featured.trackCount ? ` · ${featured.trackCount} tracks` : ''}
              {featured.duration ? ` · ${featured.duration}` : ''}
            </p>
            <p className={styles.featuredSummary}>{featured.summary}</p>
            <MusicEmbed
              alias={alias}
              title={featured.title}
              bandcampUrl={featured.bandcampUrl}
              bandcampEmbedId={featured.bandcampEmbedId}
              bandcampEmbedType={featured.bandcampEmbedType}
              soundcloudUrl={featured.soundcloudUrl}
              spotifyUrl={featured.spotifyUrl}
              bandcampBgHex={tone === 'dark' ? '0f0d09' : 'ecebe6'}
              bandcampLinkHex={accent.replace(/^#/, '')}
              big
            />
          </>
        ) : (
          <p className={styles.empty}>Nothing released yet — check back.</p>
        )}

        {rest.length > 0 && (
          <ul className={styles.catalogue} aria-label={`${alias} catalogue`}>
            {rest.map((p) => (
              <li key={p.id} className={styles.catalogueItem}>
                <span className={styles.catalogueYear}>{p.year}</span>
                <span className={styles.catalogueTitle}>{p.title}</span>
                <span className={styles.catalogueFormat}>{p.format}</span>
                <span className={styles.catalogueLinks}>
                  {p.bandcampUrl && (
                    <a
                      href={p.bandcampUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.catalogueLink}
                    >
                      Bandcamp
                    </a>
                  )}
                  {p.soundcloudUrl && (
                    <a
                      href={p.soundcloudUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.catalogueLink}
                    >
                      SC
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default function MusicPage() {
  const byAlias = new Map<AliasName, MusicProject[]>()
  ALIAS_ORDER.forEach((a) => byAlias.set(a, []))
  for (const p of MUSIC_PROJECTS) {
    const list = byAlias.get(p.alias as AliasName)
    if (list) list.push(p)
  }

  const aliasTones: Record<AliasName, { tone: AliasPanelProps['tone']; accent: string }> = {
    '9cups': { tone: 'dark', accent: '#FFC34A' },
    Mazroy: { tone: 'stone', accent: '#5FD3C9' },
    'Roy G and the BIVinators': { tone: 'paper', accent: '#E07D2A' },
    'Felix Fielding': { tone: 'bone', accent: '#6A4FAE' },
    'Western Dip': { tone: 'stone', accent: '#C25A1A' },
  }

  return (
    <div className={styles.shell}>
      <SiteNav />

      <main className={styles.main}>
        {/* ── Hero ───────────────────────────────────── */}
        <section
          className={styles.hero}
          style={{ '--accent': '#FFC34A' } as React.CSSProperties}
        >
          <div className={styles.heroInner}>
            <p className={styles.plate}>§ 02 — music</p>
            <h1 className={styles.heroTitle}>
              Five aliases,
              <br />
              <span className={styles.heroTitleEm}>several records.</span>
            </h1>
            <p className={styles.heroLede}>
              A long-form listening room for the music I keep coming back to.
              Each alias has its own panel; the newest release sits at the
              top of each, with the back catalogue underneath.
            </p>
            <dl className={styles.heroMeta}>
              <div>
                <dt>NOW</dt>
                <dd>9cups · UKG single</dd>
              </div>
              <div>
                <dt>RECENT</dt>
                <dd>Mazroy shed beats</dd>
              </div>
              <div>
                <dt>CATALOGUE</dt>
                <dd>Roy G &amp; the BIVinators</dd>
              </div>
              <div>
                <dt>SOON</dt>
                <dd>Felix Fielding · Western Dip</dd>
              </div>
            </dl>
          </div>
        </section>


        {/* ── Alias panels ────────────────────────────── */}
        {ALIAS_ORDER.map((alias) => (
          <AliasPanel
            key={alias}
            alias={alias}
            projects={byAlias.get(alias) ?? []}
            tone={aliasTones[alias].tone}
            accent={aliasTones[alias].accent}
          />
        ))}

        {/* ── Back link ───────────────────────────────── */}
        <section className={styles.back}>
          <Link href="/" className={styles.backLink}>
            <span aria-hidden="true">&larr;</span> Back to the folio
          </Link>
        </section>
      </main>

      <footer className={styles.foot}>
        <p>MAZ HERMON</p>
        <p>AUCKLAND · 2026</p>
        <p className={styles.footFin}>· FIN ·</p>
      </footer>
    </div>
  )
}
