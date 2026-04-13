import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EmotionSelector from '@/components/face/EmotionSelector'

afterEach(() => {
  cleanup()
})

const defaultProps = {
  mood: 'happy' as const,
  colourIndex: 0,
  onMoodPresetSelect: vi.fn(),
  onSchemeSelect: vi.fn(),
}

describe('EmotionSelector mood buttons', () => {
  it('renders 4 mood buttons with correct aria-labels', () => {
    render(<EmotionSelector {...defaultProps} />)
    const moods = ['happy', 'sad', 'grumpy', 'thinking']
    for (const m of moods) {
      expect(screen.getByRole('button', { name: m })).toBeInTheDocument()
    }
  })

  it('does not render a thoughtful button', () => {
    render(<EmotionSelector {...defaultProps} />)
    expect(screen.queryByRole('button', { name: 'thoughtful' })).toBeNull()
  })

  it('marks the active mood button as aria-pressed=true', () => {
    render(<EmotionSelector {...defaultProps} mood="sad" />)
    expect(screen.getByRole('button', { name: 'sad' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'happy' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('only one mood button is pressed at a time', () => {
    render(<EmotionSelector {...defaultProps} mood="grumpy" />)
    const moods = ['happy', 'sad', 'grumpy', 'thinking']
    for (const m of moods) {
      const btn = screen.getByRole('button', { name: m })
      expect(btn).toHaveAttribute('aria-pressed', m === 'grumpy' ? 'true' : 'false')
    }
  })

  it('calls onMoodPresetSelect with the clicked mood', async () => {
    const onMoodPresetSelect = vi.fn()
    render(<EmotionSelector {...defaultProps} onMoodPresetSelect={onMoodPresetSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'grumpy' }))
    expect(onMoodPresetSelect).toHaveBeenCalledWith('grumpy')
  })

  it('renders SVG inside mood buttons', () => {
    render(<EmotionSelector {...defaultProps} />)
    const happyBtn = screen.getByRole('button', { name: 'happy' })
    expect(happyBtn.querySelector('svg')).not.toBeNull()
  })
})
