import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MoodControls from '@/components/shared/MoodControls'

afterEach(() => cleanup())

const defaultProps = {
  mood: 'happy' as const,
  onMoodPresetSelect: vi.fn(),
}

describe('MoodControls mood buttons', () => {
  it('renders 4 mood radios in a single radiogroup', () => {
    render(<MoodControls {...defaultProps} />)
    const group = screen.getByRole('radiogroup', { name: /sometimes I am/i })
    expect(group).toBeInTheDocument()
    for (const m of ['happy', 'sad', 'grumpy', 'thinking']) {
      expect(screen.getByRole('radio', { name: m })).toBeInTheDocument()
    }
  })

  it('marks the active mood with aria-checked=true', () => {
    render(<MoodControls {...defaultProps} mood="grumpy" />)
    expect(screen.getByRole('radio', { name: 'grumpy' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByRole('radio', { name: 'happy' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
  })

  it('calls onMoodPresetSelect with the clicked mood', async () => {
    const onMoodPresetSelect = vi.fn()
    render(
      <MoodControls {...defaultProps} onMoodPresetSelect={onMoodPresetSelect} />,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'sad' }))
    expect(onMoodPresetSelect).toHaveBeenCalledWith('sad')
  })

  it('renders the "sometimes I am:" label above the radiogroup', () => {
    render(<MoodControls {...defaultProps} />)
    expect(screen.getByText(/sometimes I am/i)).toBeInTheDocument()
    const group = screen.getByRole('radiogroup')
    expect(group).toHaveAccessibleName(/sometimes I am/i)
  })
})
