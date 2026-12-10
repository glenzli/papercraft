import { HANDHELD_LAYOUT, HEADBAND_STRIPE } from '../core/schema/models/objects/portableTech'
import { ellipse, line, mark, rect, type Colors, type Painter } from './objectPaint'

type Canvas = CanvasRenderingContext2D
type Point = [number, number]

function polygon(ctx: Canvas, fill: string, points: Point[]) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fill()
}

function ovalOutline(ctx: Canvas, color: string, x: number, y: number, rx: number, ry: number, width: number) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
  ctx.stroke()
}

function anodized(ctx: Canvas, c: Colors, light = false) {
  const polish = ctx.createLinearGradient(.1, .05, .93, .92)
  polish.addColorStop(0, c.roof)
  polish.addColorStop(.29, light ? c.secondary : c.primary)
  polish.addColorStop(1, light ? c.roof : c.window)
  ctx.fillStyle = polish
  ctx.fillRect(0, 0, 1, 1)
}

function screenArtwork(ctx: Canvas, c: Colors) {
  const sky = ctx.createLinearGradient(0, 0, .75, 1)
  sky.addColorStop(0, c.frame)
  sky.addColorStop(.52, c.window)
  sky.addColorStop(1, c.roof)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 1, 1)
  ellipse(ctx, c.accent, .7, .347, .133, .235)
  ctx.save()
  ctx.globalAlpha = .46
  ellipse(ctx, c.secondary, .7, .328, .11, .184)
  ctx.restore()
  polygon(ctx, '#496d7b', [[0, .629], [.131, .439], [.217, .59], [.302, .472], [.446, .65], [.52, .541], [.669, .699], [.827, .573], [1, .704], [1, 1], [0, 1]])
  polygon(ctx, c.primary, [[0, .811], [.2, .65], [.328, .705], [.47, .805], [.685, .697], [.82, .738], [1, .642], [1, 1], [0, 1]])
  polygon(ctx, c.frame, [[0, .892], [.195, .752], [.347, .838], [.464, .915], [.688, .829], [.805, .872], [1, .771], [1, 1], [0, 1]])
  ctx.save()
  ctx.globalAlpha = .54
  for (const [x, y, width] of [[.461, .733, .17], [.526, .773, .14], [.552, .798, .135], [.616, .866, .192]]) {
    line(ctx, c.accent, .009, [[x, y], [x + width, y - .008]])
  }
  ctx.globalAlpha = .28
  polygon(ctx, c.secondary, [[0, 0], [.5, 0], [.047, .616], [0, .664]])
  ctx.restore()
}

function controlGuide(ctx: Canvas, color: string, x: number, y: number, rx: number, ry: number, sides: number) {
  mark(ctx, color, Array.from({ length: sides }, (_, i): Point => {
    const angle = i * 2 * Math.PI / sides
    return [x + rx * Math.cos(angle), y + ry * Math.sin(angle)]
  }))
}

function keySymbol(ctx: Canvas, icon: string, color: string, x: number, y: number, rx: number, ry = rx) {
  switch (icon) {
    case 'north':
      line(ctx, color, .42 * rx, [[x, y - .85 * ry], [x, y + .85 * ry]])
      return
    case 'east':
      ellipse(ctx, color, x - .4 * rx, y - .4 * ry, .36 * rx, .36 * ry)
      ellipse(ctx, color, x + .4 * rx, y + .4 * ry, .36 * rx, .36 * ry)
      return
    case 'south':
      ellipse(ctx, color, x, y, .66 * rx, .66 * ry)
      return
    default:
      ovalOutline(ctx, color, x, y, .68 * rx, .68 * ry, .29 * rx)
  }
}

function consoleGrip(ctx: Canvas, c: Colors, side: 'left' | 'right') {
  anodized(ctx, c, true)
  const { gripWidth, height, stickBaseRadius, keyRadius } = HANDHELD_LAYOUT
  const points = (x: number, y: number): Point => [(x - (side === 'left' ? -79 : 45)) / gripWidth, 1 - y / height]
  const stick = side === 'left' ? HANDHELD_LAYOUT.stickLeft : HANDHELD_LAYOUT.stickRight
  const [u, v] = points(...stick)
  ellipse(ctx, c.window, u, v, 8.35 / gripWidth, 8.35 / height)
  ellipse(ctx, c.primary, u, v, 7.72 / gripWidth, 7.72 / height)
  controlGuide(ctx, c.secondary, u, v, .93 * stickBaseRadius / gripWidth, .93 * stickBaseRadius / height, 8)
  const edge = side === 'left' ? .918 : .082
  rect(ctx, c.primary, edge - .023, .112, .046, .776)
  if (side === 'left') {
    const [x, y] = points(...HANDHELD_LAYOUT.dpad)
    mark(ctx, c.primary, [
      [x - .095, y + .134], [x + .095, y + .134], [x + .095, y + .042], [x + .307, y + .042],
      [x + .307, y - .042], [x + .095, y - .042], [x + .095, y - .134], [x - .095, y - .134],
      [x - .095, y - .042], [x - .307, y - .042], [x - .307, y + .042], [x - .095, y + .042]
    ])
  } else {
    for (const key of HANDHELD_LAYOUT.keys) {
      const [x, y] = points(key.x, key.y)
      controlGuide(ctx, c.frame, x, y, .87 * keyRadius / gripWidth, .87 * keyRadius / height, 6)
      keySymbol(ctx, key.id, c.frame, x, y, .052, .023)
    }
  }
  const speakerX = side === 'left' ? .51 : .485
  for (let i = 0; i < 5; i++) ellipse(ctx, c.frame, speakerX + (i - 2) * .083, .939, .014, .006)
}

function consoleMount(ctx: Canvas, c: Colors) {
  rect(ctx, c.frame)
  const { centerWidth, height, screenMount } = HANDHELD_LAYOUT
  const dx = (screenMount.halfWidth - .8) / centerWidth
  const dy = (screenMount.halfHeight - .8) / height
  const bx = screenMount.corner / centerWidth
  const by = screenMount.corner / height
  mark(ctx, c.secondary, [
    [.5 - dx + bx, .5 - dy], [.5 + dx - bx, .5 - dy],
    [.5 + dx, .5 - dy + by], [.5 + dx, .5 + dy - by],
    [.5 + dx - bx, .5 + dy], [.5 - dx + bx, .5 + dy],
    [.5 - dx, .5 + dy - by], [.5 - dx, .5 - dy + by]
  ])
  line(ctx, c.roof, .014, [[.065, .104], [.935, .104]])
  line(ctx, c.window, .024, [[.065, .885], [.935, .885]])
  ellipse(ctx, c.accent, .854, .092, .011, .009)
}

function consoleRear(ctx: Canvas, c: Colors) {
  anodized(ctx, c)
  rect(ctx, c.frame, .155, .173, .69, .242)
  rect(ctx, c.window, .17, .181, .66, .193)
  for (let i = 0; i < 17; i++) rect(ctx, c.roof, .183 + i * .0382, .211, .011, .123)
  line(ctx, c.frame, .014, [[.12, .635], [.88, .635]])
  line(ctx, c.roof, .009, [[.12, .658], [.88, .658]])
}

const paintHandheld: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'handheld-body-front':
      consoleMount(ctx, c)
      return
    case 'handheld-body-back':
      consoleRear(ctx, c)
      return
    case 'handheld-body-top':
    case 'handheld-body-bottom':
      anodized(ctx, c)
      rect(ctx, c.frame, .388, .3, .224, .4)
      rect(ctx, c.window, .401, .392, .2, .208)
      if (slot === 'handheld-body-top') rect(ctx, c.accent, .729, .23, .098, .54)
      return
    case 'handheld-grip-left':
    case 'handheld-grip-right':
      consoleGrip(ctx, c, slot === 'handheld-grip-left' ? 'left' : 'right')
      return
    case 'handheld-grip-back':
      anodized(ctx, c, true)
      rect(ctx, c.primary, .191, .229, .618, .537)
      for (let i = 0; i < 10; i++) line(ctx, c.window, .012, [[.244, .268 + i * .051], [.76, .268 + i * .051]])
      return
    case 'handheld-grip-edge':
      rect(ctx, c.roof)
      rect(ctx, c.primary, 0, .832, 1, .091)
      return
    case 'handheld-screen':
      screenArtwork(ctx, c)
      return
    case 'handheld-screen-rim':
      rect(ctx, c.frame)
      rect(ctx, c.roof, 0, .828, 1, .07)
      return
    case 'handheld-screen-bevel':
      rect(ctx, c.primary)
      rect(ctx, c.frame, 0, .738, 1, .262)
      return
    case 'handheld-stick-pedestal':
      rect(ctx, c.frame)
      rect(ctx, c.accent, 0, .2, 1, .27)
      return
    case 'handheld-stick-grip':
      rect(ctx, c.frame)
      for (let i = 0; i < 7; i++) rect(ctx, c.primary, i / 7, .078, .06, .821)
      return
    case 'handheld-stick-cap':
      rect(ctx, c.frame)
      ellipse(ctx, c.primary, .5, .5, .441)
      ellipse(ctx, c.window, .5, .5, .348)
      ovalOutline(ctx, c.roof, .5, .5, .428, .428, .019)
      return
    case 'handheld-dpad-cap':
      rect(ctx, c.frame)
      ellipse(ctx, c.primary, .5, .5, .142)
      for (let i = 0; i < 4; i++) {
        ctx.save()
        ctx.translate(.5, .5)
        ctx.rotate(i * Math.PI / 2)
        line(ctx, c.roof, .031, [[-.061, -.302], [0, -.375], [.061, -.302]])
        ctx.restore()
      }
      return
    case 'handheld-key-north':
    case 'handheld-key-east':
    case 'handheld-key-south':
    case 'handheld-key-west': {
      const icon = slot.slice(13)
      const fills: Record<string, string> = { north: c.accent, east: c.secondary, south: c.roof, west: c.primary }
      rect(ctx, c.frame)
      ellipse(ctx, fills[icon], .5, .5, .448, .448)
      ovalOutline(ctx, c.secondary, .5, .5, .423, .423, .016)
      keySymbol(ctx, icon, icon === 'west' ? c.secondary : c.frame, .5, .5, .158)
      return
    }
    default:
      rect(ctx, c.frame)
  }
}

function earPlate(ctx: Canvas, c: Colors) {
  anodized(ctx, c)
  ellipse(ctx, c.frame, .5, .5, .454, .446)
  ellipse(ctx, c.accent, .5, .5, .439, .428)
  ellipse(ctx, c.secondary, .5, .5, .416, .401)
  ellipse(ctx, c.window, .5, .5, .408, .393)
  ellipse(ctx, c.primary, .5, .5, .386, .372)
  for (let i = 0; i < 11; i++) {
    const y = .332 + i * .026
    line(ctx, c.roof, .0045, [[.246, y + .045], [.756, y - .045]])
  }
  ellipse(ctx, c.window, .502, .519, .122, .098)
  ovalOutline(ctx, c.roof, .502, .519, .122, .098, .014)
  ellipse(ctx, c.accent, .502, .519, .043, .035)
}

function mesh(ctx: Canvas, c: Colors) {
  rect(ctx, c.frame)
  ellipse(ctx, c.window, .5, .5, .457, .417)
  for (let row = 0; row < 15; row++) for (let col = 0; col < 15; col++) {
    const x = .101 + (col + (row % 2) * .42) * .055
    const y = .134 + row * .0525
    if (Math.hypot((x - .5) / .425, (y - .5) / .37) > 1) continue
    ellipse(ctx, (row + col) % 3 ? c.frame : c.roof, x, y, .009, .0076)
  }
  ovalOutline(ctx, c.primary, .5, .5, .431, .382, .013)
}

function sliderLabel(ctx: Canvas, c: Colors, side: 'L' | 'R') {
  anodized(ctx, c, true)
  rect(ctx, c.frame, .17, .16, .66, .68)
  rect(ctx, c.accent, .17, .762, .66, .078)
  ctx.save()
  ctx.translate(.5, .46)
  ctx.scale(1.44, 1)
  ctx.fillStyle = c.secondary
  ctx.font = '700 .36px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(side, 0, 0)
  ctx.restore()
}

const paintHeadphones: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'headphones-band-front':
      anodized(ctx, c)
      line(ctx, c.window, .076, HEADBAND_STRIPE)
      line(ctx, c.roof, .021, HEADBAND_STRIPE)
      line(ctx, c.accent, .048, HEADBAND_STRIPE.slice(0, 3))
      line(ctx, c.accent, .048, HEADBAND_STRIPE.slice(-3))
      return
    case 'headphones-band-outerside':
      rect(ctx, c.roof)
      rect(ctx, c.accent, .459, 0, .078, 1)
      rect(ctx, c.window, .817, 0, .126, 1)
      return
    case 'headphones-crown-pad':
      rect(ctx, c.frame)
      ctx.save()
      ctx.globalAlpha = .63
      for (let i = 0; i < 11; i++) line(ctx, c.window, .024, [[i / 11, .03], [i / 11 + .1, .98]])
      ctx.restore()
      return
    case 'headphones-shell-chamfer':
    case 'headphones-shell-band':
      rect(ctx, c.primary)
      rect(ctx, c.window, 0, .804, 1, .196)
      rect(ctx, c.roof, 0, .734, 1, .07)
      return
    case 'headphones-shell-rim':
      rect(ctx, c.accent)
      rect(ctx, c.secondary, 0, .17, 1, .09)
      rect(ctx, c.frame, 0, .815, 1, .185)
      return
    case 'headphones-plate':
      earPlate(ctx, c)
      return
    case 'headphones-driver':
      mesh(ctx, c)
      return
    case 'headphones-pad-side':
    case 'headphones-pad-lip':
      rect(ctx, c.frame)
      rect(ctx, c.window, 0, .33, 1, .34)
      for (let i = 0; i < 9; i++) rect(ctx, c.primary, i / 9, .571, .049, .043)
      return
    case 'headphones-slider-metal':
      anodized(ctx, c, true)
      rect(ctx, c.window, .121, 0, .116, 1)
      return
    case 'headphones-slider-left':
    case 'headphones-slider-right':
      sliderLabel(ctx, c, slot === 'headphones-slider-left' ? 'L' : 'R')
      return
    default:
      rect(ctx, c.frame)
  }
}

export const PORTABLE_TECH_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  'modern-handheld-console-consist': {
    colors: { primary: '#537e89', secondary: '#e0ebe4', accent: '#efa472', roof: '#a0c5c0', window: '#244758', frame: '#192f40' },
    paint: paintHandheld
  },
  'wireless-over-ear-headphones-consist': {
    colors: { primary: '#5a7892', secondary: '#c1ced5', accent: '#d99976', roof: '#91a8bb', window: '#39556c', frame: '#263140' },
    paint: paintHeadphones
  }
}
