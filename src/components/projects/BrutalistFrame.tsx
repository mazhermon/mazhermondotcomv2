import type { ReactNode } from 'react'
import Link from 'next/link'
import SiteNav from '@/components/layout/SiteNav'
import styles from './BrutalistFrame.module.css'

interface BrutalistFrameProps {
  /** Optional theme class from a page's own CSS module — used to set
   *  per-page colour vars on top of the brutalist defaults. */
  themeClass?: string
  /** Where the breadcrumb / back link in the banner points to.
   *  Currently unused — SiteNav handles navigation — but kept on the
   *  type so existing callers don't break. */
  back?: { href: string; label: string }
  /** Which section number to show in the masthead. e.g. "§ 01 / CODE". */
  sectionLabel?: string
  children: ReactNode
}

/* Shared shell for sub-pages styled in the same brutalist language as
 * /. The sticky banner is now SiteNav (with hamburger drawer for
 * mobile). A dark footer at the bottom matches the home layout. */

export default function BrutalistFrame({
  themeClass,
  sectionLabel,
  children,
}: BrutalistFrameProps) {
  return (
    <div className={`${styles.shell}${themeClass ? ` ${themeClass}` : ''}`}>
      <SiteNav sectionLabel={sectionLabel} />
      <main className={styles.main}>{children}</main>
      <footer className={styles.foot}>
        <div className={styles.footInner}>
          <p className={styles.footLine}>
            MAZ HERMON · WELLINGTON · 2026 · NO LOGO REQUIRED
          </p>
          <p className={styles.footMeta}>
            <Link href="/">↑ home</Link>
          </p>
        </div>
      </footer>
    </div>
  )
}
