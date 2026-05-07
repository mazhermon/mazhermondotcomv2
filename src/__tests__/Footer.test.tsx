import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import Footer from '@/components/shared/Footer'

afterEach(() => cleanup())

describe('Footer', () => {
  it('renders the wordmark', () => {
    render(<Footer />)
    expect(screen.getByText('Maz Hermon')).toBeInTheDocument()
  })

  it('renders contact email link', () => {
    render(<Footer />)
    const link = screen.getByRole('link', { name: /mazhermon@gmail\.com/i })
    expect(link).toHaveAttribute('href', 'mailto:mazhermon@gmail.com')
  })

  it('renders the back-to-top link', () => {
    render(<Footer />)
    const link = screen.getByRole('link', { name: /top/i })
    expect(link).toHaveAttribute('href', '#top')
  })

  it('renders social links (GitHub, Bluesky)', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: /github/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /bluesky/i })).toBeInTheDocument()
  })
})
