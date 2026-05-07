import styles from './CategorySection.module.css'

interface CategorySectionProps {
  index: string
  title: string
  blurb: string
  ctaHref: string
  ctaLabel: string
  tone: 'warm' | 'cool'
  children: React.ReactNode
}

export default function CategorySection({
  index,
  title,
  blurb,
  ctaHref,
  ctaLabel,
  tone,
  children,
}: CategorySectionProps) {
  return (
    <section className={styles.section} data-tone={tone}>
      <div className={styles.inner}>
        <div className={styles.text}>
          <span className={styles.index}>{index}</span>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.blurb}>{blurb}</p>
          <a className={styles.cta} href={ctaHref}>
            {ctaLabel} &rarr;
          </a>
        </div>
        <div className={styles.preview}>{children}</div>
      </div>
    </section>
  )
}
