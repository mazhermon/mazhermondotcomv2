import { CODE_EXPERIMENTS } from '@/content/code-experiments'
import LinkCard from './LinkCard'
import styles from './CodePreview.module.css'

export default function CodePreview() {
  const items = [...CODE_EXPERIMENTS]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  if (items.length === 0) {
    return <div className={styles.empty}>code experiments coming soon</div>
  }

  return (
    <div className={styles.list}>
      {items.map((it) => (
        <LinkCard
          key={it.slug}
          href={it.href}
          title={it.title}
          blurb={it.blurb}
          kind={it.kind}
        />
      ))}
    </div>
  )
}
