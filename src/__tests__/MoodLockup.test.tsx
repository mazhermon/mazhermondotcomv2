import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import MoodLockup from '@/components/shared/MoodLockup'

afterEach(() => cleanup())

describe('MoodLockup', () => {
  it('renders preamble "SOMETIMES I AM" and the mood word with trailing full stop', () => {
    render(<MoodLockup mood="happy" issue="№ 04" meta="2026 — vol. ii" />)
    expect(screen.getByText(/SOMETIMES/)).toBeInTheDocument()
    expect(screen.getByText(/I AM/)).toBeInTheDocument()
    expect(screen.getByText('happy.')).toBeInTheDocument()
  })

  it('renders the issue label and meta text', () => {
    render(<MoodLockup mood="grumpy" issue="№ 04" meta="2026 — vol. ii" />)
    expect(screen.getByText('№ 04')).toBeInTheDocument()
    expect(screen.getByText('2026 — vol. ii')).toBeInTheDocument()
  })

  it('updates the mood word when mood prop changes', () => {
    const { rerender } = render(
      <MoodLockup mood="happy" issue="№ 04" meta="2026 — vol. ii" />,
    )
    expect(screen.getByText('happy.')).toBeInTheDocument()
    rerender(<MoodLockup mood="thinking" issue="№ 04" meta="2026 — vol. ii" />)
    expect(screen.getByText('thinking.')).toBeInTheDocument()
  })
})
