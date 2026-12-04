import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAfterIdle } from '@/lib/use-after-idle'

function setReadyState(state: DocumentReadyState) {
  Object.defineProperty(document, 'readyState', {
    value: state,
    configurable: true,
  })
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  setReadyState('complete')
  delete (window as Partial<Window>).requestIdleCallback
  delete (window as Partial<Window>).cancelIdleCallback
})

describe('useAfterIdle', () => {
  it('stays false until the fallback timeout after load, then flips true', () => {
    setReadyState('complete')
    const { result } = renderHook(() => useAfterIdle())
    expect(result.current).toBe(false)
    act(() => vi.advanceTimersByTime(1199))
    expect(result.current).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe(true)
  })

  it('waits for the load event when the page is still loading', () => {
    setReadyState('loading')
    const { result } = renderHook(() => useAfterIdle())
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current).toBe(false)
    act(() => {
      window.dispatchEvent(new Event('load'))
      vi.advanceTimersByTime(1200)
    })
    expect(result.current).toBe(true)
  })

  it('uses requestIdleCallback when the browser has it', () => {
    let idle: (() => void) | undefined
    window.requestIdleCallback = vi.fn((cb: IdleRequestCallback) => {
      idle = () => cb({} as IdleDeadline)
      return 7
    })
    window.cancelIdleCallback = vi.fn()
    const { result, unmount } = renderHook(() => useAfterIdle())
    expect(window.requestIdleCallback).toHaveBeenCalledWith(
      expect.any(Function),
      { timeout: 2500 },
    )
    act(() => idle!())
    expect(result.current).toBe(true)
    unmount()
    expect(window.cancelIdleCallback).toHaveBeenCalledWith(7)
  })

  it('does nothing if unmounted before going idle', () => {
    const { result, unmount } = renderHook(() => useAfterIdle())
    unmount()
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current).toBe(false)
  })
})
