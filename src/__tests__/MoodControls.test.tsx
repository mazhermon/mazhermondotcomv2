import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MoodControls from '@/components/shared/MoodControls'

afterEach(() => cleanup())

const defaultProps = {
  mood: 'happy' as const,
  view: 'sketch' as const,
  onMoodPresetSelect: vi.fn(),
  onViewChange: vi.fn(),
}

describe('MoodControls mood buttons', () => {
  it('renders 4 sketch moods + 2 particle-view moods in a single radiogroup', () => {
    render(<MoodControls {...defaultProps} />)
    const group = screen.getByRole('radiogroup', { name: /sometimes I am/i })
    expect(group).toBeInTheDocument()
    for (const m of ['happy', 'sad', 'grumpy', 'thinking', 'dotty', 'spacey']) {
      expect(screen.getByRole('radio', { name: m })).toBeInTheDocument()
    }
  })

  it('marks the active mood with aria-checked=true when view is sketch', () => {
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

  it('marks dotty active when view=particles2d (mood pills unchecked)', () => {
    render(<MoodControls {...defaultProps} view="particles2d" />)
    expect(screen.getByRole('radio', { name: 'dotty' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByRole('radio', { name: 'happy' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
  })

  it('marks spacey active when view=particles3d', () => {
    render(<MoodControls {...defaultProps} view="particles3d" />)
    expect(screen.getByRole('radio', { name: 'spacey' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  it('calls onMoodPresetSelect with the clicked mood', async () => {
    const onMoodPresetSelect = vi.fn()
    render(
      <MoodControls
        {...defaultProps}
        onMoodPresetSelect={onMoodPresetSelect}
      />,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'sad' }))
    expect(onMoodPresetSelect).toHaveBeenCalledWith('sad')
  })

  it('calls onViewChange with particles2d when dotty is clicked', async () => {
    const onViewChange = vi.fn()
    render(<MoodControls {...defaultProps} onViewChange={onViewChange} />)
    await userEvent.click(screen.getByRole('radio', { name: 'dotty' }))
    expect(onViewChange).toHaveBeenCalledWith('particles2d')
  })

  it('calls onViewChange with particles3d when spacey is clicked', async () => {
    const onViewChange = vi.fn()
    render(<MoodControls {...defaultProps} onViewChange={onViewChange} />)
    await userEvent.click(screen.getByRole('radio', { name: 'spacey' }))
    expect(onViewChange).toHaveBeenCalledWith('particles3d')
  })

  it('renders the "sometimes I am:" label above the radiogroup', () => {
    render(<MoodControls {...defaultProps} />)
    expect(screen.getByText(/sometimes I am/i)).toBeInTheDocument()
    const group = screen.getByRole('radiogroup')
    expect(group).toHaveAccessibleName(/sometimes I am/i)
  })
})
