import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import MoodLockup from '@/components/shared/MoodLockup'

afterEach(() => cleanup())

describe('MoodLockup', () => {
  it('renders the greeting and body as the page heading', () => {
    render(<MoodLockup />)
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toBeInTheDocument()
    expect(h1.textContent).toMatch(/Hi, I[’']m Maz\./)
    expect(h1.textContent).toMatch(/I make things on the web/i)
  })

  it('hides the body line when hideBody is set', () => {
    render(<MoodLockup hideBody />)
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1.textContent).toMatch(/Hi, I[’']m Maz\./)
    expect(h1.textContent).not.toMatch(/I make things on the web/i)
  })
})
