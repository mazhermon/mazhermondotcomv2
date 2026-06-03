'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import { useAudioGate } from '@/components/audio/AudioGate'
import {
  buildGrid,
  DEFAULT_SETTINGS,
  useSynth,
  type SynthSettings,
} from './use-synth'
import styles from './MusicGrid.module.css'

/* ── Music grid ─────────────────────────────────────────────
   8x8 chessboard of pentatonic-minor notes — rows ascend in
   fourths, columns walk the scale. Hover plays a quick note;
   click toggles a sustained latch. A graffiti splash is drawn
   over each active cell, cycling through three neon hues so
   the board feels painted-on rather than digital.            */

const SPLASH_COLOURS = ['blue', 'pink', 'yellow'] as const
type SplashColour = (typeof SPLASH_COLOURS)[number]

interface FlashEntry {
  id: number
  row: number
  col: number
  colour: SplashColour
}

const ROWS = 8
const COLS = 8
const ROOT_MIDI = 48 // C3 — lower & calmer than middle C, less chirpy
const HOVER_THROTTLE_MS = 90
const FLASH_LIFETIME_MS = 700

interface MusicGridProps {
  /** Audio gate section id. If provided, the grid only plays sound
   *  when its host section is the active one in the viewport. */
  audioSectionId?: string
}

export default function MusicGrid({ audioSectionId }: MusicGridProps = {}) {
  const audioGate = useAudioGate()
  const canPlayAudio = () =>
    !audioSectionId ? audioGate.enabled : audioGate.canPlay(audioSectionId)
  const grid = useMemo(
    () => buildGrid({ rootMidi: ROOT_MIDI, rows: ROWS, cols: COLS }),
    [],
  )

  const { playNote, updateSettings } = useSynth()
  const [settings, setSettings] = useState<SynthSettings>(DEFAULT_SETTINGS)
  const [latched, setLatched] = useState<Set<string>>(new Set())
  const [flashes, setFlashes] = useState<FlashEntry[]>([])
  const flashIdRef = useRef(0)
  const lastHoverRef = useRef<{ key: string; t: number }>({ key: '', t: 0 })

  const handleSettingChange = useCallback(
    (patch: Partial<SynthSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch }
        updateSettings(patch)
        return next
      })
    },
    [updateSettings],
  )

  /* Push a flash that auto-expires. Multiple flashes can coexist on
   * the same cell — they paint on top of each other and fade out
   * independently.                                                  */
  const spawnFlash = useCallback((row: number, col: number) => {
    const id = ++flashIdRef.current
    const colour =
      SPLASH_COLOURS[(row * COLS + col + flashIdRef.current) % SPLASH_COLOURS.length]
    setFlashes((prev) => [...prev, { id, row, col, colour }])
    window.setTimeout(() => {
      setFlashes((prev) => prev.filter((f) => f.id !== id))
    }, FLASH_LIFETIME_MS)
  }, [])

  const trigger = useCallback(
    (row: number, col: number, duration = 0.6) => {
      const cell = grid[row][col]
      // Always paint the flash so the grid still reads as interactive
      // when sound is gated off. Only the audio is muted.
      spawnFlash(row, col)
      if (!canPlayAudio()) return
      playNote(cell.freq, duration)
    },
    // canPlayAudio reads gate context every call; safe to omit from deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [grid, playNote, spawnFlash],
  )

  const handleEnter = useCallback(
    (row: number, col: number) => {
      const key = `${row}-${col}`
      const now = performance.now()
      // Throttle so dragging across the board doesn't fire 60 notes a second.
      if (
        lastHoverRef.current.key === key &&
        now - lastHoverRef.current.t < HOVER_THROTTLE_MS
      ) {
        return
      }
      lastHoverRef.current = { key, t: now }
      trigger(row, col, 0.35)
    },
    [trigger],
  )

  const handleClick = useCallback(
    (row: number, col: number) => {
      const key = `${row}-${col}`
      setLatched((prev) => {
        const next = new Set(prev)
        if (next.has(key)) next.delete(key)
        else next.add(key)
        return next
      })
      trigger(row, col, 0.9)
    },
    [trigger],
  )

  /* Allow keyboard navigation: arrow keys move focus through the
   * grid, space/enter triggers the focused cell. Each button is
   * tabbable independently so users can land anywhere via Tab.    */
  const handleKey = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, row: number, col: number) => {
      const move = (r: number, c: number) => {
        const id = `mg-${r}-${c}`
        const el = document.getElementById(id)
        if (el instanceof HTMLElement) el.focus()
      }
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault()
          if (row > 0) move(row - 1, col)
          break
        case 'ArrowDown':
          e.preventDefault()
          if (row < ROWS - 1) move(row + 1, col)
          break
        case 'ArrowLeft':
          e.preventDefault()
          if (col > 0) move(row, col - 1)
          break
        case 'ArrowRight':
          e.preventDefault()
          if (col < COLS - 1) move(row, col + 1)
          break
        case ' ':
        case 'Enter':
          e.preventDefault()
          handleClick(row, col)
          break
      }
    },
    [handleClick],
  )

  return (
    <div className={styles.grid} aria-label="Pentatonic music grid">
      <div
        className={styles.board}
        role="grid"
        aria-rowcount={ROWS}
        aria-colcount={COLS}
      >
        {grid.map((row, r) => (
          <div key={r} role="row" className={styles.row}>
            {row.map((cell, c) => {
              const key = `${r}-${c}`
              const isLatched = latched.has(key)
              const isDark = (r + c) % 2 === 0
              return (
                <button
                  key={c}
                  id={`mg-${r}-${c}`}
                  role="gridcell"
                  type="button"
                  aria-rowindex={r + 1}
                  aria-colindex={c + 1}
                  aria-label={`Cell row ${r + 1}, col ${c + 1} — ${cell.name}`}
                  aria-selected={isLatched}
                  className={`${styles.cell} ${isDark ? styles.cellDark : styles.cellLight}`}
                  data-latched={isLatched || undefined}
                  onPointerEnter={() => handleEnter(r, c)}
                  onClick={() => handleClick(r, c)}
                  onKeyDown={(e) => handleKey(e, r, c)}
                >
                  <span className={styles.cellLabel}>{cell.name}</span>
                </button>
              )
            })}
          </div>
        ))}
        {/* Flash splashes — absolutely positioned over the board */}
        <div className={styles.flashLayer} aria-hidden="true">
          {flashes.map((f) => (
            <span
              key={f.id}
              className={`${styles.flash} ${styles[`flash-${f.colour}`]}`}
              style={{
                top: `${(f.row / ROWS) * 100}%`,
                left: `${(f.col / COLS) * 100}%`,
                width: `${100 / COLS}%`,
                height: `${100 / ROWS}%`,
              }}
            />
          ))}
        </div>
      </div>

      <div className={styles.controls} aria-label="Synth controls">
        <p className={styles.controlsLabel}>SYNTH / HOUSE ORGAN</p>
        <div className={styles.controlsGrid}>
          <Slider
            label="SINE"
            value={settings.sine}
            min={0}
            max={1}
            step={0.01}
            display={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => handleSettingChange({ sine: v })}
          />
          <Slider
            label="SAW"
            value={settings.saw}
            min={0}
            max={1}
            step={0.01}
            display={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => handleSettingChange({ saw: v })}
          />
          <Slider
            label="SQUARE"
            value={settings.square}
            min={0}
            max={1}
            step={0.01}
            display={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => handleSettingChange({ square: v })}
          />
          <Slider
            label="CUTOFF"
            value={settings.cutoff}
            min={80}
            max={18000}
            step={1}
            scale="log"
            display={(v) =>
              v >= 1000 ? `${(v / 1000).toFixed(1)}kHz` : `${Math.round(v)}Hz`
            }
            onChange={(v) => handleSettingChange({ cutoff: v })}
          />
          <Slider
            label="REVERB"
            value={settings.reverb}
            min={0}
            max={1}
            step={0.01}
            display={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => handleSettingChange({ reverb: v })}
          />
        </div>

        <p className={styles.controlsLabel}>ENVELOPE / ADSR</p>
        <div className={styles.controlsGrid}>
          <Slider
            label="ATTACK"
            value={settings.attack}
            min={0.005}
            max={1.5}
            step={0.005}
            scale="log"
            display={(v) => `${(v * 1000).toFixed(0)} ms`}
            onChange={(v) => handleSettingChange({ attack: v })}
          />
          <Slider
            label="DECAY"
            value={settings.decay}
            min={0.02}
            max={2}
            step={0.01}
            scale="log"
            display={(v) => `${(v * 1000).toFixed(0)} ms`}
            onChange={(v) => handleSettingChange({ decay: v })}
          />
          <Slider
            label="SUSTAIN"
            value={settings.sustain}
            min={0}
            max={1}
            step={0.01}
            display={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => handleSettingChange({ sustain: v })}
          />
          <Slider
            label="RELEASE"
            value={settings.release}
            min={0.02}
            max={3}
            step={0.01}
            scale="log"
            display={(v) => `${(v * 1000).toFixed(0)} ms`}
            onChange={(v) => handleSettingChange({ release: v })}
          />
        </div>

        <p className={styles.controlsHint}>
          Hover or click a cell. Rows ↑ in fourths · columns walk the
          minor pentatonic. Click latches the cell on.
        </p>
      </div>
    </div>
  )
}

/* ── Slider sub-component ───────────────────────────────────
   Wraps an <input type=range> with a brutalist label / value
   readout. Supports a log scale so the cutoff knob feels right
   without a separate knob widget.                              */

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  scale = 'linear',
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  display: (v: number) => string
  scale?: 'linear' | 'log'
  onChange: (next: number) => void
}) {
  // For log scale we expose 0..1 to the input and convert.
  const logMin = Math.log(min)
  const logMax = Math.log(max)
  const inputValue =
    scale === 'log' ? (Math.log(value) - logMin) / (logMax - logMin) : value
  const inputMin = scale === 'log' ? 0 : min
  const inputMax = scale === 'log' ? 1 : max
  const inputStep = scale === 'log' ? 0.001 : step

  const handle = (raw: number) => {
    const next = scale === 'log' ? Math.exp(logMin + raw * (logMax - logMin)) : raw
    onChange(next)
  }

  return (
    <label className={styles.slider}>
      <span className={styles.sliderLabel}>{label}</span>
      <input
        type="range"
        min={inputMin}
        max={inputMax}
        step={inputStep}
        value={inputValue}
        onChange={(e) => handle(parseFloat(e.target.value))}
        aria-label={`${label}: ${display(value)}`}
      />
      <span className={styles.sliderValue}>{display(value)}</span>
    </label>
  )
}
