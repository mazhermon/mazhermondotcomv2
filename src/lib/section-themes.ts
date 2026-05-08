/**
 * Per-section colour palettes for the design picker.
 *
 * Bands consume their palettes via CSS custom-property overrides applied as
 * inline `style` on the section root. Each palette declares all the vars
 * that band's stylesheet reads — defaults fall back to the values baked
 * into the band's own CSS module.
 *
 * Once we settle on the section colours we can delete this file and the
 * picker, and just bake the chosen values into each band's CSS.
 */

export type SectionId = 'code' | 'music' | 'mazmatics' | 'drawing'

export interface Palette {
  id: string
  name: string
  description: string
  /** CSS custom-property overrides applied to the section root */
  vars: Record<string, string>
  /** small swatch row shown in the picker (3 colours) */
  swatches: [string, string, string]
}

export const SECTIONS: { id: SectionId; label: string }[] = [
  { id: 'code', label: 'Code' },
  { id: 'music', label: 'Music' },
  { id: 'mazmatics', label: 'Mazmatics' },
  { id: 'drawing', label: 'Drawing' },
]

export const SECTION_PALETTES: Record<SectionId, Palette[]> = {
  code: [
    {
      id: 'midnight-ink',
      name: 'Midnight Ink',
      description: 'Deep navy, paper text, cyan accent',
      vars: {
        '--code-bg': '#0d1424',
        '--code-ink': '#e9e2ce',
        '--code-ink-soft': '#8a90a3',
        '--code-accent': '#5eead4',
        '--code-rule': 'rgba(233, 226, 206, 0.18)',
      },
      swatches: ['#0d1424', '#e9e2ce', '#5eead4'],
    },
    {
      id: 'onyx-amber',
      name: 'Onyx & Amber',
      description: 'Near-black with warm gold',
      vars: {
        '--code-bg': '#14141a',
        '--code-ink': '#f5e9c8',
        '--code-ink-soft': '#97917d',
        '--code-accent': '#fcd34d',
        '--code-rule': 'rgba(245, 233, 200, 0.18)',
      },
      swatches: ['#14141a', '#f5e9c8', '#fcd34d'],
    },
    {
      id: 'indigo-emerald',
      name: 'Indigo Emerald',
      description: 'Deep indigo, emerald accent',
      vars: {
        '--code-bg': '#1a1f4a',
        '--code-ink': '#e5edf8',
        '--code-ink-soft': '#8d97c2',
        '--code-accent': '#34d399',
        '--code-rule': 'rgba(229, 237, 248, 0.18)',
      },
      swatches: ['#1a1f4a', '#e5edf8', '#34d399'],
    },
    {
      id: 'slate-coral',
      name: 'Slate & Coral',
      description: 'Warm grey, off-white, coral pop',
      vars: {
        '--code-bg': '#2c333d',
        '--code-ink': '#f0e9df',
        '--code-ink-soft': '#9aa1ac',
        '--code-accent': '#ff7967',
        '--code-rule': 'rgba(240, 233, 223, 0.18)',
      },
      swatches: ['#2c333d', '#f0e9df', '#ff7967'],
    },
    {
      id: 'espresso-copper',
      name: 'Espresso & Copper',
      description: 'Dark roast brown, copper accent',
      vars: {
        '--code-bg': '#221814',
        '--code-ink': '#f5e8d8',
        '--code-ink-soft': '#998275',
        '--code-accent': '#d97757',
        '--code-rule': 'rgba(245, 232, 216, 0.18)',
      },
      swatches: ['#221814', '#f5e8d8', '#d97757'],
    },
  ],

  music: [
    {
      id: 'cream-vinyl',
      name: 'Cream Vinyl',
      description: 'Warm cream paper, rust accent',
      vars: {
        '--music-bg': '#f3e8d4',
        '--music-ink': '#2c1f12',
        '--music-ink-soft': '#6a5640',
        '--music-accent': '#c54f1f',
        '--music-rule': 'rgba(44, 31, 18, 0.18)',
      },
      swatches: ['#f3e8d4', '#2c1f12', '#c54f1f'],
    },
    {
      id: 'dust-rose',
      name: 'Dust Rose',
      description: 'Pinkish beige, brick red',
      vars: {
        '--music-bg': '#efddd2',
        '--music-ink': '#4a2424',
        '--music-ink-soft': '#826262',
        '--music-accent': '#c93a4a',
        '--music-rule': 'rgba(74, 36, 36, 0.18)',
      },
      swatches: ['#efddd2', '#4a2424', '#c93a4a'],
    },
    {
      id: 'olive-grove',
      name: 'Olive Grove',
      description: 'Desaturated olive, terracotta',
      vars: {
        '--music-bg': '#e8e3cd',
        '--music-ink': '#2e3122',
        '--music-ink-soft': '#6e7059',
        '--music-accent': '#b03a26',
        '--music-rule': 'rgba(46, 49, 34, 0.18)',
      },
      swatches: ['#e8e3cd', '#2e3122', '#b03a26'],
    },
    {
      id: 'midnight-jazz',
      name: 'Midnight Jazz',
      description: 'Dark teal, cream type, gold accent',
      vars: {
        '--music-bg': '#1a2b30',
        '--music-ink': '#f0e3c2',
        '--music-ink-soft': '#8d9a9d',
        '--music-accent': '#f0b048',
        '--music-rule': 'rgba(240, 227, 194, 0.18)',
      },
      swatches: ['#1a2b30', '#f0e3c2', '#f0b048'],
    },
    {
      id: 'pale-blush',
      name: 'Pale Blush',
      description: 'Peach paper, maroon ink',
      vars: {
        '--music-bg': '#f6e5d6',
        '--music-ink': '#5e1f1c',
        '--music-ink-soft': '#9a6b62',
        '--music-accent': '#d04545',
        '--music-rule': 'rgba(94, 31, 28, 0.18)',
      },
      swatches: ['#f6e5d6', '#5e1f1c', '#d04545'],
    },
  ],

  mazmatics: [
    {
      id: 'pink-pop',
      name: 'Pink Pop',
      description: 'Soft pink, deep magenta ink, magenta accent',
      vars: {
        '--maz-bg': '#fbe6ee',
        '--maz-bg-deep': '#f7c8d8',
        '--maz-ink': '#6b1f3e',
        '--maz-ink-soft': '#93425f',
        '--maz-accent': '#c83a8a',
        '--maz-card': '#ffffff',
        '--maz-card-shadow': 'rgba(107, 31, 62, 0.18)',
      },
      swatches: ['#fbe6ee', '#6b1f3e', '#c83a8a'],
    },
    {
      id: 'lime-fizz',
      name: 'Lime Fizz',
      description: 'Pale lime, indigo type, hot pink accent',
      vars: {
        '--maz-bg': '#f0f4cc',
        '--maz-bg-deep': '#d6e188',
        '--maz-ink': '#2e2470',
        '--maz-ink-soft': '#5e548a',
        '--maz-accent': '#ff5e8a',
        '--maz-card': '#ffffff',
        '--maz-card-shadow': 'rgba(46, 36, 112, 0.18)',
      },
      swatches: ['#f0f4cc', '#2e2470', '#ff5e8a'],
    },
    {
      id: 'butter-spark',
      name: 'Butter Spark',
      description: 'Pale butter, navy ink, cherry accent',
      vars: {
        '--maz-bg': '#fff8d0',
        '--maz-bg-deep': '#ffeba8',
        '--maz-ink': '#1f2a5e',
        '--maz-ink-soft': '#4e5582',
        '--maz-accent': '#ee2d3d',
        '--maz-card': '#ffffff',
        '--maz-card-shadow': 'rgba(31, 42, 94, 0.18)',
      },
      swatches: ['#fff8d0', '#1f2a5e', '#ee2d3d'],
    },
    {
      id: 'sky-burst',
      name: 'Sky Burst',
      description: 'Pale sky, navy ink, marigold accent',
      vars: {
        '--maz-bg': '#d8e9f5',
        '--maz-bg-deep': '#afd2ed',
        '--maz-ink': '#1f2a5e',
        '--maz-ink-soft': '#4e6082',
        '--maz-accent': '#ffb000',
        '--maz-card': '#ffffff',
        '--maz-card-shadow': 'rgba(31, 42, 94, 0.18)',
      },
      swatches: ['#d8e9f5', '#1f2a5e', '#ffb000'],
    },
    {
      id: 'mint-cherry',
      name: 'Mint & Cherry',
      description: 'Pale mint, near-black ink, cherry pop',
      vars: {
        '--maz-bg': '#ddf2e7',
        '--maz-bg-deep': '#b8e3ce',
        '--maz-ink': '#2a3024',
        '--maz-ink-soft': '#5a6253',
        '--maz-accent': '#e63950',
        '--maz-card': '#ffffff',
        '--maz-card-shadow': 'rgba(42, 48, 36, 0.18)',
      },
      swatches: ['#ddf2e7', '#2a3024', '#e63950'],
    },
  ],

  drawing: [
    {
      id: 'paper-cream',
      name: 'Paper Cream',
      description: 'Warm paper, pencil ink, terracotta',
      vars: {
        '--draw-bg': '#f6f1e6',
        '--draw-bg-deep': '#ece4cf',
        '--draw-ink': '#2a2a2a',
        '--draw-ink-soft': '#5a5448',
        '--draw-accent': '#c4583c',
        '--draw-rule': 'rgba(42, 42, 42, 0.18)',
      },
      swatches: ['#f6f1e6', '#2a2a2a', '#c4583c'],
    },
    {
      id: 'graphite-paper',
      name: 'Graphite Paper',
      description: 'Cool grey paper, soft black, slate accent',
      vars: {
        '--draw-bg': '#ebe9e3',
        '--draw-bg-deep': '#d8d4c8',
        '--draw-ink': '#1a1a1a',
        '--draw-ink-soft': '#5a5854',
        '--draw-accent': '#555550',
        '--draw-rule': 'rgba(26, 26, 26, 0.18)',
      },
      swatches: ['#ebe9e3', '#1a1a1a', '#555550'],
    },
    {
      id: 'linen-wash',
      name: 'Linen Wash',
      description: 'Warm linen, indigo wash',
      vars: {
        '--draw-bg': '#ece5d2',
        '--draw-bg-deep': '#ddd4ba',
        '--draw-ink': '#1f2747',
        '--draw-ink-soft': '#5a5e72',
        '--draw-accent': '#4a5a82',
        '--draw-rule': 'rgba(31, 39, 71, 0.18)',
      },
      swatches: ['#ece5d2', '#1f2747', '#4a5a82'],
    },
    {
      id: 'sepia-pencil',
      name: 'Sepia Pencil',
      description: 'Sepia paper, warm brown ink',
      vars: {
        '--draw-bg': '#f0e3c8',
        '--draw-bg-deep': '#e0cea4',
        '--draw-ink': '#4a2818',
        '--draw-ink-soft': '#8a6a52',
        '--draw-accent': '#a45a30',
        '--draw-rule': 'rgba(74, 40, 24, 0.18)',
      },
      swatches: ['#f0e3c8', '#4a2818', '#a45a30'],
    },
    {
      id: 'cool-charcoal',
      name: 'Cool Charcoal',
      description: 'Cool grey, charcoal ink, slate-blue accent',
      vars: {
        '--draw-bg': '#ebebe8',
        '--draw-bg-deep': '#d6d6d2',
        '--draw-ink': '#28282a',
        '--draw-ink-soft': '#6a6a6c',
        '--draw-accent': '#4a6a8a',
        '--draw-rule': 'rgba(40, 40, 42, 0.18)',
      },
      swatches: ['#ebebe8', '#28282a', '#4a6a8a'],
    },
  ],
}

export const DEFAULT_PALETTE_ID: Record<SectionId, string> = {
  code: 'midnight-ink',
  music: 'cream-vinyl',
  mazmatics: 'pink-pop',
  drawing: 'paper-cream',
}

export type ThemeSelection = Record<SectionId, string>
export type ThemePreference = Record<SectionId, string | null>

export interface ThemeState {
  selected: ThemeSelection
  preferred: ThemePreference
}

export const DEFAULT_THEME_STATE: ThemeState = {
  selected: { ...DEFAULT_PALETTE_ID },
  preferred: { code: null, music: null, mazmatics: null, drawing: null },
}

export function getPalette(section: SectionId, id: string): Palette {
  return (
    SECTION_PALETTES[section].find((p) => p.id === id) ??
    SECTION_PALETTES[section][0]
  )
}
