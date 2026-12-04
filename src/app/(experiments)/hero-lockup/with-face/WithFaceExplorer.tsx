'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import styles from './WithFaceExplorer.module.css'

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

/* Abstract face stand-in — semi-translucent silhouette so we can read
   how the right-column composition lives next to the actual face. */
function FaceBlock() {
  return (
    <div className={styles.face}>
      <span className={styles.faceLabel}>face area</span>
      <svg
        className={styles.faceArt}
        viewBox="0 0 240 320"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        {/* shoulders / bust */}
        <path
          d="M20 320 Q 18 220 78 196 L 162 196 Q 222 220 220 320 Z"
          fill="var(--face-shirt)"
        />
        {/* neck */}
        <rect
          x="100"
          y="178"
          width="40"
          height="22"
          fill="var(--face-skin)"
          opacity="0.85"
        />
        {/* head */}
        <ellipse cx="120" cy="118" rx="68" ry="80" fill="var(--face-skin)" />
        {/* hair indication */}
        <path
          d="M52 92 Q 60 38 120 38 Q 180 38 188 92 Q 178 70 162 64 Q 156 50 140 50 Q 130 60 110 56 Q 92 56 82 64 Q 66 70 56 90 Z"
          fill="rgba(28, 27, 28, 0.6)"
        />
        {/* glasses bar */}
        <rect
          x="74"
          y="112"
          width="92"
          height="20"
          fill="var(--face-glasses)"
          rx="3"
        />
        {/* eyes */}
        <circle cx="98" cy="122" r="3" fill="var(--face-pupil)" />
        <circle cx="142" cy="122" r="3" fill="var(--face-pupil)" />
        {/* lips hint */}
        <path
          d="M104 158 Q 120 164 136 158"
          stroke="rgba(28, 27, 28, 0.35)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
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
      <div className={styles.canvas}>
        <FaceBlock />
        {children}
      </div>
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

/* ─── 01 · Pull Quote (refined) ───────────────── */
function C1({ mood }: { mood: Mood }) {
  return (
    <Section
      number="01"
      title="Pull Quote · refined"
      desc="The user's pick, tightened. Open quote anchors the column. Statement is the hero in italic serif. Mood word slips in as the 'currently' attribution."
    >
      <div className={`${styles.comp} ${styles.c1}`}>
        <span className={styles.c1Quote}>“</span>
        <p className={styles.c1Statement}>{STATEMENT}</p>
        <div className={styles.c1Attribution}>
          <span className={styles.c1Dash}>—</span>
          <span className={styles.c1Name}>Maz</span>
          <span className={styles.c1Pre}>, currently</span>
          <span className={styles.c1Word} style={MOOD_FONT[mood]}>
            {mood}.
          </span>
        </div>
      </div>
    </Section>
  )
}

/* ─── 02 · Standfirst ─────────────────────────── */
function C2({ mood }: { mood: Mood }) {
  return (
    <Section
      number="02"
      title="Standfirst"
      desc="Magazine standfirst. Tiny mono kicker, mood word at display scale, italic serif elaboration directly underneath. Tight hierarchy, fast read."
    >
      <div className={`${styles.comp} ${styles.c2}`}>
        <span className={styles.c2Kicker}>currently · sometimes I am</span>
        <h3 className={styles.c2Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <p className={styles.c2Standfirst}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 03 · Centered film-title ────────────────── */
function C3({ mood }: { mood: Mood }) {
  return (
    <Section
      number="03"
      title="Centered Title Card"
      desc="Cinematic title-card composition. Italic preamble, single-axis centred mood word, hairline rule, italic statement at the foot. Lots of breathing room."
    >
      <div className={`${styles.comp} ${styles.c3}`}>
        <span className={styles.c3Pre}>Sometimes I am</span>
        <h3 className={styles.c3Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <span className={styles.c3Rule} />
        <p className={styles.c3Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 04 · Bottom-anchored ────────────────────── */
function C4({ mood }: { mood: Mood }) {
  return (
    <Section
      number="04"
      title="Bottom-Anchored"
      desc="The right column reads top-to-bottom. A small mono kicker high up, then deep negative space, then the mood word and statement compress at the foot."
    >
      <div className={`${styles.comp} ${styles.c4}`}>
        <span className={styles.c4Top}>№ 04 — Sometimes I am</span>
        <span className={styles.c4Pre}>Sometimes I am</span>
        <h3 className={styles.c4Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <p className={styles.c4Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 05 · Top-anchored with rule ─────────────── */
function C5({ mood }: { mood: Mood }) {
  return (
    <Section
      number="05"
      title="Top-Anchored with Rule"
      desc="Classic top-heavy editorial. Tracked all-caps preamble, hairline rule, mood word at display scale, statement closes underneath. Stable axis, restrained."
    >
      <div className={`${styles.comp} ${styles.c5}`}>
        <span className={styles.c5Pre}>Sometimes I am</span>
        <span className={styles.c5Rule} />
        <h3 className={styles.c5Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <p className={styles.c5Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 06 · Sidebar masthead ───────────────────── */
function C6({ mood }: { mood: Mood }) {
  return (
    <Section
      number="06"
      title="Sidebar Masthead"
      desc="Vertical SOMETIMES I AM up the inner edge of the column, divider rule, mood word + italic statement fill the body. Composition rhymes with the face's vertical bust."
    >
      <div className={`${styles.comp} ${styles.c6}`}>
        <div className={styles.c6Sidebar}>
          <span className={styles.c6SidebarText}>Sometimes I am</span>
        </div>
        <div className={styles.c6Body}>
          <h3 className={styles.c6Word} style={MOOD_FONT[mood]}>
            {mood}.
          </h3>
          <p className={styles.c6Statement}>{STATEMENT}</p>
        </div>
      </div>
    </Section>
  )
}

/* ─── 07 · Vertical concentric stack ──────────── */
function C7({ mood }: { mood: Mood }) {
  return (
    <Section
      number="07"
      title="Concentric Stack"
      desc="Three-tier vertical stack. SOMETIMES upright, I AM italic indented inward, the mood word breaking out left, statement closing on a serif. Each line earned."
    >
      <div className={`${styles.comp} ${styles.c7}`}>
        <span className={styles.c7Sometimes}>Sometimes</span>
        <span className={styles.c7IAm}>I am</span>
        <h3 className={styles.c7Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <p className={styles.c7Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 08 · Statement-led ──────────────────────── */
function C8({ mood }: { mood: Mood }) {
  return (
    <Section
      number="08"
      title="Statement-Led"
      desc="Hierarchy inverted. The statement IS the headline in italic serif. The mood word shrinks to a small italic 'today' line above. Confident, less is more."
    >
      <div className={`${styles.comp} ${styles.c8}`}>
        <div className={styles.c8Today}>
          today —
          <span className={styles.c8TodayWord} style={MOOD_FONT[mood]}>
            {mood}.
          </span>
        </div>
        <p className={styles.c8Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── 09 · Diptych ────────────────────────────── */
function C9({ mood }: { mood: Mood }) {
  return (
    <Section
      number="09"
      title="Diptych"
      desc="The right column splits horizontally. Mood word fills the upper half (loud), italic-serif statement fills the lower half (quiet). One hairline divides them."
    >
      <div className={`${styles.comp} ${styles.c9}`}>
        <div className={styles.c9Top}>
          <h3 className={styles.c9Word} style={MOOD_FONT[mood]}>
            {mood}.
          </h3>
        </div>
        <div className={styles.c9Bottom}>
          <span className={styles.c9SubKicker}>sometimes I am · today</span>
          <p className={styles.c9Statement}>{STATEMENT}</p>
        </div>
      </div>
    </Section>
  )
}

/* ─── 10 · Annotation ─────────────────────────── */
function C10({ mood }: { mood: Mood }) {
  return (
    <Section
      number="10"
      title="Annotation"
      desc="Mood word lands first, then a hand-lettered annotation labels it (↗ today's mood). Italic-serif statement closes underneath the rule. Personal, marginal."
    >
      <div className={`${styles.comp} ${styles.c10}`}>
        <h3 className={styles.c10Word} style={MOOD_FONT[mood]}>
          {mood}.
        </h3>
        <span className={styles.c10Annotation}>
          <span className={styles.c10Arrow}>↖</span>
          today&rsquo;s mood
        </span>
        <p className={styles.c10Statement}>{STATEMENT}</p>
      </div>
    </Section>
  )
}

/* ─── Root ────────────────────────────────────── */
export default function WithFaceExplorer() {
  const [mood, setMood] = useState<Mood>('happy')

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span className={styles.kicker}>
          hero lockup · with face · 10 contextual variations
        </span>
        <h1 className={styles.title}>
          Type <em>beside</em> the face
        </h1>
        <p className={styles.intro}>
          Each canvas mirrors the real hero proportions — abstract face block on
          the left, composition on the right, single warm cream background.
          Variation lives in composition, hierarchy, and breathing room.
          Mood-font follows mood. Editorial throughout. Pick your direction.
        </p>
      </header>

      <MoodBar mood={mood} onChange={setMood} />

      <C1 mood={mood} />
      <C2 mood={mood} />
      <C3 mood={mood} />
      <C4 mood={mood} />
      <C5 mood={mood} />
      <C6 mood={mood} />
      <C7 mood={mood} />
      <C8 mood={mood} />
      <C9 mood={mood} />
      <C10 mood={mood} />

      <p className={styles.footerNote}>
        Editorial set · with face · pick a number · we&rsquo;ll port it to home
      </p>
    </main>
  )
}
