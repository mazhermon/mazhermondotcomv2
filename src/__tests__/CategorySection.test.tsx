import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import CategorySection from '@/components/shared/CategorySection'

afterEach(() => cleanup())

describe('CategorySection', () => {
  it('renders index, heading, blurb, cta href, and preview slot children', () => {
    render(
      <CategorySection
        index="§ 01"
        title="Code"
        blurb="Experiments and shipped tools."
        ctaHref="/code"
        ctaLabel="See all code"
        tone="warm"
      >
        <div data-testid="preview">preview</div>
      </CategorySection>,
    )
    expect(screen.getByText('§ 01')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Code' })).toBeInTheDocument()
    expect(screen.getByText('Experiments and shipped tools.')).toBeInTheDocument()
    const cta = screen.getByRole('link', { name: /see all code/i })
    expect(cta).toHaveAttribute('href', '/code')
    expect(screen.getByTestId('preview')).toBeInTheDocument()
  })

  it('applies tone="warm" data attribute', () => {
    const { container } = render(
      <CategorySection
        index="§ 02"
        title="Music"
        blurb="b"
        ctaHref="/music"
        ctaLabel="See all music"
        tone="warm"
      >
        <div />
      </CategorySection>,
    )
    expect(container.querySelector('[data-tone="warm"]')).not.toBeNull()
  })

  it('applies tone="cool" data attribute', () => {
    const { container } = render(
      <CategorySection
        index="§ 03"
        title="Mazmatics"
        blurb="b"
        ctaHref="/mazmatics"
        ctaLabel="See all"
        tone="cool"
      >
        <div />
      </CategorySection>,
    )
    expect(container.querySelector('[data-tone="cool"]')).not.toBeNull()
  })
})
