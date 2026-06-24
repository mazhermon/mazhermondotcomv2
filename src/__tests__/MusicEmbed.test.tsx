import { render, screen, act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import MusicEmbed from '@/components/music/MusicEmbed'

declare global {
  // eslint-disable-next-line no-var
  var __triggerIntersect: (el: Element, isIntersecting: boolean) => void
  // eslint-disable-next-line no-var
  var __resetIntersect: () => void
}

describe('MusicEmbed', () => {
  beforeEach(() => globalThis.__resetIntersect())
  afterEach(() => globalThis.__resetIntersect())

  it('shows the facade and no iframe before the embed is in view', () => {
    render(
      <MusicEmbed
        alias="9cups"
        title="Catching a Feeling"
        soundcloudUrl="https://soundcloud.com/dj9cups/catching-a-feeling"
        big
      />,
    )
    expect(screen.queryByTitle(/9cups — Catching a Feeling/)).toBeNull()
    expect(
      screen.getByRole('button', { name: /Load the player/ }),
    ).toBeInTheDocument()
  })

  it('mounts the iframe once the embed scrolls into view', () => {
    const { container } = render(
      <MusicEmbed
        alias="9cups"
        title="Catching a Feeling"
        soundcloudUrl="https://soundcloud.com/dj9cups/catching-a-feeling"
        big
      />,
    )
    const wrapper = container.firstElementChild as Element
    act(() => globalThis.__triggerIntersect(wrapper, true))
    expect(
      screen.getByTitle(/9cups — Catching a Feeling/),
    ).toBeInTheDocument()
  })
})
