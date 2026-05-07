import { describe, it, expect } from 'vitest'
import { schemeTokens } from '@/lib/scheme-tokens'
import { COLOUR_SCHEMES } from '@/components/face/colour-schemes'

describe('schemeTokens', () => {
  it('returns a CSS custom-property bag with all expected keys', () => {
    const tokens = schemeTokens(COLOUR_SCHEMES[0])
    expect(Object.keys(tokens).sort()).toEqual([
      '--scheme-bg',
      '--scheme-bg-cool',
      '--scheme-bg-warm',
      '--scheme-feature',
      '--scheme-ink',
      '--scheme-ink-soft',
      '--scheme-rule',
    ])
  })

  it('uses scheme.background for --scheme-bg', () => {
    const scheme = COLOUR_SCHEMES[1]
    expect(schemeTokens(scheme)['--scheme-bg']).toBe(scheme.background)
  })

  it('uses scheme.dark[1] for --scheme-ink and dark[0] for --scheme-ink-soft', () => {
    const scheme = COLOUR_SCHEMES[2]
    expect(schemeTokens(scheme)['--scheme-ink']).toBe(scheme.dark[1])
    expect(schemeTokens(scheme)['--scheme-ink-soft']).toBe(scheme.dark[0])
  })

  it('uses scheme.feature for --scheme-feature', () => {
    const scheme = COLOUR_SCHEMES[3]
    expect(schemeTokens(scheme)['--scheme-feature']).toBe(scheme.feature)
  })

  it('uses color-mix in oklch with white for warm/cool tints derived from shadow[1]', () => {
    const scheme = COLOUR_SCHEMES[0]
    const tokens = schemeTokens(scheme)
    expect(tokens['--scheme-bg-warm']).toBe(
      `color-mix(in oklch, ${scheme.shadow[1]} 8%, white 92%)`,
    )
    expect(tokens['--scheme-bg-cool']).toBe(
      `color-mix(in oklch, ${scheme.shadow[1]} 12%, white 88%)`,
    )
  })

  it('uses color-mix to fade dark[0] for --scheme-rule', () => {
    const scheme = COLOUR_SCHEMES[0]
    expect(schemeTokens(scheme)['--scheme-rule']).toBe(
      `color-mix(in oklch, ${scheme.dark[0]}, transparent 75%)`,
    )
  })
})
