import type { ColourScheme } from '@/lib/types'

export type SchemeTokenKey =
  | '--scheme-bg'
  | '--scheme-bg-warm'
  | '--scheme-bg-cool'
  | '--scheme-ink'
  | '--scheme-ink-soft'
  | '--scheme-feature'
  | '--scheme-rule'

export type SchemeTokens = Record<SchemeTokenKey, string>

export function schemeTokens(scheme: ColourScheme): SchemeTokens {
  return {
    '--scheme-bg': scheme.background,
    '--scheme-bg-warm': `color-mix(in oklch, ${scheme.shadow[1]} 8%, white 92%)`,
    '--scheme-bg-cool': `color-mix(in oklch, ${scheme.shadow[1]} 12%, white 88%)`,
    '--scheme-ink': scheme.dark[1],
    '--scheme-ink-soft': scheme.dark[0],
    '--scheme-feature': scheme.feature,
    '--scheme-rule': `color-mix(in oklch, ${scheme.dark[0]}, transparent 75%)`,
  }
}
