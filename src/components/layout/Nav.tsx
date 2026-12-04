'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import styles from './Nav.module.css'

const LINKS = [
  { href: '/code', label: 'Code' },
  { href: '/music', label: 'Music' },
  { href: '/mazmatics', label: 'Mazmatics' },
  { href: '/drawing', label: 'Drawing' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)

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

  return (
    <nav className={styles.nav} aria-label="Main navigation">
      <Link href="/" className={styles.wordmark} onClick={() => setOpen(false)}>
        Maz Hermon
      </Link>

      <ul className={styles.linksDesktop}>
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href}>{l.label}</Link>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={styles.menuButton}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="nav-drawer"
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
        id="nav-drawer"
        className={`${styles.drawer} ${open ? styles.drawerOpen : ''}`}
        aria-hidden={!open}
      >
        <ul className={styles.linksMobile}>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </nav>
  )
}
