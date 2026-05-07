import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MoodControls from '@/components/shared/MoodControls'

afterEach(() => cleanup())

const defaultProps = {
  mood: 'happy' as const,
  colourIndex: 0,
  onMoodPresetSelect: vi.fn(),
  onSchemeSelect: vi.fn(),
}

describe('MoodControls mood buttons', () => {
  it('renders 4 mood buttons with correct aria-labels', () => {
    render(<MoodControls {...defaultProps} />)
    for (const m of ['happy', 'sad', 'grumpy', 'thinking']) {
      expect(screen.getByRole('button', { name: m })).toBeInTheDocument()
    }
  })

  it('renders the mood label text underneath each icon', () => {
    render(<MoodControls {...defaultProps} />)
    const happyBtn = screen.getByRole('button', { name: 'happy' })
    expect(happyBtn.textContent).toContain('happy')
  })

  it('marks the active mood as aria-pressed=true', () => {
    render(<MoodControls {...defaultProps} mood="grumpy" />)
    expect(screen.getByRole('button', { name: 'grumpy' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'happy' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('calls onMoodPresetSelect with the clicked mood', async () => {
    const onMoodPresetSelect = vi.fn()
    render(
      <MoodControls {...defaultProps} onMoodPresetSelect={onMoodPresetSelect} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'sad' }))
    expect(onMoodPresetSelect).toHaveBeenCalledWith('sad')
  })

  it('renders 7 colour scheme swatches', () => {
    render(<MoodControls {...defaultProps} />)
    const swatches = screen
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-label')?.includes('/'))
    expect(swatches).toHaveLength(7)
  })

  it('marks the active swatch as aria-pressed=true', () => {
    render(<MoodControls {...defaultProps} colourIndex={2} />)
    const swatches = screen
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-label')?.includes('/'))
    expect(swatches[2]).toHaveAttribute('aria-pressed', 'true')
    expect(swatches[0]).toHaveAttribute('aria-pressed', 'false')
  })

  it('calls onSchemeSelect with the clicked index', async () => {
    const onSchemeSelect = vi.fn()
    render(<MoodControls {...defaultProps} onSchemeSelect={onSchemeSelect} />)
    const swatches = screen
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-label')?.includes('/'))
    await userEvent.click(swatches[3])
    expect(onSchemeSelect).toHaveBeenCalledWith(3)
  })
})
