import type { ColourScheme } from '@/lib/types'

export const COLOUR_SCHEMES: ColourScheme[] = [
  {
    name: 'Original',
    skin: '#ebfffb',
    shadow: ['#8c7ebf', '#b0b0bf', '#a0a0bc'],
    dark: ['#464a8c', '#021859'],
    highlight: ['#e70052', '#e75252'],
    feature: '#f24150',
    background: '#f8f8fd',
  },
  {
    name: 'Warm Sunset',
    skin: '#fff3e0',
    shadow: ['#ff9800', '#e6a04c', '#d4915a'],
    dark: ['#e65100', '#bf360c'],
    highlight: ['#d84315', '#ff6e40'],
    feature: '#ffd54f',
    background: '#fff8f0',
  },
  {
    name: 'Ocean Deep',
    skin: '#e0f7fa',
    shadow: ['#00acc1', '#4db6ac', '#80cbc4'],
    dark: ['#006064', '#004d40'],
    highlight: ['#00796b', '#26a69a'],
    feature: '#4dd0e1',
    background: '#f0fafa',
  },
  {
    name: 'Neon Night',
    skin: '#1a1a2e',
    shadow: ['#e94560', '#533483', '#16213e'],
    dark: ['#0f3460', '#0a1931'],
    highlight: ['#e94560', '#ff6b6b'],
    feature: '#53fffc',
    background: '#0f0f1a',
  },
  {
    name: 'Forest',
    skin: '#f1f8e9',
    shadow: ['#7cb342', '#8bc34a', '#9ccc65'],
    dark: ['#33691e', '#1b5e20'],
    highlight: ['#827717', '#c0ca33'],
    feature: '#aed581',
    background: '#f5faf0',
  },
  {
    name: 'Candy Pop',
    skin: '#fff0f5',
    shadow: ['#ff69b4', '#da70d6', '#e0b0d0'],
    dark: ['#9b59b6', '#6a1b9a'],
    highlight: ['#ff69b4', '#f48fb1'],
    feature: '#ffb6c1',
    background: '#fef5fa',
  },
  {
    name: 'Monochrome',
    skin: '#fafafa',
    shadow: ['#9e9e9e', '#bdbdbd', '#e0e0e0'],
    dark: ['#424242', '#212121'],
    highlight: ['#757575', '#616161'],
    feature: '#9e9e9e',
    background: '#f5f5f5',
  },
]

export function getNextSchemeIndex(current: number): number {
  return (current + 1) % COLOUR_SCHEMES.length
}
