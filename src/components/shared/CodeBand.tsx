import type { CSSProperties } from 'react'
import styles from './CodeBand.module.css'
import CodeFigure from './CodeFigure'

interface CodeBandProps {
  theme?: Record<string, string>
}

export default function CodeBand({ theme }: CodeBandProps) {
  return (
    <section
      className={styles.band}
      style={theme as CSSProperties | undefined}
      aria-labelledby="code-heading"
    >
      <div className={styles.canvas} aria-hidden="true">
        <CodeFigure
          variant="torus-knot"
          cameraDistance={2.6}
          travellerColor="#5eead4"
          travellerColorRare="#fcd34d"
          fill
          draggable
          hoverAttraction
          soundOnCollision
        />
      </div>
      <div className={styles.scrim} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.text}>
          <span className={styles.index}>§ 01 — code</span>
          <h2 id="code-heading" className={styles.title}>
            Code
          </h2>
          <p className={styles.blurb}>
            Front-end experiments, shipped tools, and conference talks. Things I built
            because the question &ldquo;what happens if&hellip;&rdquo; wouldn&rsquo;t leave me alone.
          </p>
          <a className={styles.cta} href="/code">
            See all code <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
