import type { ColourScheme } from '@/lib/types'

export const COLOUR_SCHEMES: ColourScheme[] = [
  {
    // Source: navy / teal / coral palette
    name: 'Coastal',
    skin: '#F0FBFA',
    shadow: ['#3D8882', '#4CB89A', '#62C4A8'],
    dark: ['#2B3A5E', '#1A2845'],
    highlight: ['#E8714F', '#C97165'],
    feature: '#E8714F',
    background: '#EFF8F7',
  },
  {
    // Source: forest / olive / yellow / red-orange palette
    name: 'Meadow',
    skin: '#F5FAE8',
    shadow: ['#527840', '#6A9050', '#B2C762'],
    dark: ['#2E6B58', '#1E4B3A'],
    highlight: ['#F5E665', '#E0522E'],
    feature: '#E0522E',
    background: '#F7FAF0',
  },
  {
    // Source: charcoal / slate teal / steel / amber / burnt orange palette
    name: 'Industrial',
    skin: '#FBF2E4',
    shadow: ['#2E6272', '#7090A2', '#8A9FA2'],
    dark: ['#393939', '#1A1A1A'],
    highlight: ['#E07D2A', '#D45F28'],
    feature: '#E07D2A',
    background: '#F5F0E8',
  },
  {
    // Source: purple-grey / slate teal / sky blue / aqua / cream palette
    name: 'Harbour',
    skin: '#FBF2E0',
    shadow: ['#3A8CB5', '#3D7870', '#70B3A5'],
    dark: ['#4A4860', '#2E2C3C'],
    highlight: ['#EDD0A5', '#E8C890'],
    feature: '#3A8CB5',
    background: '#F5EFE3',
  },
  {
    // Source: coral red / dark teal / aqua / light cyan / grey palette
    name: 'Retro Pop',
    skin: '#EDFAFA',
    shadow: ['#2E6E6E', '#3FBFB5', '#50C8C0'],
    dark: ['#1A4444', '#0F2A2A'],
    highlight: ['#E84850', '#8EE8E0'],
    feature: '#E84850',
    background: '#EEF9F9',
  },
  {
    // Source: dark charcoal-navy / navy / teal blue / salmon / terracotta palette
    name: 'Dusk',
    skin: '#F0F7FA',
    shadow: ['#2A7E9C', '#3A8EAC', '#50A0BC'],
    dark: ['#1D2030', '#1C3A6C'],
    highlight: ['#E87A50', '#C84528'],
    feature: '#E87A50',
    background: '#EBF3F8',
  },
  {
    // Source: seafoam / rosy brown / salmon pink / bright red / near black palette
    name: 'Terra',
    skin: '#FBF0EE',
    shadow: ['#B88070', '#C87870', '#A86860'],
    dark: ['#1A1818', '#0A0808'],
    highlight: ['#68B0A0', '#DC2A28'],
    feature: '#DC2A28',
    background: '#F8EDEC',
  },
]

export function getNextSchemeIndex(current: number): number {
  return (current + 1) % COLOUR_SCHEMES.length
}
