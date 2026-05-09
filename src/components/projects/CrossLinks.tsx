import Link from 'next/link'
import { CATEGORY_LABELS, type Category } from '@/lib/projects'
import styles from './CrossLinks.module.css'

interface CrossLinksProps {
  /** Current category — excluded from the list. */
  current: Category
}

const ORDER: Category[] = ['code', 'music', 'mazmatics', 'drawing']

const CATEGORY_TINTS: Record<Category, { bg: string; ink: string; accent: string }> = {
  code: { bg: '#0d1424', ink: '#e9e2ce', accent: '#5eead4' },
  music: { bg: '#14141a', ink: '#f8efd7', accent: '#f8efd7' },
  mazmatics: { bg: '#fff73e', ink: '#1b1c1c', accent: '#664fa9' },
  drawing: { bg: '#181513', ink: '#f4eee0', accent: '#f4a93a' },
}

export default function CrossLinks({ current }: CrossLinksProps) {
  const others = ORDER.filter((c) => c !== current)
  return (
    <nav className={styles.wrap} aria-label="Other categories">
      <p className={styles.eyebrow}>Wander</p>
      <ul className={styles.list}>
        {others.map((c) => {
          const tint = CATEGORY_TINTS[c]
          return (
            <li key={c}>
              <Link
                href={`/${c}`}
                className={styles.tile}
                style={
                  {
                    '--tile-bg': tint.bg,
                    '--tile-ink': tint.ink,
                    '--tile-accent': tint.accent,
                  } as React.CSSProperties
                }
              >
                <span className={styles.tileLabel}>{CATEGORY_LABELS[c]}</span>
                <span className={styles.tileArrow} aria-hidden="true">→</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
