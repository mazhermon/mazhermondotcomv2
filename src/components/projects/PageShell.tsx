import type { ReactNode } from 'react'
import Nav from '@/components/layout/Nav'
import Footer from '@/components/shared/Footer'
import styles from './PageShell.module.css'

interface PageShellProps {
  /** Theme class name from the page's own css module (controls background, ink, accent). */
  themeClass?: string
  /** Optional inline style overrides for theme tokens. */
  themeStyle?: React.CSSProperties
  children: ReactNode
}

export default function PageShell({ themeClass, themeStyle, children }: PageShellProps) {
  return (
    <div
      className={`${styles.shell}${themeClass ? ` ${themeClass}` : ''}`}
      style={themeStyle}
    >
      <Nav />
      <main className={styles.main}>{children}</main>
      <Footer />
    </div>
  )
}
