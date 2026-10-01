import { render, screen, act, fireEvent, within } from '@testing-library/react'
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
      screen.getByRole('button', { name: /Play Catching a Feeling by 9cups/ }),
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

  it("loadOn='click' ignores scroll and loads + autoplays only when pressed", () => {
    const { container } = render(
      <MusicEmbed
        alias="9cups"
        title="Catching a Feeling"
        soundcloudUrl="https://soundcloud.com/dj9cups/catching-a-feeling"
        big
        loadOn="click"
        facade="player"
      />,
    )
    const wrapper = container.firstElementChild as Element
    const view = within(container)
    act(() => globalThis.__triggerIntersect(wrapper, true))
    expect(view.queryByTitle(/9cups — Catching a Feeling/)).toBeNull()

    fireEvent.click(
      view.getByRole('button', { name: /Play Catching a Feeling by 9cups/ }),
    )
    const iframe = view.getByTitle(/9cups — Catching a Feeling/)
    expect(iframe.getAttribute('src')).toContain('auto_play=true')
  })
})
