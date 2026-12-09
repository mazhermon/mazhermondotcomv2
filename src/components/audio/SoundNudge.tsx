'use client'

import { useEffect, useRef, useState } from 'react'
import { useAudioGate } from './AudioGate'
import styles from './SoundNudge.module.css'

const STORAGE_KEY = 'mh:sound-nudge'
/* Don't cover the hero on arrival: appear once the visitor starts scrolling,
 * or after a pause if they stay put playing with the face. */
const SHOW_DELAY_MS = 9000
const SHOW_SCROLL_PX = 160
/* After "Not now", wait this long before one gentle reminder. */
const REMINDER_AFTER_MS = 15 * 60 * 1000

type Phase = 'first' | 'reminder' | 'done'
interface Stored {
  dismissals: number
  at: number
}

function readStored(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<Stored>) : null
    if (parsed && typeof parsed.dismissals === 'number') {
      return { dismissals: parsed.dismissals, at: Number(parsed.at) || 0 }
    }
  } catch {
    /* unreadable or blocked storage: treat as a first visit */
  }
  return { dismissals: 0, at: 0 }
}

function writeStored(value: Stored) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    /* private mode: it may show again on the next load, which is fine */
  }
}

function phaseFor(stored: Stored): Phase {
  if (stored.dismissals === 0) return 'first'
  if (stored.dismissals === 1) return 'reminder'
  return 'done'
}

/* A nudge inviting the visitor to turn on sound. It shows once; after "Not
 * now" it comes back a single time, 15 minutes later, worded as a reminder,
 * and then never again. Turning sound on ends it for good. Remembered in
 * localStorage. Non-modal: it does not trap focus. */
export default function SoundNudge() {
  const { enabled, setEnabled } = useAudioGate()
  const [visible, setVisible] = useState(false)
  // Decided on the client after first paint, so SSR markup (nothing) matches.
  const [phase, setPhase] = useState<Phase | null>(null)
  const storedRef = useRef<Stored>({ dismissals: 0, at: 0 })

  useEffect(() => {
    storedRef.current = readStored()
    setPhase(phaseFor(storedRef.current))
  }, [])

  useEffect(() => {
    if (!phase || phase === 'done' || enabled || visible) return
    const show = () => setVisible(true)

    if (phase === 'reminder') {
      const wait = storedRef.current.at + REMINDER_AFTER_MS - Date.now()
      if (wait > 0) {
        const t = window.setTimeout(show, wait)
        return () => window.clearTimeout(t)
      }
    }

    const onScroll = () => {
      if (window.scrollY > SHOW_SCROLL_PX) show()
    }
    const t = window.setTimeout(show, SHOW_DELAY_MS)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('scroll', onScroll)
    }
  }, [phase, enabled, visible])

  const dismiss = () => {
    const next = {
      dismissals: storedRef.current.dismissals + 1,
      at: Date.now(),
    }
    storedRef.current = next
    writeStored(next)
    setVisible(false)
    setPhase(phaseFor(next))
  }

  const enable = () => {
    setEnabled(true)
    storedRef.current = { dismissals: 2, at: Date.now() }
    writeStored(storedRef.current)
    setVisible(false)
    setPhase('done')
  }

  if (!visible) return null

  return (
    <div
      className={styles.nudge}
      role="dialog"
      aria-label="Sound suggestion"
      aria-live="polite"
    >
      <button
        type="button"
        className={styles.close}
        aria-label="Dismiss"
        onClick={dismiss}
      >
        <svg
          viewBox="0 0 14 14"
          aria-hidden="true"
          className={styles.closeIcon}
        >
          <path
            d="M2 2l10 10M12 2L2 12"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </button>

      <p className={styles.eyebrow}>
        {phase === 'reminder' ? 'Psst, just a reminder' : 'Psst'}
      </p>
      <p className={styles.body}>
        {phase === 'reminder' ? (
          <>
            The sound&apos;s still off. The face, the moods and the music all
            play with it on.
          </>
        ) : (
          <>
            This site <strong>makes noises</strong>. Good ones, mostly. Click
            the face, change its mood, have a poke around.
          </>
        )}
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={enable}>
          <svg viewBox="0 0 22 14" aria-hidden="true" className={styles.wave}>
            <rect x="0" y="6" width="2" height="2" />
            <rect x="3" y="5" width="2" height="4" />
            <rect x="6" y="3" width="2" height="8" />
            <rect x="9" y="1" width="2" height="12" />
            <rect x="12" y="3" width="2" height="8" />
            <rect x="15" y="5" width="2" height="4" />
            <rect x="18" y="6" width="2" height="2" />
          </svg>
          Turn on sound
        </button>
        <button type="button" className={styles.secondary} onClick={dismiss}>
          Not now
        </button>
      </div>
    </div>
  )
}
