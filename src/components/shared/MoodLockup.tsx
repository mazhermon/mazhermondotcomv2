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

type MoodAnimRunner = (letters: HTMLElement[]) => void

/**
 * Per-mood animation character — each emotion gets its own physics:
 *  · happy: bouncy spring up + slight rotation (back.out, joyful)
 *  · sad: heavy droop down from above, slow weary fade (power3.out)
 *  · grumpy: each letter STOMPS down; landed letters jolt in sympathy
 *  · thinking: slow tilt-in from rotation, contemplative (power3.inOut)
 */
const MOOD_ANIM: Record<Mood, MoodAnimRunner> = {
  happy: (letters) => {
    gsap.fromTo(
      letters,
      { y: 22, rotate: -10, scale: 0.86, opacity: 0 },
      {
        y: 0,
        rotate: 0,
        scale: 1,
        opacity: 1,
        ease: 'back.out(2.4)',
        duration: 0.6,
        stagger: 0.05,
      },
    )
  },
  sad: (letters) => {
    gsap.fromTo(
      letters,
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, ease: 'power3.out', duration: 1.0, stagger: 0.11 },
    )
  },
  grumpy: (letters) => {
    gsap.set(letters, { y: -32, opacity: 0, scaleY: 1.08, scaleX: 0.95, rotate: 0, x: 0 })

    const tl = gsap.timeline()
    const stride = 0.13

    letters.forEach((letter, i) => {
      const t = i * stride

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
  thinking: (letters) => {
    gsap.fromTo(
      letters,
      { rotate: -12, x: -8, opacity: 0 },
      {
        rotate: 0,
        x: 0,
        opacity: 1,
        ease: 'power3.inOut',
        duration: 0.85,
        stagger: 0.1,
      },
    )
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
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          clearProps: 'transform',
        })
        return
      }

      MOOD_ANIM[mood](Array.from(letters))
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
