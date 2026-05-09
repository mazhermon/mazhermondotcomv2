'use client'

import { useMemo, useState } from 'react'
import PageShell from '@/components/projects/PageShell'
import CrossLinks from '@/components/projects/CrossLinks'
import {
  MUSIC_PROJECTS,
  featuredProject,
  type MusicProject,
} from '@/lib/projects'
import styles from './MusicPage.module.css'

const ALIAS_BLURBS: Record<string, string> = {
  'arc·lights':
    'Slow, quiet songs. Mostly written in kitchens. Acoustic and tape, with the seams still showing.',
  witmer: 'A song-a-week project that turned into something longer.',
  '9cups':
    'House, UKG and bassline for daytime dance floors. Currently the loudest room in the building.',
}

/** Sleeve placeholder seed — turns into a coloured panel + glyph composition. */
function sleeveSeed(id: string) {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return h
}

interface SleeveProps {
  project: MusicProject
  className?: string
  big?: boolean
}

function Sleeve({ project, className, big }: SleeveProps) {
  const seed = sleeveSeed(project.id)
  // Pick a hue slot, derive complementary swatches deterministically per project.
  const hueSlot = seed % 6
  const palettes = [
    ['#1f2746', '#f0c267', '#d76048'], // navy/yellow/coral
    ['#1c2624', '#9bb38e', '#d4502d'], // forest/sage/orange
    ['#2a1c2e', '#e9c5d3', '#a25f9d'], // plum/pink/violet
    ['#0f1a26', '#7fc4c0', '#f0e6c8'], // slate/teal/cream
    ['#16221c', '#c8a23a', '#3a4d2c'], // moss/gold
    ['#211611', '#d68a52', '#f6e4c0'], // bronze/cream
  ]
  const [bg, fg, accent] = palettes[hueSlot]
  // Stripe / circle / wedge composition switch
  const motif = seed % 3
  const initial = project.title[0]?.toUpperCase() ?? '·'
  return (
    <div
      className={`${styles.sleeve}${big ? ` ${styles.sleeveBig}` : ''}${
        className ? ` ${className}` : ''
      }`}
      style={
        {
          '--sleeve-bg': bg,
          '--sleeve-fg': fg,
          '--sleeve-accent': accent,
        } as React.CSSProperties
      }
      aria-hidden="true"
    >
      <span className={styles.sleeveBg} />
      {motif === 0 && (
        <span className={`${styles.sleeveMotif} ${styles.motifStripes}`} />
      )}
      {motif === 1 && (
        <span className={`${styles.sleeveMotif} ${styles.motifCircle}`} />
      )}
      {motif === 2 && (
        <span className={`${styles.sleeveMotif} ${styles.motifWedge}`} />
      )}
      <span className={styles.sleeveInitial}>{initial}</span>
      <span className={styles.sleeveLabel}>
        {project.alias} · {project.year}
      </span>
    </div>
  )
}

export default function MusicPage() {
  const featured = featuredProject('music')
  const others = MUSIC_PROJECTS.filter((p) => p.id !== featured?.id)

  // Group all releases by alias
  const aliases = useMemo(() => {
    const map = new Map<string, MusicProject[]>()
    for (const p of MUSIC_PROJECTS) {
      const arr = map.get(p.alias) ?? []
      arr.push(p)
      map.set(p.alias, arr)
    }
    return Array.from(map.entries()).map(([alias, items]) => ({
      alias,
      items: items.sort((a, b) => b.year - a.year),
    }))
  }, [])

  const [activeAlias, setActiveAlias] = useState<string | null>(null)
  const filteredOthers = activeAlias
    ? others.filter((p) => p.alias === activeAlias)
    : others

  return (
    <PageShell themeClass={styles.theme}>
      {/* ── Editorial hero ────────────────────────────────────── */}
      {featured && (
        <section className={styles.hero}>
          <div className={styles.heroSleeve}>
            <Sleeve project={featured} big />
          </div>
          <div className={styles.heroBody}>
            <p className={styles.heroEyebrow}>§ 02 — music</p>
            <h1 className={styles.heroTitle}>
              Music<span className={styles.heroAlt}> in long form.</span>
            </h1>
            <p className={styles.heroLede}>
              Three aliases, several records, the occasional mix. This page is
              a kitchen-sink listening room — slowest at the top.
            </p>
            <dl className={styles.featuredCredits}>
              <div>
                <dt>Featured</dt>
                <dd>
                  {featured.title} · {featured.alias}
                </dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>
                  {featured.format}
                  {featured.trackCount ? ` · ${featured.trackCount} tracks` : ''}
                  {featured.duration ? ` · ${featured.duration}` : ''}
                </dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{featured.year}</dd>
              </div>
            </dl>
            {featured.description && (
              <p className={styles.featuredDescription}>{featured.description}</p>
            )}
          </div>
        </section>
      )}

      {/* ── Aliases ────────────────────────────────────────────── */}
      <section className={styles.aliases} aria-labelledby="aliases-heading">
        <header className={styles.sectionHeader}>
          <p className={styles.sectionEyebrow}>The names</p>
          <h2 id="aliases-heading" className={styles.sectionTitle}>
            Three aliases.
          </h2>
        </header>
        <div className={styles.aliasGrid}>
          {aliases.map(({ alias, items }) => (
            <article
              key={alias}
              className={styles.aliasCard}
              data-active={activeAlias === alias}
            >
              <header className={styles.aliasHeader}>
                <h3 className={styles.aliasName}>{alias}</h3>
                <span className={styles.aliasCount}>
                  {items.length} {items.length === 1 ? 'release' : 'releases'}
                </span>
              </header>
              <p className={styles.aliasBlurb}>
                {ALIAS_BLURBS[alias] ?? 'A side-project I keep coming back to.'}
              </p>
              <ul className={styles.aliasReleases}>
                {items.slice(0, 3).map((p) => (
                  <li key={p.id}>
                    <span className={styles.aliasReleaseYear}>{p.year}</span>
                    <span className={styles.aliasReleaseTitle}>{p.title}</span>
                    <span className={styles.aliasReleaseFormat}>{p.format}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={styles.aliasFilter}
                onClick={() =>
                  setActiveAlias((a) => (a === alias ? null : alias))
                }
                aria-pressed={activeAlias === alias}
              >
                {activeAlias === alias ? 'Show all' : `Filter ${alias}`}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* ── Releases list ─────────────────────────────────────── */}
      <section className={styles.releases} aria-labelledby="releases-heading">
        <header className={styles.sectionHeader}>
          <p className={styles.sectionEyebrow}>
            {activeAlias ? `Filtered · ${activeAlias}` : 'Everything else'}
          </p>
          <h2 id="releases-heading" className={styles.sectionTitle}>
            Other releases &amp; mixes.
          </h2>
        </header>
        <ul className={styles.releaseList}>
          {filteredOthers.map((p) => (
            <li key={p.id} className={styles.releaseItem}>
              <Sleeve project={p} className={styles.releaseSleeve} />
              <div className={styles.releaseBody}>
                <p className={styles.releaseAlias}>{p.alias}</p>
                <h3 className={styles.releaseTitle}>{p.title}</h3>
                <p className={styles.releaseSummary}>{p.summary}</p>
                <ul className={styles.releaseMeta}>
                  <li>{p.year}</li>
                  <li>{p.format}</li>
                  {p.duration && <li>{p.duration}</li>}
                  {p.trackCount && <li>{p.trackCount} tracks</li>}
                </ul>
              </div>
              {(p.bandcampUrl || p.soundcloudUrl || p.spotifyUrl) ? (
                <div className={styles.releaseLinks}>
                  {p.bandcampUrl && (
                    <a href={p.bandcampUrl} className={styles.releaseLink}>
                      Bandcamp
                    </a>
                  )}
                  {p.soundcloudUrl && (
                    <a href={p.soundcloudUrl} className={styles.releaseLink}>
                      SoundCloud
                    </a>
                  )}
                  {p.spotifyUrl && (
                    <a href={p.spotifyUrl} className={styles.releaseLink}>
                      Spotify
                    </a>
                  )}
                </div>
              ) : (
                <div className={styles.releaseLinks}>
                  <span className={styles.releaseSoon}>not yet · soon</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <CrossLinks current="music" />
    </PageShell>
  )
}
