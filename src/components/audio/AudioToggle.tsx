'use client'

import { useAudioGate } from './AudioGate'
import styles from './AudioToggle.module.css'

/* Master sound on/off button. Designed to live in the SiteNav.
 * Renders a tiny waveform glyph that fills with ink when enabled.   */

interface AudioToggleProps {
  className?: string
}

export default function AudioToggle({ className }: AudioToggleProps) {
  const { enabled, toggle } = useAudioGate()

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label="Sound"
      title={
        enabled ? 'Sound on — click to mute' : 'Sound off — click to enable'
      }
      className={`${styles.button}${className ? ` ${className}` : ''}`}
      data-active={enabled || undefined}
    >
      <svg viewBox="0 0 22 14" className={styles.icon} aria-hidden="true">
        <rect x="0" y="6" width="2" height="2" />
        <rect x="3" y="5" width="2" height="4" />
        <rect x="6" y="3" width="2" height="8" />
        <rect x="9" y="1" width="2" height="12" />
        <rect x="12" y="3" width="2" height="8" />
        <rect x="15" y="5" width="2" height="4" />
        <rect x="18" y="6" width="2" height="2" />
      </svg>
      <span className={styles.label}>
        SOUND{' '}
        <span className={styles.state} aria-hidden="true">
          {enabled ? 'ON' : 'OFF'}
        </span>
      </span>
    </button>
  )
}
