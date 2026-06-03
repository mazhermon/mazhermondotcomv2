import Link from 'next/link'
import SiteNav from '@/components/layout/SiteNav'
import styles from './MazmaticsPage.module.css'

/* Mazmatics — short atelier intro page. The full project lives at
 * mazmatics.com; the side project nzstats.mazmatics.com is a follow-on.
 * This page is just a doorway. */

export default function MazmaticsPage() {
  return (
    <div className={styles.shell}>
      <SiteNav />

      <main className={styles.main}>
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
            Mazmatics is a story-led, drawing-first maths project for kids
            aged 7&ndash;10 who&apos;d rather doodle than drill. Volume 01 is
            96 pages of activities, codes, and quiet humour. There&apos;s a
            companion site for New Zealand classroom-stats projects too.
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
                &nearr;
              </span>
            </a>
            <a
              className={styles.secondaryLink}
              href="https://nzstats.mazmatics.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              nzstats.mazmatics.com
              <span className={styles.linkArrow} aria-hidden="true">
                &nearr;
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
    </div>
  )
}
