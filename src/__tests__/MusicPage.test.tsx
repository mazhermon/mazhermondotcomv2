import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import MusicPage from '@/app/music/MusicPage'
import { ALIAS_ORDER, COVERS } from '@/lib/music-aliases'

vi.mock('@/components/layout/SiteNav', () => ({
  default: () => <nav data-testid="site-nav-stub" />,
}))

afterEach(() => cleanup())

describe('MusicPage', () => {
  it('has one h1 and a heading per alias, in order', () => {
    render(<MusicPage />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const aliasHeadings = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent)
      .filter((t) => (ALIAS_ORDER as readonly string[]).includes(t ?? ''))
    expect(aliasHeadings).toEqual([...ALIAS_ORDER])
  })

  it('links every record-crate sleeve to an alias section that exists', () => {
    const { container } = render(<MusicPage />)
    const crate = screen.getByRole('list', { name: 'Release artwork' })
    const links = within(crate).getAllByRole('link')
    expect(links).toHaveLength(COVERS.length)
    for (const link of links) {
      const id = link.getAttribute('href')!.replace(/^#/, '')
      expect(
        container.querySelector(`section#${CSS.escape(id)}`),
        id,
      ).toBeTruthy()
    }
  })

  it('gives every sleeve a descriptive alt with title and alias', () => {
    render(<MusicPage />)
    for (const c of COVERS) {
      expect(
        screen.getByAltText(`${c.title} by ${c.alias}`),
      ).toBeInTheDocument()
    }
  })

  it('opens external links in a new tab without leaking the opener', () => {
    const { container } = render(<MusicPage />)
    const external = container.querySelectorAll('a[target="_blank"]')
    expect(external.length).toBeGreaterThan(0)
    for (const a of external)
      expect(a.getAttribute('rel')).toMatch(/noreferrer|noopener/)
  })
})
