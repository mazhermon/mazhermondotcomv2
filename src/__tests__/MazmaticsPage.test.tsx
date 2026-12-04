import { render, cleanup } from '@testing-library/react'
import { describe, expect, it, vi, afterEach } from 'vitest'
import MazmaticsPage from '@/app/mazmatics/MazmaticsPage'

// SiteNav uses AudioToggle which requires <AudioGateProvider> from root layout.
// Stub it out so page-level tests stay isolated.
vi.mock('@/components/layout/SiteNav', () => ({
  default: () => <nav data-testid="site-nav-stub" />,
}))

afterEach(() => cleanup())

describe('MazmaticsPage', () => {
  it('renders the decorative Lindy character', () => {
    const { container } = render(<MazmaticsPage />)
    const lindy = container.querySelector('img[src*="lindy"]')
    expect(lindy).toBeTruthy()
    expect(lindy).toHaveAttribute('aria-hidden', 'true')
    expect(lindy).toHaveAttribute('alt', '')
  })

  it('still names both Mazmatics projects distinctly', () => {
    const { getAllByText } = render(<MazmaticsPage />)
    expect(getAllByText(/Visit mazmatics\.com/).length).toBeGreaterThanOrEqual(
      1,
    )
    expect(
      getAllByText(/nzstats\.mazmatics\.com/).length,
    ).toBeGreaterThanOrEqual(1)
  })
})
