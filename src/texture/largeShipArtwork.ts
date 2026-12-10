import { deckArtworkPosition, WATERCRAFT_DECK_GUIDES } from '../core/schema/models/watercraft'
import { ellipse, line, mark, rect, type Colors, type Painter } from './objectPaint'

function deck(ctx: CanvasRenderingContext2D, c: Colors, slot: string, research: boolean) {
  rect(ctx, c.roof)
  ctx.save()
  ctx.globalAlpha = .40
  for (let i = 1; i < 24; i++) {
    if (research) line(ctx, c.frame, .003, [[0, i / 24], [1, i / 24]])
    else line(ctx, c.frame, .002, [[i / 24, 0], [i / 24, 1]])
  }
  ctx.restore()
  for (const x of [.081, .919]) line(ctx, c.secondary, .009, [[x, .152], [x, .83]])
  const layout = WATERCRAFT_DECK_GUIDES[slot]
  if (!layout) return
  for (const pad of layout.pads) {
    const outline = pad.outline.map(point => deckArtworkPosition(layout.outline, point))
    mark(ctx, research ? c.accent : c.frame, outline)
    const x = outline.reduce((value, point) => value + point[0], 0) / outline.length
    const y = outline.reduce((value, point) => value + point[1], 0) / outline.length
    const width = Math.max(...outline.map(point => point[0])) - Math.min(...outline.map(point => point[0]))
    ctx.fillStyle = research ? c.secondary : c.frame
    ctx.font = '600 .054px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(pad.label, x, y, width * .78)
  }
}

function hull(ctx: CanvasRenderingContext2D, c: Colors, research: boolean, broadside: boolean) {
  rect(ctx, research ? c.primary : c.secondary)
  rect(ctx, c.frame, 0, .785, 1, .215)
  rect(ctx, c.accent, 0, .732, 1, .046)
  rect(ctx, research ? c.secondary : c.window, 0, .022, 1, research ? .074 : .039)
  if (!broadside) return
  if (research) {
    for (const x of [.12, .16, .20, .24]) {
      line(ctx, c.secondary, .008, [[x, .623], [x, .706]])
      line(ctx, c.secondary, .008, [[x - .009, .66], [x + .009, .66]])
    }
  } else {
    rect(ctx, c.window, 0, .123, 1, .223)
    for (let i = 0; i < 20; i++) ellipse(ctx, c.secondary, .052 + .047 * i, .23, .012, .033)
    ctx.strokeStyle = c.accent
    ctx.lineWidth = .034
    ctx.beginPath()
    ctx.moveTo(0, .638)
    ctx.bezierCurveTo(.22, .514, .71, .681, 1, .567)
    ctx.stroke()
  }
}

function windows(ctx: CanvasRenderingContext2D, c: Colors, count: number, top: number, height: number, trim = false) {
  const spacing = .86 / count
  for (let i = 0; i < count; i++) {
    const x = .07 + i * spacing
    rect(ctx, c.window, x, top, spacing * .76, height)
    rect(ctx, c.secondary, x + spacing * .1, top + height * .15, spacing * .48, height * .089)
  }
  if (trim) rect(ctx, c.accent, .028, top + height + .039, .944, .033)
}

const paintResearch: Painter = (slot, ctx, c) => {
  if (slot === 'hull_broadside' || slot === 'hull_end') {
    hull(ctx, c, true, slot === 'hull_broadside')
  } else if (slot === 'hull_keel') {
    rect(ctx, c.frame)
  } else if (WATERCRAFT_DECK_GUIDES[slot]) {
    deck(ctx, c, slot, true)
  } else if (slot.startsWith('research-lab') || slot.startsWith('research-bridge')) {
    rect(ctx, c.secondary)
    rect(ctx, c.primary, 0, .86, 1, .14)
    windows(ctx, c, slot.endsWith('_side') ? 7 : 4, .20, .29, true)
    if (slot.startsWith('research-lab')) {
      for (const x of [.17, .77]) {
        rect(ctx, c.frame, x, .565, .073, .275)
        rect(ctx, c.window, x + .011, .58, .052, .238)
      }
    }
  } else if (slot === 'research_crane' || slot.startsWith('research-sonar')) {
    rect(ctx, c.accent)
    for (const y of [.105, .82]) rect(ctx, c.frame, 0, y, 1, .095)
    if (slot.startsWith('research-sonar')) ellipse(ctx, c.window, .50, .5, .172, .25)
  } else if (slot === 'research_vent' || slot === 'research_mast' || slot === 'research_radar') {
    rect(ctx, slot === 'research_vent' ? c.frame : c.secondary)
    rect(ctx, c.accent, 0, .431, 1, .072)
    for (let i = 0; i < 4; i++) rect(ctx, c.window, .12 + i * .196, .16, .087, .234)
  } else {
    rect(ctx, c.roof)
  }
}

const paintLiner: Painter = (slot, ctx, c) => {
  if (slot === 'hull_broadside' || slot === 'hull_end') {
    hull(ctx, c, false, slot === 'hull_broadside')
  } else if (slot === 'hull_keel') {
    rect(ctx, c.frame)
  } else if (WATERCRAFT_DECK_GUIDES[slot]) {
    deck(ctx, c, slot, false)
  } else if (slot.startsWith('liner-boat') || slot === 'liner_boat_roof') {
    rect(ctx, c.accent)
    rect(ctx, c.secondary, .11, .258, .78, .355)
    rect(ctx, c.window, .206, .297, .588, .095)
    rect(ctx, c.frame, 0, .771, 1, .085)
  } else if (slot === 'liner_pool') {
    rect(ctx, c.roof)
    rect(ctx, c.secondary, .11, .135, .78, .73)
    rect(ctx, c.window, .169, .195, .662, .61)
    ctx.save()
    ctx.globalAlpha = .34
    for (let i = 0; i < 8; i++) line(ctx, c.secondary, .013, [[.221, .281 + i * .062], [.509, .272 + i * .062], [.767, .29 + i * .062]])
    ctx.restore()
  } else if (slot === 'liner_stack') {
    rect(ctx, c.frame)
    rect(ctx, c.accent, 0, .237, 1, .621)
    rect(ctx, c.secondary, 0, .492, 1, .089)
  } else if (slot.startsWith('liner-')) {
    rect(ctx, c.secondary)
    const broad = slot.endsWith('_side')
    const promenade = slot.startsWith('liner-promenade')
    const upper = slot.startsWith('liner-cabins')
    rect(ctx, c.roof, 0, .857, 1, .086)
    windows(ctx, c, broad ? (promenade ? 20 : upper ? 18 : 8) : 4, .204, promenade ? .22 : .36, true)
    if (promenade && broad) windows(ctx, c, 20, .603, .161)
  } else {
    rect(ctx, c.secondary)
  }
}

export const LARGE_SHIP_ARTWORK = {
  'ocean-research-vessel-consist': {
    colors: { primary: '#254d60', secondary: '#eff2e5', accent: '#e5ab50', roof: '#596d72', window: '#223b4b', frame: '#263337' },
    paint: paintResearch,
  },
  'ocean-cruise-liner-consist': {
    colors: { primary: '#e4e1d8', secondary: '#faf5e6', accent: '#c75848', roof: '#b69b79', window: '#376e7f', frame: '#213942' },
    paint: paintLiner,
  },
}
