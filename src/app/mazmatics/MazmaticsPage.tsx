import Link from 'next/link'
import Image from 'next/image'
import SiteNav from '@/components/layout/SiteNav'
import styles from './MazmaticsPage.module.css'

/* Mazmatics — two distinct projects under the same umbrella:
 * 1. mazmatics.com — the main book, for sale
 * 2. nzstats.mazmatics.com — a separate playground of NZ school maths data
 *    TODO(content): refresh the Stats Playground copy once its redesign ships. */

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
            {' '}
            <br />
            <span className={styles.titleEm}>past the wobble.</span>
          </h1>

          <p className={styles.lede}>
            Mazmatics started at our kitchen table, as maths practice for my
            own kids between lessons. I&apos;m no maths expert. I just like
            maths, and I want more kids to feel that way.{' '}
            <em>Fun Math for Kids, Vol.&nbsp;1</em>{' '}
            is 145 pages of fantasy
            stories, drawing and maths practice for kids aged around
            7&ndash;10+: addition, subtraction, multiplication and division,
            with a few fractions thrown in.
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
              <dd>1 · Good Foundations</dd>
            </div>
            <div>
              <dt>FORMAT</dt>
              <dd>145 pages</dd>
            </div>
            <div>
              <dt>AGES</dt>
              <dd>7&ndash;10+</dd>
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
          <h2 className={styles.sideTitle}>NZ School Maths Stats Playground</h2>
          <p className={styles.sideBody}>
            A separate project under the same name. It&apos;s a playground of
            interactive charts built from public NZ school maths data, from
            primary through to NCEA, looking at how results differ across
            regions, ethnicities and equity groups. It&apos;s in early beta,
            with a bigger redesign on the way.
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
        <p>WELLINGTON · 2026</p>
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
