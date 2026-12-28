import { deckArtworkPosition, WATERCRAFT_DECK_GUIDES } from '../core/schema/models/watercraft'
import { BEGINNER_RESCUE_COLORS, paintBeginnerRescue } from './beginnerRescueArtwork'
import { ellipse, surfaceLabel } from './objectPaint'
import { RESCUE_LAUNCH_DETAIL_ARTWORK } from './rescueLaunchDetailArtwork'
import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']
type Artwork = { colors: Colors; paint: (slot: string, ctx: CanvasRenderingContext2D, colors: Colors, theme: TextureTheme) => void }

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

export function paintShipSectionJoint(ctx: CanvasRenderingContext2D, colors: Colors) {
  fill(ctx, colors.secondary)
  fill(ctx, colors.frame, .495, .08, .01, .29)
  fill(ctx, colors.frame, .495, .63, .01, .29)
  plaque(ctx, 'JOIN', .5, .5, .47, colors.frame)
}

function hullBands(ctx: CanvasRenderingContext2D, colors: Colors, broadside: boolean, kind: string) {
  fill(ctx, colors.frame, 0, 0.75, 1, 0.25)
  fill(ctx, colors.accent, 0, 0.66, 1, 0.09)
  fill(ctx, colors.secondary, 0, 0.02, 1, 0.16)
  fill(ctx, colors.frame, 0, 0, 1, 0.025)
  if (!broadside) return
  if (kind === 'tug') {
    fill(ctx, colors.frame, 0, .158, 1, .046)
    for (const x of [.155,.33,.67,.845]) {
      fill(ctx,colors.accent,x-.012,.105,.024,.092)
      fill(ctx,colors.frame,x-.004,.173,.008,.09)
      ellipse(ctx,'#262e38',x,.403,.041,.141)
      ellipse(ctx,'#697077',x,.392,.033,.112)
      ellipse(ctx,'#303843',x,.396,.025,.084)
      ellipse(ctx,colors.primary,x,.396,.016,.061)
      ellipse(ctx,colors.secondary,x-.014,.342,.006,.021)
    }
    surfaceLabel(ctx,'T04',{color:colors.secondary,x:.5,y:.396,height:.247,width:.20,aspect:72/20})
  } else if (kind === 'sailer') {
    fill(ctx,colors.primary,0,.023,1,.091)
    fill(ctx,colors.secondary,0,.124,1,.031)
    surfaceLabel(ctx,'S-27',{color:colors.secondary,x:.50,y:.46,height:.26,width:.22,aspect:70/15,weight:650})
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
  else if (slot === 'cargo_deck' || slot === 'cargo-long-deck') {
    fill(ctx, colors.frame)
    for (let y = 0.13; y < 1; y += 0.14) fill(ctx, colors.roof, 0, y, 1, 0.004)
  } else planking(ctx, colors.roof, colors.frame)

  if (slot === 'tug_deck') {
    fill(ctx,colors.frame,.27,.643,.46,.216)
    fill(ctx,colors.primary,.282,.656,.436,.189)
    ctx.save()
    ctx.globalAlpha=.30
    for (let i=0;i<12;i++) fill(ctx,colors.frame,.294+i*.035,.661,.004,.182)
    ctx.restore()
    for (const x of [.16,.84]) {
      for (const y of [.27,.73,.8]) {
        ellipse(ctx,colors.frame,x,y,.035,.011)
        ellipse(ctx,colors.secondary,x,y-.003,.021,.004)
      }
    }
    ctx.strokeStyle=colors.secondary
    ctx.lineWidth=.009
    for(const [rx,ry] of [[.122,.068],[.096,.052],[.071,.037],[.044,.025]]) {
      ctx.beginPath()
      ctx.ellipse(.5,.751,rx,ry,-.19,0,Math.PI*2)
      ctx.stroke()
    }
  }
  paintDeckPads(ctx, slot)
}

function paintDeckPads(ctx: CanvasRenderingContext2D, slot: string) {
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
      case 'ship-section-joint':
        paintShipSectionJoint(ctx, colors)
        break
      case 'hull_keel':
      case 'cabin_floor':
        fill(ctx, colors.frame)
        break
      case 'tug-wheelhouse_side':
        cabinWindows(ctx, colors, 3, true)
        fill(ctx,colors.frame,0,.917,1,.083)
        fill(ctx,colors.accent,.08,.760,.21,.058)
        break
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
      case 'ferry-long-lower_side':
        cabinWindows(ctx, colors, 12, true)
        break
      case 'ferry-long-upper_side':
        cabinWindows(ctx, colors, 9)
        break
      case 'ferry-lower_end':
      case 'ferry-upper_end':
      case 'ferry-long-lower_end':
      case 'ferry-long-upper_end':
        cabinWindows(ctx, colors, 4)
        break
      case 'tug_stack':
      case 'cargo_stack':
        fill(ctx, colors.accent)
        fill(ctx, colors.frame, 0, 0, 1, 0.28)
        fill(ctx, colors.secondary, 0, 0.39, 1, 0.12)
        break
      case 'sail_mast':
        fill(ctx, colors.roof)
        fill(ctx, colors.secondary, .095, 0, .14, 1)
        ctx.save()
        ctx.globalAlpha=.48
        fill(ctx, colors.frame, .851, 0, .122, 1)
        ctx.restore()
        break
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
      case 'fore-sail': {
        const main=slot==='main-sail'
        fill(ctx, colors.secondary)
        const linen=ctx.createLinearGradient(main?0:1,0,main?1:0,.72)
        linen.addColorStop(0,'rgba(83,106,134,.19)')
        linen.addColorStop(.52,'rgba(255,255,255,.27)')
        linen.addColorStop(1,'rgba(87,103,127,.15)')
        ctx.fillStyle=linen
        ctx.fillRect(0,0,1,1)
        fill(ctx, main ? colors.primary : colors.accent, 0, .72, 1, .28)
        fill(ctx, colors.secondary, 0, .79, 1, .019)
        ctx.save()
        ctx.globalAlpha=.33
        ctx.strokeStyle=colors.window
        ctx.lineWidth=.006
        for (const y of [.20,.36,.52,.65]) {
          ctx.beginPath()
          ctx.moveTo(0,y)
          ctx.quadraticCurveTo(.54,y+.055,1,y-.018)
          ctx.stroke()
        }
        ctx.restore()
        if(main) surfaceLabel(ctx,'27',{color:colors.frame,x:.31,y:.562,height:.112,width:.26,aspect:42/54})
        break
      }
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
  ...RESCUE_LAUNCH_DETAIL_ARTWORK,
  'harbor-tug-consist': {
    colors: { primary: '#aa4f46', secondary: '#f8edda', accent: '#df8557', roof: '#d4b692', window: '#7292a6', frame: '#35434f' },
    paint: paintBoat('tug')
  },
  'day-sailer-consist': {
    colors: { primary: '#648bd4', secondary: '#fff8ee', accent: '#f1ad67', roof: '#e7cdae', window: '#6586b0', frame: '#415477' },
    paint: paintBoat('sailer')
  },
  'coast-rescue-launch-consist': {
    colors: BEGINNER_RESCUE_COLORS,
    paint(slot, ctx, colors, theme) {
      paintBeginnerRescue(slot, ctx, colors, theme.id)
      if (slot === 'rescue_deck' || slot === 'rescue_roof') paintDeckPads(ctx, slot)
    },
  },
  'harbor-ferry-consist': {
    colors: { primary: '#efb841', secondary: '#fff7e9', accent: '#fae0aa', roof: '#dce0e9', window: '#637ba0', frame: '#4a5166' },
    paint: paintBoat('ferry')
  },
  'feeder-container-ship-consist': {
    colors: { primary: '#5f81b0', secondary: '#f5ebda', accent: '#d78168', roof: '#c2ccdb', window: '#9397c6', frame: '#49566f' },
    paint: paintBoat('cargo')
  }
}
