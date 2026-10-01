import Link from 'next/link'
import Image from 'next/image'
import SiteNav from '@/components/layout/SiteNav'
import styles from './MazmaticsPage.module.css'

/* Mazmatics — two distinct projects under the same umbrella:
 * 1. mazmatics.com — the main book, for sale
 * 2. nzstats.mazmatics.com — a separate side project on NZ school fairness */

export default function MazmaticsPage() {
  return (
    <div className={styles.shell}>
      <SiteNav />

      <main id="main" className={styles.main}>

        {/* ── Main project: the book ────────────────────────── */}
        <section className={styles.intro}>
          <div className={styles.plateRow}>
            <p className={styles.plate}>§ 03 — mazmatics</p>
            <span className={styles.accentDot} aria-hidden="true" />
          </div>

          <h1 className={styles.title}>
            A book that nudges kids
            <br />
            <span className={styles.titleEm}>past the wobble.</span>
          </h1>

          <p className={styles.lede}>
            Mazmatics is a story-led, drawing-first maths workbook for kids
            aged 7&ndash;10 who&apos;d rather doodle than drill. Volume 01 is
            96 pages of activities, codes, and quiet humour. It&apos;s a book
            you can actually buy.
          </p>

          <div className={styles.linkRow}>
            <a
              className={styles.primaryLink}
              href="https://mazmatics.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit mazmatics.com
              <span className={styles.linkArrow} aria-hidden="true">
                ↗
              </span>
            </a>
          </div>

          <dl className={styles.meta}>
            <div>
              <dt>VOLUME</dt>
              <dd>01 · Fun Maths 4 Kids</dd>
            </div>
            <div>
              <dt>FORMAT</dt>
              <dd>96 pages · full colour</dd>
            </div>
            <div>
              <dt>AGES</dt>
              <dd>7&ndash;10</dd>
            </div>
            <div>
              <dt>STATUS</dt>
              <dd>Out now</dd>
            </div>
          </dl>
        </section>

        {/* ── Side project: NZ school fairness ─────────────── */}
        <section className={styles.sideProject}>
          <p className={styles.sidePlate}>SIDE PROJECT</p>
          <h2 className={styles.sideTitle}>NZ Maths Results &amp; Fairness</h2>
          <p className={styles.sideBody}>
            A smaller, separate project that uses public maths results data to
            ask whether outcomes are fair across decile bands, regions, and
            year cohorts in New Zealand schools. It sits at its own subdomain
            and has nothing to do with the book &mdash; it&apos;s a personal
            investigation into equity in the education system, told through the
            lens of statistics.
          </p>
          <a
            className={styles.secondaryLink}
            href="https://nzstats.mazmatics.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            nzstats.mazmatics.com
            <span className={styles.linkArrow} aria-hidden="true">
              ↗
            </span>
          </a>
        </section>

        <section className={styles.back}>
          <Link href="/" className={styles.backLink}>
            <span className={styles.linkArrow} aria-hidden="true">
              &larr;
            </span>{' '}
            Back to the folio
          </Link>
        </section>
      </main>

      <footer className={styles.foot}>
        <p>MAZ HERMON</p>
        <p>AUCKLAND · 2026</p>
        <p className={styles.footFin}>· FIN ·</p>
      </footer>

      <Image
        src="/img/mazmatics/lindy.png"
        alt=""
        aria-hidden="true"
        width={340}
        height={405}
        className={styles.lindy}
        priority={false}
      />
    </div>
  )
}
