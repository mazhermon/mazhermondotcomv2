import type { Metadata } from 'next'
import Link from 'next/link'
import SiteNav from '@/components/layout/SiteNav'
import styles from './HomeModernist.module.css'

export const metadata: Metadata = {
  title: 'Home · modernist — explore',
  description:
    'Swiss-influenced modernist home direction. 12-column grid, strict hierarchy, one accent.',
}

/* ── Direction 02 — Modernist ────────────────────────────────────
   Swiss grid system; everything snaps to twelve columns and the
   whitespace is the design. Display weight comes from variable
   Bricolage; one red accent is allowed and is used for index
   numbers + the active link only.                                 */

const SECTIONS = [
  {
    num: '01',
    nav: '/code',
    title: 'CODE',
    statement:
      'Interfaces that earn their pixels. Generative work, side projects, public code.',
    stats: [
      { label: 'Projects', value: '24' },
      { label: 'Featured', value: 'GENERATIVE GRID' },
      { label: 'Year', value: '2017 — present' },
    ],
  },
  {
    num: '02',
    nav: '/music',
    title: 'MUSIC',
    statement:
      'Three aliases, several records. Slow songs and daytime dance floors.',
    stats: [
      { label: 'Aliases', value: '3' },
      { label: 'Featured', value: 'WITMER · WEEK 22' },
      { label: 'Year', value: '2014 — present' },
    ],
  },
  {
    num: '03',
    nav: '/mazmatics',
    title: 'MAZMATICS',
    statement:
      'Workshops, conference talks, the deep practice of going first.',
    stats: [
      { label: 'Talks', value: '12' },
      { label: 'Featured', value: 'PRACTICE / PUBLIC' },
      { label: 'Year', value: '2019 — present' },
    ],
  },
  {
    num: '04',
    nav: '/drawing',
    title: 'DRAWING',
    statement:
      'A slow sketchbook. Pen and paper, mostly. Nothing finished in particular.',
    stats: [
      { label: 'Sheets', value: '60+' },
      { label: 'Format', value: 'PAPER · INK · WALL' },
      { label: 'Year', value: '2008 — present' },
    ],
  },
] as const

export default function Page() {
  return (
    <div className={styles.shell}>
      <SiteNav sectionLabel="§ EXPLORE / V2 MODERNIST" />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.grid}>
          <p className={`${styles.eyebrow} ${styles.col1to3}`}>
            <span className={styles.accent}>—</span> AUCKLAND
            <br />
            NEW ZEALAND
          </p>
          <p className={`${styles.eyebrow} ${styles.col5to7}`}>
            <span className={styles.accent}>—</span> FRONT-END
            <br />
            DIGITAL CREATIVE
          </p>
          <p className={`${styles.eyebrow} ${styles.col9to12}`}>
            <span className={styles.accent}>—</span> EST. 2017
            <br />
            FOLIO V3.0
          </p>

          <h1 className={`${styles.heroTitle} ${styles.col1to12}`}>
            Maz
            <br />
            <span className={styles.heroTitleEm}>Hermon</span>
          </h1>

          <p className={`${styles.heroLede} ${styles.col1to6}`}>
            A folio of code, music, talks and drawings. Built and maintained
            by one person in a small studio in Auckland.
          </p>

          <p className={`${styles.heroIndex} ${styles.col9to12}`}>
            <span className={styles.heroIndexLabel}>SECTIONS</span>
            <span className={styles.heroIndexValue}>04</span>
          </p>
        </div>
      </section>

      {/* ── Section list ────────────────────────────────────── */}
      {SECTIONS.map((s, i) => {
        const flipped = i % 2 === 1
        return (
          <section key={s.num} className={styles.section}>
            <div className={styles.grid}>
              <p
                className={`${styles.sectionNum} ${flipped ? styles.col10to12 : styles.col1to3}`}
              >
                {s.num}
              </p>
              <h2
                className={`${styles.sectionTitle} ${flipped ? styles.col1to8 : styles.col5to12}`}
              >
                {s.title}
              </h2>
              <p
                className={`${styles.sectionStatement} ${flipped ? styles.col1to6 : styles.col5to10}`}
              >
                {s.statement}
              </p>

              <dl
                className={`${styles.sectionStats} ${flipped ? styles.col9to12 : styles.col1to4}`}
              >
                {s.stats.map((stat) => (
                  <div key={stat.label} className={styles.statRow}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>

              <Link
                href={s.nav}
                className={`${styles.sectionLink} ${flipped ? styles.col1to3 : styles.col10to12}`}
              >
                See section {s.num}
                <span className={styles.linkArrow}>&rarr;</span>
              </Link>
            </div>
          </section>
        )
      })}

      {/* ── Colophon ─────────────────────────────────────────── */}
      <section className={styles.foot}>
        <div className={styles.grid}>
          <p className={`${styles.footLine} ${styles.col1to6}`}>
            <span className={styles.accent}>·</span> MAZ HERMON
            <br />
            WELLINGTON, NZ — 2026
          </p>
          <p className={`${styles.footLine} ${styles.col9to12}`}>
            <span className={styles.accent}>·</span> NO LOGO REQUIRED
          </p>
        </div>
      </section>
    </div>
  )
}
