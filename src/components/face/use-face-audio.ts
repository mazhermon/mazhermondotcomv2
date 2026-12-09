'use client'

import { useRef, useCallback } from 'react'
import type { SoundTheme } from '@/lib/types'
import type { Mood } from '@/lib/types'
import { pauseWhenHidden } from '@/lib/pause-audio-when-hidden'

export interface FaceAudio {
  /**
   * Play the `index`-th note of the mood's phrase. Pass `total` (e.g. the
   * mood word's letter count) to align the phrase so its final note lands
   * on the tonic — every word resolves.
   */
  playNote: (index: number, total?: number) => void
}

type Envelope = Pick<
  SoundTheme,
  | 'waveform'
  | 'attack'
  | 'decay'
  | 'sustain'
  | 'release'
  | 'gain'
  | 'filterFreq'
>

interface MoodEffects {
  /** Wet delay tap mixed in alongside the dry signal. */
  delay?: { time: number; feedback: number; mix: number }
  /**
   * Optional secondary oscillator blended in to colour the timbre.
   * `octave` is a multiplier on the fundamental (0.5 = one octave down,
   * 2 = one octave up).
   */
  blend?: { type: OscillatorType; gainRatio: number; octave: number }
  /** Pitch droop across each note (ratio of the start pitch) — a sigh. */
  bend?: number
  /**
   * A mood-owned voice that replaces the theme's timbre + envelope. Moods
   * without one play through their preset sound theme.
   */
  voice?: Envelope
}

const MOOD_EFFECTS: Record<Mood, MoodEffects> = {
  happy: {
    // Bright and bouncy: crisp triangle, quick attack, short lift, with a
    // sine an octave up for sparkle.
    voice: {
      waveform: 'triangle',
      attack: 0.004,
      decay: 0.16,
      sustain: 0.25,
      release: 0.3,
      gain: 0.3,
      filterFreq: 7000,
    },
    blend: { type: 'sine', gainRatio: 0.22, octave: 2 },
  },
  sad: {
    // Soft and dark: slow-swelling sine through a low filter, a triangle
    // an octave below for weight, long legato tails, a falling sigh on
    // every note and a gentle echo.
    voice: {
      waveform: 'sine',
      attack: 0.06,
      decay: 0.5,
      sustain: 0.35,
      release: 0.9,
      gain: 0.3,
      filterFreq: 1400,
    },
    blend: { type: 'triangle', gainRatio: 0.3, octave: 0.5 },
    bend: 0.97, // ≈ -50 cents
    delay: { time: 0.32, feedback: 0.28, mix: 0.3 },
  },
  grumpy: {
    // A growling octave below thickens grumpy into a low-end snarl.
    blend: { type: 'sawtooth', gainRatio: 0.45, octave: 0.5 },
  },
  thinking: {
    // Pensive echo — short delay + low feedback so notes hang for a beat.
    delay: { time: 0.22, feedback: 0.32, mix: 0.45 },
    // A reedy sawtooth an octave below adds a contemplative weight.
    blend: { type: 'sawtooth', gainRatio: 0.35, octave: 0.5 },
  },
}

/* ── Per-mood phrases ────────────────────────────────────────
 * Each mood owns its melodic path, written in playing order. Paths for
 * happy and sad END on the tonic so an aligned phrase always resolves.
 *
 *   happy    → G major arpeggio, rising   — D4 G4 B4 D5 G5 fanfare
 *   sad      → A natural minor, falling   — a lament down to A3
 *   grumpy   → E phrygian, rising         — dark, b2 bite
 *   thinking → F lydian, rising           — #4 float                  */

const PATHS: Record<Mood, number[]> = {
  // B3 D4 G4 B4 D5 G5
  happy: [246.94, 293.66, 392.0, 493.88, 587.33, 783.99],
  // C5 B4 A4 G4 F4 E4 D4 C4 B3 A3
  sad: [
    523.25, 493.88, 440.0, 392.0, 349.23, 329.63, 293.66, 261.63, 246.94, 220.0,
  ],
  // E3 F3 G3 A3 B3 C4 D4 E4
  grumpy: [164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63],
  // F4 G4 A4 B4 C5 D5 E5 F5
  thinking: [349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 698.46],
}

/** Frequency for step `index` of a mood's phrase. */
export function moodNoteFrequency(
  mood: Mood,
  index: number,
  total?: number,
): number {
  const path = PATHS[mood]
  const n = path.length
  // Align short phrases to end on the path's last note (the tonic).
  const offset = total !== undefined && total > 0 && total <= n ? n - total : 0
  const step = index + offset
  // Past the end: keep going in the path's direction, an octave on. A path
  // that already ends on its starting note's octave repeats every n-1 steps
  // so the octave isn't played twice.
  const rising = path[n - 1] > path[0]
  const ratio = rising ? 2 : 0.5
  const period = Math.abs(path[n - 1] / path[0] - ratio) < 0.01 ? n - 1 : n
  const octaves = Math.floor(step / period)
  return path[step % period] * Math.pow(ratio, octaves)
}

export function createFaceAudio(
  ctx: AudioContext,
  theme: SoundTheme,
  mood: Mood,
): FaceAudio {
  const effects = MOOD_EFFECTS[mood]
  const voice: Envelope = effects.voice ?? theme
  const noteLength = voice.attack + voice.decay + voice.release

  // Build the delay bus once per audio instance — every voice taps this same
  // feedback loop so successive notes layer naturally.
  let delayInput: AudioNode | null = null
  if (effects.delay) {
    const delay = ctx.createDelay(1.0)
    delay.delayTime.value = effects.delay.time
    const feedback = ctx.createGain()
    feedback.gain.value = effects.delay.feedback
    const wet = ctx.createGain()
    wet.gain.value = effects.delay.mix
    delay.connect(feedback).connect(delay)
    delay.connect(wet).connect(ctx.destination)
    delayInput = delay
  }

  return {
    playNote(index: number, total?: number) {
      const freq = moodNoteFrequency(mood, index, total)
      const now = ctx.currentTime

      const lifeOf = (peak: number) => {
        const env = ctx.createGain()
        env.gain.setValueAtTime(0, now)
        env.gain.linearRampToValueAtTime(peak, now + voice.attack)
        env.gain.linearRampToValueAtTime(
          voice.sustain * peak,
          now + voice.attack + voice.decay,
        )
        env.gain.linearRampToValueAtTime(0, now + noteLength)
        return env
      }

      const sendVoice = (osc: OscillatorNode, env: GainNode) => {
        if (voice.filterFreq) {
          const filter = ctx.createBiquadFilter()
          filter.type = 'lowpass'
          filter.frequency.value = voice.filterFreq
          osc.connect(filter)
          filter.connect(env)
        } else {
          osc.connect(env)
        }
        // Dry path always reaches the destination; wet path taps the delay
        // bus so feedback echoes carry the same envelope.
        env.connect(ctx.destination)
        if (delayInput) env.connect(delayInput)
      }

      const startOsc = (type: OscillatorType, f: number, peak: number) => {
        const osc = ctx.createOscillator()
        osc.type = type
        osc.frequency.setValueAtTime(f, now)
        if (effects.bend) {
          osc.frequency.exponentialRampToValueAtTime(
            f * effects.bend,
            now + noteLength,
          )
        }
        sendVoice(osc, lifeOf(peak))
        osc.start(now)
        osc.stop(now + noteLength + 0.1)
      }

      startOsc(voice.waveform, freq, voice.gain)
      if (effects.blend) {
        startOsc(
          effects.blend.type,
          freq * effects.blend.octave,
          voice.gain * effects.blend.gainRatio,
        )
      }
    },
  }
}

export function useFaceAudio(theme: SoundTheme, mood: Mood) {
  const ctxRef = useRef<AudioContext | null>(null)
  const audioRef = useRef<{
    audio: FaceAudio
    theme: SoundTheme
    mood: Mood
  } | null>(null)

  // Rebuild lazily whenever the theme or mood differs from the instance we
  // hold — checked at play time, so the very first note after a mood change
  // can never sound in the previous mood.
  const ensureAudio = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = pauseWhenHidden(new AudioContext())
    }
    // Browser autoplay policies start AudioContexts in "suspended" until
    // a user gesture. Call resume() lazily so the first click / hover
    // actually produces sound.
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume()
    }
    let held = audioRef.current
    if (!held || held.theme !== theme || held.mood !== mood) {
      held = {
        audio: createFaceAudio(ctxRef.current, theme, mood),
        theme,
        mood,
      }
      audioRef.current = held
    }
    return held.audio
  }, [theme, mood])

  const playNote = useCallback(
    (index: number, total?: number) => {
      ensureAudio().playNote(index, total)
    },
    [ensureAudio],
  )

  /* Start (or resume) the context now. Call it from a tap: iOS only lets
   * audio start inside a user gesture, and the mood word's notes come from
   * an animation timeline a tick later, outside the gesture. */
  const unlock = useCallback(() => {
    ensureAudio()
  }, [ensureAudio])

  return { playNote, unlock }
}
