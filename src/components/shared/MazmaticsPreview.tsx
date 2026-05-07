import styles from './MazmaticsPreview.module.css'

export default function MazmaticsPreview() {
  return (
    <div className={styles.card}>
      <span className={styles.wordmark}>Mazmatics</span>
      <p className={styles.pitch}>
        Tools, games, and small things to help kids feel braver about maths.
      </p>
      <a className={styles.cta} href="https://mazmatics.com">
        Visit Mazmatics &rarr;
      </a>
    </div>
  )
}
