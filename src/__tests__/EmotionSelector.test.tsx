import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EmotionSelector from '@/components/face/EmotionSelector'

afterEach(() => {
  cleanup()
})

const defaultProps = {
  mood: 'happy' as const,
  schemeIndex: 0,
  onSelect: vi.fn(),
  onMoodChange: vi.fn(),
}

describe('EmotionSelector mood buttons', () => {
  it('renders 5 mood buttons with correct aria-labels', () => {
    render(<EmotionSelector {...defaultProps} />)
    const moods = ['happy', 'sad', 'thoughtful', 'grumpy', 'thinking']
    for (const m of moods) {
      expect(screen.getByRole('button', { name: m })).toBeInTheDocument()
    }
  })

  it('marks the active mood button as aria-pressed=true', () => {
    render(<EmotionSelector {...defaultProps} mood="sad" />)
    expect(screen.getByRole('button', { name: 'sad' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'happy' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('only one mood button is pressed at a time', () => {
    render(<EmotionSelector {...defaultProps} mood="thoughtful" />)
    const moods = ['happy', 'sad', 'thoughtful', 'grumpy', 'thinking']
    for (const m of moods) {
      const btn = screen.getByRole('button', { name: m })
      expect(btn).toHaveAttribute('aria-pressed', m === 'thoughtful' ? 'true' : 'false')
    }
  })

  it('calls onMoodChange with the clicked mood', async () => {
    const onMoodChange = vi.fn()
    render(<EmotionSelector {...defaultProps} onMoodChange={onMoodChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'thoughtful' }))
    expect(onMoodChange).toHaveBeenCalledWith('thoughtful')
  })

  it('renders SVG inside mood buttons', () => {
    render(<EmotionSelector {...defaultProps} />)
    const happyBtn = screen.getByRole('button', { name: 'happy' })
    expect(happyBtn.querySelector('svg')).not.toBeNull()
  })
})
