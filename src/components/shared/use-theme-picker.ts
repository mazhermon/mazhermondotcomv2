'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  DEFAULT_THEME_STATE,
  type SectionId,
  type ThemeState,
} from '@/lib/section-themes'

const STORAGE_KEY = 'maz-themes-v1'

function readStored(): ThemeState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ThemeState
    if (
      parsed &&
      typeof parsed === 'object' &&
      'selected' in parsed &&
      'preferred' in parsed
    ) {
      return parsed
    }
  } catch {
    // corrupt storage → fall through to defaults
  }
  return null
}

function persist(state: ThemeState) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota / privacy errors
  }
}

export function useThemePicker() {
  // start with defaults so SSR + first paint match; hydrate from storage in effect
  const [state, setState] = useState<ThemeState>(DEFAULT_THEME_STATE)
  const [hydrated, setHydrated] = useState(false)

  // Hydrate from storage *after* mount on purpose: starting from defaults
  // keeps SSR and first client paint identical, then we sync to the stored
  // value. A lazy useState initializer would read storage during render and
  // cause a hydration mismatch — so the set-state-in-effect rule is a false
  // positive here.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const stored = readStored()
    if (stored) setState(stored)
    setHydrated(true)
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  const select = useCallback((section: SectionId, paletteId: string) => {
    setState((prev) => {
      const next: ThemeState = {
        selected: { ...prev.selected, [section]: paletteId },
        preferred: prev.preferred,
      }
      persist(next)
      return next
    })
  }, [])

  const togglePreferred = useCallback(
    (section: SectionId, paletteId: string) => {
      setState((prev) => {
        const isCurrentlyPreferred = prev.preferred[section] === paletteId
        const next: ThemeState = {
          selected: prev.selected,
          preferred: {
            ...prev.preferred,
            [section]: isCurrentlyPreferred ? null : paletteId,
          },
        }
        persist(next)
        return next
      })
    },
    [],
  )

  const reset = useCallback(() => {
    setState(DEFAULT_THEME_STATE)
    persist(DEFAULT_THEME_STATE)
  }, [])

  return { state, select, togglePreferred, reset, hydrated }
}
