import styles from './CodeBand.module.css'

export default function CodeBand() {
  return (
    <section className={styles.band} aria-labelledby="code-heading">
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
        <div className={styles.art} aria-hidden="true">
          {/* placeholder geometric figure — replaced by 3D dodecahedron in next commit */}
          <svg viewBox="0 0 400 400" className={styles.placeholder}>
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="200,40 320,120 280,260 120,260 80,120" />
              <polygon points="200,80 280,140 252,236 148,236 120,140" opacity="0.55" />
              <polygon points="200,120 240,160 224,212 176,212 160,160" opacity="0.3" />
              <line x1="200" y1="40" x2="200" y2="120" />
              <line x1="320" y1="120" x2="240" y2="160" />
              <line x1="280" y1="260" x2="224" y2="212" />
              <line x1="120" y1="260" x2="176" y2="212" />
              <line x1="80" y1="120" x2="160" y2="160" />
            </g>
            <g fill="currentColor">
              <circle cx="200" cy="40" r="6" />
              <circle cx="320" cy="120" r="6" />
              <circle cx="280" cy="260" r="6" />
              <circle cx="120" cy="260" r="6" />
              <circle cx="80" cy="120" r="6" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  )
}
