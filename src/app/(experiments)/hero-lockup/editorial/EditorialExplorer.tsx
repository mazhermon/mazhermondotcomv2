'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import styles from './EditorialExplorer.module.css'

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

/* ─── 01 · Centred Cover ──────────────────────── */
function E1({ mood }: { mood: Mood }) {
  return (
    <Section
      number="01"
      title="Centred Cover"
      desc="Symmetrical magazine cover. Issue label, ornament rule, italic preamble, mood word at display scale, italic statement."
    >
      <div className={styles.e1}>
        <span className={styles.e1Issue}>Issue 04 · 2026</span>
        <span className={styles.e1Ornament} />
        <span className={styles.e1Preamble}>Sometimes I am</span>
        <h3 className={styles.e1Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <span className={styles.e1Ornament} />
        <p className={styles.e1Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 02 · Index Card ─────────────────────────── */
function E2({ mood }: { mood: Mood }) {
  return (
    <Section
      number="02"
      title="Index Card"
      desc="Library archive aesthetic. Lined paper, red margin, typewriter metadata fields. Mood word lands as the catalogue entry."
    >
      <div className={styles.e2}>
        <div className={styles.e2Header}>
          <span>FILE · MAZ.HERMON</span>
          <span className={styles.e2HeaderRight}>FEELING 04 OF ∞</span>
        </div>
        <div className={styles.e2Body}>
          <span className={styles.e2Field}>SUBJECT</span>
          <span>Sometimes</span>
          <span className={styles.e2Field}>STATE</span>
          <span>I am</span>
          <span className={styles.e2Field}>ENTRY</span>
          <span className={styles.e2Word} style={MOOD_FONT[mood]}>
            {mood}.
          </span>
        </div>
        <p className={styles.e2Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 03 · Cover & Spine ──────────────────────── */
function E3({ mood }: { mood: Mood }) {
  return (
    <Section
      number="03"
      title="Cover & Spine"
      desc="Book cover with vertical spine on the left running the wordmark. Main face holds preamble, mood word, statement."
    >
      <div className={styles.e3}>
        <div className={styles.e3Spine}>
          <span className={styles.e3SpineText}>Maz Hermon · vol. ii</span>
        </div>
        <div className={styles.e3Main}>
          <div className={styles.e3Top}>
            <span>№ 04</span>
            <span>2026</span>
          </div>
          <div>
            <p className={styles.e3Preamble}>Sometimes I am</p>
            <h3 className={styles.e3Word} style={MOOD_FONT[mood]}>
              {mood}.
            </h3>
          </div>
          <div className={styles.e3Bottom}>
            <p className={styles.e3Statement}>{STATEMENT}</p>
            <span className={styles.e3Folio}>iv</span>
          </div>
        </div>
      </div>
    </Section>
  )
}

/* ─── 04 · Pull Quote with Attribution ────────── */
function E4({ mood }: { mood: Mood }) {
  return (
    <Section
      number="04"
      title="Pull Quote with Attribution"
      desc="The statement is the hero. Big italic serif, oversized open-quote, attribution line slips the mood word in as a state-of-being credit."
    >
      <div className={styles.e4}>
        <span className={styles.e4OpenQuote}>“</span>
        <p className={styles.e4Statement}>{STATEMENT}</p>
        <div className={styles.e4Attribution}>
          <span className={styles.e4AttrDash}>—</span>
          <span className={styles.e4AttrName}>Maz</span>
          <span className={styles.e4AttrPrefix}>, currently</span>
          <span className={styles.e4Word} style={MOOD_FONT[mood]}>
            {mood}.
          </span>
        </div>
      </div>
    </Section>
  )
}

/* ─── 05 · Chapter Heading ────────────────────── */
function E5({ mood }: { mood: Mood }) {
  return (
    <Section
      number="05"
      title="Chapter Heading"
      desc="Book chapter open. Folio, chapter title, italic subtitle holding the mood word, ornamental break, opening paragraph."
    >
      <div className={styles.e5}>
        <span className={styles.e5Folio}>chapter four</span>
        <h3 className={styles.e5Chapter}>Sometimes</h3>
        <span className={styles.e5Subtitle}>
          <span>in which I am</span>
          <span className={styles.e5Word} style={MOOD_FONT[mood]}>
            {mood}
          </span>
        </span>
        <span className={styles.e5Ornament} aria-hidden="true">
          ✦✦✦
        </span>
        <p className={styles.e5Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 06 · Departments Grid ───────────────────── */
function E6({ mood }: { mood: Mood }) {
  return (
    <Section
      number="06"
      title="Departments Grid"
      desc="Magazine table-of-contents. Three labelled departments crown the spread, the feature panel holds the mood word, statement runs along the foot."
    >
      <div className={styles.e6}>
        <div className={styles.e6Header}>
          <span>Vol. ii — № 04</span>
          <span>Departments / 03</span>
          <span>Mh.com / Front matter</span>
        </div>
        <div className={styles.e6Cell}>
          <span className={styles.e6CellLabel}>Dept</span>
          <span>Feeling</span>
        </div>
        <div className={styles.e6Cell}>
          <span className={styles.e6CellLabel}>Section</span>
          <span>Today</span>
        </div>
        <div className={styles.e6Cell}>
          <span className={styles.e6CellLabel}>Page</span>
          <span>04 / 04</span>
        </div>
        <div className={styles.e6Feature}>
          <span className={styles.e6FeatureLabel}>
            Feature · Sometimes I am
          </span>
          <p className={styles.e6Preamble}>Sometimes I am</p>
          <h3 className={styles.e6Word} style={MOOD_FONT[mood]}>
            {mood}.
          </h3>
        </div>
        <p className={styles.e6Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 07 · Type Specimen Sheet ────────────────── */
function E7({ mood }: { mood: Mood }) {
  const sizes = [
    { label: '12 PT', size: '0.85rem' },
    { label: '24 PT', size: '1.4rem' },
    { label: '48 PT', size: '2.5rem' },
    { label: '96 PT', size: 'clamp(3.5rem, 6vw, 5rem)' },
    { label: '144 PT', size: 'clamp(5rem, 9vw, 7.5rem)' },
  ]
  return (
    <Section
      number="07"
      title="Type Specimen Sheet"
      desc="The mood word as a foundry specimen. Same word at five sizes labelled in points, opening at body copy and crescendoing to display."
    >
      <div className={styles.e7}>
        <div className={styles.e7Header}>
          <span>Specimen · Sometimes I am</span>
          <span>{mood} · 4 weights · 1 face</span>
        </div>
        {sizes.map((s) => (
          <div className={styles.e7Row} key={s.label}>
            <span className={styles.e7Size}>{s.label}</span>
            <span
              className={styles.e7Word}
              style={{ ...MOOD_FONT[mood], fontSize: s.size }}
            >
              {mood}.
            </span>
          </div>
        ))}
        <p className={styles.e7Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 08 · Whitespace Dominant ────────────────── */
function E8({ mood }: { mood: Mood }) {
  return (
    <Section
      number="08"
      title="Whitespace Dominant"
      desc="Page mostly empty. Tiny refined type in the corners, a small precise mood word at the centre, single accent dot."
    >
      <div className={styles.e8}>
        <span className={styles.e8TopLeft}>Sometimes I am</span>
        <span className={styles.e8TopRight}>№ 04 · 2026</span>
        <div className={styles.e8Centre}>
          <span className={styles.e8Preamble}>(today)</span>
          <h3 className={styles.e8Word} style={MOOD_FONT[mood]}>
            {mood}.
          </h3>
          <span className={styles.e8Dot} aria-hidden="true" />
        </div>
        <p className={styles.e8Bottom}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 09 · Editorial Calendar ─────────────────── */
function E9({ mood }: { mood: Mood }) {
  const rows = [
    { date: 'MON · 04', time: '08:12', slug: 'tired but composed' },
    { date: 'TUE · 05', time: '09:48', slug: 'mid-flow, distracted' },
    { date: 'WED · 06', time: 'NOW', slug: 'today', feature: true },
    { date: 'THU · 07', time: '—', slug: 'tbd, possibly hopeful' },
    { date: 'FRI · 08', time: '—', slug: 'reserved' },
  ]
  return (
    <Section
      number="09"
      title="Editorial Calendar"
      desc="Schedule grid of entries. Today's row is the feature — highlighted, mood word as the slug."
    >
      <div className={styles.e9}>
        <div className={styles.e9Header}>
          <span>Calendar · this week</span>
          <span>Maz Hermon — vol. ii</span>
        </div>
        {rows.map((r) => (
          <div
            key={r.date}
            className={`${styles.e9Row} ${r.feature ? styles.e9RowFeature : ''}`}
          >
            <span className={styles.e9Date}>{r.date}</span>
            <span className={styles.e9Time}>{r.time}</span>
            {r.feature ? (
              <span className={styles.e9Word} style={MOOD_FONT[mood]}>
                {mood}.
              </span>
            ) : (
              <span className={styles.e9Slug}>{r.slug}</span>
            )}
          </div>
        ))}
        <p className={styles.e9Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 10 · Folio + Footnote ───────────────────── */
function E10({ mood }: { mood: Mood }) {
  return (
    <Section
      number="10"
      title="Folio + Footnote"
      desc="Book page. Folio top-right, italic chapter mark, big serif italic title, indented opening paragraph with drop-cap, mood disclosed in a footnote."
    >
      <div className={styles.e10}>
        <span className={styles.e10Folio}>iv</span>
        <span className={styles.e10ChapterMark}>Chapter 4 · Front matter</span>
        <h3 className={styles.e10Title}>Sometimes I am — </h3>
        <p className={styles.e10Statement}>{STATEMENT}</p>
        <p className={styles.e10Rule}>
          <span className={styles.e10Asterisk}>*</span>
          <span className={styles.e10FootnoteLabel}>
            mood at time of writing —
          </span>
          <span className={styles.e10Word} style={MOOD_FONT[mood]}>
            {mood}.
          </span>
        </p>
      </div>
    </Section>
  )
}

/* ─── Root ────────────────────────────────────── */
export default function EditorialExplorer() {
  const [mood, setMood] = useState<Mood>('happy')

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span className={styles.kicker}>editorial poster · 10 variations</span>
        <h1 className={styles.title}>Ten ways to be editorial</h1>
        <p className={styles.intro}>
          Variations on the original direction 01. Same toolkit (refined serifs,
          hairline rules, magazine metadata, mood-font follows mood) — different
          compositions. Pick whichever feels most you.
        </p>
      </header>

      <MoodBar mood={mood} onChange={setMood} />

      <E1 mood={mood} />
      <E2 mood={mood} />
      <E3 mood={mood} />
      <E4 mood={mood} />
      <E5 mood={mood} />
      <E6 mood={mood} />
      <E7 mood={mood} />
      <E8 mood={mood} />
      <E9 mood={mood} />
      <E10 mood={mood} />

      <p className={styles.footerNote}>
        Editorial set · pick a number · we&rsquo;ll port it to home
      </p>
    </main>
  )
}
