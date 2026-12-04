'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import styles from './HeroLockupExplorer.module.css'

type Mood = 'happy' | 'sad' | 'grumpy' | 'thinking'
const MOODS: Mood[] = ['happy', 'sad', 'grumpy', 'thinking']

const STATEMENT =
  "Hi, I'm Maz. I make things on the web — code, music, drawings, and tools to help kids feel braver about maths."

/**
 * The mood word borrows the typeface from its matching mood button.
 * Each direction applies these inline styles to its mood-word element.
 */
const MOOD_FONT: Record<Mood, CSSProperties> = {
  happy: { fontFamily: 'var(--font-pacifico), cursive', fontStyle: 'normal' },
  sad: {
    fontFamily: 'var(--font-cormorant), serif',
    fontStyle: 'italic',
    fontWeight: 300,
    letterSpacing: '0.02em',
  },
  grumpy: {
    fontFamily: 'var(--font-frijole), system-ui',
    fontStyle: 'normal',
  },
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

/* ─── 01 · Editorial Poster ───────────────────── */
function D1({ mood }: { mood: Mood }) {
  return (
    <Section
      number="01"
      title="Editorial Poster"
      desc="Asymmetric three-column grid. Issue + meta crown the top, mood word bleeds right at display scale, statement anchors the bottom under a hairline rule."
    >
      <div className={styles.d1}>
        <span className={styles.d1Issue}>№ 04 — Sometimes I Am</span>
        <span className={styles.d1Meta}>2026 / vol. ii</span>
        <span className={styles.d1Preamble}>
          Sometimes
          <br />I am
        </span>
        <span className={styles.d1Word} style={MOOD_FONT[mood]}>
          {mood}.
        </span>
        <div className={styles.d1Statement}>
          <p className={styles.d1StatementText}>{STATEMENT}</p>
          <span className={styles.d1StatementMark}>※</span>
        </div>
      </div>
    </Section>
  )
}

/* ─── 02 · Concert Poster ─────────────────────── */
function D2({ mood }: { mood: Mood }) {
  return (
    <Section
      number="02"
      title="Concert Poster"
      desc="Black ground, rotated stack. SOMETIMES rises vertically up the left margin, I AM angles into the canvas, the mood word hits dead-centre at flyposter scale."
    >
      <div className={styles.d2}>
        <span className={styles.d2VerticalLeft}>SOMETIMES</span>
        <span className={styles.d2IAm}>I am</span>
        <span className={styles.d2Word} style={MOOD_FONT[mood]}>
          {mood}.
        </span>
        <p className={styles.d2Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 03 · Newspaper Headline ─────────────────── */
function D3({ mood }: { mood: Mood }) {
  return (
    <Section
      number="03"
      title="Newspaper Headline"
      desc="Broadsheet treatment. Double rule on top, condensed kicker, broadsheet-headline mood word, drop-cap into a two-column statement."
    >
      <div className={styles.d3}>
        <div className={styles.d3RuleTop} />
        <span className={styles.d3Kicker}>SOMETIMES · I AM ·</span>
        <h3 className={styles.d3Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <div className={styles.d3RuleBottom} />
        <div className={styles.d3StatementWrap}>
          <span className={styles.d3Drop}>{STATEMENT.charAt(3)}</span>
          <p className={styles.d3Statement}>
            {STATEMENT.replace(/^Hi,\s/, '')}
          </p>
        </div>
      </div>
    </Section>
  )
}

/* ─── 04 · Manifesto / Numbered ───────────────── */
function D4({ mood }: { mood: Mood }) {
  return (
    <Section
      number="04"
      title="Manifesto"
      desc="Typewriter manifesto. Numbered lines, hairline left margin, the mood word as an oversized declaration in the third item."
    >
      <div className={styles.d4}>
        <div className={styles.d4Item}>
          <span className={styles.d4Number}>01</span>
          <span className={styles.d4Slash}>/</span>
          <span className={styles.d4Body}>Sometimes</span>
        </div>
        <div className={styles.d4Item}>
          <span className={styles.d4Number}>02</span>
          <span className={styles.d4Slash}>/</span>
          <span className={styles.d4Body}>I am</span>
        </div>
        <div className={`${styles.d4Item} ${styles.d4WordItem}`}>
          <span className={styles.d4Number}>03</span>
          <span className={styles.d4Slash}>/</span>
          <span className={styles.d4Word} style={MOOD_FONT[mood]}>
            {mood}.
          </span>
        </div>
        <div className={styles.d4Item}>
          <span className={styles.d4Number}>04</span>
          <span className={styles.d4Slash}>/</span>
          <span className={styles.d4StatementBody}>{STATEMENT}</span>
        </div>
      </div>
    </Section>
  )
}

/* ─── 05 · Colour-Block Poster ────────────────── */
function D5({ mood }: { mood: Mood }) {
  return (
    <Section
      number="05"
      title="Colour-Block Poster"
      desc="Two-tone ground split down the middle. The mood word straddles the boundary, half on each colour. Preamble and statement sit in opposing panels."
    >
      <div className={styles.d5}>
        <div className={styles.d5Left}>
          <span className={styles.d5Preamble}>
            Sometimes
            <br />I am
          </span>
          <p className={styles.d5Statement}>
            Hi, I&rsquo;m Maz. Code, music, drawings.
          </p>
        </div>
        <div className={styles.d5Right}>
          <span className={`${styles.d5Preamble}`}>№ 04</span>
          <p className={`${styles.d5Statement} ${styles.d5StatementRight}`}>
            Tools to help kids feel braver about maths.
          </p>
        </div>
        <span className={styles.d5Word} style={MOOD_FONT[mood]}>
          {mood}.
        </span>
      </div>
    </Section>
  )
}

/* ─── 06 · Stencil / Industrial ───────────────── */
function D6({ mood }: { mood: Mood }) {
  return (
    <Section
      number="06"
      title="Stencil / Industrial"
      desc="Heavy industrial sans for the supporting type. Mood word in its mood-font but offset-stamped with an accent shadow — feels die-cut."
    >
      <div className={styles.d6}>
        <div className={styles.d6Rule} />
        <div className={styles.d6Preamble}>
          <span>Sometimes I am</span>
          <span className={styles.d6PreambleMeta}>spec / 04</span>
        </div>
        <h3 className={styles.d6Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <div className={styles.d6Rule} />
        <p className={styles.d6Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 07 · Magazine Pull Quote ────────────────── */
function D7({ mood }: { mood: Mood }) {
  return (
    <Section
      number="07"
      title="Magazine Pull Quote"
      desc="Inverts the hierarchy: the statement IS the hero, set huge in italic serif. The mood line shrinks to a label above. Big quote mark anchors the composition."
    >
      <div className={styles.d7}>
        <div className={styles.d7Mini}>
          Sometimes I am
          <span className={styles.d7MiniWord} style={MOOD_FONT[mood]}>
            {mood}.
          </span>
        </div>
        <div className={styles.d7Quote}>
          <span className={styles.d7QuoteMark}>“</span>
          <p className={styles.d7Statement}>{STATEMENT}</p>
        </div>
      </div>
    </Section>
  )
}

/* ─── 08 · Hand-Drawn / Scribble ──────────────── */
function D8({ mood }: { mood: Mood }) {
  return (
    <Section
      number="08"
      title="Hand-Drawn / Scribble"
      desc="Lined notebook page, marker preamble, hand-drawn circle around the mood word, statement in handwriting. Casual and personal."
    >
      <div className={styles.d8}>
        <div className={styles.d8Inner}>
          <span className={styles.d8Preamble}>Sometimes I am…</span>
          <span className={styles.d8WordWrap}>
            <span className={styles.d8Word} style={MOOD_FONT[mood]}>
              {mood}.
            </span>
            <svg
              className={styles.d8Circle}
              viewBox="0 0 200 80"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 12 42 Q 30 6 100 8 Q 184 10 192 42 Q 188 70 100 72 Q 14 70 8 40 Q 6 24 22 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <p className={styles.d8Statement}>{STATEMENT}</p>
        </div>
      </div>
    </Section>
  )
}

/* ─── 09 · Asymmetric Mixed-Direction ─────────── */
function D9({ mood }: { mood: Mood }) {
  return (
    <Section
      number="09"
      title="Asymmetric Mixed-Direction"
      desc="A pure typographic poster. SOMETIMES runs vertical down the left, I AM angles in the centre, the mood word fills the middle, the statement ends in the bottom-right corner."
    >
      <div className={styles.d9}>
        <span className={styles.d9Vertical}>SOMETIMES</span>
        <div className={styles.d9Centre}>
          <span className={styles.d9IAm}>I am</span>
          <h3 className={styles.d9Word} style={MOOD_FONT[mood]}>
            {mood}.
          </h3>
        </div>
        <div className={styles.d9Right}>
          <p className={styles.d9Statement}>{STATEMENT}</p>
        </div>
      </div>
    </Section>
  )
}

/* ─── 10 · Bauhaus / Geometric ────────────────── */
function D10({ mood }: { mood: Mood }) {
  return (
    <Section
      number="10"
      title="Bauhaus / Geometric"
      desc="Numbered list with primary-colour shape markers, the mood word locked inside a yellow colour-block, statement runs as a quiet footer below a heavy rule."
    >
      <div className={styles.d10}>
        <div className={styles.d10List}>
          <div className={styles.d10Item}>
            <span className={`${styles.d10Marker} ${styles.d10MarkerCircle}`} />
            <span className={styles.d10Index}>01</span>
            <span>Sometimes</span>
          </div>
          <div className={styles.d10Item}>
            <span className={`${styles.d10Marker} ${styles.d10MarkerSquare}`} />
            <span className={styles.d10Index}>02</span>
            <span>I am</span>
          </div>
          <div className={styles.d10Item}>
            <span
              className={`${styles.d10Marker} ${styles.d10MarkerTriangle}`}
            />
            <span className={styles.d10Index}>03</span>
            <span>—</span>
          </div>
          <div className={styles.d10Item}>
            <span className={`${styles.d10Marker} ${styles.d10MarkerLine}`} />
            <span className={styles.d10Index}>04</span>
            <span>Statement</span>
          </div>
        </div>
        <div className={styles.d10Block}>
          <span className={styles.d10BlockBefore}>03 / Mood</span>
          <span className={styles.d10Word} style={MOOD_FONT[mood]}>
            {mood}.
          </span>
        </div>
        <div className={styles.d10Footer}>{STATEMENT}</div>
      </div>
    </Section>
  )
}

/* ─── Root ────────────────────────────────────── */
export default function HeroLockupExplorer() {
  const [mood, setMood] = useState<Mood>('happy')

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span className={styles.kicker}>typography · explorations</span>
        <h1 className={styles.title}>
          Sometimes I am <em>this</em>
        </h1>
        <p className={styles.intro}>
          Ten poster-style takes on the hero lockup. The mood word borrows the
          typeface from its matching mood button — flip the mood at the top of
          the page and watch all ten compositions update at once. Tell me which
          to push further.
        </p>
      </header>

      <MoodBar mood={mood} onChange={setMood} />

      <D1 mood={mood} />
      <D2 mood={mood} />
      <D3 mood={mood} />
      <D4 mood={mood} />
      <D5 mood={mood} />
      <D6 mood={mood} />
      <D7 mood={mood} />
      <D8 mood={mood} />
      <D9 mood={mood} />
      <D10 mood={mood} />

      <p className={styles.footerNote}>
        Pick a direction · we&rsquo;ll port it to the home hero next
      </p>
    </main>
  )
}
