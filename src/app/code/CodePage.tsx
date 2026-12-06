'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import LazyLifeFigure from '@/components/shared/LazyLifeFigure'
import Image from 'next/image'
import Link from 'next/link'
import SiteNav from '@/components/layout/SiteNav'
import { useAudioGate } from '@/components/audio/AudioGate'

// Code-split the WebGL figure and the Web-Audio synth grid out of the entry
// bundle (three/R3F is heavy); they're client-only, so ssr:false.
// LazyLifeFigure also waits for load + idle so WebGL setup doesn't block the
// headline's first paint.
const MusicGrid = dynamic(() => import('@/components/home/MusicGrid'), {
  ssr: false,
})
import {
  CODE_PROJECTS,
  featuredCodeProject,
  spotlightCodeProjects,
  type CodeProject,
  type ProjectStatus,
} from '@/lib/projects'
import styles from './CodePage.module.css'

/* ── /code — atelier longform ──────────────────────────────
   Hero with a live LifeFigure, then the "how it works" rules,
   featured case study, and the indexed project list. Visual
   pattern matches the home / music: bone → stone → dark →
   paper surfaces with a single accent per section.            */

const STATUS_LABEL: Record<ProjectStatus, string> = {
  live: 'LIVE',
  released: 'RELEASED',
  wip: 'IN PROGRESS',
  archive: 'ARCHIVE',
  upcoming: 'SOON',
}

const ACCENT = '#C25A1A'

const FEATURED = featuredCodeProject()
const SPOTLIGHTS = spotlightCodeProjects()
const OTHERS = CODE_PROJECTS.filter(
  (p) => p.id !== FEATURED?.id && !p.spotlight,
)

/* Only the listed projects feed the filter — the featured case study sits
 * above the list, so its stack would just add chips that match nothing. */
const ALL_TAGS = Array.from(
  new Set(OTHERS.flatMap((p) => [...p.stack, ...p.tags])),
).sort()

export default function CodePage() {
  const gate = useAudioGate()
  const featured = FEATURED
  const others = OTHERS

  const [activeTag, setActiveTag] = useState<string | null>(null)
  const filtered = activeTag
    ? others.filter(
        (p) => p.stack.includes(activeTag) || p.tags.includes(activeTag),
      )
    : others

  return (
    <div
      className={styles.shell}
      style={{ '--accent': ACCENT } as React.CSSProperties}
    >
      <SiteNav />

      <main id="main" className={styles.main}>
        {/* ── Hero ─────────────────────────────────── */}
        <section className={styles.hero}>
          <div className={styles.heroText}>
            <div className={styles.plateRow}>
              <p className={styles.plate}>§ 01 — code</p>
              <span className={styles.accentDot} aria-hidden="true" />
            </div>
            <h1 className={styles.heroTitle}>
              Code that <br />
              <span className={styles.heroTitleEm}>asks itself</span> <br />
              <span className={styles.heroTitleLine}>a question.</span>
            </h1>
            <p className={styles.heroLede}>
              I&apos;m a front-end engineer at Atlassian, working on large
              enterprise web apps. Before that: Xero and Trade Me.
            </p>
            <p className={styles.heroLede}>
              I came to the web through drawing and animation, via an
              interactive design diploma, and I still love the playful end of it
              best: interaction, animation and sound, built to be fast and
              accessible. Outside work I build smaller things: music tools, data
              playgrounds, and this site.
            </p>
            <p className={styles.heroNote}>
              I used to give conference talks on accessibility.
            </p>
            <ul className={styles.heroLinks}>
              <li>
                <a
                  className={styles.inlineLink}
                  href="https://github.com/mazhermon"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a
                  className={styles.inlineLink}
                  href="https://www.linkedin.com/in/maz-hermon"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </div>
          <figure className={styles.heroFigure}>
            <div className={styles.heroFigureCanvas} aria-hidden="true">
              <LazyLifeFigure
                initialDotCount={80}
                themeId="pentatonic"
                fill
                muted={!gate.enabled}
              />
            </div>
            <figcaption className={styles.heroFigureCap} aria-hidden="true">
              FIG. 01 — drag to spin, click any dot to break it
            </figcaption>
            <div className={styles.soundRow}>
              <button
                type="button"
                onClick={gate.toggle}
                aria-pressed={gate.enabled}
                className={styles.soundToggle}
                data-active={gate.enabled || undefined}
              >
                <svg
                  viewBox="0 0 22 14"
                  className={styles.soundIcon}
                  aria-hidden="true"
                >
                  <rect x="0" y="6" width="2" height="2" />
                  <rect x="3" y="5" width="2" height="4" />
                  <rect x="6" y="3" width="2" height="8" />
                  <rect x="9" y="1" width="2" height="12" />
                  <rect x="12" y="3" width="2" height="8" />
                  <rect x="15" y="5" width="2" height="4" />
                  <rect x="18" y="6" width="2" height="2" />
                </svg>
                <span>{gate.enabled ? 'SOUND ON' : 'BETTER WITH SOUND'}</span>
              </button>
            </div>
          </figure>
        </section>

        {/* ── How it works ─────────────────────────── */}
        <section
          className={styles.rules}
          aria-labelledby="rules-heading"
          data-tone="stone"
          style={{ '--accent': '#5FD3C9' } as React.CSSProperties}
        >
          <div className={styles.rulesInner}>
            <div className={styles.plateRow}>
              <p className={styles.plate}>§ 01.1 — how it works</p>
              <span className={styles.accentDot} aria-hidden="true" />
            </div>
            <h2 id="rules-heading" className={styles.sectionTitle}>
              Different sizes merge. <br />
              <span className={styles.sectionTitleEm}>Same sizes shatter.</span>
            </h2>
            <p className={styles.sectionLede}>
              Dots travel a 3D graph and meet at random — every collision plays
              a note. With a nod to{' '}
              <a
                className={styles.inlineLink}
                href="https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life"
                target="_blank"
                rel="noreferrer"
              >
                Conway&rsquo;s Game of Life
              </a>
              .
            </p>
            <details className={styles.details}>
              <summary className={styles.detailsSummary}>
                <span>Full rules</span>
                <span aria-hidden="true">+</span>
              </summary>
              <ol className={styles.detailsList}>
                <li>
                  <strong>Different sizes merge.</strong> They fuse into one
                  bigger, slower dot whose colour is the average of its parents.
                </li>
                <li>
                  <strong>Same sizes shatter.</strong> The impact breaks both
                  into a handful of fresh, smallest-tier dots.
                </li>
                <li>
                  <strong>The smallest are the floor.</strong> They can only
                  merge — without that floor, the cascade would never stop.
                </li>
                <li>
                  <strong>Bigger means slower.</strong> The biggest merged dots
                  crawl; the babies bolt.
                </li>
                <li>
                  <strong>Click breaks a dot.</strong> Drag spins the figure.
                </li>
                <li>
                  <strong>Every collision is a note.</strong> Merges play a
                  small chord; shatters play a short descending arpeggio.
                </li>
              </ol>
            </details>
          </div>
        </section>

        {/* ── Experiment: pentatonic synth grid ─────── */}
        <section
          className={styles.synth}
          aria-labelledby="synth-heading"
          data-tone="bone"
          style={{ '--accent': '#5FD3C9' } as React.CSSProperties}
        >
          <div className={styles.synthLabel}>
            <div className={styles.plateRow}>
              <p className={styles.plate}>
                § 01.2 — experiment / in&nbsp;progress
              </p>
              <span className={styles.accentDot} aria-hidden="true" />
            </div>
            <h2 id="synth-heading" className={styles.sectionTitle}>
              An eight-by-eight.
            </h2>
            <p className={styles.sectionLede}>
              An 8&times;8 grid where each row is a note from the A minor
              pentatonic scale, low at the bottom and high at the top, so
              anything you press sounds good together. Hover to play a note,
              click to light up a square, then press Play and it loops left to
              right, playing every lit square in each column like steps in a
              pattern. A small organ-style synth sits underneath, with drawbar
              mix, filter, reverb and an envelope you can shape.
            </p>
            <p className={styles.sectionLede}>
              It&apos;s a stripped-back version of how I make loops on my
              Deluge, my main machine alongside a few synths and the computer:
              build a short pattern one step at a time, then play with the sound
              while it runs.
            </p>
          </div>
          <div className={styles.synthFrame}>
            <MusicGrid />
          </div>
        </section>

        {/* ── Spotlights: projects with a row of their own ── */}
        {SPOTLIGHTS.map((p) => (
          <SpotlightRow key={p.id} project={p} />
        ))}

        {/* ── Featured case study ──────────────────── */}
        {featured && featured.caseStudy && (
          <section
            className={styles.featured}
            aria-labelledby="featured-heading"
            data-tone="dark"
            style={{ '--accent': '#FFC34A' } as React.CSSProperties}
          >
            <div className={styles.featuredInner}>
              <div className={styles.plateRow}>
                <p className={styles.plate}>featured · {featured.year}</p>
                <span className={styles.accentDot} aria-hidden="true" />
              </div>
              <h2 id="featured-heading" className={styles.featuredTitle}>
                {featured.title}.
              </h2>
              <p className={styles.featuredLede}>{featured.summary}</p>
              <dl className={styles.caseStudy}>
                <div>
                  <dt>Problem</dt>
                  <dd>{featured.caseStudy.problem}</dd>
                </div>
                <div>
                  <dt>Approach</dt>
                  <dd>{featured.caseStudy.approach}</dd>
                </div>
                <div>
                  <dt>Outcome</dt>
                  <dd>{featured.caseStudy.outcome}</dd>
                </div>
              </dl>
              <ul className={styles.stackRow}>
                {featured.stack.map((s) => (
                  <li key={s} className={styles.stackChip}>
                    {s}
                  </li>
                ))}
              </ul>
              <div className={styles.ctaRow}>
                {featured.liveUrl && (
                  <a
                    className={styles.cta}
                    href={featured.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    See it live <span aria-hidden="true">↗</span>
                  </a>
                )}
                {featured.repoUrl && (
                  <a
                    className={styles.cta}
                    href={featured.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    The code on GitHub <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── Index ─────────────────────────────────── */}
        <section
          className={styles.index}
          aria-labelledby="index-heading"
          data-tone="paper"
          style={{ '--accent': '#6A4FAE' } as React.CSSProperties}
        >
          <div className={styles.indexInner}>
            <div className={styles.plateRow}>
              <p className={styles.plate}>
                § 01.3 — {others.length} more projects
              </p>
              <span className={styles.accentDot} aria-hidden="true" />
            </div>
            <h2 id="index-heading" className={styles.sectionTitle}>
              Everything else.
            </h2>
            <div
              className={styles.filterRow}
              role="group"
              aria-label="Filter by tag"
            >
              <button
                type="button"
                aria-pressed={activeTag === null}
                className={styles.filterChip}
                onClick={() => setActiveTag(null)}
                data-active={activeTag === null || undefined}
              >
                All
              </button>
              {ALL_TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={activeTag === t}
                  className={styles.filterChip}
                  onClick={() => setActiveTag(t)}
                  data-active={activeTag === t || undefined}
                >
                  {t}
                </button>
              ))}
            </div>
            <ul className={styles.projectList}>
              {filtered.map((p) => (
                <CodeProjectRow key={p.id} project={p} />
              ))}
              {filtered.length === 0 && (
                <li className={styles.emptyRow}>
                  Nothing tagged with &ldquo;{activeTag}&rdquo;.
                </li>
              )}
            </ul>
          </div>
        </section>

        <section className={styles.back}>
          <Link href="/" className={styles.backLink}>
            <span aria-hidden="true">&larr;</span> Back to the folio
          </Link>
        </section>
      </main>

      <footer className={styles.foot}>
        <p>MAZ HERMON</p>
        <p>WELLINGTON · 2026</p>
        <p className={styles.footFin}>· FIN ·</p>
      </footer>
    </div>
  )
}

function SpotlightRow({ project }: { project: CodeProject }) {
  const spotlight = project.spotlight
  if (!spotlight) return null
  const headingId = `spotlight-${project.id}`
  const shortName = project.title.split(' ')[0]
  return (
    <section
      className={styles.spotlight}
      aria-labelledby={headingId}
      style={
        {
          '--spot-bg': spotlight.palette.background,
          '--spot-ink': spotlight.palette.ink,
          '--accent': spotlight.palette.accent,
        } as React.CSSProperties
      }
    >
      <div className={styles.spotlightText}>
        <p className={styles.spotlightKicker}>
          {project.year} · {STATUS_LABEL[project.status].toLowerCase()}
        </p>
        <h2 id={headingId} className={styles.spotlightTitle}>
          {project.title}
        </h2>
        <p className={styles.spotlightLede}>{spotlight.lede}</p>
        <ul className={styles.spotlightHighlights}>
          {spotlight.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <p className={styles.spotlightStack}>
          <span className="visually-hidden">Built with: </span>
          {project.stack.join(' · ')}
        </p>
        <div className={styles.ctaRow}>
          {project.liveUrl && (
            <a
              className={styles.cta}
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
            >
              Try {shortName} <span aria-hidden="true">↗</span>
            </a>
          )}
          {project.repoUrl && (
            <a
              className={styles.cta}
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
            >
              The code on GitHub <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
      <figure className={styles.spotlightShot}>
        <Image
          src={spotlight.image.src}
          alt={spotlight.image.alt}
          width={spotlight.image.width}
          height={spotlight.image.height}
          sizes="(max-width: 960px) 100vw, 55vw"
          className={styles.spotlightImage}
        />
      </figure>
    </section>
  )
}

function CodeProjectRow({ project }: { project: CodeProject }) {
  const liveOrRepo = project.liveUrl ?? project.repoUrl ?? null
  return (
    <li className={styles.projectRow}>
      <span className={styles.projectYear}>{project.year}</span>
      <div className={styles.projectBody}>
        <h3 className={styles.projectTitle}>{project.title}</h3>
        <p className={styles.projectSummary}>{project.summary}</p>
        <ul className={styles.projectStack}>
          {project.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
      <span
        className={`${styles.projectStatus} ${styles[`status-${project.status}`]}`}
      >
        {STATUS_LABEL[project.status]}
      </span>
      {liveOrRepo ? (
        <a
          className={styles.projectLink}
          href={liveOrRepo}
          target="_blank"
          rel="noreferrer"
        >
          <span className="visually-hidden">Open {project.title}</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : (
        <span className={styles.projectLinkPlaceholder} aria-hidden="true">
          ·
        </span>
      )}
    </li>
  )
}
