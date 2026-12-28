import type { Colors } from './objectPaint'

export const DISTRICT_FINISH = {
  porcelain: '#f6f4f1', concrete: '#dddcd9', paving: '#d8d7d5', steel: '#afb6c5',
  terracotta: '#b25149', glass: '#4c5f7d', frame: '#353d4d', amber: '#c2a28e',
  stone: '#e5e1dc', timber: '#9a806f', leaves: '#8fa28c', darkerLeaves: '#657d68',
  asphalt: '#5a6069',
} as const

const { porcelain, concrete, steel, terracotta, glass, frame } = DISTRICT_FINISH

export const DISTRICT_INFRASTRUCTURE: Colors = {
  primary: concrete, secondary: porcelain, accent: terracotta, roof: steel, window: glass, frame,
}

export const DISTRICT_ROLLING_STOCK: Colors = {
  ...DISTRICT_INFRASTRUCTURE, primary: '#eeece9', accent: '#9a4b45', roof: '#a9b0bc',
}

export const DISTRICT_STREET_VEHICLES: Colors = {
  ...DISTRICT_ROLLING_STOCK, secondary: '#f6f4f2', accent: '#575e83',
}
