'use client'

import { useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import styles from './MoodLockup.module.css'
import type { Mood } from '@/lib/types'

gsap.registerPlugin(useGSAP)

interface MoodLockupProps {
  mood: Mood
}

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

interface MoodAnim {
  from: gsap.TweenVars
  to: gsap.TweenVars
  duration: number
  stagger: number
}

/**
 * Per-mood animation character — each emotion gets its own physics:
 *  · happy: bouncy spring up + slight rotation (back.out, joyful)
 *  · sad: heavy droop down from above, slow weary fade (power3.out)
 *  · grumpy: sharp clenched arrival, alternating offsets per letter (expo.out)
 *  · thinking: slow tilt-in from rotation, contemplative (power3.inOut)
 */
const MOOD_ANIM: Record<Mood, MoodAnim> = {
  happy: {
    from: { y: 22, rotate: -10, scale: 0.86, opacity: 0 },
    to: { y: 0, rotate: 0, scale: 1, opacity: 1, ease: 'back.out(2.4)' },
    duration: 0.6,
    stagger: 0.05,
  },
  sad: {
    from: { y: -20, opacity: 0 },
    to: { y: 0, opacity: 1, ease: 'power3.out' },
    duration: 1.0,
    stagger: 0.11,
  },
  grumpy: {
    from: {
      x: (i: number) => (i % 2 === 0 ? -7 : 7),
      y: 3,
      rotate: (i: number) => (i % 2 === 0 ? -5 : 5),
      opacity: 0,
    },
    to: { x: 0, y: 0, rotate: 0, opacity: 1, ease: 'expo.out' },
    duration: 0.42,
    stagger: 0.03,
  },
  thinking: {
    from: { rotate: -12, x: -8, opacity: 0 },
    to: { rotate: 0, x: 0, opacity: 1, ease: 'power3.inOut' },
    duration: 0.85,
    stagger: 0.1,
  },
}

export default function MoodLockup({ mood }: MoodLockupProps) {
  const wordRef = useRef<HTMLSpanElement>(null)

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
          opacity: 1,
          clearProps: 'transform',
        })
        return
      }

      const cfg = MOOD_ANIM[mood]
      gsap.fromTo(letters, cfg.from, {
        ...cfg.to,
        duration: cfg.duration,
        stagger: cfg.stagger,
      })
    },
    { scope: wordRef, dependencies: [mood] },
  )

  const letters = (mood + '.').split('')

  return (
    <div className={styles.lockup}>
      <span className={styles.quote} aria-hidden="true">
        “
      </span>
      <h1 className={styles.statement}>
        Hi, I&rsquo;m Maz. I make things on the web &mdash; code, music, drawings,
        and tools to help kids feel braver about maths.
      </h1>
      <p className={styles.attribution}>
        <span className={styles.dash} aria-hidden="true">— </span>
        <span className={styles.name}>Maz</span>
        <span className={styles.pre}>, currently </span>
        <span
          ref={wordRef}
          className={styles.word}
          style={MOOD_FONT[mood]}
          data-mood-word
          aria-label={mood}
        >
          {letters.map((c, i) => (
            <span
              key={`${mood}-${i}`}
              className={styles.letter}
              data-letter
              aria-hidden="true"
            >
              {c}
            </span>
          ))}
        </span>
      </p>
    </div>
  )
}
