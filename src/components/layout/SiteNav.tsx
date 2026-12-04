'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import AudioToggle from '@/components/audio/AudioToggle'
import styles from './SiteNav.module.css'

interface SiteNavProps {
  /** Optional section label rendered between wordmark and links —
   *  for sub-pages that want to mark their § number, e.g. "§ 04 / DRAWING". */
  sectionLabel?: string
}

const LINKS = [
  { href: '/code', label: 'Code' },
  { href: '/music', label: 'Music' },
  { href: '/mazmatics', label: 'Mazmatics' },
  { href: '/drawing', label: 'Drawing' },
] as const

/**
 * Top-level site navigation, used by every page. Brutalist banner
 * with horizontal links on desktop and a slide-out drawer on mobile.
 * The current route's link gets an inverted ink/bone treatment.
 */
export default function SiteNav({ sectionLabel }: SiteNavProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // Lock scroll + listen for Escape while the drawer is open.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const closeDrawer = () => setOpen(false)

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname?.startsWith(href)

  return (
    <header className={styles.nav} aria-label="Main navigation">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Link href="/" className={styles.wordmark} onClick={closeDrawer}>
        Maz Hermon · 2026
      </Link>

      {sectionLabel && (
        <span className={styles.sectionLabel}>{sectionLabel}</span>
      )}

      <ul className={styles.linksDesktop}>
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              data-active={isActive(l.href) || undefined}
              onClick={closeDrawer}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>

      <span className={styles.audioSlot}>
        <AudioToggle />
      </span>

      <button
        type="button"
        className={styles.menuButton}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="site-nav-drawer"
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className={`${styles.bar} ${open ? styles.barTop : ''}`}
          aria-hidden="true"
        />
        <span
          className={`${styles.bar} ${open ? styles.barMid : ''}`}
          aria-hidden="true"
        />
        <span
          className={`${styles.bar} ${open ? styles.barBot : ''}`}
          aria-hidden="true"
        />
      </button>

      <div
        className={`${styles.backdrop} ${open ? styles.backdropOpen : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="site-nav-drawer"
        className={`${styles.drawer} ${open ? styles.drawerOpen : ''}`}
        aria-hidden={!open}
      >
        <p className={styles.drawerEyebrow}>SITE INDEX</p>
        <ul className={styles.linksMobile}>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                tabIndex={open ? 0 : -1}
                data-active={isActive(l.href) || undefined}
                onClick={closeDrawer}
              >
                {l.label.toUpperCase()}
              </Link>
            </li>
          ))}
        </ul>
        <p className={styles.drawerFoot}>
          MAZ HERMON
          {' '}
          <br />
          WELLINGTON · 2026
        </p>
      </aside>
    </header>
  )
}
