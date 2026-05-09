'use client'

import { useState } from 'react'
import PageShell from '@/components/projects/PageShell'
import CrossLinks from '@/components/projects/CrossLinks'
import {
  MAZMATICS_PROJECTS,
  type MazmaticsProject,
  type MazmaticsFormat,
} from '@/lib/projects'
import styles from './MazmaticsPage.module.css'

const FORMAT_LABEL: Record<MazmaticsFormat, string> = {
  book: 'Book',
  activity: 'Activity',
  tool: 'Tool',
  game: 'Game',
  event: 'Event',
}

/* ── Interactive number-line component (used in the activity playground) ── */

function NumberLine() {
  const [from, setFrom] = useState(2)
  const [to, setTo] = useState(7)
  const min = 0
  const max = 10
  const left = (from / max) * 100
  const right = (to / max) * 100
  const span = to - from
  return (
    <div className={styles.numberLine}>
      <div className={styles.lineTrack}>
        <div className={styles.lineAxis} aria-hidden="true" />
        <div
          className={styles.lineArc}
          style={{ left: `${Math.min(left, right)}%`, width: `${Math.abs(right - left)}%` }}
          aria-hidden="true"
        >
          <span className={styles.lineArcLabel}>
            {span >= 0 ? `+${span}` : span}
          </span>
        </div>
        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => {
          const x = (n / max) * 100
          const isFrom = n === from
          const isTo = n === to
          return (
            <button
              key={n}
              type="button"
              className={`${styles.lineTick}${isFrom ? ` ${styles.lineTickFrom}` : ''}${isTo ? ` ${styles.lineTickTo}` : ''}`}
              style={{ left: `${x}%` }}
              onClick={() => {
                // Click reassigns whichever endpoint is closest.
                const dFrom = Math.abs(n - from)
                const dTo = Math.abs(n - to)
                if (dFrom <= dTo) setFrom(n)
                else setTo(n)
              }}
              aria-label={`Set hop endpoint to ${n}`}
            >
              <span className={styles.lineTickLabel}>{n}</span>
            </button>
          )
        })}
      </div>
      <p className={styles.lineHint}>
        Click any two numbers — the arc shows how far you hopped.
      </p>
    </div>
  )
}

interface ActivityCardProps {
  project: MazmaticsProject
}

function ActivityCard({ project }: ActivityCardProps) {
  return (
    <article className={styles.card} data-format={project.format}>
      <header>
        <span className={styles.cardKind}>{FORMAT_LABEL[project.format]}</span>
        <h3 className={styles.cardTitle}>{project.title}</h3>
      </header>
      <p className={styles.cardSummary}>{project.summary}</p>
      <footer className={styles.cardFooter}>
        {project.ageRange && <span className={styles.cardAge}>Ages {project.ageRange}</span>}
        <span className={styles.cardStatus} data-status={project.status}>
          {project.status === 'live'
            ? 'Available'
            : project.status === 'released'
              ? 'Out now'
              : project.status === 'wip'
                ? 'In the workshop'
                : project.status === 'upcoming'
                  ? 'Soon'
                  : 'Filed'}
        </span>
      </footer>
    </article>
  )
}

export default function MazmaticsPage() {
  const featured =
    MAZMATICS_PROJECTS.find((p) => p.featured && p.format === 'book') ??
    MAZMATICS_PROJECTS[0]
  const others = MAZMATICS_PROJECTS.filter((p) => p.id !== featured?.id)

  return (
    <PageShell themeClass={styles.theme}>
      {/* ── Hero ────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.heroEyebrow}>§ 03 — mazmatics</p>
          <h1 className={styles.heroTitle}>
            Liking maths is a{' '}
            <span className={styles.heroEm}>superpower.</span>
          </h1>
          <p className={styles.heroLede}>
            Books, activities, and small things that help kids past their
            first wobble with maths. Story-led, drawing-led, never test-led.
          </p>
          <div className={styles.heroCtaRow}>
            <a className={styles.heroCta} href="https://mazmatics.com">
              Visit mazmatics.com <span aria-hidden="true">↗</span>
            </a>
            <a className={styles.heroCtaQuiet} href="#book">
              See the book ↓
            </a>
          </div>
        </div>
        <div className={styles.heroDeco} aria-hidden="true">
          <svg viewBox="0 0 220 220" className={styles.heroSun}>
            <g fill="none" stroke="#664fa9" strokeWidth="6" strokeLinecap="round">
              <circle cx="110" cy="110" r="34" />
              <line x1="110" y1="20" x2="110" y2="58" />
              <line x1="110" y1="162" x2="110" y2="200" />
              <line x1="20" y1="110" x2="58" y2="110" />
              <line x1="162" y1="110" x2="200" y2="110" />
              <line x1="44" y1="44" x2="72" y2="72" />
              <line x1="148" y1="148" x2="176" y2="176" />
              <line x1="176" y1="44" x2="148" y2="72" />
              <line x1="72" y1="148" x2="44" y2="176" />
            </g>
          </svg>
        </div>
      </section>

      {/* ── Featured book ───────────────────────────── */}
      <section className={styles.book} id="book" aria-labelledby="book-heading">
        <div className={styles.bookInner}>
          <div className={styles.bookCover} aria-hidden="true">
            <div className={styles.bookCoverInner}>
              <p className={styles.bookCoverHeader}>Volume 01</p>
              <p className={styles.bookCoverTitle}>
                Mazmatics <em>Fun Maths 4 Kids</em>
              </p>
              <div className={styles.bookCoverGlyph}>
                <span>π</span>
                <span>×</span>
                <span>+</span>
              </div>
              <p className={styles.bookCoverFoot}>96 pages · ages 7–10</p>
            </div>
          </div>
          <div className={styles.bookBody}>
            <p className={styles.bookEyebrow}>The book</p>
            <h2 id="book-heading" className={styles.bookTitle}>
              {featured.title}
            </h2>
            <p className={styles.bookLede}>{featured.summary}</p>
            <ul className={styles.bookFacts}>
              <li>96 pages, full colour</li>
              <li>Mix of story spreads + activities</li>
              <li>Age 7–10 (give or take)</li>
              <li>Self-published in Aotearoa</li>
            </ul>
            {featured.buyUrl && (
              <a className={styles.bookCta} href={featured.buyUrl}>
                Get the book <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ── Number-line interactive ─────────────────── */}
      <section className={styles.tryItOn} aria-labelledby="tryit-heading">
        <header className={styles.sectionHeader}>
          <p className={styles.sectionEyebrow}>Try one on</p>
          <h2 id="tryit-heading" className={styles.sectionTitle}>
            A number line you can poke.
          </h2>
        </header>
        <NumberLine />
        <p className={styles.tryItFoot}>
          One of the warm-up exercises in Volume 01. The book has 60 more.
        </p>
      </section>

      {/* ── Activity playground ─────────────────────── */}
      <section className={styles.playground} aria-labelledby="play-heading">
        <header className={styles.sectionHeader}>
          <p className={styles.sectionEyebrow}>The playground</p>
          <h2 id="play-heading" className={styles.sectionTitle}>
            Other Mazmatics things.
          </h2>
        </header>
        <div className={styles.cardGrid}>
          {others.map((p) => (
            <ActivityCard key={p.id} project={p} />
          ))}
        </div>
      </section>

      {/* ── Audience / about ────────────────────────── */}
      <section className={styles.audience}>
        <div className={styles.audienceInner}>
          <p className={styles.audienceQuote}>
            “Mistakes are landings, not failures.”
          </p>
          <p className={styles.audienceAttrib}>— Mazmatics, Volume 01</p>
        </div>
      </section>

      <CrossLinks current="mazmatics" />
    </PageShell>
  )
}
