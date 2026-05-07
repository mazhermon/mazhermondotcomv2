import { MUSIC_PROJECTS } from '@/content/music-projects'
import LinkCard from './LinkCard'
import styles from './MusicPreview.module.css'

export default function MusicPreview() {
  if (MUSIC_PROJECTS.length === 0) {
    return <div className={styles.empty}>music projects coming soon</div>
  }

  const featured =
    MUSIC_PROJECTS.find((p) => p.featured) ?? MUSIC_PROJECTS[0]
  const others = MUSIC_PROJECTS.filter((p) => p.slug !== featured.slug).slice(0, 3)

  return (
    <div className={styles.preview}>
      <a
        className={styles.featured}
        href={`/music/${featured.slug}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.cover}
          src={featured.cover ?? '/placeholder-cover.png'}
          alt={`${featured.name} cover`}
        />
        <div className={styles.featuredText}>
          <span className={styles.featuredName}>{featured.name}</span>
          <span className={styles.featuredBlurb}>{featured.blurb}</span>
        </div>
      </a>
      {others.length > 0 && (
        <div className={styles.others}>
          {others.map((p) => (
            <LinkCard
              key={p.slug}
              href={`/music/${p.slug}`}
              title={p.name}
              blurb={p.blurb}
              kind="external"
            />
          ))}
        </div>
      )}
    </div>
  )
}
