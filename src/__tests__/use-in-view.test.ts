import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useInView } from '@/lib/use-in-view'

declare global {
  // eslint-disable-next-line no-var
  var __triggerIntersect: (el: Element, isIntersecting: boolean) => void
  // eslint-disable-next-line no-var
  var __resetIntersect: () => void
}

// Note: the "scrolls into view → inView flips true" coverage lives in
// MusicEmbed.test.tsx (integration). renderHook makes ref-attachment fiddly
// because the effect fires on mount when ref.current is still null, so the
// observer never registers the element. Moving it to the integration test
// (as directed by the brief) gives more reliable coverage.

describe('useInView', () => {
  beforeEach(() => globalThis.__resetIntersect())
  afterEach(() => globalThis.__resetIntersect())

  it('starts false before any intersection', () => {
    const { result } = renderHook(() => useInView<HTMLDivElement>())
    // ref.current is null on mount, so the observer never registers an
    // element and inView stays false until something scrolls into view.
    expect(result.current[1]).toBe(false)
  })
})
