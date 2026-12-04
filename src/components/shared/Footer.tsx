import Link from 'next/link'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <Link href="/" className={styles.wordmark}>
          Maz Hermon
        </Link>
        <ul className={styles.socials}>
          <li>
            <a
              href="https://github.com/mazhermon"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </li>
          <li>
            <a
              href="https://bsky.app/profile/mazhermon.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Bluesky
            </a>
          </li>
        </ul>
        <div className={styles.contact}>
          <a href="mailto:mazhermon@gmail.com">mazhermon@gmail.com</a>
          <a href="#top" className={styles.top}>
            ↑ top
          </a>
        </div>
      </div>
    </footer>
  )
}
