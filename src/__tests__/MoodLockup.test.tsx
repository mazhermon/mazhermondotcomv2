import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import MoodLockup from '@/components/shared/MoodLockup'

afterEach(() => cleanup())

describe('MoodLockup', () => {
  it('renders the statement copy as the page heading', () => {
    render(<MoodLockup mood="happy" />)
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toBeInTheDocument()
    expect(h1.textContent).toMatch(/I make things on the web/i)
  })

  it('renders the mood word with a trailing full stop', () => {
    render(<MoodLockup mood="happy" />)
    expect(screen.getByText('happy.')).toBeInTheDocument()
  })

  it('renders the attribution line including the mood word', () => {
    render(<MoodLockup mood="grumpy" />)
    expect(screen.getByText(/currently/i)).toBeInTheDocument()
    expect(screen.getByText('grumpy.')).toBeInTheDocument()
  })

  it('updates the mood word when the mood prop changes', () => {
    const { rerender } = render(<MoodLockup mood="happy" />)
    expect(screen.getByText('happy.')).toBeInTheDocument()
    rerender(<MoodLockup mood="thinking" />)
    expect(screen.getByText('thinking.')).toBeInTheDocument()
  })
})
