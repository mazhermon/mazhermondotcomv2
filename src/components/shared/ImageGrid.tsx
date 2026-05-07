import styles from './ImageGrid.module.css'

interface ImageGridItem {
  src: string
  alt: string
}

interface ImageGridProps {
  items: ImageGridItem[]
}

export default function ImageGrid({ items }: ImageGridProps) {
  if (items.length === 0) {
    return (
      <div className={styles.grid}>
        <div className={styles.placeholder}>drawings coming soon</div>
      </div>
    )
  }

  const slots = [styles.large, styles.smallTop, styles.smallBottom]
  return (
    <div className={styles.grid}>
      {items.slice(0, 3).map((it, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={it.src}
          src={it.src}
          alt={it.alt}
          className={`${styles.cell} ${slots[i]}`}
        />
      ))}
    </div>
  )
}
