'use client'

import { useState } from 'react'
import {
  SECTIONS,
  SECTION_PALETTES,
  type SectionId,
  type ThemeState,
} from '@/lib/section-themes'
import styles from './DesignPanel.module.css'

interface DesignPanelProps {
  state: ThemeState
  onSelect: (section: SectionId, paletteId: string) => void
  onTogglePreferred: (section: SectionId, paletteId: string) => void
  onReset: () => void
}

export default function DesignPanel({
  state,
  onSelect,
  onTogglePreferred,
  onReset,
}: DesignPanelProps) {
  const [open, setOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<SectionId>('code')

  const preferredCount = Object.values(state.preferred).filter(Boolean).length

  return (
    <>
      <button
        type="button"
        className={`${styles.toggle} ${open ? styles.toggleOpen : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="design-panel"
        aria-label={open ? 'Close theme picker' : 'Open theme picker'}
      >
        <span className={styles.toggleIcon} aria-hidden="true">
          {open ? '✕' : '◐'}
        </span>
        <span className={styles.toggleLabel}>
          {open ? 'close' : 'themes'}
          {!open && preferredCount > 0 && (
            <span className={styles.toggleBadge}>{preferredCount}/4</span>
          )}
        </span>
      </button>

      {open && (
        <aside
          id="design-panel"
          className={styles.panel}
          role="dialog"
          aria-label="Section theme picker"
        >
          <header className={styles.header}>
            <div>
              <span className={styles.kicker}>design tool</span>
              <h2 className={styles.title}>Section themes</h2>
              <p className={styles.note}>
                Choose a palette per section, star your preferred one. Stored
                locally — clears on reset.
              </p>
            </div>
            <button
              type="button"
              className={styles.resetButton}
              onClick={onReset}
            >
              Reset all
            </button>
          </header>

          <nav className={styles.tabs} aria-label="Sections">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={styles.tab}
                aria-pressed={activeSection === s.id}
                onClick={() => setActiveSection(s.id)}
              >
                <span>{s.label}</span>
                {state.preferred[s.id] && (
                  <span className={styles.tabStar} aria-hidden="true">★</span>
                )}
              </button>
            ))}
          </nav>

          <div className={styles.body}>
            <ul className={styles.paletteList}>
              {SECTION_PALETTES[activeSection].map((palette) => {
                const isSelected = state.selected[activeSection] === palette.id
                const isPreferred = state.preferred[activeSection] === palette.id
                return (
                  <li
                    key={palette.id}
                    className={`${styles.paletteRow} ${
                      isSelected ? styles.paletteRowActive : ''
                    }`}
                  >
                    <button
                      type="button"
                      className={styles.paletteApply}
                      onClick={() => onSelect(activeSection, palette.id)}
                      aria-pressed={isSelected}
                    >
                      <span className={styles.paletteSwatches} aria-hidden="true">
                        {palette.swatches.map((c, i) => (
                          <span
                            key={i}
                            className={styles.swatch}
                            style={{ background: c }}
                          />
                        ))}
                      </span>
                      <span className={styles.paletteText}>
                        <span className={styles.paletteName}>
                          {palette.name}
                          {isSelected && (
                            <span className={styles.activeMark} aria-hidden="true">
                              · live
                            </span>
                          )}
                        </span>
                        <span className={styles.paletteDesc}>
                          {palette.description}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`${styles.starButton} ${
                        isPreferred ? styles.starButtonOn : ''
                      }`}
                      onClick={() => onTogglePreferred(activeSection, palette.id)}
                      aria-pressed={isPreferred}
                      aria-label={
                        isPreferred
                          ? `Unmark ${palette.name} as preferred`
                          : `Mark ${palette.name} as preferred for ${activeSection}`
                      }
                      title={isPreferred ? 'Preferred' : 'Mark as preferred'}
                    >
                      ★
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>
      )}
    </>
  )
}
