import styles from './AboutSection.module.css'

export default function AboutSection() {
  return (
    <section className={styles.about} id="about">
      <h2 className={styles.title}>Consistently Curious</h2>
      <div className={styles.text}>
        <p>
          Maz Hermon, Dad &amp; Husband, front-end developer &amp; digital
          creative, people &amp; practice leader, conference speaker &amp; pair
          programming enthusiast.
        </p>
        <p>
          Maz loves learning about the web and is consistently curious &amp;
          passionate about the front-end, and working with teams to deliver
          value to <em>people</em>.
        </p>
      </div>
    </section>
  )
}
