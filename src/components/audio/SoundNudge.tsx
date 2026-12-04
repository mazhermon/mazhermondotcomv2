'use client'

import { useEffect, useRef, useState } from 'react'
import { useAudioGate } from './AudioGate'
import styles from './SoundNudge.module.css'

const STORAGE_KEY = 'mh:sound-nudge'
/* Don't cover the hero on arrival: appear once the visitor starts scrolling,
 * or after a pause if they stay put playing with the face. */
const SHOW_DELAY_MS = 9000
const SHOW_SCROLL_PX = 160

/* A one-per-session nudge inviting the visitor to turn on sound. Dismissing it
 * (or enabling sound through it) writes a sessionStorage flag so it never
 * returns until a new browser session. Non-modal: it does not trap focus. */
export default function SoundNudge() {
  const { enabled, setEnabled } = useAudioGate()
  const [visible, setVisible] = useState(false)
  // Mount guard: decide visibility only on the client, after first paint, so
  // SSR markup (nothing) matches and there's no hydration mismatch.
  const decidedRef = useRef(false)

  useEffect(() => {
    if (decidedRef.current) return
    decidedRef.current = true
    if (typeof window === 'undefined') return
    if (enabled) return
    if (sessionStorage.getItem(STORAGE_KEY) === 'dismissed') return
    const show = () => setVisible(true)
    const onScroll = () => {
      if (window.scrollY > SHOW_SCROLL_PX) show()
    }
    const t = window.setTimeout(show, SHOW_DELAY_MS)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('scroll', onScroll)
    }
  }, [enabled])

  const dismiss = () => {
    setVisible(false)
    try {
      sessionStorage.setItem(STORAGE_KEY, 'dismissed')
    } catch {
      /* private mode — fine, it just may reappear next load */
    }
  }

  const enable = () => {
    setEnabled(true)
    dismiss()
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

      <p className={styles.eyebrow}>PSST —</p>
      <p className={styles.body}>
        This site <strong>makes noises</strong>. Good ones, mostly. Click the
        face, change its mood, have a poke around.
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
