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
  it('renders 5 mood buttons', () => {
    render(<EmotionSelector {...defaultProps} />)
    const buttons = screen.getAllByRole('button', { name: /happy|sad|thoughtful|grumpy|thinking/i })
    // 5 mood buttons exist (there are also 7 scheme buttons)
    expect(buttons.filter(b => b.getAttribute('aria-label')?.match(/^(happy|sad|thoughtful|grumpy|thinking)$/))).toHaveLength(5)
  })

  it('marks the active mood button as aria-pressed=true', () => {
    render(<EmotionSelector {...defaultProps} mood="sad" />)
    expect(screen.getByRole('button', { name: 'sad' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'happy' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('calls onMoodChange with the clicked mood', async () => {
    const onMoodChange = vi.fn()
    render(<EmotionSelector {...defaultProps} onMoodChange={onMoodChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'thoughtful' }))
    expect(onMoodChange).toHaveBeenCalledWith('thoughtful')
  })
})
