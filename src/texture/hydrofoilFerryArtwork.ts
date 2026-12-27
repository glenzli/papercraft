import { HYDROFOIL_GUIDES } from '../core/schema/models/watercraft/hydrofoilFerry'
import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

function mountingGuides(slot: string, ctx: CanvasRenderingContext2D, color: string) {
  const plan = HYDROFOIL_GUIDES[slot]
  if (!plan) return
  const [x0, x1, z0, z1] = plan.extent
  const u = (x: number) => (plan.upward ? x1 - x : x - x0) / (x1 - x0)
  const v = (z: number) => (z1 - z) / (z1 - z0)
  for (const { name, extent: [left, right, rear, fore] } of plan.pads) {
    const inset = .7
    const near = u(left + inset)
    const far = u(right - inset)
    const width = Math.abs(far - near)
    mountingBox(ctx, color, Math.min(near, far), v(fore - inset), width, v(rear + inset) - v(fore - inset))
    ctx.fillStyle = color
    ctx.font = '600 .051px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(name, (u(left) + u(right)) / 2, (v(rear) + v(fore)) / 2, width * .72)
  }
}

function glass(ctx: CanvasRenderingContext2D, c: Colors, pillars: number[]) {
  rect(ctx, c.primary)
  const tint = ctx.createLinearGradient(0, .18, 0, .72)
  tint.addColorStop(0, '#253958')
  tint.addColorStop(.57, c.window)
  tint.addColorStop(1, '#5d80b6')
  ctx.fillStyle = tint
  ctx.fillRect(0, .17, 1, .50)
  rect(ctx, '#a9bdd9', 0, .264, 1, .039)
  rect(ctx, '#2a4168', 0, .591, 1, .055)
  for (const x of pillars) rect(ctx, c.frame, x - .007, .17, .014, .50)
  rect(ctx, c.secondary, 0, .738, 1, .167)
  rect(ctx, c.accent, 0, .740, 1, .019)
}

const paintHydrofoil: Painter = (slot, ctx, c) => {
  if (slot === 'hydro-hull-band' || slot === 'hydro-hull-broadside') {
    rect(ctx, c.secondary)
    rect(ctx, c.primary, 0, 0, 1, .235)
    rect(ctx, c.accent, 0, .274, 1, .053)
    rect(ctx, c.frame, 0, .832, 1, .168)
    if (slot === 'hydro-hull-broadside') {
      ctx.fillStyle = '#f3efe0'
      ctx.font = '700 .20px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('TIDEWAY', .56, .68, .32)
      for (const x of [.08, .93]) rect(ctx, '#c8dcf5', x, .486, .043, .074)
    }
  } else if (slot === 'hydro-chines' || slot === 'hydro-keel') {
    rect(ctx, c.frame)
    if (slot === 'hydro-chines') rect(ctx, '#587095', 0, .04, 1, .14)
    mountingGuides(slot, ctx, '#e8c57e')
  } else if (slot === 'hydro-deck' || slot === 'hydro-cabin-roof') {
    rect(ctx, slot === 'hydro-deck' ? '#b3c5dd' : c.roof)
    if (slot === 'hydro-deck') {
      for (let i = 1; i < 17; i++) rect(ctx, '#d5e0ef', .07, i / 17, .86, .004)
      rect(ctx, c.primary, .10, .87, .80, .01)
      for (const x of [.29, .71]) ellipse(ctx, c.frame, x, .125, .056, .014)
    } else {
      rect(ctx, '#dbe7f4', .12, .17, .76, .60)
      rect(ctx, '#adc3df', .11, .13, .78, .012)
      for (const x of [.23, .77]) rect(ctx, '#91abc9', x, .25, .009, .52)
      rect(ctx, '#cedded', .33, .22, .34, .073)
      line(ctx, c.secondary, .010, [[.43, .267], [.50, .234], [.57, .267]])
    }
    mountingGuides(slot, ctx, c.frame)
  } else if (slot.startsWith('hydro-cabin-side')) {
    glass(ctx, c, [.13, .26, .39, .52, .65, .78, .91])
    const front = slot.endsWith('rightward') ? .855 : .035
    ctx.strokeStyle = '#b5c9e5'
    ctx.lineWidth = .009
    ctx.strokeRect(front, .12, .098, .787)
    rect(ctx, '#dce8f4', front + .069, .618, .018, .027)
    ctx.fillStyle = '#f2eedf'
    ctx.font = '700 .115px sans-serif'
    ctx.fillText('H07', front > .5 ? .72 : .18, .873, .094)
  } else if (slot === 'hydro-cabin-glass' || slot === 'hydro-cabin-aft') {
    glass(ctx, c, slot.endsWith('aft') ? [.34, .68] : [.05, .95])
    if (slot.endsWith('aft')) for (const x of [.11, .89]) rect(ctx, c.accent, x - .029, .797, .058, .043)
  } else if (slot === 'hydro-vent-grille' || slot === 'hydro-vent-edge') {
    rect(ctx, '#889fbe')
    if (slot.endsWith('grille')) {
      rect(ctx, c.frame, .075, .105, .85, .79)
      for (let i = 1; i <= 9; i++) rect(ctx, '#a5bad6', i / 10, .15, .019, .70)
    } else {
      rect(ctx, '#4c6487', .08, .382, .84, .267)
    }
  } else if (slot.startsWith('hydro-foil')) {
    rect(ctx, '#4d658e')
    if (slot.endsWith('-top')) {
      for (const x of [0, .911]) rect(ctx, c.accent, x, 0, .089, 1)
      rect(ctx, '#90a7cb', .12, .39, .76, .042)
      mountingGuides(slot, ctx, '#fff1d9')
    }
  } else if (slot === 'hydro-strut-side') {
    rect(ctx, '#768eae')
    rect(ctx, c.frame, .12, .16, .76, .64)
    rect(ctx, '#a8beda', .19, .22, .10, .52)
    rect(ctx, c.accent, .17, .816, .66, .083)
  } else {
    rect(ctx, c.primary)
  }
}

export const HYDROFOIL_FERRY_ARTWORK = {
  'hydrofoil-express-ferry-consist': {
    colors: { primary: '#f8fafc', secondary: '#3f73bd', accent: '#f3937a', roof: '#f1f5fa', window: '#436597', frame: '#354a70' },
    paint: paintHydrofoil,
  },
}
