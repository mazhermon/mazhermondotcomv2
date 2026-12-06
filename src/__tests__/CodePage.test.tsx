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

  it('lists every project that has no section of its own', () => {
    renderPage()
    const titles = listedTitles()
    expect(titles).toHaveLength(
      CODE_PROJECTS.filter((p) => !p.featured && !p.spotlight).length,
    )
    expect(titles).not.toContain('mazhermon.com')
    expect(titles).not.toContain('HitMe chord suggester')
  })

  it('gives HitMe its own row with a screenshot, highlights and a way to try it', () => {
    renderPage()
    const row = within(
      screen.getByRole('region', { name: 'HitMe chord suggester' }),
    )
    expect(row.getByRole('img', { name: /HitMe/ })).toBeInTheDocument()
    expect(row.getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
    expect(row.getByRole('link', { name: /try HitMe/i })).toHaveAttribute(
      'href',
      'https://hitme.mazhermon.com/',
    )
  })

  it('gives 9cups its own row, linking to the site and its code', () => {
    renderPage()
    const row = within(screen.getByRole('region', { name: '9cups website' }))
    expect(row.getByRole('img', { name: /9cups/i })).toBeInTheDocument()
    expect(row.getByRole('link', { name: /try 9cups/i })).toHaveAttribute(
      'href',
      'https://9cups.mazhermon.com/',
    )
    expect(row.getByRole('link', { name: /code on GitHub/i })).toHaveAttribute(
      'href',
      'https://github.com/mazhermon/9cupsWebsite',
    )
  })

  it('puts the spotlight rows above the mazhermon.com case study', () => {
    renderPage()
    const hitme = screen.getByRole('region', { name: 'HitMe chord suggester' })
    const featured = screen.getByRole('region', { name: 'mazhermon.com.' })
    expect(
      hitme.compareDocumentPosition(featured) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('links the featured case study to its code on GitHub', () => {
    renderPage()
    const featured = within(
      screen.getByRole('region', { name: 'mazhermon.com.' }),
    )
    expect(
      featured.getByRole('link', { name: /code on GitHub/i }),
    ).toHaveAttribute('href', 'https://github.com/mazhermon/mazhermondotcomv2')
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
    expect(listedTitles()).toHaveLength(
      CODE_PROJECTS.filter((p) => !p.featured && !p.spotlight).length,
    )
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
