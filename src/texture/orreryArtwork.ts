import { ORRERY_ARM_GUIDES } from '../core/schema/models/objects/orrery'
import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

const armColors: Record<string, string> = { outer: '#bb7c48', middle: '#a85c47', inner: '#65aaa9' }
const oldArmReaches: Record<string, number> = { outer: 81, middle: 55, inner: 33 }
const globeColors: Record<string, string> = { outer: '#c4a381', middle: '#af7862', inner: '#5d8590' }

function instrumentRule(ctx: CanvasRenderingContext2D, c: Colors) {
  rect(ctx, c.primary)
  rect(ctx, c.secondary, 0, .09, 1, .045)
  rect(ctx, c.frame, 0, .86, 1, .14)
  for (let i = 1; i < 12; i++) {
    const major = i % 3 === 0
    rect(ctx, major ? '#f1cf8e' : '#91aab0', i / 12, .30, .008, major ? .35 : .20)
  }
}

function planet(ctx: CanvasRenderingContext2D, orbit: string, detail: boolean) {
  switch (orbit) {
    case 'outer':
      rect(ctx, '#e0aa72')
      rect(ctx, '#b46e49', 0, .20, 1, .13)
      rect(ctx, '#f0cb9c', 0, .42, 1, .15)
      rect(ctx, '#ca8357', 0, .65, 1, .15)
      rect(ctx, '#f3d7aa', 0, .83, 1, .05)
      if (detail) {
        line(ctx, '#b57455', .026, [[0, .36], [.32, .38], [.68, .34], [1, .36]])
        line(ctx, '#9f644b', .018, [[0, .61], [.26, .58], [.72, .62], [1, .61]])
      }
      break
    case 'middle':
      rect(ctx, '#d17f59')
      ellipse(ctx, '#97614e', .37, .45, .21, .16)
      ellipse(ctx, '#e79671', .39, .42, .15, .098)
      ellipse(ctx, '#b96d51', .76, .68, .10, .08)
      if (detail) ellipse(ctx, '#f0a27b', .73, .31, .095, .066)
      break
    case 'inner':
      rect(ctx, '#327a98')
      ellipse(ctx, '#68a58d', .36, .44, .24, .18)
      ellipse(ctx, '#83b697', .62, .60, .20, .13)
      if (detail) line(ctx, '#bad9cf', .037, [[.08, .26], [.24, .31], [.38, .29], [.50, .35]])
      break
  }
}

function globe(ctx: CanvasRenderingContext2D, orbit: string) {
  rect(ctx, globeColors[orbit])
  if (orbit === 'outer') {
    const belts = [
      [.11, '#d1b291', .07], [.20, '#ae8667', .10], [.34, '#ddc4a3', .09],
      [.47, '#b68d6d', .075], [.58, '#ccae8f', .07], [.72, '#ab8067', .09], [.83, '#d8bd9a', .06],
    ] as const
    for (const [y, color, height] of belts) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(.29, y - .024, .69, y + .024, 1, y)
      ctx.lineTo(1, y + height)
      ctx.bezierCurveTo(.70, y + height + .020, .3, y + height - .020, 0, y + height)
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
    }
    ellipse(ctx, '#97725c', .62, .51, .063, .026)
    ellipse(ctx, '#c9a486', .619, .503, .042, .013)
  } else if (orbit === 'middle') {
    ellipse(ctx, '#946956', .27, .42, .116, .20)
    ellipse(ctx, '#bc8c72', .68, .66, .17, .136)
    ellipse(ctx, '#d0a080', .53, .28, .14, .063)
    ellipse(ctx, '#a97965', .78, .34, .051, .038)
  } else {
    ctx.fillStyle = '#8a9e86'
    ctx.beginPath()
    ctx.moveTo(.12, .44)
    ctx.bezierCurveTo(.18, .21, .28, .26, .34, .34)
    ctx.bezierCurveTo(.37, .43, .29, .49, .34, .57)
    ctx.bezierCurveTo(.30, .72, .21, .58, .18, .52)
    ctx.closePath()
    ctx.fill()
    ellipse(ctx, '#a3ad90', .65, .47, .13, .13)
    ellipse(ctx, '#889e8a', .76, .57, .075, .069)
    line(ctx, '#b5c3bb', .024, [[.41,.27],[.48,.25],[.60,.28],[.66,.25],[.73,.27]])
  }
}

const paintOrrery: Painter = (slot, ctx, c) => {
  if (slot.startsWith('orrery-globe-')) {
    const id = slot.slice('orrery-globe-'.length)
    if (typeof globeColors[id] === 'string') globe(ctx, id)
    return
  }
  if (slot.startsWith('orrery-pole-')) {
    rect(ctx, globeColors[slot.slice('orrery-pole-'.length)] ?? c.primary)
    return
  }
  if (slot.startsWith('orrery-planet-')) {
    planet(ctx, slot.split('-').at(-1)!, slot.includes('-detail-'))
    return
  }
  if (slot.startsWith('orrery-arm-deck-') || slot.startsWith('orrery-arm-top-')) {
    const id = slot.split('-').at(-1)!
    // Earlier exports carry the old arm coordinates and locating discs.
    const oldReach = oldArmReaches[id]
    const oldLength = oldReach + 5.5 - 13.7 * Math.cos(Math.PI / 8)
    const guide = slot.startsWith('orrery-arm-deck-')
      ? ORRERY_ARM_GUIDES[id]
      : Number.isFinite(oldLength) ? { position: 1 - 5.5 / oldLength, radius: 3.5 / oldLength } : undefined
    if (!guide) return
    rect(ctx, c.secondary)
    rect(ctx, '#d6bc91', 0, .33, 1, .28)
    line(ctx, '#a38962', .022, [[.06,.49],[guide.position-guide.radius,.49]])
    ellipse(ctx, '#82745e', guide.position, .49, guide.radius, .39)
    ellipse(ctx, '#c9b48e', guide.position, .49, guide.radius * .81, .31)
    return
  }
  if (slot === 'orrery-sleeve-outer' || slot === 'orrery-sleeve-middle' || slot === 'orrery-sleeve-inner') {
    rect(ctx, c.primary)
    rect(ctx, armColors[slot.split('-').at(-1)!], 0, .24, 1, .49)
    rect(ctx, c.secondary, 0, .72, 1, .06)
    return
  }
  if (slot === 'orrery-arm-edge') {
    rect(ctx, '#9a7f5c')
    rect(ctx, c.secondary, 0, .20, 1, .13)
    return
  }
  if (slot.startsWith('orrery-arm-') && slot !== 'orrery-arm-pad') {
    rect(ctx, c.frame)
    rect(ctx, armColors[slot.split('-').at(-1)!], 0, .23, 1, .35)
    return
  }

  switch (slot) {
    case 'orrery-globe-seat':
      rect(ctx, '#a68d67')
      rect(ctx, c.secondary, 0, .18, 1, .14)
      break
    case 'orrery-base-rim':
    case 'orrery-base-inscription':
      rect(ctx, c.frame)
      rect(ctx, '#716553', 0, .19, 1, .038)
      rect(ctx, '#454b49', 0, .82, 1, .09)
      if (slot === 'orrery-base-inscription') {
        ctx.save()
        ctx.translate(.5, .52)
        ctx.scale(.01, .01)
        ctx.fillStyle = '#d5c7ac'
        ctx.font = '600 25px system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('ORRERY', 0, 0, 68)
        ctx.restore()
      }
      break
    case 'orrery-base-bevel':
      rect(ctx, '#343d3c')
      rect(ctx, '#464d49', 0, .12, 1, .044)
      rect(ctx, '#353533', 0, .88, 1, .10)
      break
    case 'orrery-bearing-top':
      rect(ctx, '#3a4240')
      ellipse(ctx, '#8e7859', .5, .5, .401)
      ellipse(ctx, '#4a514b', .5, .5, .367)
      ellipse(ctx, '#a69476', .5, .5, .183)
      ellipse(ctx, '#465049', .5, .5, .166)
      break
    case 'orrery-bearing-band':
      rect(ctx, '#827057')
      rect(ctx, '#9d896a', 0, .08, 1, .08)
      rect(ctx, '#615747', 0, .83, 1, .17)
      break
    case 'orrery-foot-band':
      instrumentRule(ctx, c)
      break
    case 'orrery-instrument-label':
      instrumentRule(ctx, c)
      rect(ctx, c.frame, .11, .24, .78, .57)
      ctx.save()
      ctx.translate(.5, .53)
      ctx.scale(.01, .01)
      ctx.fillStyle = c.secondary
      ctx.font = '700 31px system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('ORRERY', 0, 0, 64)
      ctx.restore()
      break
    case 'orrery-foot-shoulder':
    case 'orrery-foot-neck':
      rect(ctx, c.primary)
      rect(ctx, c.window, 0, .31, 1, .24)
      rect(ctx, c.secondary, 0, .63, 1, .067)
      rect(ctx, c.frame, 0, .88, 1, .12)
      break
    case 'orrery-seat':
      rect(ctx, c.primary)
      ellipse(ctx, c.secondary, .5, .5, .41)
      ellipse(ctx, c.frame, .5, .5, .35)
      ellipse(ctx, '#afbeae', .5, .5, .214)
      ellipse(ctx, c.primary, .5, .5, .193)
      break
    case 'orrery-arm-pad':
      rect(ctx, c.frame)
      mountingBox(ctx, c.secondary, .12, .06, .76, .88)
      break
    case 'orrery-sleeve-top':
    case 'orrery-sleeve-bottom':
      rect(ctx, '#978467')
      break
    case 'orrery-spindle':
      rect(ctx, '#a18b66')
      rect(ctx, '#bda783', .23, 0, .12, 1)
      break
    case 'orrery-solar-globe': {
      const light = ctx.createLinearGradient(0, 0, 0, 1)
      light.addColorStop(0, '#dfba6b')
      light.addColorStop(.48, '#cf9c52')
      light.addColorStop(1, '#b08046')
      ctx.fillStyle = light
      ctx.fillRect(0, 0, 1, 1)
      break
    }
    case 'orrery-sun-pole':
      rect(ctx, '#d7ae63')
      break
    case 'orrery-sun-body':
      rect(ctx, '#ef9f44')
      ellipse(ctx, '#f8bd60', .38, .43, .28, .23)
      ellipse(ctx, '#f0ad50', .79, .61, .17, .19)
      line(ctx, '#ffcb6b', .027, [[.1, .49], [.35, .31], [.62, .40], [.88, .22]])
      break
    case 'orrery-sun':
      rect(ctx, '#f5b452')
      ellipse(ctx, '#ffd177', .51, .46, .23, .21)
      break
    default:
      rect(ctx, c.frame)
  }
}

export const ORRERY_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  'desk-orrery-consist': {
    colors: { primary: '#3c4441', secondary: '#b69b70', accent: '#b6854f', roof: '#b4a281', window: '#7e8c82', frame: '#2b302e' },
    paint: paintOrrery,
  },
}
