import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import MoodWord from '@/components/shared/MoodWord'

vi.mock('@gsap/react', () => ({
  useGSAP: (fn: () => void) => {
    fn()
  },
}))

vi.mock('gsap', () => {
  const tl = {
    to: vi.fn().mockReturnThis(),
    fromTo: vi.fn().mockReturnThis(),
    call: vi.fn().mockReturnThis(),
  }
  return {
    default: {
      set: vi.fn(),
      to: vi.fn(),
      fromTo: vi.fn(),
      timeline: vi.fn(() => tl),
      registerPlugin: vi.fn(),
    },
  }
})

afterEach(() => cleanup())

describe('MoodWord', () => {
  it('renders the mood word with a trailing full stop', () => {
    const { container } = render(<MoodWord mood="happy" />)
    const word = container.querySelector('[data-mood-word]')
    expect(word?.textContent).toBe('happy.')
  })

  it('renders the mood word as individual letter spans for staggered animation', () => {
    const { container } = render(<MoodWord mood="happy" />)
    const letters = container.querySelectorAll('[data-letter]')
    expect(letters).toHaveLength('happy.'.length)
    expect(
      Array.from(letters)
        .map((el) => el.textContent)
        .join(''),
    ).toBe('happy.')
  })

  it('exposes the displayed word as the aria-label for screen readers', () => {
    const { container } = render(<MoodWord mood="grumpy" />)
    const word = container.querySelector('[data-mood-word]') as HTMLElement
    expect(word.getAttribute('aria-label')).toBe('grumpy')
  })

  it('uses displayWord to override the rendered text but keeps mood for animation', () => {
    const { container } = render(<MoodWord mood="happy" displayWord="dotty" />)
    const word = container.querySelector('[data-mood-word]') as HTMLElement
    expect(word.textContent).toBe('dotty.')
    expect(word.getAttribute('aria-label')).toBe('dotty')
  })

  it('updates the mood word when the mood prop changes', () => {
    const { container, rerender } = render(<MoodWord mood="happy" />)
    expect(container.querySelector('[data-mood-word]')?.textContent).toBe(
      'happy.',
    )
    rerender(<MoodWord mood="thinking" />)
    expect(container.querySelector('[data-mood-word]')?.textContent).toBe(
      'thinking.',
    )
  })
})
