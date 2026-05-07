import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import ImageGrid from '@/components/shared/ImageGrid'

afterEach(() => cleanup())

const items = [
  { src: '/a.png', alt: 'a' },
  { src: '/b.png', alt: 'b' },
  { src: '/c.png', alt: 'c' },
]

describe('ImageGrid', () => {
  it('renders the staircase layout: one large + two stacked', () => {
    render(<ImageGrid items={items} />)
    expect(screen.getByAltText('a')).toBeInTheDocument()
    expect(screen.getByAltText('b')).toBeInTheDocument()
    expect(screen.getByAltText('c')).toBeInTheDocument()
  })

  it('renders empty placeholder when items array is empty', () => {
    render(<ImageGrid items={[]} />)
    expect(screen.getByText(/coming soon/i)).toBeInTheDocument()
  })

  it('renders only available items if fewer than 3', () => {
    render(<ImageGrid items={[items[0]]} />)
    expect(screen.getByAltText('a')).toBeInTheDocument()
    expect(screen.queryByAltText('b')).toBeNull()
  })
})
