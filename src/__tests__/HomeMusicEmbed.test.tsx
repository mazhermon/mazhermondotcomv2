import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AudioGateProvider } from '@/components/audio/AudioGate'
import Home from '@/app/Home'

describe('Home hero music section', () => {
  it('renders a SoundCloud embed facade for the 9cups single', () => {
    render(
      <AudioGateProvider>
        <Home drawings={[]} />
      </AudioGateProvider>,
    )
    expect(
      screen.getByRole('button', {
        name: /Load the player for Catching a Feeling by 9cups/,
      }),
    ).toBeInTheDocument()
  })
})
