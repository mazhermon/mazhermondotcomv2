'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAudioGate } from '@/components/audio/AudioGate'
import {
  buildGrid,
  DEFAULT_SETTINGS,
  noteGate,
  useSynth,
  type SynthSettings,
} from './use-synth'
import styles from './MusicGrid.module.css'

/* ── Music grid ─────────────────────────────────────────────
   8x8 step sequencer. Each row is one note of A minor pentatonic
   (low at the bottom, high at the top); each column is a step in
   time. Hover plays a quick note; click selects a square. Play loops
   the columns left → right, sounding every selected square in the
   current column.                                              */

const ROWS = 8
const COLS = 8
const ROOT_MIDI = 57 // A3: bottom row. Top row lands on D5, warm rather than chirpy.
const HOVER_THROTTLE_MS = 90
const DEFAULT_BPM = 104
/* Sequencer look-ahead: a timer wakes every TICK_MS and schedules any
   steps due in the next LOOKAHEAD_S on the audio clock, so timing stays
   tight even when the main thread is busy. */
const TICK_MS = 25
const LOOKAHEAD_S = 0.12

/* A starter loop so Play makes music straight away. Keys are
   `${row}-${col}`, row 0 at the top: 7 = A3, 6 = C4, 5 = D4, 4 = E4,
   3 = G4, 2 = A4, 1 = C5, 0 = D5. A low root + fifth, then a little
   riff that climbs and falls back. */
const STARTER_PATTERN = [
  '7-0',
  '4-0',
  '3-1',
  '2-2',
  '4-3',
  '6-4',
  '3-4',
  '2-5',
  '1-6',
  '3-7',
]

interface MusicGridProps {
  /** Audio gate section id. If provided, the grid only plays sound
   *  when its host section is the active one in the viewport. */
  audioSectionId?: string
}

export default function MusicGrid({ audioSectionId }: MusicGridProps = {}) {
  const audioGate = useAudioGate()
  const canPlayAudio = () =>
    !audioSectionId ? audioGate.enabled : audioGate.canPlay(audioSectionId)
  const canPlayRef = useRef(canPlayAudio)
  useEffect(() => {
    canPlayRef.current = canPlayAudio
  })
  const grid = useMemo(
    () => buildGrid({ rootMidi: ROOT_MIDI, rows: ROWS, cols: COLS }),
    [],
  )

  const { playNote, updateSettings, getContext } = useSynth()
  const [settings, setSettings] = useState<SynthSettings>(DEFAULT_SETTINGS)
  const settingsRef = useRef(settings)
  useEffect(() => {
    settingsRef.current = settings
  }, [settings])
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(STARTER_PATTERN),
  )
  const selectedRef = useRef(selected)
  useEffect(() => {
    selectedRef.current = selected
  }, [selected])
  // Per-cell hit counter: bumping it remounts the cell's flash so the
  // full-square colour pulse replays on every note.
  const [hits, setHits] = useState<Record<string, number>>({})
  const lastHoverRef = useRef<{ key: string; t: number }>({ key: '', t: 0 })

  const [playing, setPlaying] = useState(false)
  const [bpm, setBpm] = useState(DEFAULT_BPM)
  const bpmRef = useRef(bpm)
  useEffect(() => {
    bpmRef.current = bpm
  }, [bpm])
  const [step, setStep] = useState<number | null>(null)

  const handleSettingChange = useCallback(
    (patch: Partial<SynthSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }))
      updateSettings(patch)
    },
    [updateSettings],
  )

  const flash = useCallback((keys: string[]) => {
    if (keys.length === 0) return
    setHits((prev) => {
      const next = { ...prev }
      for (const k of keys) next[k] = (next[k] ?? 0) + 1
      return next
    })
  }, [])

  /* One-shot note (hover / click / keyboard). The square always flashes
   * so the grid reads as interactive even with sound off. */
  const trigger = useCallback(
    (row: number, col: number, hold: number) => {
      flash([`${row}-${col}`])
      if (!canPlayRef.current()) return
      playNote(grid[row][col].freq, noteGate(settingsRef.current, hold))
    },
    [grid, playNote, flash],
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
      trigger(row, col, 0.05)
    },
    [trigger],
  )

  const toggleCell = useCallback(
    (row: number, col: number) => {
      const key = `${row}-${col}`
      setSelected((prev) => {
        const next = new Set(prev)
        if (next.has(key)) next.delete(key)
        else next.add(key)
        return next
      })
      trigger(row, col, 0.25)
    },
    [trigger],
  )

  /* ── Sequencer ───────────────────────────────────────────── */
  useEffect(() => {
    if (!playing) return
    const ctx = getContext()
    if (!ctx) return
    let nextTime = ctx.currentTime + 0.05
    let nextStep = 0
    const uiTimers = new Set<number>()

    const schedule = () => {
      while (nextTime < ctx.currentTime + LOOKAHEAD_S) {
        const stepLen = 60 / bpmRef.current / 2 // eighth notes
        const col = nextStep
        const keys: string[] = []
        for (let r = 0; r < ROWS; r++) {
          const key = `${r}-${col}`
          if (!selectedRef.current.has(key)) continue
          keys.push(key)
          if (canPlayRef.current()) {
            playNote(grid[r][col].freq, stepLen * 0.85, nextTime)
          }
        }
        // Move the playhead + flash squares when the step actually sounds.
        const id = window.setTimeout(
          () => {
            uiTimers.delete(id)
            setStep(col)
            flash(keys)
          },
          Math.max(0, (nextTime - ctx.currentTime) * 1000),
        )
        uiTimers.add(id)
        nextTime += stepLen
        nextStep = (nextStep + 1) % COLS
      }
    }
    schedule()
    const interval = window.setInterval(schedule, TICK_MS)
    return () => {
      window.clearInterval(interval)
      uiTimers.forEach((id) => window.clearTimeout(id))
      setStep(null)
    }
  }, [playing, getContext, grid, playNote, flash])

  const togglePlay = useCallback(() => {
    // Pressing Play is a clear request for sound — switch it on.
    if (!playing && !audioGate.enabled) audioGate.setEnabled(true)
    setPlaying(!playing)
  }, [playing, audioGate])

  /* Arrow keys move focus through the grid; space / enter selects. */
  const handleKey = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, row: number, col: number) => {
      const move = (r: number, c: number) => {
        const el = document.getElementById(`mg-${r}-${c}`)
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
          toggleCell(row, col)
          break
      }
    },
    [toggleCell],
  )

  return (
    <div className={styles.grid} aria-label="Pentatonic music grid">
      <div className={styles.boardCol}>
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
                const isSelected = selected.has(key)
                const isDark = (r + c) % 2 === 0
                const hit = hits[key]
                return (
                  <button
                    key={c}
                    id={`mg-${r}-${c}`}
                    role="gridcell"
                    type="button"
                    aria-rowindex={r + 1}
                    aria-colindex={c + 1}
                    aria-label={`${cell.name}, step ${c + 1}`}
                    aria-selected={isSelected}
                    className={`${styles.cell} ${isDark ? styles.cellDark : styles.cellLight}`}
                    data-selected={isSelected || undefined}
                    data-step={step === c || undefined}
                    onPointerEnter={() => handleEnter(r, c)}
                    onClick={() => toggleCell(r, c)}
                    onKeyDown={(e) => handleKey(e, r, c)}
                  >
                    {hit ? (
                      <span
                        key={hit}
                        className={styles.hit}
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className={styles.cellLabel}>{cell.name}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        <div className={styles.transport}>
          <button
            type="button"
            className={styles.playButton}
            data-playing={playing || undefined}
            onClick={togglePlay}
            aria-pressed={playing}
          >
            <span aria-hidden="true">{playing ? '■' : '▶'}</span>
            {playing ? 'Stop' : 'Play loop'}
          </button>
          <div className={styles.tempo}>
            <Slider
              label="TEMPO"
              value={bpm}
              min={60}
              max={160}
              step={1}
              display={(v) => `${Math.round(v)} bpm`}
              onChange={setBpm}
            />
          </div>
          <button
            type="button"
            className={styles.clearButton}
            onClick={() => setSelected(new Set())}
            disabled={selected.size === 0}
          >
            Clear
          </button>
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
          Hover to hear a square, click to add it to the loop, then press Play.
          Columns are steps, played left to right.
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
    const next =
      scale === 'log' ? Math.exp(logMin + raw * (logMax - logMin)) : raw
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
