import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AudioGateProvider } from '@/components/audio/AudioGate'
import SiteNav from '@/components/layout/SiteNav'

const nav = vi.hoisted(() => ({ pathname: '/music' }))
vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname }))

function renderNav() {
  return render(
    <AudioGateProvider>
      <main id="main" />
      <SiteNav />
    </AudioGateProvider>,
  )
}

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
})

describe('SiteNav', () => {
  it('starts with a skip link to the main content', () => {
    renderNav()
    const skip = screen.getByRole('link', { name: 'Skip to content' })
    expect(skip).toHaveAttribute('href', '#main')
  })

  it('marks the current section active, and only that one', () => {
    renderNav()
    const desktop = screen.getAllByRole('list')[0]
    const active = within(desktop)
      .getAllByRole('link')
      .filter((a) => a.hasAttribute('data-active'))
    expect(active.map((a) => a.textContent)).toEqual(['Music'])
  })

  it('opens the mobile drawer, locks scroll, and closes on Escape', () => {
    renderNav()
    const button = screen.getByRole('button', { name: 'Open menu' })
    expect(button).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(button)
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(document.body.style.overflow).toBe('hidden')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(document.body.style.overflow).toBe('')
  })

  it('keeps hidden drawer links out of the tab order', () => {
    const { container } = renderNav()
    const drawerLinks = container.querySelectorAll('#site-nav-drawer a')
    expect(drawerLinks.length).toBe(4)
    for (const a of drawerLinks) expect(a).toHaveAttribute('tabindex', '-1')
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    for (const a of drawerLinks) expect(a).toHaveAttribute('tabindex', '0')
  })
})

describe('AudioToggle', () => {
  it('keeps a stable name and reports state through aria-pressed', () => {
    renderNav()
    const toggle = screen.getByRole('button', { name: 'Sound' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'Sound' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
