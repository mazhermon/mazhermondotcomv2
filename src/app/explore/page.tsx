import type { Metadata } from 'next'
import Link from 'next/link'
import BrutalistFrame from '@/components/projects/BrutalistFrame'
import styles from './ExploreIndex.module.css'

export const metadata: Metadata = {
  title: 'Explore — Maz Hermon',
  description: 'Design and prototype explore pages.',
}

const GROUPS = [
  {
    title: 'HOME DIRECTIONS',
    intro:
      'Atelier is now the canonical / — gallery-wall layout, real features wired in, mood-driven monochrome face schemes. The Swiss-grid sketch is kept here for design comparison only.',
    items: [
      {
        href: '/',
        num: 'V3',
        name: 'Atelier · live',
        body:
          'The current home page. Click to view the shipped version with mood-driven monochrome face, live music synth and drawings.',
      },
      {
        href: '/explore/home-modernist',
        num: 'V2',
        name: 'Modernist · sketch',
        body:
          'Swiss grid sketch. Twelve columns, hairline rules, variable Bricolage at heavy weight. Reference only.',
      },
    ],
  },
] as const

export default function Page() {
  return (
    <BrutalistFrame sectionLabel="§ EXPLORE / INDEX">
      <div className={styles.shell}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>§ EXPLORE / INDEX</p>
          <h1 className={styles.title}>
            EXPLORE.
            <br />
            <span className={styles.titleEm}>Open prototypes.</span>
          </h1>
          <p className={styles.lede}>
            Spaces to try out design directions, components and ideas before
            (or instead of) shipping them to the main site.
          </p>
        </header>

        {GROUPS.map((g) => (
          <section key={g.title} className={styles.group}>
            <header className={styles.groupHeader}>
              <h2
                className={styles.groupTitle}
                dangerouslySetInnerHTML={{ __html: g.title }}
              />
              <p className={styles.groupIntro}>{g.intro}</p>
            </header>

            <ul className={styles.list}>
              {g.items.map((item) => (
                <li key={item.href} className={styles.item}>
                  <Link href={item.href} className={styles.itemLink}>
                    <span className={styles.itemNum}>{item.num}</span>
                    <span className={styles.itemBody}>
                      <span className={styles.itemName}>{item.name}</span>
                      <span className={styles.itemDesc}>{item.body}</span>
                    </span>
                    <span className={styles.itemArrow}>&rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </BrutalistFrame>
  )
}
