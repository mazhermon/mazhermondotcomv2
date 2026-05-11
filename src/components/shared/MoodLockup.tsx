'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import styles from './MoodLockup.module.css'
import type { Mood } from '@/lib/types'

gsap.registerPlugin(useGSAP)

interface MoodLockupProps {
  mood: Mood
  /** Optional override for the big handwriting word — keeps `mood` for
   *  animation choice but renders this text instead. Use for view-modes
   *  like "dotty"/"spacey" that aren't real moods but want a matching
   *  word in the lockup. */
  displayWord?: string
  /** Optional per-letter note trigger; one call fires as each letter lands. */
  playNote?: (i: number) => void
  /** Slot rendered between the statement copy and the big mood word. */
  controls?: React.ReactNode
}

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
    // Frijole runs much wider than the other faces — drop a tier so
    // "GRUMPY." sits on a single line.
    fontSize: 'clamp(2.2rem, 5.5vw, 4.4rem)',
    letterSpacing: 0,
  },
  thinking: {
    fontFamily: 'var(--font-playfair), serif',
    fontStyle: 'italic',
    fontWeight: 700,
  },
}

type MoodAnimRunner = (
  letters: HTMLElement[],
  playNote: (i: number) => void,
) => void

/**
 * Per-mood animation character — each emotion gets its own physics, and one
 * note fires as each letter lands:
 *  · happy: bouncy spring up + slight rotation (back.out, joyful)
 *  · sad: slow weary droop from above, drawn-out cadence (power3.out)
 *  · grumpy: each letter STOMPS down; landed letters jolt in sympathy
 *  · thinking: slow tilt-in from rotation, contemplative (power3.inOut)
 */
const MOOD_ANIM: Record<Mood, MoodAnimRunner> = {
  happy: (letters, playNote) => {
    const tl = gsap.timeline()
    const stride = 0.05
    letters.forEach((letter, i) => {
      const t = i * stride
      tl.call(() => playNote(i), [], t)
      tl.fromTo(
        letter,
        { y: 22, rotate: -10, scale: 0.86, opacity: 0 },
        {
          y: 0,
          rotate: 0,
          scale: 1,
          opacity: 1,
          ease: 'back.out(2.4)',
          duration: 0.6,
        },
        t,
      )
    })
  },
  sad: (letters, playNote) => {
    // Slowed considerably: heavier mood → longer fall, more space between letters.
    const tl = gsap.timeline()
    const stride = 0.22
    letters.forEach((letter, i) => {
      const t = i * stride
      tl.call(() => playNote(i), [], t)
      tl.fromTo(
        letter,
        { y: -24, opacity: 0 },
        { y: 0, opacity: 1, ease: 'power3.out', duration: 1.6 },
        t,
      )
    })
  },
  grumpy: (letters, playNote) => {
    gsap.set(letters, { y: -32, opacity: 0, scaleY: 1.08, scaleX: 0.95, rotate: 0, x: 0 })

    const tl = gsap.timeline()
    const stride = 0.13

    letters.forEach((letter, i) => {
      const t = i * stride
      tl.call(() => playNote(i), [], t)

      tl.to(
        letter,
        { y: 0, opacity: 1, duration: 0.13, ease: 'power4.in' },
        t,
      )
      tl.to(
        letter,
        { scaleY: 0.78, scaleX: 1.16, duration: 0.05, ease: 'power1.out' },
        t + 0.12,
      )
      tl.to(
        letter,
        { scaleY: 1, scaleX: 1, duration: 0.18, ease: 'back.out(2.6)' },
        t + 0.17,
      )

      letters.forEach((other, j) => {
        if (j >= i) return
        const dir = j % 2 === 0 ? 1 : -1
        const intensity = 1 - (i - j) * 0.18
        if (intensity <= 0) return
        const dy = 2.4 * intensity
        const drot = 1.6 * intensity

        tl.to(
          other,
          { y: dy, rotate: dir * drot, duration: 0.04, ease: 'power2.out' },
          t + 0.13,
        )
        tl.to(
          other,
          { y: -dy * 0.55, rotate: dir * -drot * 0.5, duration: 0.05, ease: 'power2.inOut' },
          t + 0.17,
        )
        tl.to(
          other,
          { y: 0, rotate: 0, duration: 0.08, ease: 'power2.out' },
          t + 0.22,
        )
      })
    })
  },
  thinking: (letters, playNote) => {
    // Slowed considerably — contemplative cadence, lingering tilt-in.
    const tl = gsap.timeline()
    const stride = 0.22
    letters.forEach((letter, i) => {
      const t = i * stride
      tl.call(() => playNote(i), [], t)
      tl.fromTo(
        letter,
        { rotate: -14, x: -10, opacity: 0 },
        {
          rotate: 0,
          x: 0,
          opacity: 1,
          ease: 'power3.inOut',
          duration: 1.4,
        },
        t,
      )
    })
  },
}

export default function MoodLockup({
  mood,
  displayWord,
  playNote,
  controls,
}: MoodLockupProps) {
  const wordRef = useRef<HTMLSpanElement>(null)
  const playNoteRef = useRef(playNote)
  useEffect(() => {
    playNoteRef.current = playNote
  }, [playNote])

  useGSAP(
    () => {
      const letters = wordRef.current?.querySelectorAll<HTMLElement>('[data-letter]')
      if (!letters || letters.length === 0) return

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (reduced) {
        gsap.set(letters, {
          x: 0,
          y: 0,
          rotate: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          clearProps: 'transform',
        })
        return
      }

      const fire = (i: number) => playNoteRef.current?.(i)
      MOOD_ANIM[mood](Array.from(letters), fire)
    },
    { scope: wordRef, dependencies: [mood, displayWord] },
  )

  const word = displayWord ?? mood
  const letters = (word + '.').split('')

  return (
    <div className={styles.lockup}>
      <span className={styles.quote} aria-hidden="true">
        “
      </span>
      <h1 className={styles.statement}>
        Hi, I&rsquo;m Maz. I make things on the web &mdash; code, music, drawings,
        and tools to help kids feel braver about maths.
      </h1>
      {controls ? <div className={styles.controlsSlot}>{controls}</div> : null}
      <p className={styles.currently}>
        <span className={styles.dash} aria-hidden="true">— </span>
        <span className={styles.name}>Maz</span>
        <span className={styles.pre}>, currently:</span>
      </p>
      <span
        ref={wordRef}
        className={styles.word}
        style={MOOD_FONT[mood]}
        data-mood-word
        aria-label={word}
      >
        {letters.map((c, i) => (
          <span
            key={`${word}-${i}`}
            className={styles.letter}
            data-letter
            aria-hidden="true"
          >
            {c}
          </span>
        ))}
      </span>
    </div>
  )
}
