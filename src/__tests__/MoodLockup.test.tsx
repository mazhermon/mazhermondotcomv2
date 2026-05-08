import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import MoodLockup from '@/components/shared/MoodLockup'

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

describe('MoodLockup', () => {
  it('renders the statement copy as the page heading', () => {
    render(<MoodLockup mood="happy" />)
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toBeInTheDocument()
    expect(h1.textContent).toMatch(/I make things on the web/i)
  })

  it('renders the mood word with a trailing full stop', () => {
    const { container } = render(<MoodLockup mood="happy" />)
    const word = container.querySelector('[data-mood-word]')
    expect(word?.textContent).toBe('happy.')
  })

  it('renders the mood word as individual letter spans for staggered animation', () => {
    const { container } = render(<MoodLockup mood="happy" />)
    const letters = container.querySelectorAll('[data-letter]')
    expect(letters).toHaveLength('happy.'.length)
    expect(Array.from(letters).map((el) => el.textContent).join('')).toBe('happy.')
  })

  it('exposes the mood as the word aria-label for screen readers', () => {
    const { container } = render(<MoodLockup mood="grumpy" />)
    const word = container.querySelector('[data-mood-word]') as HTMLElement
    expect(word.getAttribute('aria-label')).toBe('grumpy')
  })

  it('renders the attribution line including the mood word', () => {
    const { container } = render(<MoodLockup mood="grumpy" />)
    expect(screen.getByText(/currently/i)).toBeInTheDocument()
    const word = container.querySelector('[data-mood-word]')
    expect(word?.textContent).toBe('grumpy.')
  })

  it('updates the mood word when the mood prop changes', () => {
    const { container, rerender } = render(<MoodLockup mood="happy" />)
    expect(container.querySelector('[data-mood-word]')?.textContent).toBe('happy.')
    rerender(<MoodLockup mood="thinking" />)
    expect(container.querySelector('[data-mood-word]')?.textContent).toBe('thinking.')
  })
})
