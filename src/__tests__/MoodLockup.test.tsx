import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import MoodLockup from '@/components/shared/MoodLockup'

afterEach(() => cleanup())

describe('MoodLockup', () => {
  it('renders preamble "SOMETIMES I AM" and the mood word with trailing full stop', () => {
    render(<MoodLockup mood="happy" />)
    expect(screen.getByText(/SOMETIMES/)).toBeInTheDocument()
    expect(screen.getByText(/I AM/)).toBeInTheDocument()
    expect(screen.getByText('happy.')).toBeInTheDocument()
  })

  it('updates the mood word when mood prop changes', () => {
    const { rerender } = render(<MoodLockup mood="happy" />)
    expect(screen.getByText('happy.')).toBeInTheDocument()
    rerender(<MoodLockup mood="thinking" />)
    expect(screen.getByText('thinking.')).toBeInTheDocument()
  })
})
