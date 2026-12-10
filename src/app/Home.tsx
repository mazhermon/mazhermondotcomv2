'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import Image from 'next/image'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import MazFace from '@/components/face/MazFace'
import DustControls, {
  type DustSettings,
} from '@/components/shared/DustControls'
import SiteNav from '@/components/layout/SiteNav'
import LazyLifeFigure from '@/components/shared/LazyLifeFigure'
import {
  preloadDust,
  preloadDustCode,
} from '@/components/face-experiments/preload'
import { useAfterIdle } from '@/lib/use-after-idle'

/* Three.js / R3F scenes are code-split out of the entry bundle and loaded
 * only when actually shown (dust views are opt-in; the §01 LifeFigure waits
 * until it's scrolled near — see LazyLifeFigure). ssr:false because they're client-only WebGL canvases.
 * MazFace stays statically imported — it's lightweight SVG and the default
 * hero view, so it should render immediately for LCP. */
const FaceParticles2D = dynamic(
  () => import('@/components/face-experiments/FaceParticles2D'),
  { ssr: false },
)
import MusicEmbed from '@/components/music/MusicEmbed'
import { getSoundTheme } from '@/components/face/sound-themes'
import { MOOD_PRESETS } from '@/components/face/mood-presets'
import { MOOD_LABEL } from '@/components/face/moods'
import { useFaceAudio } from '@/components/face/use-face-audio'
import { useAudioGate, useSectionAudio } from '@/components/audio/AudioGate'
import type { Mood } from '@/lib/types'
import { drawingText } from '@/lib/drawing-text'
import { DESKTOP_DUST, dustForWidth } from '@/lib/dust-size'
import styles from './Home.module.css'

gsap.registerPlugin(useGSAP)

/* ── Canonical home — V3 Atelier ──────────────────────────────────
   Each section is one full viewport. The room moves through bone →
   stone → dark → paper. Sound only plays from the section currently
   in the viewport, and only when the master toggle in the nav is on. */

interface HomeProps {
  drawings?: string[]
}

type FaceView = 'sketch' | 'particles2d'

const MOOD_SCHEME: Record<Mood, number> = {
  happy: 7, // Ink Warm
  sad: 8, // Ink Cool
  grumpy: 9, // Ink Dark
  thinking: 10, // Ink Muted
}

/* "dotty" sits with the moods as a button and a word, but it's a way of
 * drawing the face (in dots), not one of the face's expressions. */
type MoodWordKey = Mood | 'dotty'
const MOOD_TEXT: Record<MoodWordKey, string> = { ...MOOD_LABEL, dotty: 'dotty' }

const MOODS: Mood[] = ['happy', 'sad', 'grumpy', 'thinking']

/* Weighted random initial mood + view. Server-render is deterministic
 * ('happy' / 'sketch'); these run only after hydration so SSR/CSR
 * markup matches. Happy and thinking get more weight than sad/grumpy
 * — they're the moods the page wants to greet you with. Dotty gets
 * the most weight among views; the sketch face still appears often
 * enough to anchor the design. */
const MOOD_WEIGHTS: Array<[Mood, number]> = [
  ['happy', 35],
  ['thinking', 35],
  ['sad', 15],
  ['grumpy', 15],
]

function weightedPick<T>(weights: Array<[T, number]>): T {
  const total = weights.reduce((sum, [, w]) => sum + w, 0)
  let r = Math.random() * total
  for (const [value, w] of weights) {
    r -= w
    if (r <= 0) return value
  }
  return weights[weights.length - 1][0]
}

/* ── Per-mood letter animations — same DM-Serif font, distinct
 *    motion + timing. Each animation fires playNote on every
 *    letter so the type re-animates with sound. ─────────────── */

type MoodAnim = (
  letters: HTMLElement[],
  playNote: (i: number, total?: number) => void,
) => void

/* Seconds between letters (and notes) per mood. Shared with handleMood so
 * the face's expression change can land on the phrase's final note. */
const MOOD_STRIDE: Record<MoodWordKey, number> = {
  dotty: 0.09,
  happy: 0.075, // bouncy rising fanfare
  sad: 0.18, // slow falling lament
  grumpy: 0.07,
  thinking: 0.075,
}

/** ms from the start of a mood's phrase to its last (resolving) note. */
function phraseEndMs(mood: Mood): number {
  return (MOOD_TEXT[mood].length - 1) * MOOD_STRIDE[mood] * 1000
}

const MOOD_ANIMS: Record<MoodWordKey, MoodAnim> = {
  // Letters gather in from scattered dots, like the face.
  dotty: (letters, playNote) => {
    const tl = gsap.timeline()
    const stride = MOOD_STRIDE.dotty
    letters.forEach((letter, i) => {
      const t = i * stride
      tl.call(() => playNote(i, letters.length), [], t)
      tl.fromTo(
        letter,
        {
          x: (i % 2 ? 1 : -1) * (18 + i * 6),
          y: (i % 3) * 14 - 14,
          scale: 0.2,
          opacity: 0,
        },
        { x: 0, y: 0, scale: 1, opacity: 1, ease: 'power3.out', duration: 0.6 },
        t,
      )
    })
  },
  // Happy/grumpy/thinking finish in ~1.5s; sad is deliberately slower.
  // Strides scale inverse-ish with letter count so "considering" doesn't drag.
  happy: (letters, playNote) => {
    const tl = gsap.timeline()
    const stride = MOOD_STRIDE.happy
    letters.forEach((letter, i) => {
      const t = i * stride
      tl.call(() => playNote(i, letters.length), [], t)
      tl.fromTo(
        letter,
        { y: 22, rotate: -10, scale: 0.86, opacity: 0 },
        {
          y: 0,
          rotate: 0,
          scale: 1,
          opacity: 1,
          ease: 'back.out(2.4)',
          duration: 0.45,
        },
        t,
      )
    })
  },
  sad: (letters, playNote) => {
    const tl = gsap.timeline()
    const stride = MOOD_STRIDE.sad
    letters.forEach((letter, i) => {
      const t = i * stride
      tl.call(() => playNote(i, letters.length), [], t)
      tl.fromTo(
        letter,
        { y: -22, opacity: 0 },
        { y: 0, opacity: 1, ease: 'power3.out', duration: 1 },
        t,
      )
    })
  },
  grumpy: (letters, playNote) => {
    gsap.set(letters, { y: -28, opacity: 0, scaleY: 1.1, scaleX: 0.95 })
    const tl = gsap.timeline()
    const stride = MOOD_STRIDE.grumpy
    letters.forEach((letter, i) => {
      const t = i * stride
      tl.call(() => playNote(i, letters.length), [], t)
      tl.to(letter, { y: 0, opacity: 1, duration: 0.09, ease: 'power4.in' }, t)
      tl.to(
        letter,
        { scaleY: 0.8, scaleX: 1.14, duration: 0.05, ease: 'power1.out' },
        t + 0.09,
      )
      tl.to(
        letter,
        { scaleY: 1, scaleX: 1, duration: 0.16, ease: 'back.out(2.6)' },
        t + 0.13,
      )
    })
  },
  thinking: (letters, playNote) => {
    const tl = gsap.timeline()
    const stride = MOOD_STRIDE.thinking
    letters.forEach((letter, i) => {
      const t = i * stride
      tl.call(() => playNote(i, letters.length), [], t)
      tl.fromTo(
        letter,
        { rotate: -12, x: -8, opacity: 0, filter: 'blur(4px)' },
        {
          rotate: 0,
          x: 0,
          opacity: 1,
          filter: 'blur(0px)',
          ease: 'power3.inOut',
          duration: 0.7,
        },
        t,
      )
    })
  },
}

/* ── MoodWord — DM Serif italic, mood-specific motion + sound ──── */

function MoodWord({
  mood,
  settled,
  playNote,
}: {
  mood: MoodWordKey
  /** False until the initial (random) mood has been picked after hydration. */
  settled: boolean
  playNote: (i: number, total?: number) => void
}) {
  const wordRef = useRef<HTMLSpanElement>(null)
  const text = MOOD_TEXT[mood]
  // The first settled mood just appears (CSS fade) — the GSAP entrance runs
  // on the main thread, which is busiest right after load, so animating the
  // initial pick froze half-drawn for seconds. Only user changes animate.
  const shownRef = useRef(false)

  useGSAP(
    () => {
      if (!settled) return
      const letters =
        wordRef.current?.querySelectorAll<HTMLElement>('[data-letter]')
      if (!letters || letters.length === 0) return
      const first = !shownRef.current
      shownRef.current = true
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced || first) {
        gsap.set(letters, {
          x: 0,
          y: 0,
          rotate: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          filter: 'blur(0px)',
          clearProps: 'transform',
        })
        return
      }
      MOOD_ANIMS[mood](Array.from(letters), playNote)
    },
    { scope: wordRef, dependencies: [mood, settled] },
  )

  return (
    <p className={styles.moodWord} aria-live="polite">
      <span className={styles.moodWordEyebrow}>Currently feeling</span>
      <span
        ref={wordRef}
        className={styles.moodWordText}
        data-pending={!settled || undefined}
        role="img"
        aria-label={text}
      >
        {Array.from(text).map((char, i) => (
          <span
            key={`${mood}-${i}`}
            data-letter
            className={styles.moodLetter}
            aria-hidden="true"
          >
            {char}
          </span>
        ))}
        <span className={styles.moodFinal} aria-hidden="true">
          .
        </span>
      </span>
    </p>
  )
}

/* ── Mood + view controls ─────────────────────────────────────── */

interface ControlsProps {
  mood: Mood
  view: FaceView
  onMoodSelect: (m: Mood) => void
  onViewChange: (v: FaceView) => void
  /** Hover / focus on a view button — start loading it early. */
  onViewIntent?: (v: FaceView) => void
  /** Pointer or focus anywhere in the controls — the visitor is engaging. */
  onEngage?: () => void
}

function MoodAndViewControls({
  mood,
  view,
  onMoodSelect,
  onViewChange,
  onViewIntent,
  onEngage,
}: ControlsProps) {
  return (
    <div
      className={styles.controlGroup}
      onPointerEnter={onEngage}
      onFocus={onEngage}
    >
      <div
        className={styles.moodControls}
        role="radiogroup"
        aria-label="Select mood"
      >
        {MOODS.map((m) => {
          const active = view === 'sketch' && m === mood
          return (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={active}
              className={styles.moodButton}
              data-active={active || undefined}
              onClick={() => {
                onViewChange('sketch')
                onMoodSelect(m)
              }}
            >
              <span className={styles.moodButtonDot} aria-hidden="true" />
              <span className={styles.moodButtonText}>{MOOD_LABEL[m]}</span>
            </button>
          )
        })}
        <button
          type="button"
          role="radio"
          aria-checked={view === 'particles2d'}
          className={styles.moodButton}
          data-active={view === 'particles2d' || undefined}
          onClick={() => onViewChange('particles2d')}
          onPointerEnter={() => onViewIntent?.('particles2d')}
          onFocus={() => onViewIntent?.('particles2d')}
        >
          <span className={styles.moodButtonDot} aria-hidden="true" />
          <span className={styles.moodButtonText}>dotty</span>
        </button>
      </div>
    </div>
  )
}

/* ── FaceLoader — shown in the face frame while a dust view loads ──
 * A 5×5 pixel grid pulsing outward from
 * the centre, like dust gathering. Fades in after a short beat so an
 * already-preloaded view never flashes it. */

const LOADER_CELLS = Array.from({ length: 25 }, (_, i) => {
  const x = (i % 5) - 2
  const y = Math.floor(i / 5) - 2
  return Math.max(Math.abs(x), Math.abs(y)) // ring 0 (centre) … 2 (edge)
})

function FaceLoader({ label }: { label: string }) {
  return (
    <div className={styles.faceLoader} role="status">
      <span className={styles.loaderGrid} aria-hidden="true">
        {LOADER_CELLS.map((ring, i) => (
          <span
            key={i}
            className={styles.loaderCell}
            style={{ animationDelay: `${ring * 0.14}s` }}
          />
        ))}
      </span>
      <span className={styles.loaderLabel}>Loading {label}…</span>
    </div>
  )
}

/* ── Page ─────────────────────────────────────────────────────── */

export default function Home({ drawings = [] }: HomeProps) {
  const heroRef = useRef<HTMLElement>(null)
  const musicRef = useRef<HTMLElement>(null)
  const [mood, setMood] = useState<Mood>('happy')
  // faceMood lags behind mood by the palette-pop duration so the expression
  // change happens *after* the colour ripple settles instead of being lost
  // underneath it.
  const [faceMood, setFaceMood] = useState<Mood>('happy')
  const [view, setView] = useState<FaceView>('sketch')
  // Which dust view has drawn its first frame — drives the loader overlay.
  const [readyView, setReadyView] = useState<FaceView | null>(null)
  const markDustReady = useCallback((v: FaceView) => setReadyView(v), [])
  const onDotty2DReady = useCallback(
    () => markDustReady('particles2d'),
    [markDustReady],
  )

  // Warm dotty ahead of the click:
  //  · page idle → its small code chunk only;
  //  · visitor engages with the hero controls → the face raster too
  //    (0.1–1s of main thread on slow devices, so never on every visit).
  // Skipped on Data Saver; hover / focus on the dotty button always preloads.
  const pageIdle = useAfterIdle()
  const saveData = () =>
    !!(navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData
  useEffect(() => {
    if (pageIdle && !saveData()) void preloadDustCode('particles2d')
  }, [pageIdle])

  const handleControlsEngaged = useCallback(() => {
    if (!saveData()) void preloadDust('particles2d')
  }, [])

  const handleViewIntent = useCallback((v: FaceView) => {
    if (v !== 'sketch') void preloadDust(v)
  }, [])
  const moodTimerRef = useRef<number | null>(null)
  const faceFrameRef = useRef<HTMLDivElement>(null)
  const [dust2D, setDust2D] = useState<DustSettings>(DESKTOP_DUST)
  const colourIndex = MOOD_SCHEME[mood]
  // Sound follows the mood you picked (`mood`), not the delayed face
  // expression (`faceMood`) — the mood word plays its phrase immediately,
  // so keying off faceMood made it sound in the previous mood.
  const soundIndex = MOOD_PRESETS[mood].soundIndex
  const { playNote, unlock } = useFaceAudio(getSoundTheme(soundIndex), mood)

  // Register audio sections + check gate state.
  useSectionAudio('hero', heroRef)
  useSectionAudio('music', musicRef)
  const gate = useAudioGate()

  // iOS only starts audio inside a tap, so wake it on any touch in the hero
  // (the mood word's notes come a tick later, from its animation).
  const unlockHeroAudio = useCallback(() => {
    if (gate.canPlay('hero')) unlock()
  }, [gate, unlock])

  // Gated play — face hover / mood word only sounds in hero + when on.
  const gatedPlayNote = useCallback(
    (i: number, total?: number) => {
      if (!gate.canPlay('hero')) return
      playNote(i, total)
    },
    [gate, playNote],
  )

  /* Short arpeggio cue when switching between sketch / dotty.
   * Ascending into dust modes, descending back. Uses the mood's current
   * sound theme so the cue feels integrated rather than tacked on. */
  const handleViewChange = useCallback(
    (next: FaceView) => {
      if (next === view) return
      setReadyView(null)
      if (next === 'particles2d' && faceFrameRef.current) {
        // Fewer, smaller dots on a small face, so it looks the same.
        setDust2D(
          dustForWidth(faceFrameRef.current.getBoundingClientRect().width),
        )
      }
      setView(next)
      if (!gate.canPlay('hero')) return
      const cue = next === 'particles2d' ? [0, 2, 4] : [4, 2, 0]
      cue.forEach((n, i) => {
        window.setTimeout(() => playNote(n), i * 70)
      })
    },
    [view, gate, playNote],
  )

  const handleMood = useCallback((next: Mood) => {
    setMood(next) // updates word + colourIndex immediately
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current)
    // The mood word plays its phrase from the click; the face changes
    // expression halfway through it (landing it on the final note felt
    // too slow) — happy ≈150ms, sad ≈540ms.
    moodTimerRef.current = window.setTimeout(
      () => {
        setFaceMood(next)
      },
      phraseEndMs(next) / 2,
    )
  }, [])

  useEffect(() => {
    return () => {
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current)
    }
  }, [])

  /* Weighted-random initial mood + view, run once on mount after
   * hydration so SSR markup matches. Sets mood AND faceMood together so
   * we don't fire the expression-change ping just for the load pick. */
  /* View stays 'sketch' by default — Three.js only loads when the user
   * explicitly switches to dotty, keeping the initial bundle lighter. */
  const randomisedRef = useRef(false)
  const [moodSettled, setMoodSettled] = useState(false)
  useEffect(() => {
    if (randomisedRef.current) return
    randomisedRef.current = true
    const m = weightedPick(MOOD_WEIGHTS)
    setMood(m)
    setFaceMood(m)
    setMoodSettled(true)
  }, [])

  const featuredDrawing = drawings[0]
  // The code figure can take the whole page width; off by default.
  const [codeWide, setCodeWide] = useState(false)

  return (
    <div className={styles.shell}>
      <SiteNav />

      <main id="main">
        {/* ── HERO — face left, name + mood right, mood-tinted bone ── */}
        <section
          ref={heroRef}
          className={styles.hero}
          data-mood={mood}
          onPointerDown={unlockHeroAudio}
          aria-label="Maz Hermon — hero"
        >
          {/* Grid areas put these side by side on wide screens (face left,
              words right) and stack them on phones as name → face → moods
              → about, so the mood buttons sit just under the face. */}
          <div className={styles.heroIntro}>
            <h1 className={styles.heroTitle}>
              Maz Hermon, <br />
              <span className={styles.heroTitleSub}>at home.</span>
            </h1>
          </div>

          <div className={styles.heroStage}>
            <div className={styles.faceWrap}>
              <div
                ref={faceFrameRef}
                className={styles.faceFrame}
                data-view={view}
                key={view}
              >
                {view === 'sketch' && (
                  <MazFace
                    heroRef={heroRef}
                    mood={faceMood}
                    colourIndex={colourIndex}
                    onMoodChange={handleMood}
                    playNote={gatedPlayNote}
                  />
                )}
                {view === 'particles2d' && (
                  <div
                    className={styles.dustLift}
                    data-ready={readyView === view || undefined}
                  >
                    <FaceParticles2D
                      count={dust2D.count}
                      radius={dust2D.radius}
                      onReady={onDotty2DReady}
                    />
                  </div>
                )}
                {view !== 'sketch' && readyView !== view && (
                  <FaceLoader label="dotty" />
                )}
              </div>
              {/* Dot count and size, laid over the face's corner so they read
                  as part of it. Only in the dotty mood. */}
              {view === 'particles2d' && (
                <div className={styles.dustOverlay}>
                  <DustControls
                    threeD={false}
                    value={dust2D}
                    onChange={setDust2D}
                  />
                </div>
              )}
            </div>
          </div>

          <div className={styles.heroControls}>
            <MoodWord
              mood={view === 'particles2d' ? 'dotty' : mood}
              settled={moodSettled}
              playNote={gatedPlayNote}
            />

            <MoodAndViewControls
              mood={mood}
              view={view}
              onMoodSelect={handleMood}
              onViewChange={handleViewChange}
              onViewIntent={handleViewIntent}
              onEngage={handleControlsEngaged}
            />
          </div>

          <div className={styles.heroMore}>
            <p className={styles.heroNote}>
              Web developer by day, music maker by night, dad all the time. This
              is where everything I make lives. Some of it&apos;s better with{' '}
              <strong>SOUND</strong> on.
            </p>

            <dl className={styles.heroMeta}>
              <div>
                <dt>LIVES</dt>
                <dd>Wellington, NZ</dd>
              </div>
              <div>
                <dt>PRACTICE</dt>
                <dd>Code · Music · Kids&apos;&nbsp;maths · Drawing</dd>
              </div>
              <div>
                <dt>DAY JOB</dt>
                <dd>Front-end · Atlassian</dd>
              </div>
              <div>
                <dt>FOLIO</dt>
                <dd>04 chapters</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* ── § I — Code (stone surface) ───────────────────────── */}
        <section
          className={styles.gallery}
          data-tone="stone"
          data-wide={codeWide || undefined}
          style={{ '--accent': '#C25A1A' } as React.CSSProperties}
        >
          <div className={styles.galleryStage}>
            <span
              className={styles.galleryNum}
              data-num="01"
              aria-hidden="true"
            />
            <div className={styles.codeFigure}>
              {/* Remount at the new size: the WebGL scene doesn't redraw
                  cleanly when its frame changes shape mid-run. */}
              <LazyLifeFigure
                key={codeWide ? 'wide' : 'square'}
                showZoom
                initialDotCount={codeWide ? 48 : 32}
              />
            </div>
            <div className={styles.codeFigureBar}>
              <p className={styles.codeFigureHint}>
                Catch a dot and click it, if you can.
              </p>
              <button
                type="button"
                className={styles.codeFigureWide}
                aria-pressed={codeWide}
                onClick={() => setCodeWide((w) => !w)}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  {codeWide ? (
                    <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" />
                  ) : (
                    <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />
                  )}
                </svg>
                Full width
              </button>
            </div>
          </div>
          <aside className={styles.galleryLabel}>
            <p className={styles.galleryEyebrow}>§ 01 · CODE</p>
            <h2 className={styles.galleryTitle}>A Generative Grid.</h2>
            <p className={styles.galleryMedium}>
              WebGL · Three.js · live · 2026
            </p>
            <p className={styles.galleryNote}>
              Dots that merge, shatter, and play a note every time they collide.
              A nod to Kusama and Conway.
            </p>
            <Link href="/code" className={styles.galleryLink}>
              See my code projects
              <span className={styles.linkArrow}>&rarr;</span>
            </Link>
          </aside>
        </section>

        {/* ── § II — Music (dark surface, single chapter) ─────── */}
        <section
          ref={musicRef}
          className={styles.gallery}
          data-tone="dark"
          style={{ '--accent': '#FFC34A' } as React.CSSProperties}
        >
          <div className={styles.galleryStage}>
            <span
              className={styles.galleryNum}
              data-num="02"
              aria-hidden="true"
            />
            <article className={styles.releasePlate}>
              <p className={styles.releaseAlias}>9CUPS · UKG · 2026</p>
              {/* Styled as a display title but not a heading: the section's
                semantic h2 is "Five aliases…" in the aside, so this stays a
                <p> to keep the heading outline valid (h1 → h2 → h2 → h2). */}
              <p className={styles.releaseTitle}>
                Catching <br />a Feeling.
              </p>
              <p className={styles.releaseMedium}>
                Single · 138&nbsp;bpm · 2026
              </p>
              <div className={styles.releaseEmbed}>
                {/* Loaded a screen ahead (about when the hero scrolls away),
                    so the SoundCloud player is ready and one tap plays.
                    Waiting for a tap meant a second tap on phones, where
                    autoplay is blocked. */}
                <MusicEmbed
                  alias="9cups"
                  title="Catching a Feeling"
                  soundcloudUrl="https://soundcloud.com/dj9cups/catching-a-feeling"
                  big
                  loadAhead="100% 0px"
                  facade="player"
                />
              </div>
            </article>
          </div>
          <aside className={styles.galleryLabel}>
            <p className={styles.galleryEyebrow}>§ 02 · MUSIC</p>
            <h2 className={styles.galleryTitle}>
              Five aliases, several records.
            </h2>
            <p className={styles.galleryMedium}>
              Featured: 9cups &middot; Wellington house &amp; UKG
            </p>
            <p className={styles.galleryNote}>
              <strong>9cups</strong> is where my house and UKG lives now. Before
              that: shed beats as <strong>Mazroy</strong>, a Wellington band (
              <strong>Roy&nbsp;G &amp; the BIVinators</strong>,
              2007&ndash;2012), quiet folk songs as{' '}
              <strong>Felix Fielding</strong>, and live-synth jams with Tim
              Gittos as <strong>Western Dip</strong>.
            </p>
            <Link href="/music" className={styles.galleryLink}>
              See all music projects
              <span className={styles.linkArrow}>&rarr;</span>
            </Link>
          </aside>
        </section>

        {/* ── § III — Mazmatics (bone surface) ────────────────── */}
        <section
          className={styles.gallery}
          data-tone="bone"
          style={{ '--accent': '#6B4FBB' } as React.CSSProperties}
        >
          <div className={styles.galleryStage}>
            <span
              className={styles.galleryNum}
              data-num="03"
              aria-hidden="true"
            />
            <figure className={styles.bookStage}>
              <div className={styles.bookPile}>
                <Image
                  src="/img/mazmatics/mazmatics-book-inside.webp"
                  alt="Kids working through the Lindy's Quest map page inside the Mazmatics book, pencils on the table"
                  width={1200}
                  height={1200}
                  sizes="(max-width: 720px) 70vw, 380px"
                  className={styles.bookInside}
                />
                <Image
                  src="/img/mazmatics/mazmatics-fun-math-for-kids-vol-1-cover.webp"
                  alt="Cover of Fun Math 4 Kids with Mazmatics, Volume 1: Good Foundations, a yellow cover covered in drawn characters"
                  width={900}
                  height={1350}
                  sizes="(max-width: 720px) 52vw, 300px"
                  className={styles.bookCover}
                />
              </div>
              <figcaption className={styles.bookLinks}>
                <a
                  href="https://mazmatics.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.releaseInlineLink}
                >
                  mazmatics.com {'↗'}
                </a>
                <a
                  href="https://nzstats.mazmatics.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.releaseInlineLink}
                >
                  nzstats.mazmatics.com {'↗'}
                </a>
              </figcaption>
            </figure>
          </div>
          <aside className={styles.galleryLabel}>
            <p className={styles.galleryEyebrow}>§ 03 · MAZMATICS</p>
            <h2 className={styles.galleryTitle}>Past the wobble.</h2>
            <p className={styles.galleryMedium}>
              Book · mazmatics.com · out now
            </p>
            <p className={styles.galleryNote}>
              A story-led, drawing-heavy maths book for kids aged 7&ndash;10+. I
              made it with my own kids, as practice between lessons, to help
              kids get along better with maths.
            </p>
            <Link href="/mazmatics" className={styles.galleryLink}>
              Open the project
              <span className={styles.linkArrow}>&rarr;</span>
            </Link>
          </aside>
        </section>

        {/* ── § IV — Drawing (paper) ───────────────────────────── */}
        <section
          className={`${styles.gallery} ${styles.galleryFlip}`}
          data-tone="paper"
          style={{ '--accent': '#B82A1E' } as React.CSSProperties}
        >
          <div className={styles.galleryStage}>
            <span
              className={styles.galleryNum}
              data-num="04"
              aria-hidden="true"
            />
            {featuredDrawing ? (
              <figure className={styles.paperFrame}>
                <Image
                  src={featuredDrawing}
                  alt={drawingText(featuredDrawing).alt}
                  width={1400}
                  height={1400}
                  preload
                  className={styles.paperImage}
                  sizes="(min-width: 880px) 56vmin, 88vw"
                />
              </figure>
            ) : (
              <div className={styles.paperFrame} aria-hidden="true">
                <span className={styles.paperEmpty}>
                  drop drawings into{' '}
                  <code>/public/img/drawing-table/large/</code>
                </span>
              </div>
            )}
          </div>
          <aside className={styles.galleryLabel}>
            <p className={styles.galleryEyebrow}>§ 04 · DRAWING</p>
            <h2 className={styles.galleryTitle}>Loose Sheets.</h2>
            <p className={styles.galleryMedium}>Pen · paper · ongoing</p>
            <p className={styles.galleryNote}>
              Fantasy characters and imaginary creatures, drawn for fun.
              I&apos;ve drawn since I was a kid, and it&apos;s how Mazmatics
              started.
            </p>
            <Link href="/drawing" className={styles.galleryLink}>
              Open the sketchbook
              <span className={styles.linkArrow}>&rarr;</span>
            </Link>
          </aside>
        </section>
      </main>

      {/* ── Foot ─────────────────────────────────────────────── */}
      <footer className={styles.foot}>
        <p>MAZ HERMON</p>
        <p>WELLINGTON · 2026</p>
        <p className={styles.footFin}>· FIN ·</p>
      </footer>
    </div>
  )
}
