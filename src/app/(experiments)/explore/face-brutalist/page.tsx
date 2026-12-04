import Link from 'next/link'
import BrutalistExplorer from './BrutalistExplorer'
import styles from './page.module.css'

export const metadata = {
  title: 'Face hero — brutalist explore',
  description:
    'Three brutalist prototypes for the face hero — different colour treatments and typographic systems to react to.',
}

export default function Page() {
  return (
    <main className={styles.shell}>
      <header className={styles.intro}>
        <p className={styles.crumb}>
          <Link href="/">← back</Link> · explore / face-brutalist
        </p>
        <h1 className={styles.introTitle}>
          Three brutalist prototypes for the face hero.
        </h1>
        <p className={styles.introLede}>
          Each block uses the real face SVG and the real mood buttons / word /
          lockup so you can see how the components actually sit. Animations are
          off for the mocks — pick a direction and we&apos;ll wire them
          properly. The face is the feature in all three.
        </p>
      </header>

      <BrutalistExplorer />

      <footer className={styles.outro}>
        <p>
          Which direction reads truest? Attributes can mix — e.g.
          Monolith&apos;s type with Tabloid&apos;s accent band, or
          Schematic&apos;s grid with Monolith&apos;s face palette.
        </p>
      </footer>
    </main>
  )
}
