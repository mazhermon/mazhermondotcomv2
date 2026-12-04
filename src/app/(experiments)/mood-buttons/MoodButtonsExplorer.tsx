'use client'

import { useState, type ReactNode } from 'react'
import styles from './MoodButtonsExplorer.module.css'

type Mood = 'happy' | 'sad' | 'grumpy' | 'thinking'
const MOODS: Mood[] = ['happy', 'sad', 'grumpy', 'thinking']

interface ButtonShellProps {
  mood: Mood
  active: Mood
  onSelect: (m: Mood) => void
  className?: string
  children: ReactNode
}

function MoodButton({
  mood,
  active,
  onSelect,
  className,
  children,
}: ButtonShellProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(mood)}
      aria-pressed={mood === active}
      aria-label={mood}
      className={className}
    >
      {children}
    </button>
  )
}

interface SectionProps {
  number: string
  title: string
  tag?: string
  desc: string
  children: ReactNode
}

function Section({ number, title, tag, desc, children }: SectionProps) {
  return (
    <section className={styles.section}>
      <header className={styles.sectionHead}>
        <span className={styles.sectionNumber}>{number}.</span>
        <div className={styles.sectionMeta}>
          <h2 className={styles.sectionTitle}>
            {title}
            {tag && <span className={styles.sectionTag}>{tag}</span>}
          </h2>
          <p className={styles.sectionDesc}>{desc}</p>
        </div>
      </header>
      {children}
    </section>
  )
}

/* ═══════════ #02 · Type Specimens · V1 ═══════════ */
function D2_V1({
  active,
  onSelect,
}: {
  active: Mood
  onSelect: (m: Mood) => void
}) {
  const treatments: Record<Mood, { label: string; cls: string }> = {
    happy: { label: '№ 01 — script', cls: styles.d2Happy },
    sad: { label: '№ 02 — thin serif', cls: styles.d2Sad },
    grumpy: { label: '№ 03 — display', cls: styles.d2Grumpy },
    thinking: { label: '№ 04 — italic serif', cls: styles.d2Thinking },
  }

  return (
    <Section
      number="02"
      title="Type Specimens"
      tag="v1 — original"
      desc="Each mood gets its own face, treated like a museum card. Uniform paper, four typefaces, the word does the work."
    >
      <div className={styles.row}>
        {MOODS.map((m) => (
          <MoodButton
            key={m}
            mood={m}
            active={active}
            onSelect={onSelect}
            className={styles.d2Btn}
          >
            <span className={styles.d2Label}>{treatments[m].label}</span>
            <span className={`${styles.d2Word} ${treatments[m].cls}`}>{m}</span>
            <span className={styles.d2Bar} aria-hidden="true" />
          </MoodButton>
        ))}
      </div>
    </Section>
  )
}

/* ═══════════ #02b · Type Specimens · V2 ═══════════ */
function D2_V2({
  active,
  onSelect,
}: {
  active: Mood
  onSelect: (m: Mood) => void
}) {
  const treatments: Record<
    Mood,
    {
      cardCls: string
      wordCls: string
      serial: string
      typeface: string
      year: string
      adjective: string
      mark: string
    }
  > = {
    happy: {
      cardCls: styles.d2v2Happy,
      wordCls: styles.d2Happy,
      serial: '№ 0001',
      typeface: 'Pacifico',
      year: 'released 2011',
      adjective: 'giddy · light-footed',
      mark: '✿',
    },
    sad: {
      cardCls: styles.d2v2Sad,
      wordCls: styles.d2Sad,
      serial: '№ 0002',
      typeface: 'Cormorant Garamond',
      year: 'released 2014',
      adjective: 'drained · slow-bled',
      mark: '◌',
    },
    grumpy: {
      cardCls: styles.d2v2Grumpy,
      wordCls: styles.d2Grumpy,
      serial: '№ 0003',
      typeface: 'Frijole',
      year: 'released 2011',
      adjective: 'clenched · short-fused',
      mark: '▣',
    },
    thinking: {
      cardCls: styles.d2v2Thinking,
      wordCls: styles.d2Thinking,
      serial: '№ 0004',
      typeface: 'Playfair Display',
      year: 'released 2017',
      adjective: 'adrift · half-formed',
      mark: '⁂',
    },
  }

  return (
    <Section
      number="02b"
      title="Type Specimens"
      tag="v2 — foundry catalogue"
      desc="Same typographic logic, more intentional framing. Per-mood paper tones, real specimen metadata, watermark behind the word, and a stronger active state with shadow + accent rule."
    >
      <div className={styles.d2v2Row}>
        {MOODS.map((m) => {
          const t = treatments[m]
          return (
            <MoodButton
              key={m}
              mood={m}
              active={active}
              onSelect={onSelect}
              className={`${styles.d2v2Card} ${t.cardCls}`}
            >
              <div className={styles.d2v2Top}>
                <span>{t.mark} specimen</span>
                <span className={styles.d2v2Serial}>{t.serial}</span>
              </div>
              <span className={`${styles.d2v2Word} ${t.wordCls}`}>{m}</span>
              <div className={styles.d2v2Meta}>
                <div className={styles.d2v2MetaRow}>
                  <span className={styles.d2v2MetaKey}>face</span>
                  <span className={styles.d2v2MetaValue}>{t.typeface}</span>
                </div>
                <div className={styles.d2v2MetaRow}>
                  <span className={styles.d2v2MetaKey}>year</span>
                  <span className={styles.d2v2MetaValue}>{t.year}</span>
                </div>
                <div className={styles.d2v2MetaRow}>
                  <span className={styles.d2v2MetaKey}>mood</span>
                  <span className={styles.d2v2MetaValue}>{t.adjective}</span>
                </div>
              </div>
              <span className={styles.d2v2Watermark} aria-hidden="true">
                {m.charAt(0)}
              </span>
            </MoodButton>
          )
        })}
      </div>
    </Section>
  )
}

/* ═══════════ #06 · Letter as Object · V1 ═══════════ */
function D6_V1({
  active,
  onSelect,
}: {
  active: Mood
  onSelect: (m: Mood) => void
}) {
  const initial: Record<Mood, string> = {
    happy: 'h',
    sad: 's',
    grumpy: 'g',
    thinking: 't',
  }
  const rest: Record<Mood, string> = {
    happy: 'appy',
    sad: 'ad',
    grumpy: 'rumpy',
    thinking: 'hinking',
  }

  const decorations: Record<Mood, ReactNode> = {
    happy: (
      <svg
        viewBox="0 0 100 30"
        className={`${styles.d6Decor} ${styles.d6HappyDecor}`}
        aria-hidden="true"
      >
        <path
          d="M5 5 Q 50 30 95 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    ),
    sad: (
      <svg
        viewBox="0 0 30 50"
        className={`${styles.d6Decor} ${styles.d6SadDecor}`}
        aria-hidden="true"
      >
        <path d="M15 4 Q 4 28 15 46 Q 26 28 15 4 Z" fill="currentColor" />
      </svg>
    ),
    grumpy: (
      <svg
        viewBox="0 0 100 18"
        className={`${styles.d6Decor} ${styles.d6GrumpyDecor}`}
        aria-hidden="true"
      >
        <path
          d="M5 14 L 45 4 L 50 8 L 55 4 L 95 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
    thinking: (
      <svg
        viewBox="0 0 60 30"
        className={`${styles.d6Decor} ${styles.d6ThinkingDecor}`}
        aria-hidden="true"
        style={{ width: '1.2em' }}
      >
        <circle cx="10" cy="20" r="5" fill="currentColor" />
        <circle cx="30" cy="20" r="5" fill="currentColor" />
        <circle cx="50" cy="20" r="5" fill="currentColor" />
      </svg>
    ),
  }

  return (
    <Section
      number="06"
      title="Letter as Object"
      tag="v1 — original"
      desc="One oversized letter does the heavy lifting. Tiny tracked caps below, a small SVG mark sells the mood."
    >
      <div className={styles.d6Row}>
        {MOODS.map((m) => (
          <MoodButton
            key={m}
            mood={m}
            active={active}
            onSelect={onSelect}
            className={styles.d6Btn}
          >
            <span className={styles.d6Letter}>
              {initial[m]}
              {decorations[m]}
            </span>
            <span className={styles.d6Rest}>{rest[m]}</span>
          </MoodButton>
        ))}
      </div>
    </Section>
  )
}

/* ═══════════ #06b · Letter as Object · V2 ═══════════ */
function D6_V2({
  active,
  onSelect,
}: {
  active: Mood
  onSelect: (m: Mood) => void
}) {
  const initial: Record<Mood, string> = {
    happy: 'h',
    sad: 's',
    grumpy: 'g',
    thinking: 't',
  }
  const rest: Record<Mood, string> = {
    happy: 'appy',
    sad: 'ad',
    grumpy: 'rumpy',
    thinking: 'hinking',
  }

  const moodCardClass: Record<Mood, string> = {
    happy: styles.d6v2Happy,
    sad: styles.d6v2Sad,
    grumpy: styles.d6v2Grumpy,
    thinking: styles.d6v2Thinking,
  }

  const moodBtnClass: Record<Mood, string> = {
    happy: styles.d6v2HappyBtn,
    sad: styles.d6v2SadBtn,
    grumpy: styles.d6v2GrumpyBtn,
    thinking: styles.d6v2ThinkingBtn,
  }

  const decorations: Record<Mood, ReactNode> = {
    happy: (
      <svg
        viewBox="0 0 100 50"
        className={`${styles.d6v2Decor} ${styles.d6v2HappyDecor}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <path d="M8 12 Q 50 50 92 12" />
      </svg>
    ),
    sad: (
      <svg
        viewBox="0 0 30 60"
        className={`${styles.d6v2Decor} ${styles.d6v2SadDecor}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <path d="M15 4 C 4 28 4 44 15 56 C 26 44 26 28 15 4 Z" />
      </svg>
    ),
    grumpy: (
      <svg
        viewBox="0 0 100 30"
        className={`${styles.d6v2Decor} ${styles.d6v2GrumpyDecor}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M6 22 L 42 6" strokeWidth="6" />
        <path d="M58 6 L 94 22" strokeWidth="6" />
      </svg>
    ),
    thinking: (
      <svg
        viewBox="0 0 60 24"
        className={`${styles.d6v2Decor} ${styles.d6v2ThinkingDecor}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <circle cx="10" cy="12" r="5" />
        <circle cx="30" cy="12" r="5" />
        <circle cx="50" cy="12" r="5" />
      </svg>
    ),
  }

  return (
    <Section
      number="06b"
      title="Letter as Object"
      tag="v2 — illuminated drop-cap"
      desc="The word reads inline as a word — giant italic initial, the rest in small upright Cormorant beside it. Per-mood paper tones, illustrative decorations, and the active letter animates: happy bobs, sad slumps, grumpy shakes, thinking tilts."
    >
      <div className={styles.d6v2Row}>
        {MOODS.map((m) => (
          <MoodButton
            key={m}
            mood={m}
            active={active}
            onSelect={onSelect}
            className={`${styles.d6v2Btn} ${moodCardClass[m]} ${moodBtnClass[m]}`}
          >
            <span className={styles.d6v2Initial}>
              {initial[m]}
              {decorations[m]}
            </span>
            <span className={styles.d6v2Rest}>{rest[m]}</span>
          </MoodButton>
        ))}
      </div>
    </Section>
  )
}

/* ─── Root component ────────────────────────────── */
export default function MoodButtonsExplorer() {
  const [mood, setMood] = useState<Mood>('happy')

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.headerKicker}>iteration · round 2</span>
          <h1 className={styles.headerTitle}>
            Two finalists, two rounds. <em>Pick a winner.</em>
          </h1>
        </div>
        <div>
          <p className={styles.headerCopy}>
            We&rsquo;re iterating on <strong>Type Specimens</strong> and{' '}
            <strong>Letter as Object</strong>. Each shows v1 (the original) and
            v2 (the push). Click any mood to set it active everywhere — useful
            for comparing the same state across the four cards. Tell me what to
            keep, kill, or push further.
          </p>
          <div className={styles.activePill}>
            currently <strong>{mood}</strong>
          </div>
        </div>
      </header>

      <D2_V1 active={mood} onSelect={setMood} />
      <D2_V2 active={mood} onSelect={setMood} />
      <D6_V1 active={mood} onSelect={setMood} />
      <D6_V2 active={mood} onSelect={setMood} />

      <p className={styles.footerNote}>
        v1 vs v2 · iteration round 2 · pick a direction
      </p>
    </main>
  )
}
