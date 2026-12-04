import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AudioGateProvider } from '@/components/audio/AudioGate'
import CodePage from '@/app/code/CodePage'
import { CODE_PROJECTS } from '@/lib/projects'

vi.mock('@/components/layout/SiteNav', () => ({
  default: () => <nav data-testid="site-nav-stub" />,
}))
// WebGL figure and the sequencer have their own tests; stub them here.
vi.mock('@/components/shared/LazyLifeFigure', () => ({
  default: () => <div data-testid="life-figure-stub" />,
}))
vi.mock('next/dynamic', () => ({
  default: () => () => <div data-testid="music-grid-stub" />,
}))

function renderPage() {
  return render(
    <AudioGateProvider>
      <CodePage />
    </AudioGateProvider>,
  )
}
const projectList = () => {
  const section = screen.getByRole('region', { name: /everything else/i })
  return within(section)
}
const listedTitles = () =>
  projectList()
    .getAllByRole('heading', { level: 3 })
    .map((h) => h.textContent)

afterEach(() => cleanup())

describe('CodePage', () => {
  it('has exactly one h1', () => {
    renderPage()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('lists every non-featured project, HitMe first', () => {
    renderPage()
    const titles = listedTitles()
    expect(titles[0]).toBe('HitMe chord suggester')
    expect(titles).toHaveLength(CODE_PROJECTS.filter((p) => !p.featured).length)
    expect(titles).not.toContain('mazhermon.com')
  })

  it('filters the list by tag, and All resets it', () => {
    renderPage()
    const filters = within(screen.getByRole('group', { name: 'Filter by tag' }))
    fireEvent.click(filters.getByRole('button', { name: 'education' }))
    expect(filters.getByRole('button', { name: 'education' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(listedTitles().sort()).toEqual([
      'Mazmatics Stats Playground',
      'Mazmatics website',
    ])

    fireEvent.click(filters.getByRole('button', { name: 'All' }))
    expect(listedTitles()[0]).toBe('HitMe chord suggester')
  })

  it('the figure sound button is named by its visible text and toggles sound', () => {
    renderPage()
    const button = screen.getByRole('button', { name: 'BETTER WITH SOUND' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(button)
    expect(screen.getByRole('button', { name: 'SOUND ON' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
