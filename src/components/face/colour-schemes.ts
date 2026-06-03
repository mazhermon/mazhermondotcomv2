import type { ColourScheme } from '@/lib/types'

// Luminance stacking rule — must hold for every scheme:
//   dark[1] < dark[0] < shadow[0] < shadow[2] < shadow[1] < skin
//
// shadow[0] → cls-3  — chin / throat shadow   (deepest shadow)
// shadow[1] → cls-4  — main face fill          (lightest shadow)
// shadow[2] → cls-8  — facial contour details  (mid shadow)
// dark[0]   → cls-9  — eyebrows / glasses
// dark[1]   → cls-7  — pupils / deepest darks  (darkest overall)
// shirt     → cls-2  — t-shirt / body shape    (must contrast with background)

export const COLOUR_SCHEMES: ColourScheme[] = [
  {
    // Source: navy / teal / coral palette
    name: 'Coastal',
    skin: '#F0FBFA',           // ~248  near-white teal
    shirt: '#2B3A5E',          // deep navy — high contrast against light bg
    shadow: [
      '#3D8882',               // ~113  deepest shadow
      '#62C4A8',               // ~164  main face fill   ← lightest shadow
      '#4CB89A',               // ~148  contour detail
    ],
    dark: ['#2B3A5E', '#1A2845'],  // ~58, ~39
    highlight: ['#E8714F', '#C97165'],
    feature: '#E8714F',
    background: '#EFF8F7',
  },
  {
    // Source: charcoal / slate teal / steel / amber / burnt orange palette
    name: 'Industrial',
    skin: '#FBF2E4',           // ~243  near-white warm cream
    shirt: '#393939',          // charcoal — strong contrast on warm bg
    shadow: [
      '#2E6272',               // ~84   deepest shadow
      '#8A9FA2',               // ~153  main face fill   ← lightest shadow
      '#7090A2',               // ~136  contour detail
    ],
    dark: ['#393939', '#1A1A1A'],  // ~57, ~26
    highlight: ['#E07D2A', '#D45F28'],
    feature: '#E07D2A',
    background: '#F5F0E8',
  },
  {
    // Source: purple-grey / slate teal / sky blue / aqua / cream palette
    name: 'Harbour',
    skin: '#FBF2E0',           // ~243  near-white cream
    shirt: '#4A4860',          // purple-grey — contrasts with warm cream bg, distinct from teal shadows
    shadow: [
      '#3D7870',               // ~101  deepest shadow
      '#70B3A5',               // ~157  main face fill   ← lightest shadow
      '#3A8CB5',               // ~120  contour detail
    ],
    dark: ['#4A4860', '#2E2C3C'],  // ~75, ~46
    highlight: ['#EDD0A5', '#E8C890'],
    feature: '#3A8CB5',
    background: '#F5EFE3',
  },
  {
    // Source: coral red / dark teal / aqua / light cyan / grey palette
    name: 'Retro Pop',
    skin: '#EDFAFA',           // ~246  near-white cyan
    shirt: '#E84850',          // coral red — pops against cyan bg
    shadow: [
      '#2E6E6E',               // ~91   deepest shadow
      '#50C8C0',               // ~163  main face fill   ← lightest shadow
      '#3FBFB5',               // ~152  contour detail
    ],
    dark: ['#1A4444', '#0F2A2A'],  // ~55, ~34
    highlight: ['#E84850', '#8EE8E0'],
    feature: '#E84850',
    background: '#EEF9F9',
  },
  {
    // Source: dark charcoal-navy / navy / teal blue / salmon / terracotta palette
    name: 'Dusk',
    skin: '#F0F7FA',           // ~245  near-white cool
    shirt: '#E87A50',          // warm salmon — warm/cool contrast against cool bg
    shadow: [
      '#2A7E9C',               // ~104  deepest shadow
      '#50A0BC',               // ~139  main face fill   ← lightest shadow
      '#3A8EAC',               // ~120  contour detail
    ],
    dark: ['#1C3A6C', '#1D2030'],  // ~55, ~33  (navy lighter than charcoal)
    highlight: ['#E87A50', '#C84528'],
    feature: '#E87A50',
    background: '#EBF3F8',
  },
  {
    // Source: seafoam / rosy brown / salmon pink / bright red / near black palette
    name: 'Terra',
    skin: '#FBF0EE',           // ~243  near-white warm
    shirt: '#68B0A0',          // seafoam — cool contrast against warm bg
    shadow: [
      '#8A5A50',               // ~103  deepest shadow  (derived darker earthy)
      '#D49A88',               // ~169  main face fill  ← lightest shadow (derived lighter)
      '#B88070',               // ~143  contour detail
    ],
    dark: ['#1A1818', '#0A0808'],  // ~25, ~9
    highlight: ['#68B0A0', '#DC2A28'],
    feature: '#DC2A28',
    background: '#F8EDEC',
  },
  {
    // Monochrome bone+ink — atelier baseline. No accent neon, just a
    // controlled value ladder so the face reads as a graphite drawing
    // on bone paper. Used as the fallback when no mood is selected.
    name: 'Ink',
    skin: '#F3F0EA',
    shirt: '#1A1814',
    shadow: ['#8A8275', '#D8D4C8', '#B8B1A0'],
    dark: ['#4A4538', '#1A1814'],
    highlight: ['#1A1814', '#0A0A0A'],
    feature: '#1A1814',
    background: '#ECEBE6',
  },
  {
    // Ink Warm — happy. Honey / amber single-hue, distinctly warm.
    name: 'Ink Warm',
    skin: '#FAEEC2',
    shirt: '#5A4218',
    shadow: ['#A47532', '#E4B95E', '#C99848'],
    dark: ['#5A4218', '#2E1F08'],
    highlight: ['#5A4218', '#2E1F08'],
    feature: '#C25A1A',
    background: '#F5E8C5',
  },
  {
    // Ink Cool — sad. Slate-blue, saturated enough to read as ocean ink.
    name: 'Ink Cool',
    skin: '#E8F0FA',
    shirt: '#1F3A5E',
    shadow: ['#4A6F95', '#94B5D8', '#6F94BA'],
    dark: ['#1F3A5E', '#0D1E33'],
    highlight: ['#1F3A5E', '#0D1E33'],
    feature: '#2C6CB0',
    background: '#DCE7F2',
  },
  {
    // Ink Dark — grumpy. Rusty crimson — bites without going full red.
    name: 'Ink Dark',
    skin: '#F7E8E0',
    shirt: '#4A1C18',
    shadow: ['#884F45', '#D8A89A', '#B57A6C'],
    dark: ['#4A1C18', '#1F0A08'],
    highlight: ['#4A1C18', '#1F0A08'],
    feature: '#B82A1E',
    background: '#EFDDD2',
  },
  {
    // Ink Muted — thinking. Cool lavender-grey — distinct from sad's blue.
    name: 'Ink Muted',
    skin: '#EDEAF4',
    shirt: '#2E2B3F',
    shadow: ['#66607E', '#B8B0CC', '#8F86A8'],
    dark: ['#2E2B3F', '#16142A'],
    highlight: ['#2E2B3F', '#16142A'],
    feature: '#6A4FAE',
    background: '#E2DEEC',
  },
]

export function getNextSchemeIndex(current: number): number {
  return (current + 1) % COLOUR_SCHEMES.length
}
