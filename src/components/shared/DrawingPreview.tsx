import { DRAWINGS } from '@/content/drawings'
import ImageGrid from './ImageGrid'
import styles from './DrawingPreview.module.css'

export default function DrawingPreview() {
  const items = [...DRAWINGS]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .map((d) => ({ src: d.src, alt: d.alt }))

  return (
    <div className={styles.preview}>
      <ImageGrid items={items} />
    </div>
  )
}
