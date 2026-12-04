import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Mock window.matchMedia for useSyncExternalStore in MazFace and other components
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Controllable IntersectionObserver mock. Tests trigger intersection via
// (globalThis as any).__triggerIntersect(el, isIntersecting).
type IOEntryInit = { target: Element; isIntersecting: boolean }
class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = []
  callback: (entries: IOEntryInit[]) => void
  elements = new Set<Element>()
  constructor(cb: (entries: IOEntryInit[]) => void) {
    this.callback = cb
    MockIntersectionObserver.instances.push(this)
  }
  observe(el: Element) {
    this.elements.add(el)
  }
  unobserve(el: Element) {
    this.elements.delete(el)
  }
  disconnect() {
    this.elements.clear()
  }
}
;(
  globalThis as unknown as { IntersectionObserver: unknown }
).IntersectionObserver =
  MockIntersectionObserver as unknown as typeof IntersectionObserver
;(globalThis as unknown as { __triggerIntersect: unknown }).__triggerIntersect =
  (el: Element, isIntersecting: boolean) => {
    for (const inst of MockIntersectionObserver.instances) {
      if (inst.elements.has(el)) {
        inst.callback([{ target: el, isIntersecting }])
      }
    }
  }
;(globalThis as unknown as { __resetIntersect: unknown }).__resetIntersect =
  () => {
    MockIntersectionObserver.instances = []
  }
