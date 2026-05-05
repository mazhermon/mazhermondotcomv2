import styles from './ProjectSection.module.css'

interface ProjectSectionProps {
  title: string
  url: string
  background: string
  children: React.ReactNode
}

export default function ProjectSection({ title, url, background, children }: ProjectSectionProps) {
  return (
    <section className={styles.section} style={{ background }}>
      <div className={styles.inner}>
        <div className={styles.text}>
          <h2 className={styles.title}>
            <a href={url} className={styles.link}>{title}</a>
          </h2>
          <div className={styles.body}>{children}</div>
        </div>
        <div className={styles.illustrationArea}>
          <div
            className={styles.illustration}
            role="img"
            aria-label="Illustration coming soon"
          />
        </div>
        <div className={styles.spacer} aria-hidden="true" />
      </div>
    </section>
  )
}
