import Link from 'next/link'
import styles from './Nav.module.css'

export default function Nav() {
  return (
    <nav className={styles.nav} aria-label="Main navigation">
      <Link href="/" className={styles.wordmark}>
        Maz Hermon
      </Link>
      <ul className={styles.links}>
        <li><Link href="/code">Code</Link></li>
        <li><Link href="/music">Music</Link></li>
        <li><Link href="/mazmatics">Mazmatics</Link></li>
        <li><Link href="/drawing">Drawing</Link></li>
      </ul>
    </nav>
  )
}
