'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { pauseWhenHidden } from '@/lib/pause-audio-when-hidden'

/* ── Tiny house-organ-style synth ───────────────────────────
   One voice per playNote() call. Each voice is a sum of three
   oscillators (sine / saw / square) routed through:
     [osc bank] → voice gain (ADSR) → master filter → reverb wet
                                                    ↘ master dry → out
   The synth is created lazily on the first call so we don't
   trigger AudioContext warnings on page load (and so the bundle
   for non-interactive visits stays cheap). */

export interface SynthSettings {
  /** Drawbar mix levels for each waveform. 0..1 each. */
  sine: number
  saw: number
  square: number
  /** Low-pass filter cutoff, Hz. 80..18000 (logarithmic in UI). */
  cutoff: number
  /** Dry / wet mix for the reverb send. 0..1. */
  reverb: number
  /** ADSR envelope, seconds (sustain is a level 0..1). */
  attack: number
  decay: number
  sustain: number
  release: number
}

export const DEFAULT_SETTINGS: SynthSettings = {
  sine: 0.5,
  saw: 0.55,
  square: 0.2,
  // Filter starts more closed so the timbre isn't ice-pick bright.
  cutoff: 1400,
  reverb: 0.35,
  // Soft pad envelope — gives slider changes audible body and stops
  // notes feeling pluck-y.
  attack: 0.04,
  decay: 0.22,
  sustain: 0.6,
  release: 0.55,
}

type Adsr = Pick<SynthSettings, 'attack' | 'decay' | 'sustain' | 'release'>

/**
 * Schedule an ADSR on `param`: attack to `peak`, decay to sustain, hold
 * until the gate closes at `t0 + gate`, then release to silence. If the
 * gate closes mid-attack or mid-decay, the release starts from the level
 * actually reached — events stay in time order, so nothing jumps or gets
 * reordered into silence (the old version scheduled the release before
 * the attack had peaked whenever attack + decay outran the gate).
 * Returns the time the note is fully silent.
 */
export function scheduleEnvelope(
  param: AudioParam,
  t0: number,
  gate: number,
  { attack, decay, sustain, release }: Adsr,
  peak = 1,
): number {
  const tPeak = t0 + attack
  const tSustain = tPeak + decay
  const tOff = t0 + gate
  const sustainLevel = sustain * peak

  param.cancelScheduledValues(t0)
  param.setValueAtTime(0, t0)
  if (tOff <= tPeak) {
    param.linearRampToValueAtTime(peak * (gate / attack), tOff)
  } else {
    param.linearRampToValueAtTime(peak, tPeak)
    if (tOff <= tSustain) {
      const k = (tOff - tPeak) / decay
      param.linearRampToValueAtTime(peak + (sustainLevel - peak) * k, tOff)
    } else {
      param.linearRampToValueAtTime(sustainLevel, tSustain)
      param.setValueAtTime(sustainLevel, tOff)
    }
  }
  param.linearRampToValueAtTime(0, tOff + release)
  return tOff + release
}

/** Gate for a one-shot note (hover / click): the full attack + decay is
 *  always heard, plus `hold` seconds at the sustain level. */
export function noteGate(adsr: Adsr, hold: number): number {
  return adsr.attack + adsr.decay + hold
}

interface SynthRefs {
  ctx: AudioContext
  master: GainNode
  filter: BiquadFilterNode
  reverbNode: ConvolverNode
  dry: GainNode
  wet: GainNode
}

/* Build a short, soft impulse response for a small-room reverb.
 * Two channels of exponentially-decaying noise — cheap and good
 * enough for a playful synth pad. */
function buildImpulse(ctx: AudioContext, durationSeconds = 1.6): AudioBuffer {
  const rate = ctx.sampleRate
  const length = Math.floor(rate * durationSeconds)
  const impulse = ctx.createBuffer(2, length, rate)
  for (let ch = 0; ch < 2; ch++) {
    const channel = impulse.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.6)
      channel[i] = (Math.random() * 2 - 1) * decay
    }
  }
  return impulse
}

export function useSynth() {
  const refs = useRef<SynthRefs | null>(null)
  const settingsRef = useRef<SynthSettings>(DEFAULT_SETTINGS)
  const [ready, setReady] = useState(false)

  /* Lazily initialise the audio graph on first interaction so we
   * never poke at AudioContext before the user expects sound. */
  const ensureCtx = useCallback((): SynthRefs | null => {
    if (refs.current) return refs.current
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return null

    const ctx = pauseWhenHidden(new AudioCtx())
    const master = ctx.createGain()
    master.gain.value = 0.7

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = settingsRef.current.cutoff
    filter.Q.value = 0.9

    const dry = ctx.createGain()
    const wet = ctx.createGain()
    dry.gain.value = 1 - settingsRef.current.reverb
    wet.gain.value = settingsRef.current.reverb

    const reverbNode = ctx.createConvolver()
    reverbNode.buffer = buildImpulse(ctx)

    // Gentle limiter on the way out — sequencer steps can stack several
    // voices into a chord, which would otherwise clip.
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -10
    limiter.knee.value = 6
    limiter.ratio.value = 12
    limiter.attack.value = 0.003
    limiter.release.value = 0.2
    limiter.connect(ctx.destination)

    // master out
    master.connect(filter)
    filter.connect(dry).connect(limiter)
    filter.connect(reverbNode).connect(wet).connect(limiter)

    refs.current = { ctx, master, filter, reverbNode, dry, wet }
    setReady(true)
    return refs.current
  }, [])

  const updateSettings = useCallback((next: Partial<SynthSettings>) => {
    settingsRef.current = { ...settingsRef.current, ...next }
    const r = refs.current
    if (!r) return
    if (next.cutoff != null) {
      r.filter.frequency.setTargetAtTime(next.cutoff, r.ctx.currentTime, 0.02)
    }
    if (next.reverb != null) {
      r.dry.gain.setTargetAtTime(1 - next.reverb, r.ctx.currentTime, 0.05)
      r.wet.gain.setTargetAtTime(next.reverb, r.ctx.currentTime, 0.05)
    }
  }, [])

  /* Trigger a note. `gate` is how long the note is held (defaults to a
   * one-shot that plays the full attack + decay); `when` schedules it on
   * the audio clock (the sequencer looks ahead), defaulting to now. The
   * voice cleans itself up when the release tail finishes. */
  const playNote = useCallback(
    (frequency: number, gate?: number, when?: number) => {
      const r = ensureCtx()
      if (!r) return
      const { ctx, master } = r
      if (ctx.state === 'suspended') void ctx.resume()

      const settings = settingsRef.current
      const { sine, saw, square } = settings
      // A few ms of look-ahead so the attack is never clipped at its start.
      const start = Math.max(when ?? 0, ctx.currentTime + 0.005)
      const held = gate ?? noteGate(settings, 0.25)

      // Each voice has its own envelope so multiple notes overlap cleanly.
      const voice = ctx.createGain()
      voice.gain.value = 0
      voice.connect(master)
      const end = scheduleEnvelope(voice.gain, start, held, settings, 0.6)

      // Let each drawbar be heard, but keep the summed level in check.
      const totalLevel = sine + saw + square
      const headroom = totalLevel > 1 ? 1 / totalLevel : 1
      const oscTypes: Array<['sine' | 'sawtooth' | 'square', number]> = [
        ['sine', sine],
        ['sawtooth', saw],
        ['square', square],
      ]
      oscTypes.forEach(([type, level]) => {
        if (level <= 0) return
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = type
        osc.frequency.value = frequency
        // square at higher levels is shouty — tame it relative to others
        const trim = type === 'square' ? 0.45 : 0.9
        gain.gain.value = level * trim * headroom
        osc.connect(gain).connect(voice)
        osc.start(start)
        osc.stop(end + 0.05)
      })

      // GC: disconnect the voice once its release tail has finished.
      window.setTimeout(
        () => {
          try {
            voice.disconnect()
          } catch {
            /* already gone */
          }
        },
        Math.max(0, (end - ctx.currentTime + 0.1) * 1000),
      )
    },
    [ensureCtx],
  )

  /** The audio clock (creating the context if needed) — for scheduling. */
  const getContext = useCallback(() => ensureCtx()?.ctx ?? null, [ensureCtx])

  // Tear down on unmount
  useEffect(() => {
    return () => {
      const r = refs.current
      if (!r) return
      try {
        r.ctx.close()
      } catch {
        /* ignored */
      }
      refs.current = null
    }
  }, [])

  return { playNote, updateSettings, getContext, ready }
}

/* ── Note grid utility ──────────────────────────────────────
   Classic step-sequencer layout: every row is one pitch, columns are
   time steps. All rows come from a single minor-pentatonic scale
   (A C D E G from an A root, the same notes as C major pentatonic),
   so any combination of lit squares is consonant. Pitch rises from
   the bottom row to the top. Returned as MIDI numbers so the UI
   layer can format names + frequencies however it likes. */

const PENTATONIC_MINOR_DEGREES = [0, 3, 5, 7, 10] // semitones from tonic

export interface GridCell {
  midi: number
  freq: number
  name: string
}

const NOTE_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
]

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

function midiToName(midi: number): string {
  const name = NOTE_NAMES[midi % 12]
  const octave = Math.floor(midi / 12) - 1
  return `${name}${octave}`
}

/** MIDI note of the nth step up a minor-pentatonic scale from `rootMidi`. */
export function pentatonicStep(rootMidi: number, step: number): number {
  const n = PENTATONIC_MINOR_DEGREES.length
  return (
    rootMidi + PENTATONIC_MINOR_DEGREES[step % n] + Math.floor(step / n) * 12
  )
}

export function buildGrid({
  rootMidi = 57,
  rows = 8,
  cols = 8,
}: { rootMidi?: number; rows?: number; cols?: number } = {}): GridCell[][] {
  const grid: GridCell[][] = []
  // Visual row 0 is the top, so it gets the highest pitch.
  for (let r = 0; r < rows; r++) {
    const midi = pentatonicStep(rootMidi, rows - 1 - r)
    const cell = { midi, freq: midiToFreq(midi), name: midiToName(midi) }
    grid.push(Array.from({ length: cols }, () => ({ ...cell })))
  }
  return grid
}
