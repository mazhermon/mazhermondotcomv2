'use client'

import { useRef, useCallback, useEffect } from 'react'
import type { SoundTheme } from '@/lib/types'
import type { Mood } from '@/lib/types'

export interface FaceAudio {
  playNote: (index: number) => void
}

interface MoodEffects {
  /** Reverse the note ordering — high → low for descending feel. */
  reverseNotes?: boolean
  /** Wet delay tap mixed in alongside the dry signal. */
  delay?: { time: number; feedback: number; mix: number }
  /**
   * Optional secondary oscillator blended in to thicken the timbre.
   * `octave` is a multiplier on the fundamental (0.5 = one octave down).
   */
  blend?: { type: OscillatorType; gainRatio: number; octave: number }
}

const MOOD_EFFECTS: Record<Mood, MoodEffects> = {
  happy: {},
  sad: { reverseNotes: true },
  grumpy: {
    // A growling fifth below thickens grumpy into a low-end snarl.
    blend: { type: 'sawtooth', gainRatio: 0.45, octave: 0.5 },
  },
  thinking: {
    // Pensive echo — short delay + low feedback so notes hang for a beat.
    delay: { time: 0.22, feedback: 0.32, mix: 0.45 },
    // A reedy sawtooth an octave below shifts thinking away from happy's
    // pure sine and adds a contemplative weight.
    blend: { type: 'sawtooth', gainRatio: 0.35, octave: 0.5 },
  },
}

/* ── Per-mood scales ─────────────────────────────────────────
 * Each mood gets its own key + mode so the four feel musically
 * distinct rather than just being major/minor flavours of the
 * same scale.
 *
 *   happy    → D major (Ionian)        — bright, confident
 *   sad      → A natural minor         — descending, wistful (reversed)
 *   grumpy   → E phrygian              — dark, semitone-heavy, agitated
 *   thinking → F lydian                — dreamy, hangs in the air
 *
 * Eight-note ascending sequences (root → octave). The reverseNotes
 * effect on `sad` flips this into a falling lament.                    */

const SCALES: Record<Mood, number[]> = {
  // D4 E4 F#4 G4 A4 B4 C#5 D5
  happy: [293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 554.37, 587.33],
  // A3 B3 C4 D4 E4 F4 G4 A4
  sad: [220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0],
  // E3 F3 G3 A3 B3 C4 D4 E4 — phrygian's b2 (F natural) is the bite
  grumpy: [164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63],
  // F4 G4 A4 B4 C5 D5 E5 F5 — lydian's #4 (B natural) gives the float
  thinking: [349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 698.46],
}

function getNotesForMood(_theme: SoundTheme, mood: Mood): number[] {
  // Theme controls timbre + envelope; mood owns the pitch sequence.
  const base = SCALES[mood]
  return MOOD_EFFECTS[mood]?.reverseNotes ? [...base].reverse() : base
}

export function createFaceAudio(
  ctx: AudioContext,
  theme: SoundTheme,
  mood: Mood,
): FaceAudio {
  const notes = getNotesForMood(theme, mood)
  const effects = MOOD_EFFECTS[mood]

  // Build the delay bus once per audio instance — every voice taps this same
  // feedback loop so successive notes layer naturally.
  let delayInput: AudioNode | null = null
  if (effects?.delay) {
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
    playNote(index: number) {
      const noteIndex = index % notes.length
      const freq = notes[noteIndex]
      const now = ctx.currentTime

      const lifeOf = (peak: number) => {
        const env = ctx.createGain()
        env.gain.setValueAtTime(0, now)
        env.gain.linearRampToValueAtTime(peak, now + theme.attack)
        env.gain.linearRampToValueAtTime(
          theme.sustain * peak,
          now + theme.attack + theme.decay,
        )
        env.gain.linearRampToValueAtTime(
          0,
          now + theme.attack + theme.decay + theme.release,
        )
        return env
      }

      const sendVoice = (osc: OscillatorNode, env: GainNode) => {
        // Optional theme filter is in the chain only if defined.
        let chainHead: AudioNode = osc
        if (theme.filterFreq) {
          const filter = ctx.createBiquadFilter()
          filter.type = 'lowpass'
          filter.frequency.value = theme.filterFreq
          chainHead = filter
          osc.connect(filter)
          filter.connect(env)
        } else {
          osc.connect(env)
        }
        // Dry path always reaches the destination; wet path taps the delay
        // bus so feedback echoes carry the same envelope.
        env.connect(ctx.destination)
        if (delayInput) env.connect(delayInput)
        // referenced only for clarity — the chain head is already wired
        void chainHead
      }

      // Primary oscillator
      const osc = ctx.createOscillator()
      osc.type = theme.waveform
      osc.frequency.setValueAtTime(freq, now)
      const env = lifeOf(theme.gain)
      sendVoice(osc, env)
      osc.start(now)
      osc.stop(now + theme.attack + theme.decay + theme.release + 0.1)

      // Optional blended oscillator (e.g. thinking's sawtooth shadow)
      if (effects?.blend) {
        const blendOsc = ctx.createOscillator()
        blendOsc.type = effects.blend.type
        blendOsc.frequency.setValueAtTime(freq * effects.blend.octave, now)
        const blendEnv = lifeOf(theme.gain * effects.blend.gainRatio)
        sendVoice(blendOsc, blendEnv)
        blendOsc.start(now)
        blendOsc.stop(now + theme.attack + theme.decay + theme.release + 0.1)
      }
    },
  }
}

export function useFaceAudio(theme: SoundTheme, mood: Mood) {
  const ctxRef = useRef<AudioContext | null>(null)
  const audioRef = useRef<FaceAudio | null>(null)
  const moodRef = useRef<Mood>(mood)
  const themeRef = useRef<SoundTheme>(theme)

  // Rebuild audio when theme or mood changes. Effect mirrors prop → ref so
  // we never touch refs during render.
  useEffect(() => {
    if (theme !== themeRef.current || mood !== moodRef.current) {
      audioRef.current = null
      themeRef.current = theme
      moodRef.current = mood
    }
  }, [theme, mood])

  const ensureContext = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext()
    }
    // Browser autoplay policies start AudioContexts in "suspended" until
    // a user gesture. Call resume() lazily so the first click / hover
    // actually produces sound.
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume()
    }
    if (!audioRef.current) {
      audioRef.current = createFaceAudio(ctxRef.current, theme, mood)
    }
    return audioRef.current
  }, [theme, mood])

  const playNote = useCallback(
    (index: number) => {
      const audio = ensureContext()
      audio.playNote(index)
    },
    [ensureContext],
  )

  return { playNote }
}
