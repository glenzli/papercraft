import type { TextureTheme } from './types'

type Palette = TextureTheme['colors']
type Point = [number, number]

const colors: Palette = {
  primary: '#eae5d8', secondary: '#f8f4e8', accent: '#58b9b8',
  roof: '#507e87', window: '#173649', frame: '#32484a',
}

function fill(ctx: CanvasRenderingContext2D, color: string, x = 0, y = 0, w = 1, h = 1) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

function line(ctx: CanvasRenderingContext2D, color: string, width: number, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function band(ctx: CanvasRenderingContext2D, color: string, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function limestone(ctx: CanvasRenderingContext2D, palette: Palette, joints = 7) {
  fill(ctx, palette.primary)
  ctx.save()
  ctx.globalAlpha = .19
  for (let i = 0; i < joints; i++) {
    const x = i / joints
    fill(ctx, palette.secondary, x, 0, .01, 1)
    fill(ctx, palette.roof, x + .018, 0, .003, 1)
  }
  fill(ctx, palette.frame, 0, .945, 1, .012)
  ctx.restore()
}

function ray(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, tint: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale * 1.43)
  ctx.globalAlpha = .65
  ctx.beginPath()
  ctx.moveTo(0, -.27)
  ctx.bezierCurveTo(-.15, -.18, -.38, -.01, -.96, .11)
  ctx.quadraticCurveTo(-.46, .03, -.18, .35)
  ctx.quadraticCurveTo(-.08, .47, .04, .38)
  ctx.quadraticCurveTo(.35, .15, .91, .09)
  ctx.quadraticCurveTo(.34, .0, .15, -.2)
  ctx.quadraticCurveTo(.09, -.28, 0, -.27)
  ctx.fillStyle = tint
  ctx.fill()
  line(ctx, tint, .042, [[.04, .36], [-.02, .55], [-.16, .78], [-.22, .99]])
  ctx.restore()
}

function windowGlass(ctx: CanvasRenderingContext2D, palette: Palette, hall: boolean) {
  const reflection = ctx.createLinearGradient(0, .04, .38, .93)
  reflection.addColorStop(0, palette.roof)
  reflection.addColorStop(.58, palette.window)
  reflection.addColorStop(1, palette.frame)
  ctx.fillStyle = reflection
  ctx.fillRect(0, 0, 1, 1)
  ctx.save()
  ctx.globalAlpha = .16
  band(ctx, palette.accent, [[0, .26], [1, .17], [1, .42], [0, .51]])
  band(ctx, palette.secondary, [[0, .17], [1, .025], [1, .11], [0, .255]])
  band(ctx, palette.secondary, [[.13, .95], [.55, .06], [.68, .04], [.30, .95]])
  ctx.restore()

  if (hall) {
    ray(ctx, .28, .47, .107, palette.accent)
    ray(ctx, .69, .44, .066, palette.accent)
  }
  const divisions = hall ? 8 : 4
  for (let i = 0; i <= divisions; i++) {
    const x = i / divisions
    fill(ctx, palette.frame, x - .006, 0, .012, 1)
    ctx.save()
    ctx.globalAlpha = .65
    fill(ctx, palette.secondary, x + .006, 0, .0015, 1)
    ctx.restore()
  }
  fill(ctx, palette.frame, 0, .61, 1, .017)
  if (hall) {
    fill(ctx, palette.frame, .355, .648, .29, .352)
    fill(ctx, palette.window, .368, .67, .126, .33)
    fill(ctx, palette.window, .506, .67, .126, .33)
    fill(ctx, palette.accent, .377, .77, .108, .017)
    fill(ctx, palette.accent, .517, .77, .106, .017)
    fill(ctx, palette.secondary, .469, .832, .006, .082)
    fill(ctx, palette.secondary, .523, .832, .006, .082)
  }
  fill(ctx, palette.frame, 0, .954, 1, .046)
}

function roofing(ctx: CanvasRenderingContext2D, palette: Palette) {
  fill(ctx, palette.roof)
  ctx.save()
  for (let i = 0; i < 13; i++) {
    const x = i / 13
    ctx.globalAlpha = .13
    fill(ctx, i % 3 === 0 ? palette.accent : palette.window, x, 0, .076, 1)
    ctx.globalAlpha = .32
    fill(ctx, palette.frame, x, 0, .0028, 1)
    ctx.globalAlpha = .29
    fill(ctx, palette.secondary, x + .003, 0, .002, 1)
  }
  ctx.restore()
  fill(ctx, palette.secondary, 0, .016, 1, .018)
  fill(ctx, palette.secondary, 0, .966, 1, .018)
}

function paving(ctx: CanvasRenderingContext2D, palette: Palette) {
  fill(ctx, '#b4a28d')
  for (let row = 0; row < 7; row++) {
    for (let column = -1; column < 12; column++) {
      const x = (column + (row % 2) * .5) / 11
      fill(ctx, (row + column) % 3 === 0 ? '#d4c3ab' : '#cfbca3', x, row / 7, .0895, .135)
    }
  }
  fill(ctx, palette.secondary, 0, .014, 1, .041)
  fill(ctx, palette.roof, 0, .052, 1, .024)
  ctx.strokeStyle = palette.window
  ctx.lineWidth = .0035
  for (const x of [.22, .74]) ctx.strokeRect(x - .024, .38333, .048, .2)
}

function paintAquarium(slot: string, ctx: CanvasRenderingContext2D, palette: Palette) {
  switch (slot) {
    case 'aq-hall-glass':
    case 'aq-annex-glass':
    case 'aq-annex-side':
      windowGlass(ctx, palette, slot === 'aq-hall-glass')
      break
    case 'aq-roof-metal':
    case 'aq-annex-metal':
    case 'aq-canopy-metal':
      roofing(ctx, palette)
      break
    case 'aq-paving':
      paving(ctx, palette)
      break
    case 'aq-entrance-sign':
      fill(ctx, palette.window)
      fill(ctx, palette.accent, 0, .84, 1, .16)
      ctx.save()
      ctx.translate(.5, .46)
      ctx.scale(.095, 1)
      ctx.font = '700 .66px Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = palette.secondary
      ctx.fillText('AQUARIUM', 0, 0)
      ctx.restore()
      break
    case 'aq-service-wall':
      limestone(ctx, palette)
      for (const x of [.18, .32, .61, .75]) {
        fill(ctx, palette.window, x, .51, .085, .18)
        fill(ctx, palette.accent, x + .009, .52, .067, .02)
      }
      break
    case 'aq-eave':
    case 'aq-roof-soffit':
      fill(ctx, palette.secondary)
      break
    case 'aq-canopy-edge':
    case 'aq-glazing-reveal':
      fill(ctx, palette.frame)
      break
    case 'aq-column':
      fill(ctx, palette.primary)
      fill(ctx, palette.frame, 0, .94, 1, .06)
      break
    case 'aq-floor':
    case 'aq-paving-edge':
      fill(ctx, '#9b8d7d')
      break
    default:
      limestone(ctx, palette, slot === 'aq-front-stone' ? 11 : 6)
  }
}

export const WATERFRONT_AQUARIUM_ARTWORK = {
  'waterfront-aquarium-consist': { colors, paint: paintAquarium },
}
