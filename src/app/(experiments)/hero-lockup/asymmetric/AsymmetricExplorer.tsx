'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import styles from './AsymmetricExplorer.module.css'

type Mood = 'happy' | 'sad' | 'grumpy' | 'thinking'
const MOODS: Mood[] = ['happy', 'sad', 'grumpy', 'thinking']

const STATEMENT =
  "Hi, I'm Maz. I make things on the web — code, music, drawings, and tools to help kids feel braver about maths."

const MOOD_FONT: Record<Mood, CSSProperties> = {
  happy: { fontFamily: 'var(--font-pacifico), cursive', fontStyle: 'normal' },
  sad: {
    fontFamily: 'var(--font-cormorant), serif',
    fontStyle: 'italic',
    fontWeight: 300,
    letterSpacing: '0.02em',
  },
  grumpy: { fontFamily: 'var(--font-frijole), system-ui', fontStyle: 'normal' },
  thinking: {
    fontFamily: 'var(--font-playfair), serif',
    fontStyle: 'italic',
    fontWeight: 700,
  },
}

interface SectionProps {
  number: string
  title: string
  desc: string
  children: ReactNode
}

function Section({ number, title, desc, children }: SectionProps) {
  return (
    <section className={styles.section}>
      <header className={styles.sectionHead}>
        <span className={styles.sectionNumber}>{number}.</span>
        <div>
          <h2 className={styles.sectionTitle}>{title}</h2>
          <p className={styles.sectionDesc}>{desc}</p>
        </div>
      </header>
      <div className={styles.canvas}>{children}</div>
    </section>
  )
}

interface MoodBarProps {
  mood: Mood
  onChange: (m: Mood) => void
}

function MoodBar({ mood, onChange }: MoodBarProps) {
  return (
    <div className={styles.moodBar}>
      <span className={styles.moodBarLabel}>set mood</span>
      <div className={styles.moodBarRow}>
        {MOODS.map((m) => (
          <button
            key={m}
            type="button"
            className={styles.moodBarBtn}
            aria-pressed={m === mood}
            onClick={() => onChange(m)}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ─── 01 · Diagonal axes (45deg-ish) ─────────── */
function A1({ mood }: { mood: Mood }) {
  return (
    <Section
      number="01"
      title="Diagonal Axes"
      desc="Two text bands rotated -32° crossing the canvas. Mood word horizontal in the centre as the gravitational anchor. Statement runs flat along the bottom."
    >
      <div className={styles.a1}>
        <span className={`${styles.a1Diagonal} ${styles.a1Sometimes}`}>
          Sometimes
        </span>
        <span className={`${styles.a1Diagonal} ${styles.a1IAm}`}>I am</span>
        <h3 className={styles.a1Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <p className={styles.a1Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 02 · Radial / spiral ────────────────────── */
function A2({ mood }: { mood: Mood }) {
  return (
    <Section
      number="02"
      title="Radial / Compass"
      desc="Words arranged at the four cardinal points around a central ring. Mood word at the hub. Statement quietly anchors the bottom in mono caps."
    >
      <div className={styles.a2}>
        <span className={styles.a2Ring} aria-hidden="true" />
        <span className={`${styles.a2Radial} ${styles.a2North}`}>
          Sometimes
        </span>
        <span className={`${styles.a2Radial} ${styles.a2East}`}>I am</span>
        <span className={`${styles.a2Radial} ${styles.a2South}`}>
          Sometimes
        </span>
        <span className={`${styles.a2Radial} ${styles.a2West}`}>I am</span>
        <h3 className={styles.a2Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <p className={styles.a2Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 03 · Layered overlap ────────────────────── */
function A3({ mood }: { mood: Mood }) {
  return (
    <Section
      number="03"
      title="Layered Overlap"
      desc="The preamble repeats as huge low-opacity background type, indented progressively. Mood word breaks free in solid ink in the foreground."
    >
      <div className={styles.a3}>
        <div className={styles.a3Bg} aria-hidden="true">
          <span className={styles.a3BgRow}>Sometimes</span>
          <span className={styles.a3BgRow}>Sometimes</span>
          <span className={styles.a3BgRow}>Sometimes</span>
          <span className={styles.a3BgRow}>Sometimes</span>
        </div>
        <div className={styles.a3Foreground}>
          <span className={styles.a3IAm}>— I am</span>
          <h3 className={styles.a3Word} style={MOOD_FONT[mood]}>
            {mood}.
          </h3>
        </div>
        <p className={styles.a3Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 04 · Crossed axes ───────────────────────── */
function A4({ mood }: { mood: Mood }) {
  return (
    <Section
      number="04"
      title="Crossed Axes"
      desc="Vertical SOMETIMES and horizontal I AM cross through the centre. The mood word sits at the intersection on a paper-coloured tile that breaks the cross."
    >
      <div className={styles.a4}>
        <div className={styles.a4Vertical}>
          <span className={styles.a4VerticalText}>Sometimes</span>
        </div>
        <div className={styles.a4Horizontal}>
          <span>I am</span>
          <span style={{ fontStyle: 'normal' }}>I am</span>
        </div>
        <h3 className={styles.a4Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <p className={styles.a4Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 05 · Stair-step cascade ─────────────────── */
function A5({ mood }: { mood: Mood }) {
  return (
    <Section
      number="05"
      title="Stair-Step"
      desc="Each line indents further than the last. Reading top-left to bottom-right cascades down the canvas, the mood word lands as the final step."
    >
      <div className={styles.a5}>
        <span className={`${styles.a5Step} ${styles.a5Step1}`}>Sometimes</span>
        <span className={`${styles.a5Step} ${styles.a5Step2}`}>I am</span>
        <span
          className={`${styles.a5Step} ${styles.a5Step3}`}
          style={MOOD_FONT[mood]}
        >
          {mood}.
        </span>
        <p className={styles.a5Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 06 · Type-on-path ───────────────────────── */
function A6({ mood }: { mood: Mood }) {
  return (
    <Section
      number="06"
      title="Type on a Curve"
      desc="The preamble runs along a curved path arcing across the top of the canvas. The mood word lives below it at the focal point. Pure typographic poster."
    >
      <div className={styles.a6}>
        <svg
          className={styles.a6Svg}
          viewBox="0 0 1000 560"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <path id="a6arc" d="M 60 360 Q 500 -40 940 360" fill="none" />
            <path id="a6arcLow" d="M 80 480 Q 500 380 920 480" fill="none" />
          </defs>
          <text
            fontFamily="var(--font-bricolage), sans-serif"
            fontWeight="800"
            fontStyle="italic"
            fontSize="74"
            letterSpacing="14"
            fill="rgba(28, 27, 28, 0.78)"
            textLength="800"
            lengthAdjust="spacingAndGlyphs"
          >
            <textPath href="#a6arc" startOffset="6%">
              SOMETIMES · I AM · SOMETIMES · I AM
            </textPath>
          </text>
          <text
            fontFamily="var(--font-special-elite), monospace"
            fontSize="22"
            letterSpacing="8"
            fill="rgba(28, 27, 28, 0.45)"
            textLength="780"
            lengthAdjust="spacingAndGlyphs"
          >
            <textPath href="#a6arcLow" startOffset="0%">
              {STATEMENT}
            </textPath>
          </text>
        </svg>
        <h3 className={styles.a6Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
      </div>
    </Section>
  )
}

/* ─── 07 · Vertical bar columns ───────────────── */
function A7({ mood }: { mood: Mood }) {
  return (
    <Section
      number="07"
      title="Vertical Columns"
      desc="Three stripes — vertical SOMETIMES, accent column with the mood word, vertical I AM. The horizontal mood word breaks the verticality."
    >
      <div className={styles.a7}>
        <div className={styles.a7Col}>
          <span className={styles.a7VerticalText}>Sometimes</span>
        </div>
        <div className={`${styles.a7Centre}`}>
          <span className={styles.a7CentreLabel}>— I am —</span>
          <span className={styles.a7Word} style={MOOD_FONT[mood]}>
            {mood}.
          </span>
          <p className={styles.a7Statement}>
            {STATEMENT.replace(/^Hi,\s/, '')}
          </p>
        </div>
        <div className={styles.a7Col}>
          <span className={`${styles.a7VerticalText} ${styles.a7VerticalAlt}`}>
            I am
          </span>
        </div>
      </div>
    </Section>
  )
}

/* ─── 08 · Multi-rendering / triple-take ─────── */
function A8({ mood }: { mood: Mood }) {
  return (
    <Section
      number="08"
      title="Triple Render"
      desc="The mood word rendered three ways simultaneously — outline, solid, and shadow — offset slightly to suggest depth. SOMETIMES + I AM frame opposite corners."
    >
      <div className={styles.a8}>
        <span className={styles.a8TopLeft}>Sometimes</span>
        <span className={styles.a8BottomRight}>I am</span>
        <span
          className={`${styles.a8Layer} ${styles.a8Shadow}`}
          style={MOOD_FONT[mood]}
        >
          {mood}.
        </span>
        <span
          className={`${styles.a8Layer} ${styles.a8Solid}`}
          style={MOOD_FONT[mood]}
        >
          {mood}.
        </span>
        <span
          className={`${styles.a8Layer} ${styles.a8Outline}`}
          style={MOOD_FONT[mood]}
        >
          {mood}.
        </span>
        <p className={styles.a8Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 09 · Ticker tape banner ─────────────────── */
function A9({ mood }: { mood: Mood }) {
  return (
    <Section
      number="09"
      title="Ticker Banners"
      desc="Two infinite-scrolling text strips top and bottom, each running in opposite directions. Mood word sits inside an accent slab between them."
    >
      <div className={styles.a9}>
        <div className={`${styles.a9Strip} ${styles.a9StripA}`}>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i}>Sometimes · Sometimes · Sometimes ·</span>
          ))}
        </div>
        <div className={styles.a9Hero}>
          <h3 className={styles.a9Word} style={MOOD_FONT[mood]}>
            {mood}.
          </h3>
        </div>
        <div className={`${styles.a9Strip} ${styles.a9StripB}`}>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i}>I am · I am · I am ·</span>
          ))}
        </div>
        <p className={styles.a9Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 10 · Mirror / disrupted symmetry ────────── */
function A10({ mood }: { mood: Mood }) {
  return (
    <Section
      number="10"
      title="Mirror Disrupted"
      desc="Top half cream, bottom half ink mirrored upside-down. The mood word sits at the centerline and breaks the mirror, the only thing that can't be flipped."
    >
      <div className={styles.a10}>
        <div className={`${styles.a10Half} ${styles.a10Top}`}>
          <span>Sometimes I am</span>
        </div>
        <div className={`${styles.a10Half} ${styles.a10Bottom}`}>
          <span>Sometimes I am</span>
        </div>
        <h3 className={styles.a10Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <p className={styles.a10Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── Root ────────────────────────────────────── */
export default function AsymmetricExplorer() {
  const [mood, setMood] = useState<Mood>('happy')

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span className={styles.kicker}>
          asymmetric mixed-direction · 10 variations
        </span>
        <h1 className={styles.title}>Ten ways to break the grid</h1>
        <p className={styles.intro}>
          Variations on the original direction 09. Same toolkit (rotated text,
          multiple reading axes, typographic-poster heritage, mood-font follows
          mood) — different compositions. Pick a number and we&rsquo;ll push it.
        </p>
      </header>

      <MoodBar mood={mood} onChange={setMood} />

      <A1 mood={mood} />
      <A2 mood={mood} />
      <A3 mood={mood} />
      <A4 mood={mood} />
      <A5 mood={mood} />
      <A6 mood={mood} />
      <A7 mood={mood} />
      <A8 mood={mood} />
      <A9 mood={mood} />
      <A10 mood={mood} />

      <p className={styles.footerNote}>
        Asymmetric set · pick a number · we&rsquo;ll port it to home
      </p>
    </main>
  )
}
