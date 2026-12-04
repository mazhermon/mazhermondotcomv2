'use client'

/* eslint-disable @next/next/no-img-element */

import CodeFigure from '@/components/shared/CodeFigure'
import styles from './SectionsExplorer.module.css'

const PIC = (seed: string, w: number, h = w) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`

interface VariantProps {
  tag: string
  title: string
  caption: string
  children: React.ReactNode
}

function Variant({ tag, title, caption, children }: VariantProps) {
  return (
    <div className={styles.variantCard}>
      <span className={styles.variantTag}>{tag}</span>
      {children}
      <div className={styles.variantCaption}>
        <strong>{title}</strong>
        {caption}
      </div>
    </div>
  )
}

interface SectionGroupProps {
  label: string
  meta: string
  children: React.ReactNode
}

function SectionGroup({ label, meta, children }: SectionGroupProps) {
  return (
    <section className={styles.sectionGroup}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionLabel}>{label}</h2>
        <span className={styles.sectionMeta}>{meta}</span>
      </header>
      <div className={`${styles.variantGrid} ${styles.threeUp}`}>
        {children}
      </div>
    </section>
  )
}

export default function SectionsExplorer() {
  return (
    <div className={styles.shell}>
      <div className={styles.intro}>
        <span className={styles.eyebrow}>Explore · Lower Sections</span>
        <h1 className={styles.title}>Three takes per section.</h1>
        <p className={styles.subtitle}>
          Three new layout (or shape) directions for each band beneath the hero.
          Pick favourites and we&rsquo;ll iterate.
        </p>
      </div>

      <SectionGroup
        label="Code — three new shapes"
        meta="A. Torus knot · B. Torus · C. Dodecahedron"
      >
        <Variant
          tag="A · Torus knot"
          title="Torus knot (3, 2)"
          caption="Twisted curve through space. Travellers spiral along a continuous path — feels mathematical without being austere."
        >
          <div className={styles.codeCanvas}>
            <div className={styles.codeFigureWrap}>
              <CodeFigure
                variant="torus-knot"
                lineColor="#5eead4"
                vertexColor="#5eead4"
                travellerColor="#fcd34d"
                cameraDistance={3.0}
              />
            </div>
            <span className={styles.codeFormula}>
              r(t) = ((2 + cos qt) cos pt, …)
            </span>
          </div>
        </Variant>
        <Variant
          tag="B · Torus"
          title="Donut topology"
          caption="Familiar but never seen on the home page of a portfolio. A rotating torus reads as both retro-graphics and serious geometry."
        >
          <div className={styles.codeCanvas}>
            <div className={styles.codeFigureWrap}>
              <CodeFigure
                variant="torus"
                lineColor="#5eead4"
                vertexColor="#5eead4"
                travellerColor="#fcd34d"
                cameraDistance={3.0}
              />
            </div>
            <span className={styles.codeFormula}>genus = 1</span>
          </div>
        </Variant>
        <Variant
          tag="C · Dodecahedron"
          title="Pentagonal solid"
          caption="Twelve pentagonal faces, subdivided. Less common than the icosahedron — has a satisfying classical-geometry feel."
        >
          <div className={styles.codeCanvas}>
            <div className={styles.codeFigureWrap}>
              <CodeFigure
                variant="dodecahedron"
                lineColor="#5eead4"
                vertexColor="#5eead4"
                travellerColor="#fcd34d"
                cameraDistance={3.4}
              />
            </div>
            <span className={styles.codeFormula}>{'{5, 3}'}</span>
          </div>
        </Variant>
      </SectionGroup>

      <SectionGroup
        label="Music — three layouts"
        meta="A. Vinyl ledger · B. Sleeve marquee · C. Editorial spread"
      >
        <Variant
          tag="A · Vinyl ledger"
          title="Disc + sleeve, paired"
          caption="A spinning disc next to its sleeve — like opening a record store ledger. Feels physical without being kitsch."
        >
          <div className={styles.musicVinyl}>
            <div className={styles.disc} aria-hidden="true" />
            <div className={styles.sleeve}>
              <img src={PIC('vinyl-a', 480)} alt="" loading="lazy" />
            </div>
            <div className={styles.meta}>
              <span>arc·lights / 2024</span>
              <span>side a</span>
            </div>
          </div>
        </Variant>
        <Variant
          tag="B · Sleeve marquee"
          title="Tilted strip of covers"
          caption="A horizontal run of sleeves at slight angles, pinned along a warm-paper background. Closer to a poster wall than a grid."
        >
          <div className={styles.musicMarquee}>
            <div className={styles.header}>
              <h3 className={styles.heading}>Music</h3>
              <span className={styles.pill}>5 records</span>
            </div>
            <div className={styles.strip} aria-hidden="true">
              <div>
                <img src={PIC('mq-a', 320)} alt="" />
              </div>
              <div>
                <img src={PIC('mq-b', 320)} alt="" />
              </div>
              <div>
                <img src={PIC('mq-c', 320)} alt="" />
              </div>
              <div>
                <img src={PIC('mq-d', 320)} alt="" />
              </div>
              <div>
                <img src={PIC('mq-e', 320)} alt="" />
              </div>
            </div>
            <p className={styles.footnote}>
              Aliases I record under and the projects behind each name. Mostly
              slow, often loud — sometimes both at once.
            </p>
          </div>
        </Variant>
        <Variant
          tag="C · Editorial spread"
          title="Featured cover, full-bleed"
          caption="One cover takes the whole frame, dimmed, with the title set big over it. Track-listing style credits anchor the bottom."
        >
          <div className={styles.musicSpread}>
            <div className={styles.featured}>
              <img src={PIC('spread-feat', 700, 700)} alt="" loading="lazy" />
            </div>
            <div className={styles.overlay}>
              <h3 className={styles.heading}>
                Music
                <br />
                in long form.
              </h3>
              <dl className={styles.credits}>
                <dt>Now</dt>
                <dd>arc·lights — Slow Country</dd>
                <dt>Last</dt>
                <dd>witmer — A Year of Weeks</dd>
                <dt>Next</dt>
                <dd>untitled · 2026</dd>
              </dl>
            </div>
          </div>
        </Variant>
      </SectionGroup>

      <SectionGroup
        label="Mazmatics — three takes"
        meta="A. Symbol stack · B. Number-line strip · C. Cascading equations"
      >
        <Variant
          tag="A · Symbol stack"
          title="Layered glyph collage"
          caption="π + Σ + √ overlapping like cut paper. Strong typographic gesture — no images. Feels playful and confident."
        >
          <div className={styles.mazSymbolStack}>
            <h3 className={styles.heading}>Mazmatics</h3>
            <div className={styles.stack} aria-hidden="true">
              <span className={styles.glyph1}>π</span>
              <span className={styles.glyph2}>Σ</span>
              <span className={styles.glyph3}>√</span>
            </div>
            <p className={styles.blurb}>
              Tools, games, and small things to help kids feel braver about
              maths.
            </p>
          </div>
        </Variant>
        <Variant
          tag="B · Number-line strip"
          title="A single hop on a number line"
          caption="Hand-drawn-feeling number line with a +5 jump arc. Direct reference to what Mazmatics is for. Reads instantly."
        >
          <div className={styles.mazNumberLine}>
            <h3 className={styles.heading}>Mazmatics</h3>
            <div className={styles.line} aria-hidden="true">
              <div className={styles.axis} />
              <div className={styles.arc} />
              <div className={styles.tick} style={{ left: '15%' }}>
                <span>0</span>
              </div>
              <div className={styles.tick} style={{ left: '30%' }}>
                <span>2</span>
              </div>
              <div className={styles.tick} style={{ left: '45%' }}>
                <span>4</span>
              </div>
              <div className={styles.tick} style={{ left: '60%' }}>
                <span>6</span>
              </div>
              <div className={styles.tick} style={{ left: '75%' }}>
                <span>8</span>
              </div>
              <div className={styles.tick} style={{ left: '90%' }}>
                <span>10</span>
              </div>
            </div>
            <p className={styles.blurb}>
              Tools, games, and small things to help kids feel braver about
              maths.
            </p>
          </div>
        </Variant>
        <Variant
          tag="C · Cascading equations"
          title="Equations on grid paper"
          caption="Faint maths grid in the background, italic equations cascading with one line highlighted. Quiet and serious."
        >
          <div className={styles.mazGrid}>
            <h3 className={styles.heading}>Mazmatics</h3>
            <div className={styles.equations} aria-hidden="true">
              <span>3 × 4 = 12</span>
              <span>x² + 2x − 3 = 0</span>
              <span>e^(iπ) + 1 = 0</span>
              <span>Σ 1/n² = π²/6</span>
              <span>∂f/∂x = …</span>
            </div>
            <p className={styles.blurb}>
              Tools, games, and small things to help kids feel braver about
              maths.
            </p>
          </div>
        </Variant>
      </SectionGroup>

      <SectionGroup
        label="Drawing — three layouts"
        meta="A. Polaroid pile · B. Sketchbook stream · C. Gallery wall"
      >
        <Variant
          tag="A · Polaroid pile"
          title="Pinned to a dark board"
          caption="Three frames overlapping at angles, with handwritten captions. Reads as personal, off-the-cuff."
        >
          <div className={styles.drawPolaroid}>
            <div className={styles.pile}>
              <div className={`${styles.frame} ${styles.f1}`}>
                <img src={PIC('pp-1', 400, 500)} alt="" loading="lazy" />
                <span>kitchen window, oct &rsquo;24</span>
              </div>
              <div className={`${styles.frame} ${styles.f2}`}>
                <img src={PIC('pp-2', 400, 500)} alt="" loading="lazy" />
                <span>train ride home</span>
              </div>
              <div className={`${styles.frame} ${styles.f3}`}>
                <img src={PIC('pp-3', 400, 500)} alt="" loading="lazy" />
                <span>study #14</span>
              </div>
            </div>
          </div>
        </Variant>
        <Variant
          tag="B · Sketchbook stream"
          title="Dated entries on warm paper"
          caption="A vertical stream of dated thumbnails, like flipping through a sketchbook. Calm, archival, browsable."
        >
          <div className={styles.drawStream}>
            <div className={styles.item}>
              <div className={styles.date}>
                <strong>14</strong>Oct &rsquo;24
              </div>
              <div className={styles.thumb}>
                <img src={PIC('ss-1', 480, 360)} alt="" loading="lazy" />
              </div>
            </div>
            <div className={styles.item}>
              <div className={styles.date}>
                <strong>02</strong>Sep &rsquo;24
              </div>
              <div className={styles.thumb}>
                <img src={PIC('ss-2', 480, 360)} alt="" loading="lazy" />
              </div>
            </div>
            <div className={styles.item}>
              <div className={styles.date}>
                <strong>21</strong>Aug &rsquo;24
              </div>
              <div className={styles.thumb}>
                <img src={PIC('ss-3', 480, 360)} alt="" loading="lazy" />
              </div>
            </div>
          </div>
        </Variant>
        <Variant
          tag="C · Gallery wall"
          title="Asymmetric mosaic"
          caption="Tightly-packed asymmetric grid — five drawings, no captions. Feels confident and editorial; lets the work speak."
        >
          <div className={styles.drawWall}>
            <div className={styles.w1}>
              <img src={PIC('gw-1', 720, 540)} alt="" />
            </div>
            <div className={styles.w2}>
              <img src={PIC('gw-2', 360, 360)} alt="" />
            </div>
            <div className={styles.w3}>
              <img src={PIC('gw-3', 360, 360)} alt="" />
            </div>
            <div className={styles.w4}>
              <img src={PIC('gw-4', 540, 270)} alt="" />
            </div>
            <div className={styles.w5}>
              <img src={PIC('gw-5', 540, 270)} alt="" />
            </div>
          </div>
        </Variant>
      </SectionGroup>
    </div>
  )
}
