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
const FaceParticles3D = dynamic(
  () => import('@/components/face-experiments/FaceParticles3D'),
  { ssr: false },
)
import MusicEmbed from '@/components/music/MusicEmbed'
import { getSoundTheme } from '@/components/face/sound-themes'
import { MOOD_PRESETS } from '@/components/face/mood-presets'
import { useFaceAudio } from '@/components/face/use-face-audio'
import { useAudioGate, useSectionAudio } from '@/components/audio/AudioGate'
import type { Mood } from '@/lib/types'
import styles from './Home.module.css'

gsap.registerPlugin(useGSAP)

/* ── Canonical home — V3 Atelier ──────────────────────────────────
   Each section is one full viewport. The room moves through bone →
   stone → dark → paper. Sound only plays from the section currently
   in the viewport, and only when the master toggle in the nav is on. */

interface HomeProps {
  drawings?: string[]
}

type FaceView = 'sketch' | 'particles2d' | 'particles3d'

const MOOD_SCHEME: Record<Mood, number> = {
  happy: 7, // Ink Warm
  sad: 8, // Ink Cool
  grumpy: 9, // Ink Dark
  thinking: 10, // Ink Muted
}

const MOOD_TEXT: Record<Mood, string> = {
  happy: 'happy',
  sad: 'pensive',
  grumpy: 'critical',
  thinking: 'considering',
}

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
const MOOD_STRIDE: Record<Mood, number> = {
  happy: 0.075, // bouncy rising fanfare
  sad: 0.18, // slow falling lament
  grumpy: 0.07,
  thinking: 0.075,
}

/** ms from the start of a mood's phrase to its last (resolving) note. */
function phraseEndMs(mood: Mood): number {
  return (MOOD_TEXT[mood].length - 1) * MOOD_STRIDE[mood] * 1000
}

const MOOD_ANIMS: Record<Mood, MoodAnim> = {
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
  playNote,
}: {
  mood: Mood
  playNote: (i: number, total?: number) => void
}) {
  const wordRef = useRef<HTMLSpanElement>(null)
  const text = MOOD_TEXT[mood]

  useGSAP(
    () => {
      const letters = wordRef.current?.querySelectorAll<HTMLElement>(
        '[data-letter]',
      )
      if (!letters || letters.length === 0) return
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced) {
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
    { scope: wordRef, dependencies: [mood] },
  )

  return (
    <p className={styles.moodWord} aria-live="polite">
      <span className={styles.moodWordEyebrow}>FEELING</span>
      <span
        ref={wordRef}
        className={styles.moodWordText}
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
              <span className={styles.moodButtonText}>{m}</span>
            </button>
          )
        })}
      </div>

      <div
        className={styles.viewControls}
        role="radiogroup"
        aria-label="Face render mode"
      >
        {([
          ['particles2d', 'dotty'],
          ['particles3d', 'spacey'],
        ] as const).map(([v, label]) => {
          const active = view === v
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={active}
              className={styles.moodButton}
              data-active={active || undefined}
              data-variant="view"
              onClick={() => onViewChange(v)}
              onPointerEnter={() => onViewIntent?.(v)}
              onFocus={() => onViewIntent?.(v)}
            >
              <span className={styles.moodButtonDot} aria-hidden="true" />
              <span className={styles.moodButtonText}>{label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ── FaceLoader — shown in the face frame while a dust view loads ──
 * A 5×5 pixel grid (same language as PixelStamp) pulsing outward from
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

/* ── PixelStamp — small monochrome pixel-art ornament ────────────
 *  Sparse texture replacing the splat decorations.                  */

interface PixelStampProps {
  pattern: readonly number[]
  color?: string
  cell?: number
}

function PixelStamp({ pattern, color = 'currentColor', cell = 6 }: PixelStampProps) {
  return (
    <span
      className={styles.pixelStamp}
      style={{
        gridTemplateColumns: `repeat(5, ${cell}px)`,
        gridTemplateRows: `repeat(5, ${cell}px)`,
      }}
      aria-hidden="true"
    >
      {pattern.map((on, i) => (
        <span
          key={i}
          className={styles.pixel}
          style={{
            background: on ? color : 'transparent',
            opacity: on === 2 ? 0.55 : on === 3 ? 0.25 : 1,
          }}
        />
      ))}
    </span>
  )
}

const STAMP_HERO = [3,2,1,2,3, 2,1,0,1,2, 1,0,1,0,1, 2,1,0,1,2, 3,2,1,2,3] as const
const STAMP_CODE = [0,0,1,0,0, 0,1,1,1,0, 1,1,1,1,1, 0,1,1,1,0, 0,0,1,0,0] as const
const STAMP_MUSIC = [1,0,1,0,1, 0,2,1,2,0, 1,1,1,1,1, 0,2,1,2,0, 1,0,1,0,1] as const
const STAMP_DRAWING = [3,3,2,1,1, 3,2,1,1,2, 2,1,1,2,3, 1,1,2,3,3, 1,2,3,3,0] as const
const STAMP_MAZMATICS = [1,0,1,0,1, 0,0,0,0,0, 1,0,1,0,1, 0,0,0,0,0, 1,0,1,0,1] as const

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
  const onSpacey3DReady = useCallback(
    () => markDustReady('particles3d'),
    [markDustReady],
  )

  // Warm the dust views ahead of the click:
  //  · page idle → dotty's small code chunk only;
  //  · visitor engages with the hero controls → the face raster and
  //    spacey's code (three.js ~230KB gz). Doing those on every visit
  //    blocked the main thread on slow phones for no benefit.
  // Skipped on Data Saver; hover / focus on a view button always preloads.
  const pageIdle = useAfterIdle()
  const saveData = () =>
    !!(navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData
  useEffect(() => {
    if (pageIdle && !saveData()) void preloadDustCode('particles2d')
  }, [pageIdle])

  const handleControlsEngaged = useCallback(() => {
    if (saveData()) return
    void preloadDust('particles2d')
    void preloadDust('particles3d')
  }, [])

  const handleViewIntent = useCallback((v: FaceView) => {
    if (v !== 'sketch') void preloadDust(v)
  }, [])
  const moodTimerRef = useRef<number | null>(null)
  const [dust2D, setDust2D] = useState<DustSettings>({
    count: 10500,
    radius: 1.8,
  })
  const [dust3D, setDust3D] = useState<DustSettings>({
    count: 9000,
    radius: 0.011,
  })
  const colourIndex = MOOD_SCHEME[mood]
  // Sound follows the mood you picked (`mood`), not the delayed face
  // expression (`faceMood`) — the mood word plays its phrase immediately,
  // so keying off faceMood made it sound in the previous mood.
  const soundIndex = MOOD_PRESETS[mood].soundIndex
  const { playNote } = useFaceAudio(getSoundTheme(soundIndex), mood)

  // Register audio sections + check gate state.
  useSectionAudio('hero', heroRef)
  useSectionAudio('music', musicRef)
  const gate = useAudioGate()

  // Gated play — face hover / mood word only sounds in hero + when on.
  const gatedPlayNote = useCallback(
    (i: number, total?: number) => {
      if (!gate.canPlay('hero')) return
      playNote(i, total)
    },
    [gate, playNote],
  )

  /* Short arpeggio cue when switching between sketch / dotty / spacey.
   * Ascending into dust modes, descending back. Uses the mood's current
   * sound theme so the cue feels integrated rather than tacked on. */
  const handleViewChange = useCallback(
    (next: FaceView) => {
      if (next === view) return
      setReadyView(null)
      setView(next)
      if (!gate.canPlay('hero')) return
      const cue =
        next === 'particles2d'
          ? [0, 2, 4]
          : next === 'particles3d'
            ? [0, 3, 4, 5]
            : [4, 2, 0]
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
    // expression on the phrase's final, resolving note — sad's frown lands
    // on the low tonic, happy's brows lift on the top of the fanfare.
    moodTimerRef.current = window.setTimeout(() => {
      setFaceMood(next)
    }, phraseEndMs(next))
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
   * explicitly switches to dotty/spacey, keeping the initial bundle lighter. */
  const randomisedRef = useRef(false)
  useEffect(() => {
    if (randomisedRef.current) return
    randomisedRef.current = true
    const m = weightedPick(MOOD_WEIGHTS)
    setMood(m)
    setFaceMood(m)
  }, [])

  const featuredDrawing = drawings[0]

  return (
    <div className={styles.shell}>
      <SiteNav />

      <main id="main">
      {/* ── HERO — face left, name + mood right, mood-tinted bone ── */}
      <section
        ref={heroRef}
        className={styles.hero}
        data-mood={mood}
        aria-label="Maz Hermon — hero"
      >
        <div className={styles.heroStage}>
          <div className={styles.faceFrame} data-view={view} key={view}>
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
            {view === 'particles3d' && (
              <div
                className={styles.dustLift}
                data-ready={readyView === view || undefined}
              >
                <FaceParticles3D
                  count={dust3D.count}
                  radius={dust3D.radius}
                  onReady={onSpacey3DReady}
                />
              </div>
            )}
            {view !== 'sketch' && readyView !== view && (
              <FaceLoader label={view === 'particles2d' ? 'dotty' : 'spacey'} />
            )}
          </div>
        </div>

        <aside className={styles.heroLabel}>
          <div className={styles.plateRow}>
            <p className={styles.plate}>—</p>
            <PixelStamp pattern={STAMP_HERO} />
          </div>

          <h1 className={styles.heroTitle}>
            Maz Hermon,
            <br />
            <span className={styles.heroTitleSub}>at home.</span>
          </h1>

          <MoodWord mood={mood} playNote={gatedPlayNote} />

          <MoodAndViewControls
            mood={mood}
            view={view}
            onMoodSelect={handleMood}
            onViewChange={handleViewChange}
            onViewIntent={handleViewIntent}
            onEngage={handleControlsEngaged}
          />

          {(view === 'particles2d' || view === 'particles3d') && (
            <div className={styles.dustRow}>
              <p className={styles.dustLabel}>
                DUST · {view === 'particles3d' ? '3D' : '2D'}
              </p>
              {view === 'particles2d' && (
                <DustControls
                  threeD={false}
                  value={dust2D}
                  onChange={setDust2D}
                />
              )}
              {view === 'particles3d' && (
                <DustControls
                  threeD={true}
                  value={dust3D}
                  onChange={setDust3D}
                />
              )}
            </div>
          )}

          <p className={styles.heroNote}>
            A folio in four chapters. Each section is hung on its own wall
            &mdash; click the face, change the mood, or drift into dust mode.
            Toggle <strong>SOUND</strong> in the top bar to hear the room.
          </p>

          <dl className={styles.heroMeta}>
            <div>
              <dt>STUDIO</dt>
              <dd>Auckland, NZ</dd>
            </div>
            <div>
              <dt>PRACTICE</dt>
              <dd>Front-end · digital · ink</dd>
            </div>
            <div>
              <dt>WORKING SINCE</dt>
              <dd>2008</dd>
            </div>
            <div>
              <dt>FOLIO</dt>
              <dd>04 chapters</dd>
            </div>
          </dl>
        </aside>
      </section>

      {/* ── § I — Code (stone surface) ───────────────────────── */}
      <section
        className={styles.gallery}
        data-tone="stone"
        style={{ '--accent': '#C25A1A' } as React.CSSProperties}
      >
        <div className={styles.galleryStage}>
          <span className={styles.galleryNum} aria-hidden="true">
            01
          </span>
          <div className={styles.codeFigure}>
            <LazyLifeFigure showZoom />
          </div>
        </div>
        <aside className={styles.galleryLabel}>
          <div className={styles.plateRow}>
            <p className={styles.plate}>I</p>
            <PixelStamp pattern={STAMP_CODE} />
            <span className={styles.accentDot} aria-hidden="true" />
          </div>
          <p className={styles.galleryEyebrow}>§ 01 · CODE</p>
          <h2 className={styles.galleryTitle}>A Generative Grid.</h2>
          <p className={styles.galleryMedium}>WebGL · Three.js · live · 2026</p>
          <p className={styles.galleryNote}>
            A grid that asks itself a question, then answers in dots. The
            whole site is built from quiet experiments like this one &mdash;
            interfaces that earn their pixels.
          </p>
          <Link href="/code" className={styles.galleryLink}>
            Enter the workshop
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
          <span className={styles.galleryNum} aria-hidden="true">
            02
          </span>
          <article className={styles.releasePlate}>
            <p className={styles.releaseAlias}>9CUPS · UKG · NOW</p>
            {/* Styled as a display title but not a heading: the section's
                semantic h2 is "Five aliases…" in the aside, so this stays a
                <p> to keep the heading outline valid (h1 → h2 → h2 → h2). */}
            <p className={styles.releaseTitle}>
              Catching
              <br />
              a Feeling.
            </p>
            <p className={styles.releaseMedium}>
              Single · 138&nbsp;bpm · 2026 · from <em>Tee Time 9pm</em>
            </p>
            <div className={styles.releaseEmbed}>
              <MusicEmbed
                alias="9cups"
                title="Catching a Feeling"
                soundcloudUrl="https://soundcloud.com/dj9cups/catching-a-feeling"
                big
              />
            </div>
            <p className={styles.releaseBlurb}>
              Wellington-based house project. Soulful house with its heart on
              its sleeve &mdash; emotionally resonant, subtly nostalgic, built
              for modern dancefloors.
            </p>
            <ul className={styles.releaseMeta}>
              <li>
                <span>FORMAT</span>
                <span>Single</span>
              </li>
              <li>
                <span>TAGS</span>
                <span>UKG, House</span>
              </li>
              <li>
                <span>LISTEN</span>
                <span className={styles.releaseInlineLinks}>
                  <a
                    href="https://9cups.bandcamp.com/track/catching-a-feeling"
                    target="_blank"
                    rel="noreferrer"
                    className={styles.releaseInlineLink}
                  >
                    Bandcamp {'↗'}
                  </a>
                  <a
                    href="https://soundcloud.com/dj9cups/catching-a-feeling"
                    target="_blank"
                    rel="noreferrer"
                    className={styles.releaseInlineLink}
                  >
                    SoundCloud {'↗'}
                  </a>
                  <a
                    href="https://open.spotify.com/artist/1VExMsPShzwuXk7zMDHbDJ"
                    target="_blank"
                    rel="noreferrer"
                    className={styles.releaseInlineLink}
                  >
                    Spotify {'↗'}
                  </a>
                </span>
              </li>
            </ul>
            <blockquote className={styles.releaseQuote}>
              <p>&ldquo;House music with its heart on its sleeve.&rdquo;</p>
              <a
                href="https://www.emptyspaces.co.nz/9cups-tee-time-9pm/"
                target="_blank"
                rel="noreferrer"
                className={styles.releaseInlineLink}
              >
                Empty Spaces {'↗'}
              </a>
            </blockquote>
          </article>
        </div>
        <aside className={styles.galleryLabel}>
          <div className={styles.plateRow}>
            <p className={styles.plate}>II</p>
            <PixelStamp pattern={STAMP_MUSIC} />
            <span className={styles.accentDot} aria-hidden="true" />
          </div>
          <p className={styles.galleryEyebrow}>§ 02 · MUSIC</p>
          <h2 className={styles.galleryTitle}>
            Five aliases, several records.
          </h2>
          <p className={styles.galleryMedium}>
            Featured: 9cups &middot; Wellington house
          </p>
          <p className={styles.galleryNote}>
            <strong>9cups</strong> for soulful house and UKG.{' '}
            <strong>Mazroy</strong> for shed-made beats.{' '}
            <strong>Roy&nbsp;G &amp; the BIVinators</strong> for the
            Wellington-era band run 2007&ndash;2012.{' '}
            <strong>Felix Fielding</strong> and <strong>Western Dip</strong>{' '}
            (with Tim Gittos) for the quieter and stranger corners.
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
          <span className={styles.galleryNum} aria-hidden="true">
            03
          </span>
          <article className={styles.bookPlate}>
            <p className={styles.bookLabel}>MAZMATICS · VOL. 01</p>
            <p className={styles.bookTitle}>
              Fun Maths
              <br />
              <em>4 Kids.</em>
            </p>
            <p className={styles.bookMedium}>
              96 PAGES · FULL COLOUR · AGES 7&ndash;10
            </p>
            <p className={styles.bookBlurb}>
              Story-led, drawing-first activities, codes, and quiet humour
              for kids who&apos;d rather doodle than drill.
            </p>
            <div className={styles.bookLinks}>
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
            </div>
          </article>
        </div>
        <aside className={styles.galleryLabel}>
          <div className={styles.plateRow}>
            <p className={styles.plate}>III</p>
            <PixelStamp pattern={STAMP_MAZMATICS} />
            <span className={styles.accentDot} aria-hidden="true" />
          </div>
          <p className={styles.galleryEyebrow}>§ 03 · MAZMATICS</p>
          <h2 className={styles.galleryTitle}>Past the wobble.</h2>
          <p className={styles.galleryMedium}>
            Book · mazmatics.com · out now
          </p>
          <p className={styles.galleryNote}>
            A story-led, drawing-first maths project for kids aged
            7&ndash;10 who&apos;d rather doodle than drill. Volume 01 is
            96 pages of activities, codes, and quiet humour.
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
          <span className={styles.galleryNum} aria-hidden="true">
            04
          </span>
          {featuredDrawing ? (
            <figure className={styles.paperFrame}>
              <Image
                src={featuredDrawing}
                alt="Featured drawing"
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
          <div className={styles.plateRow}>
            <p className={styles.plate}>IV</p>
            <PixelStamp pattern={STAMP_DRAWING} />
            <span className={styles.accentDot} aria-hidden="true" />
          </div>
          <p className={styles.galleryEyebrow}>§ 04 · DRAWING</p>
          <h2 className={styles.galleryTitle}>Loose Sheets.</h2>
          <p className={styles.galleryMedium}>Pen · paper · ongoing</p>
          <p className={styles.galleryNote}>
            A slow sketchbook with no ambition beyond the next page. The
            discipline of finishing nothing in particular.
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
        <p>AUCKLAND · 2026</p>
        <p className={styles.footFin}>· FIN ·</p>
      </footer>
    </div>
  )
}
