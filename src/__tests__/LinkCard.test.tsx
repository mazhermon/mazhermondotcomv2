import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import LinkCard from '@/components/shared/LinkCard'

afterEach(() => cleanup())

describe('LinkCard', () => {
  it('renders title and blurb inside a link to href', () => {
    render(
      <LinkCard
        href="https://example.com/x"
        title="Experiment One"
        blurb="A short note about it"
        kind="external"
      />,
    )
    const link = screen.getByRole('link', { name: /experiment one/i })
    expect(link).toHaveAttribute('href', 'https://example.com/x')
    expect(screen.getByText('A short note about it')).toBeInTheDocument()
  })

  it('shows ↗ glyph for external kind', () => {
    render(<LinkCard href="#" title="t" blurb="b" kind="external" />)
    expect(screen.getByText('↗')).toBeInTheDocument()
  })

  it('shows ⤓ glyph for embed kind', () => {
    render(<LinkCard href="#" title="t" blurb="b" kind="embed" />)
    expect(screen.getByText('⤓')).toBeInTheDocument()
  })

  it('marks external links with target=_blank and rel=noopener', () => {
    render(<LinkCard href="https://x" title="t" blurb="b" kind="external" />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toMatch(/noopener/)
  })
})
