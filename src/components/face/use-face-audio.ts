'use client'

import { useRef, useCallback } from 'react'
import type { SoundTheme } from '@/lib/types'
import type { Mood } from '@/lib/types'

export interface FaceAudio {
  playNote: (index: number) => void
}

function getNotesForMood(theme: SoundTheme, mood: Mood): number[] {
  return mood === 'happy' ? theme.majorNotes : theme.minorNotes
}

export function createFaceAudio(
  ctx: AudioContext,
  theme: SoundTheme,
  mood: Mood,
): FaceAudio {
  const notes = getNotesForMood(theme, mood)

  return {
    playNote(index: number) {
      const noteIndex = index % notes.length
      const freq = notes[noteIndex]
      const now = ctx.currentTime

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = theme.waveform
      osc.frequency.setValueAtTime(freq, now)

      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(theme.gain, now + theme.attack)
      gain.gain.linearRampToValueAtTime(
        theme.sustain * theme.gain,
        now + theme.attack + theme.decay,
      )
      gain.gain.linearRampToValueAtTime(
        0,
        now + theme.attack + theme.decay + theme.release,
      )

      if (theme.filterFreq) {
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = theme.filterFreq
        osc.connect(filter)
        filter.connect(gain)
      } else {
        osc.connect(gain)
      }

      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + theme.attack + theme.decay + theme.release + 0.1)
    },
  }
}

export function useFaceAudio(theme: SoundTheme, mood: Mood) {
  const ctxRef = useRef<AudioContext | null>(null)
  const audioRef = useRef<FaceAudio | null>(null)
  const moodRef = useRef<Mood>(mood)
  const themeRef = useRef<SoundTheme>(theme)

  // Rebuild audio when theme or mood changes
  if (theme !== themeRef.current || mood !== moodRef.current) {
    audioRef.current = null
    themeRef.current = theme
    moodRef.current = mood
  }

  const ensureContext = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext()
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
