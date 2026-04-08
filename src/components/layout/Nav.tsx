import styles from './Nav.module.css'

export default function Nav() {
  return (
    <nav className={styles.nav} aria-label="Main navigation">
      <a href="/" className={styles.wordmark}>
        Maz Hermon
      </a>
      <ul className={styles.links}>
        <li><a href="#about">About</a></li>
      </ul>
    </nav>
  )
}
