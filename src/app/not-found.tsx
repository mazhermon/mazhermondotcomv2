import type { Metadata } from 'next'
import Link from 'next/link'
import SiteNav from '@/components/layout/SiteNav'
import styles from './not-found.module.css'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <div className={styles.shell}>
      <SiteNav />
      <main id="main" className={styles.main}>
        <p className={styles.plate}>§ 404</p>
        <h1 className={styles.title}>
          Nothing hung
          {' '}
          <br />
          <span className={styles.titleEm}>on this wall.</span>
        </h1>
        <Link href="/" className={styles.backLink}>
          <span aria-hidden="true">&larr;</span> Back to the folio
        </Link>
      </main>
    </div>
  )
}
