import { deckArtworkPosition, WATERCRAFT_DECK_GUIDES } from '../core/schema/models/watercraft'
import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']
type Artwork = { colors: Colors; paint: (slot: string, ctx: CanvasRenderingContext2D, colors: Colors) => void }

function fill(ctx: CanvasRenderingContext2D, color: string, x = 0, y = 0, w = 1, h = 1) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

function plaque(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(0.001, 0.001)
  ctx.fillStyle = color
  ctx.font = '700 65px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 0, 0, width * 1000)
  ctx.restore()
}

function hullBands(ctx: CanvasRenderingContext2D, colors: Colors, broadside: boolean, kind: string) {
  fill(ctx, colors.frame, 0, 0.75, 1, 0.25)
  fill(ctx, colors.accent, 0, 0.66, 1, 0.09)
  fill(ctx, colors.secondary, 0, 0.02, 1, 0.16)
  fill(ctx, colors.frame, 0, 0, 1, 0.025)
  if (!broadside) return
  if (kind === 'tug') {
    for (const x of [0.17, 0.35, 0.53, 0.71, 0.89]) {
      ctx.beginPath()
      ctx.ellipse(x, 0.35, 0.035, 0.15, 0, 0, 2 * Math.PI)
      ctx.fillStyle = colors.frame
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(x, 0.35, 0.019, 0.087, 0, 0, 2 * Math.PI)
      ctx.fillStyle = colors.primary
      ctx.fill()
    }
  } else if (kind === 'rescue') {
    ctx.fillStyle = colors.secondary
    for (const x of [0.18, 0.28, 0.38]) {
      ctx.beginPath()
      ctx.moveTo(x, 0.27)
      ctx.lineTo(x + 0.045, 0.27)
      ctx.lineTo(x + 0.10, 0.60)
      ctx.lineTo(x + 0.055, 0.60)
      ctx.closePath()
      ctx.fill()
    }
  }
}

function planking(ctx: CanvasRenderingContext2D, base: string, line: string) {
  fill(ctx, base)
  ctx.save()
  ctx.globalAlpha = 0.22
  for (let i = 1; i < 13; i++) fill(ctx, line, i / 13, 0, 0.006, 1)
  ctx.restore()
}

function paintDeck(ctx: CanvasRenderingContext2D, slot: string, colors: Colors) {
  if (slot.endsWith('_roof')) fill(ctx, colors.roof)
  else if (slot === 'rescue_deck' || slot === 'cargo_deck') {
    fill(ctx, colors.frame)
    for (let y = 0.13; y < 1; y += 0.14) fill(ctx, colors.roof, 0, y, 1, 0.004)
  } else planking(ctx, colors.roof, colors.frame)

  if (slot === 'tug_deck') {
    ctx.strokeStyle = colors.frame
    ctx.lineWidth = 0.018
    ctx.beginPath()
    ctx.ellipse(0.5, 0.79, 0.12, 0.067, 0, 0, 2 * Math.PI)
    ctx.ellipse(0.5, 0.79, 0.084, 0.044, 0, 0, 2 * Math.PI)
    ctx.ellipse(0.5, 0.79, 0.045, 0.024, 0, 0, 2 * Math.PI)
    ctx.stroke()
  }
  if (slot === 'rescue_deck') {
    ctx.strokeStyle = colors.secondary
    ctx.lineWidth = 0.012
    ctx.strokeRect(0.19, 0.68, 0.62, 0.21)
    fill(ctx, colors.accent, 0.19, 0.78, 0.62, 0.028)
    fill(ctx, colors.accent, 0.46, 0.68, 0.08, 0.21)
  }

  const guide = WATERCRAFT_DECK_GUIDES[slot]
  for (const pad of guide.pads) {
    const points = pad.outline.map(point => deckArtworkPosition(guide.outline, point))
    const xs = points.map(([x]) => x), ys = points.map(([, y]) => y)
    const x = Math.min(...xs), y = Math.min(...ys)
    const w = Math.max(...xs) - x, h = Math.max(...ys) - y
    fill(ctx, '#f9f4e8', x, y, w, h)
    ctx.strokeStyle = '#654b3a'
    ctx.lineWidth = 0.007
    ctx.setLineDash([0.024, 0.012])
    ctx.strokeRect(x, y, w, h)
    ctx.setLineDash([])
    plaque(ctx, pad.label, x + w / 2, y + h / 2, w * 0.84, '#413326')
  }
}

function cabinWindows(ctx: CanvasRenderingContext2D, colors: Colors, count: number, tallDoor = false) {
  fill(ctx, colors.secondary)
  fill(ctx, colors.primary, 0, 0.73, 1, 0.27)
  fill(ctx, colors.accent, 0, 0.67, 1, 0.07)
  fill(ctx, colors.roof, 0, 0, 1, 0.10)
  const spacing = (tallDoor ? 0.72 : 0.92) / count
  for (let i = 0; i < count; i++) {
    const x = 0.045 + i * spacing
    fill(ctx, colors.frame, x, 0.18, spacing * 0.82, 0.42)
    fill(ctx, colors.window, x + spacing * 0.05, 0.23, spacing * 0.72, 0.31)
    ctx.save()
    ctx.globalAlpha = 0.35
    fill(ctx, colors.secondary, x + spacing * 0.08, 0.27, spacing * 0.65, 0.04)
    ctx.restore()
  }
  if (tallDoor) {
    fill(ctx, colors.frame, 0.8, 0.19, 0.15, 0.69)
    fill(ctx, colors.secondary, 0.81, 0.23, 0.13, 0.58)
    fill(ctx, colors.window, 0.83, 0.27, 0.09, 0.22)
    fill(ctx, colors.accent, 0.90, 0.58, 0.025, 0.035)
  }
}

function paintBoat(kind: string): Artwork['paint'] {
  return (slot, ctx, colors) => {
    if (Object.prototype.hasOwnProperty.call(WATERCRAFT_DECK_GUIDES, slot)) {
      paintDeck(ctx, slot, colors)
      return
    }
    if (slot === 'hull_broadside' || slot === 'hull_end') {
      hullBands(ctx, colors, slot === 'hull_broadside', kind)
      return
    }
    switch (slot) {
      case 'hull_keel':
      case 'cabin_floor':
        fill(ctx, colors.frame)
        break
      case 'tug-wheelhouse_side':
      case 'cargo-bridge_side':
        cabinWindows(ctx, colors, 3, true)
        break
      case 'tug-wheelhouse_end':
      case 'cargo-bridge_end':
        cabinWindows(ctx, colors, 3)
        break
      case 'ferry-lower_side':
        cabinWindows(ctx, colors, 8, true)
        break
      case 'ferry-upper_side':
        cabinWindows(ctx, colors, 6)
        break
      case 'ferry-lower_end':
      case 'ferry-upper_end':
        cabinWindows(ctx, colors, 4)
        break
      case 'tug_stack':
      case 'cargo_stack':
        fill(ctx, colors.accent)
        fill(ctx, colors.frame, 0, 0, 1, 0.28)
        fill(ctx, colors.secondary, 0, 0.39, 1, 0.12)
        break
      case 'sail_mast':
      case 'mast_glue':
        fill(ctx, colors.roof)
        break
      case 'sail_hatch':
        fill(ctx, colors.secondary)
        fill(ctx, colors.frame, 0.07, 0.13, 0.86, 0.74)
        fill(ctx, colors.window, 0.12, 0.20, 0.76, 0.60)
        fill(ctx, colors.accent, 0.16, 0.23, 0.67, 0.06)
        break
      case 'main-sail':
      case 'fore-sail':
        fill(ctx, colors.secondary)
        fill(ctx, slot === 'main-sail' ? colors.primary : colors.accent, 0, 0.62, 1, 0.38)
        fill(ctx, colors.accent, 0, 0.60, 1, 0.02)
        break
      case 'rescue_cabin_side':
        cabinWindows(ctx, colors, 2, true)
        break
      case 'rescue_bulkhead':
        fill(ctx, colors.secondary)
        fill(ctx, colors.frame, 0.25, 0.15, 0.5, 0.72)
        fill(ctx, colors.window, 0.3, 0.20, 0.4, 0.54)
        break
      case 'rescue_windshield':
        fill(ctx, colors.secondary)
        fill(ctx, colors.frame, 0.09, 0.12, 0.82, 0.72)
        fill(ctx, colors.window, 0.13, 0.16, 0.74, 0.62)
        fill(ctx, colors.frame, 0.48, 0.12, 0.04, 0.71)
        fill(ctx, colors.roof, 0.13, 0.23, 0.74, 0.06)
        break
      case 'rescue_beacon':
        fill(ctx, colors.window)
        fill(ctx, colors.accent, 0.06, 0.13, 0.88, 0.58)
        fill(ctx, colors.secondary, 0.15, 0.22, 0.70, 0.12)
        break
      case 'ferry_roof':
        fill(ctx, colors.roof)
        fill(ctx, colors.secondary, 0.12, 0.09, 0.76, 0.82)
        fill(ctx, colors.primary, 0.42, 0.09, 0.16, 0.82)
        break
      case 'cargo_box_A':
      case 'cargo_box_B':
      case 'cargo_box_C':
      case 'cargo_box_D': {
        const label = slot.at(-1)!
        const loadColors: Record<string, string> = { A: colors.accent, B: colors.primary, C: colors.secondary, D: colors.window }
        fill(ctx, loadColors[label])
        ctx.save()
        ctx.globalAlpha = 0.32
        for (let i = 1; i < 11; i++) fill(ctx, colors.frame, i / 11, 0.06, 0.021, 0.88)
        ctx.restore()
        ctx.lineWidth = 0.04
        ctx.strokeStyle = colors.frame
        ctx.strokeRect(0.02, 0.02, 0.96, 0.96)
        break
      }
    }
  }
}

export const WATERCRAFT_ARTWORK: Record<string, Artwork> = {
  'harbor-tug-consist': {
    colors: { primary: '#3d5763', secondary: '#f3e9d4', accent: '#bc5035', roof: '#bd9c73', window: '#477c8a', frame: '#192d34' },
    paint: paintBoat('tug')
  },
  'day-sailer-consist': {
    colors: { primary: '#3f7775', secondary: '#fbf1d8', accent: '#c45649', roof: '#d6ad7b', window: '#507383', frame: '#294b50' },
    paint: paintBoat('sailer')
  },
  'coast-rescue-launch-consist': {
    colors: { primary: '#ee613b', secondary: '#f6f4e9', accent: '#fac748', roof: '#b3cbd1', window: '#23505f', frame: '#303e4a' },
    paint: paintBoat('rescue')
  },
  'harbor-ferry-consist': {
    colors: { primary: '#177993', secondary: '#f7f3dd', accent: '#e2ab47', roof: '#d1b685', window: '#34748c', frame: '#254953' },
    paint: paintBoat('ferry')
  },
  'feeder-container-ship-consist': {
    colors: { primary: '#274c6a', secondary: '#e9ddba', accent: '#bf6443', roof: '#bbb7a2', window: '#467b78', frame: '#213544' },
    paint: paintBoat('cargo')
  }
}
