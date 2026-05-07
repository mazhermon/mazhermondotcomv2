import styles from './LinkCard.module.css'

interface LinkCardProps {
  href: string
  title: string
  blurb: string
  kind: 'external' | 'embed'
}

export default function LinkCard({ href, title, blurb, kind }: LinkCardProps) {
  const external = kind === 'external'
  return (
    <a
      className={styles.card}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      <span className={styles.title}>{title}</span>
      <span className={styles.glyph} aria-hidden="true">
        {external ? '↗' : '⤓'}
      </span>
      <span className={styles.blurb}>{blurb}</span>
    </a>
  )
}
