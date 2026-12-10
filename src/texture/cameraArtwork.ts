import {
  rangefinderControls, rangefinderLensSeat, twinLensControls, twinLensSeats
} from '../core/schema/models/objects/cameras'
import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']
type Canvas = CanvasRenderingContext2D
type Painter = (slot: string, ctx: Canvas, colors: Colors) => void
type Point = [number, number]

function rect(ctx: Canvas, color: string | CanvasGradient, x = 0, y = 0, width = 1, height = 1) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, width, height)
}

function ellipse(ctx: Canvas, color: string | CanvasGradient, x: number, y: number, rx: number, ry = rx, angle = 0) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  ctx.fill()
}

function line(ctx: Canvas, color: string, width: number, points: Point[]) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.stroke()
}

function guide(ctx: Canvas, color: string, points: Point[]) {
  ctx.save()
  ctx.setLineDash([.013, .012])
  line(ctx, color, .007, [...points, points[0]])
  ctx.restore()
}

function circularGuide(ctx: Canvas, color: string, x: number, y: number, rx: number, ry: number) {
  guide(ctx, color, Array.from({ length: 12 }, (_, index) => {
    const angle = index * Math.PI / 6
    return [x + rx * Math.cos(angle), y + ry * Math.sin(angle)]
  }))
}

function label(ctx: Canvas, text: string, color: string, x: number, y: number, size: number, aspect = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1 / aspect, 1)
  ctx.fillStyle = color
  ctx.font = `600 ${size}px system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 0, 0)
  ctx.restore()
}

function screw(ctx: Canvas, c: Colors, x: number, y: number, r: number, aspect = 1) {
  ellipse(ctx, c.frame, x, y, r / aspect, r)
  ellipse(ctx, c.roof, x, y - .1 * r, .67 * r / aspect, .67 * r)
  line(ctx, c.frame, r * .22, [[x - .39 * r / aspect, y + .24 * r], [x + .36 * r / aspect, y - .37 * r]])
}

function metal(ctx: Canvas, c: Colors) {
  const polish = ctx.createLinearGradient(0, 0, .03, 1)
  polish.addColorStop(0, c.roof)
  polish.addColorStop(.24, c.secondary)
  polish.addColorStop(.76, c.secondary)
  polish.addColorStop(1, c.roof)
  rect(ctx, polish)
  ctx.save()
  ctx.globalAlpha = .16
  for (let y = .022; y < 1; y += .026) rect(ctx, c.secondary, 0, y, 1, .0026)
  ctx.restore()
}

function leather(ctx: Canvas, c: Colors) {
  const shade = ctx.createLinearGradient(0, .02, 1, .85)
  shade.addColorStop(0, c.primary)
  shade.addColorStop(.77, c.primary)
  shade.addColorStop(1, c.frame)
  rect(ctx, shade)
  leatherGrain(ctx, c)
}

function leatherGrain(ctx: Canvas, c: Colors) {
  ctx.save()
  ctx.globalAlpha = .25
  for (let row = 0; row < 21; row++) {
    for (let col = 0; col < 30; col++) {
      const n = (row * 13 + col * 17) % 11
      const x = (col + .46 + (row % 2) * .29) / 30
      const y = (row + .2 + n * .057) / 21
      ellipse(ctx, n > 7 ? c.roof : c.frame, x, y, .0026 + n * .0002, .0042, n * .17)
    }
  }
  ctx.restore()
}

function glass(ctx: Canvas, c: Colors, large = false) {
  rect(ctx, c.frame)
  ellipse(ctx, c.roof, .5, .5, .457)
  ellipse(ctx, c.frame, .5, .5, .426)
  const coating = ctx.createLinearGradient(.18, .13, .73, .88)
  coating.addColorStop(0, c.roof)
  coating.addColorStop(.28, c.window)
  coating.addColorStop(.66, c.frame)
  coating.addColorStop(1, c.window)
  ellipse(ctx, coating, .5, .5, .381)
  ctx.save()
  ctx.globalAlpha = .66
  ellipse(ctx, c.window, .49, .52, large ? .249 : .217)
  ellipse(ctx, c.frame, .523, .526, .179)
  ellipse(ctx, c.roof, .374, .343, .103, .032, -.47)
  ellipse(ctx, c.secondary, .352, .334, .068, .013, -.47)
  ellipse(ctx, c.accent, .647, .666, .056, .024, -.57)
  ctx.restore()
}

function arcLetters(ctx: Canvas, text: string, color: string, upper: boolean) {
  ctx.fillStyle = color
  ctx.font = '700 .045px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [i, char] of [...text].entries()) {
    const run = (i - (text.length - 1) / 2) * .068
    const theta = upper ? -Math.PI / 2 + run : Math.PI / 2 - run
    ctx.save()
    ctx.translate(.5 + .433 * Math.cos(theta), .5 + .433 * Math.sin(theta))
    ctx.rotate(theta + (upper ? Math.PI / 2 : -Math.PI / 2))
    ctx.fillText(char, 0, 0)
    ctx.restore()
  }
}

function lensRing(ctx: Canvas, c: Colors, top: string, bottom: string) {
  rect(ctx, c.frame)
  ellipse(ctx, c.secondary, .5, .5, .486)
  ellipse(ctx, c.frame, .5, .5, .471)
  ellipse(ctx, c.primary, .5, .5, .458)
  ellipse(ctx, c.frame, .5, .5, .404)
  ellipse(ctx, c.roof, .5, .5, .386)
  arcLetters(ctx, top, c.secondary, true)
  arcLetters(ctx, bottom, c.secondary, false)
  for (const x of [.069, .931]) ellipse(ctx, c.accent, x, .5, .008)
}

function control(ctx: Canvas, c: Colors, caption: string, values: string[], dark = false) {
  rect(ctx, dark ? c.frame : c.roof)
  ellipse(ctx, c.frame, .5, .5, .458)
  ellipse(ctx, c.roof, .5, .5, .43)
  ellipse(ctx, dark ? c.primary : c.secondary, .5, .5, .398)
  ellipse(ctx, c.frame, .5, .5, .269)
  ellipse(ctx, dark ? c.primary : c.roof, .5, .5, .246)
  for (let i = 0; i < 20; i++) {
    const angle = i * Math.PI / 10
    const r = i % 5 === 0 ? .288 : .342
    line(ctx, dark ? c.secondary : c.frame, .006, [
      [.5 + r * Math.cos(angle), .5 + r * Math.sin(angle)],
      [.5 + .383 * Math.cos(angle), .5 + .383 * Math.sin(angle)]
    ])
  }
  values.forEach((value, index) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / values.length
    label(ctx, value, c.secondary, .5 + .183 * Math.cos(angle), .5 + .183 * Math.sin(angle), .064)
  })
  label(ctx, caption, dark ? c.secondary : c.frame, .5, .507, .094)
  ellipse(ctx, c.accent, .5, .08, .013)
}

function finder(ctx: Canvas, c: Colors, wide: boolean) {
  metal(ctx, c)
  rect(ctx, c.frame, .08, .105, .84, .79)
  rect(ctx, c.roof, .113, .155, .774, .697)
  const coating = ctx.createLinearGradient(.1, .14, .86, .88)
  coating.addColorStop(0, c.window)
  coating.addColorStop(.65, c.frame)
  coating.addColorStop(1, c.primary)
  rect(ctx, coating, .145, .22, .71, .56)
  ctx.save()
  ctx.globalAlpha = .54
  line(ctx, c.secondary, .026, [[.197, .406], [.27, .282], [wide ? .69 : .54, .282]])
  ctx.restore()
}

function paintHardware(slot: string, ctx: Canvas, c: Colors) {
  switch (slot) {
    case 'lens-knurl':
    case 'dial-grip':
      rect(ctx, c.frame)
      rect(ctx, c.primary, 0, .119, 1, .76)
      for (let i = 0; i < 5; i++) {
        rect(ctx, c.roof, (i + .27) / 5, .139, .033, .72)
        rect(ctx, c.frame, (i + .53) / 5, .139, .064, .72)
      }
      rect(ctx, c.roof, 0, .86, 1, .031)
      return true
    case 'lens-metal-rim':
      metal(ctx, c)
      rect(ctx, c.frame, 0, .061, 1, .22)
      rect(ctx, c.frame, 0, .41, 1, .39)
      rect(ctx, c.roof, 0, .82, 1, .055)
      return true
    case 'lens-shoulder':
    case 'finder-housing':
    case 'shoe-metal':
      metal(ctx, c)
      rect(ctx, c.frame, 0, .814, 1, .186)
      return true
    case 'camera-contact':
    case 'lens-inner-wall':
    case 'shoe-groove':
      rect(ctx, c.frame)
      rect(ctx, c.primary, 0, .04, 1, .11)
      return true
    default:
      return false
  }
}

function paintRangefinderBody(slot: string, ctx: Canvas, c: Colors) {
  leather(ctx, c)
  rect(ctx, c.frame, 0, .947, 1, .053)
  if (slot === 'rf-body-front') {
    const { x, y, radius } = rangefinderLensSeat
    circularGuide(ctx, c.roof, .5 + x / 86, 1 - y / 42, radius * .91 / 86, radius * .91 / 42)
    rect(ctx, c.frame, .736, .282, .192, .48)
    rect(ctx, c.roof, .752, .313, .018, .422)
    rect(ctx, c.primary, .776, .329, .138, .384)
    label(ctx, '45', c.secondary, .847, .516, .22, 86 / 42)
  } else if (slot === 'rf-body-back') {
    rect(ctx, c.frame, .052, .092, .901, .766)
    rect(ctx, c.roof, .076, .123, .852, .023)
    rect(ctx, c.primary, .084, .162, .826, .644)
    rect(ctx, c.frame, .336, .294, .332, .398)
    rect(ctx, c.roof, .354, .329, .296, .32)
    rect(ctx, c.frame, .377, .386, .25, .204)
    label(ctx, '35 mm', c.secondary, .502, .496, .164, 86 / 42)
    rect(ctx, c.secondary, .864, .411, .025, .186)
  }
}

function paintRangefinderMetal(slot: string, ctx: Canvas, c: Colors) {
  metal(ctx, c)
  if (slot === 'rf-metal-top') {
    for (const { x, z, radius } of Object.values(rangefinderControls)) {
      circularGuide(ctx, c.frame, .5 + x / 78, .5 + z / 29, radius * .85 / 78, radius * .85 / 29)
    }
    guide(ctx, c.frame, [[.405, .31], [.595, .31], [.595, .69], [.405, .69]])
    label(ctx, '45', c.frame, .153, .778, .124, 78 / 29)
  } else if (slot === 'rf-metal-front') {
    rect(ctx, c.frame, .082, .232, .087, .578)
    rect(ctx, c.window, .094, .348, .063, .366)
    line(ctx, c.secondary, .061, [[.101, .459], [.11, .371], [.144, .371]])
    guide(ctx, c.frame, [[.704, .215], [.876, .215], [.876, .849], [.704, .849]])
    label(ctx, 'RANGE 45', c.frame, .453, .54, .44, 86 / 8)
  } else if (slot === 'rf-metal-back') {
    guide(ctx, c.frame, [[.147, .213], [.296, .213], [.296, .844], [.147, .844]])
    label(ctx, '35 mm', c.frame, .603, .51, .447, 86 / 8)
  }
}

function paintLegacyRangefinder(slot: string, ctx: Canvas, c: Colors) {
  if (slot === 'camera-top') {
    metal(ctx, c)
    ellipse(ctx, c.frame, .5, .178, .218, .077)
    ellipse(ctx, c.roof, .5, .178, .179, .059)
    ellipse(ctx, c.frame, .5, .813, .233, .084)
    rect(ctx, c.frame, .3, .417, .4, .173)
  } else if (slot === 'camera-floor' || slot === 'lens-base') {
    rect(ctx, c.frame)
  } else {
    paintRangefinderBody(slot === 'camera-back' ? 'rf-body-back' : 'rf-body-side', ctx, c)
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, 1, .268)
    ctx.clip()
    paintRangefinderMetal(slot === 'camera-front' ? 'rf-metal-front' : 'rf-metal-side', ctx, c)
    ctx.restore()
    if (slot === 'camera-front') {
      rect(ctx, c.frame, .765, .056, .162, .151)
      rect(ctx, c.window, .781, .079, .13, .106)
      circularGuide(ctx, c.roof, .5 - 7 / 86, .5, .171, .296)
    }
  }
}

const paintRangefinder: Painter = (slot, ctx, c) => {
  if (slot.startsWith('rf-metal-')) {
    paintRangefinderMetal(slot, ctx, c)
  } else if (slot.startsWith('rf-body-')) {
    paintRangefinderBody(slot, ctx, c)
  } else if (slot === 'rf-lens-inscription') {
    lensRing(ctx, c, 'RANGE OPTICS', '45 mm   1:2.8')
  } else if (slot === 'rf-lens-glass' || slot === 'lens-glass') {
    glass(ctx, c, true)
  } else if (slot === 'rf-finder-wide' || slot === 'rf-eyepiece') {
    finder(ctx, c, slot === 'rf-finder-wide')
  } else if (slot === 'rf-speed-top') {
    control(ctx, c, 'S', ['30', '60', '125', '250'])
  } else if (slot === 'rf-advance-top') {
    control(ctx, c, 'ISO', ['100', '200', '400'])
  } else if (slot === 'lens-barrel' || slot === 'lens-rim') {
    paintHardware(slot === 'lens-barrel' ? 'lens-knurl' : 'lens-metal-rim', ctx, c)
  } else if (slot === 'rf-bevel' || slot === 'rf-floor') {
    rect(ctx, c.frame)
  } else if (!paintHardware(slot, ctx, c)) {
    paintLegacyRangefinder(slot, ctx, c)
  }
}

function paintTwinBoard(ctx: Canvas, c: Colors) {
  rect(ctx, c.frame)
  rect(ctx, c.roof, .035, .046, .93, .91)
  rect(ctx, c.primary, .077, .069, .846, .865)
  rect(ctx, c.frame, .099, .085, .802, .829)
  const art = ctx.createLinearGradient(.06, .01, .94, .9)
  art.addColorStop(0, c.primary)
  art.addColorStop(1, c.frame)
  rect(ctx, art, .123, .099, .752, .8)
  for (const { x, y, radius } of Object.values(twinLensSeats)) {
    circularGuide(ctx, c.roof, .5 + x / 48, (85 - y) / 71, radius * .9 / 48, radius * .9 / 71)
  }
  for (const x of [.146, .854]) {
    screw(ctx, c, x, .164, .013, 48 / 71)
    screw(ctx, c, x, .842, .013, 48 / 71)
  }
  rect(ctx, c.frame, .237, .023, .526, .089)
  label(ctx, 'REFLEX 66', c.secondary, .5, .071, .059, 48 / 71)
  label(ctx, 'VIEW', c.roof, .827, .387, .027, 48 / 71)
  label(ctx, 'TAKING', c.roof, .792, .544, .024, 48 / 71)
}

function paintTwinHousing(slot: string, ctx: Canvas, c: Colors) {
  leather(ctx, c)
  rect(ctx, c.frame, 0, .942, 1, .058)
  rect(ctx, c.frame, 0, .012, 1, .045)
  if (slot === 'tlr-body-front') {
    guide(ctx, c.roof, [[.207, .843], [.793, .843], [.87, .792], [.87, .132], [.808, .091], [.192, .091], [.13, .132], [.13, .792]])
    label(ctx, '6 × 6', c.roof, .5, .902, .044, 64 / 93)
  } else if (slot === 'tlr-side-right') {
    for (const { y, z, radius } of Object.values(twinLensControls)) {
      circularGuide(ctx, c.roof, .5 - z / 48, (89 - y) / 84, radius * .85 / 48, radius * .85 / 84)
    }
    ellipse(ctx, c.frame, .202, .414, .086, .045)
    ellipse(ctx, c.secondary, .202, .409, .067, .032)
    ellipse(ctx, c.frame, .202, .409, .047, .023)
    label(ctx, '3', c.secondary, .202, .413, .041, 48 / 84)
  } else if (slot === 'tlr-side-left') {
    rect(ctx, c.frame, .237, .222, .526, .431)
    rect(ctx, c.roof, .259, .24, .482, .013)
    label(ctx, '66', c.secondary, .502, .425, .142, 48 / 84)
  } else {
    rect(ctx, c.frame, .071, .087, .857, .756)
    rect(ctx, c.roof, .102, .112, .794, .011)
    rect(ctx, c.primary, .113, .145, .768, .667)
    rect(ctx, c.frame, .242, .31, .516, .285)
    rect(ctx, c.roof, .268, .332, .464, .009)
    label(ctx, '120 FILM', c.secondary, .5, .46, .06, 64 / 93)
    rect(ctx, c.roof, .363, .826, .271, .025)
  }
}

function paintFocusScreen(ctx: Canvas, c: Colors) {
  rect(ctx, c.frame)
  const screen = ctx.createLinearGradient(.1, .05, .91, .89)
  screen.addColorStop(0, c.secondary)
  screen.addColorStop(.68, c.roof)
  screen.addColorStop(1, c.window)
  rect(ctx, screen, .11, .11, .78, .78)
  ctx.save()
  ctx.globalAlpha = .48
  for (const p of [.305, .5, .695]) {
    line(ctx, c.frame, .008, [[p, .13], [p, .87]])
    line(ctx, c.frame, .008, [[.13, p], [.87, p]])
  }
  ellipse(ctx, c.secondary, .5, .5, .106, .158)
  line(ctx, c.roof, .011, [[.404, .5], [.596, .5]])
  ctx.restore()
}

const paintTwinLens: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'tlr-body-front':
    case 'tlr-body-back':
    case 'tlr-side-right':
    case 'tlr-side-left':
      paintTwinHousing(slot, ctx, c)
      return
    case 'tlr-board-front':
      paintTwinBoard(ctx, c)
      return
    case 'tlr-view-inscription':
      lensRing(ctx, c, 'VIEWING LENS', '75 mm   1:3.2')
      return
    case 'tlr-taking-inscription':
      lensRing(ctx, c, 'TAKING LENS', '75 mm   1:3.5')
      return
    case 'tlr-view-glass':
    case 'tlr-taking-glass':
      glass(ctx, c, slot === 'tlr-taking-glass')
      return
    case 'tlr-focus-top':
      control(ctx, c, 'm', ['1', '3', '6', '∞'], true)
      return
    case 'tlr-wind-top':
      control(ctx, c, '120', [], true)
      return
    case 'tlr-focus-screen':
      paintFocusScreen(ctx, c)
      return
    case 'tlr-top':
      metal(ctx, c)
      guide(ctx, c.frame, [[.182, .175], [.818, .175], [.865, .229], [.865, .771], [.818, .825], [.182, .825], [.135, .771], [.135, .229]])
      return
    case 'tlr-hood-shell':
      rect(ctx, c.primary)
      leatherGrain(ctx, c)
      rect(ctx, c.roof, 0, 0, 1, .078)
      rect(ctx, c.frame, 0, .918, 1, .082)
      return
    case 'tlr-hood-rim':
    case 'tlr-hood-base':
    case 'tlr-board-edge':
      metal(ctx, c)
      return
    default:
      if (!paintHardware(slot, ctx, c)) rect(ctx, c.frame)
  }
}

export const CAMERA_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  'rangefinder-camera-consist': {
    colors: { primary: '#35494c', secondary: '#dfe2de', accent: '#d39b68', roof: '#a8b9b7', window: '#4d9097', frame: '#17292e' },
    paint: paintRangefinder
  },
  'twin-lens-reflex-camera-consist': {
    colors: { primary: '#333c40', secondary: '#e4ded1', accent: '#d5a364', roof: '#979c91', window: '#4b8788', frame: '#161f23' },
    paint: paintTwinLens
  }
}
