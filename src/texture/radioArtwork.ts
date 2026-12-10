import { radioLayout } from '../core/schema/models/objects/radio'
import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

function screw(ctx: CanvasRenderingContext2D, c: Colors, x: number, y: number, radius: number) {
  ellipse(ctx, c.frame, x, y, radius)
  ellipse(ctx, c.roof, x, y, radius * .79)
  line(ctx, c.frame, radius * .31, [[x - radius * .5, y + radius * .37], [x + radius * .5, y - radius * .37]])
}

function cabinet(ctx: CanvasRenderingContext2D, c: Colors) {
  const glaze = ctx.createLinearGradient(0, 0, .3, 1)
  glaze.addColorStop(0, c.primary)
  glaze.addColorStop(.61, c.primary)
  glaze.addColorStop(1, c.frame)
  ctx.fillStyle = glaze
  ctx.fillRect(0, 0, 1, 1)
}

const { halfWidth, floor, roof, speaker, scale, tune, volume, feet } = radioLayout
const frontX = (x: number) => (x + halfWidth) / (2 * halfWidth)
const frontY = (y: number) => (roof - y) / (roof - floor)

function front(ctx: CanvasRenderingContext2D, c: Colors) {
  cabinet(ctx, c)
  rect(ctx, c.roof, 0, .087, 1, .811)
  rect(ctx, c.secondary, 0, .101, 1, .762)
  rect(ctx, c.accent, 0, .112, 1, .014)
  rect(ctx, c.window, 0, .850, 1, .011)
  rect(ctx, c.frame, .467, .145, .012, .666)
  for (const [x, y, r] of [speaker, tune, volume].map(d => [d.x, d.y, d.radius - 1.5])) {
    ctx.save()
    ctx.strokeStyle = c.roof
    ctx.setLineDash([.012, .011])
    ctx.lineWidth = .007
    ctx.beginPath()
    ctx.ellipse(frontX(x), frontY(y), r / (2 * halfWidth), r / (roof - floor), 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }
  mountingBox(ctx, c.roof, frontX(scale.left + 2), frontY(scale.top - 2), (scale.right - scale.left - 4) / (2 * halfWidth), (scale.top - scale.bottom - 4) / (roof - floor))
  ctx.fillStyle = c.frame
  ctx.textAlign = 'center'
  ctx.font = '600 .043px sans-serif'
  ctx.fillText('TUNE', frontX(tune.x), .86)
  ctx.fillText('VOL', frontX(volume.x), .86)
  for (const x of [.064, .936]) screw(ctx, c, x, .921, .013)
}

function grille(ctx: CanvasRenderingContext2D, c: Colors) {
  rect(ctx, c.roof)
  ellipse(ctx, c.accent, .5, .5, .486)
  ellipse(ctx, c.frame, .5, .5, .452)
  ellipse(ctx, c.window, .5, .5, .415)
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(.5, .5, .413, .413, 0, 0, Math.PI * 2)
  ctx.clip()
  for (let i = -20; i <= 47; i++) {
    const x = i / 30
    line(ctx, c.frame, .013, [[x - .43, 1], [x + .43, 0]])
    line(ctx, c.roof, .009, [[x + .43, 1], [x - .43, 0]])
  }
  ctx.restore()
  ellipse(ctx, c.frame, .5, .5, .109, .072)
  ellipse(ctx, c.accent, .5, .5, .09, .055)
  line(ctx, c.frame, .012, [[.45, .5], [.55, .5]])
}

function dialScale(ctx: CanvasRenderingContext2D, c: Colors) {
  rect(ctx, c.accent)
  rect(ctx, c.frame, .036, .074, .928, .852)
  rect(ctx, c.window, .067, .145, .866, .704)
  rect(ctx, c.secondary, .093, .20, .814, .60)
  rect(ctx, c.roof, .093, .674, .814, .116)
  ctx.fillStyle = c.frame
  ctx.textAlign = 'left'
  ctx.font = '700 .13px sans-serif'
  ctx.fillText('FM', .121, .389)
  ctx.textAlign = 'right'
  ctx.font = '500 .09px sans-serif'
  ctx.fillText('MHz', .88, .365)
  for (let i = 0; i <= 24; i++) {
    const x = .132 + .735 * i / 24
    line(ctx, c.frame, i % 6 === 0 ? .009 : .004, [[x, .623], [x, i % 6 === 0 ? .501 : .549]])
  }
  ctx.textAlign = 'center'
  ctx.font = '700 .084px sans-serif'
  for (const [i, number] of [88, 93, 98, 103, 108].entries()) ctx.fillText(String(number), .132 + .735 * i / 4, .748)
  line(ctx, c.primary, .019, [[.557, .427], [.557, .677]])
  line(ctx, c.secondary, .006, [[.568, .438], [.568, .674]])
}

const paint: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'radio-front':
      front(ctx, c)
      return
    case 'radio-back':
      cabinet(ctx, c)
      rect(ctx, c.frame, .16, .19, .68, .26)
      for (let i = 0; i < 12; i++) rect(ctx, c.roof, .183 + i * .055, .214, .026, .21)
      for (const x of [.106, .894]) for (const y of [.22, .794]) screw(ctx, c, x, y, .018)
      mountingBox(ctx, c.accent, frontX(-26), frontY(34), 52 / 108, 19 / (roof - floor))
      return
    case 'radio-roof':
      cabinet(ctx, c)
      for (const x of feet) mountingBox(ctx, c.secondary, (x - 7 + 44) / 88, 14 / 38, 14 / 88, 10 / 38)
      return
    case 'radio-floor':
      rect(ctx, c.frame)
      for (const x of feet) mountingBox(ctx, c.roof, 10 / 38, (48 - x - 8) / 96, 18 / 38, 16 / 96)
      return
    case 'radio-side':
    case 'radio-bevel':
      cabinet(ctx, c)
      return
    case 'radio-grille':
      grille(ctx, c)
      return
    case 'radio-scale':
      dialScale(ctx, c)
      return
    case 'radio-bezel':
      rect(ctx, c.accent)
      rect(ctx, c.secondary, 0, .15, 1, .11)
      rect(ctx, c.roof, 0, .78, 1, .22)
      return
    case 'radio-knob-face':
      rect(ctx, c.frame)
      ellipse(ctx, c.accent, .5, .5, .426)
      ellipse(ctx, c.roof, .5, .5, .351)
      ellipse(ctx, c.frame, .5, .5, .278)
      line(ctx, c.secondary, .034, [[.5, .241], [.5, .431]])
      return
    case 'radio-knob-band':
      rect(ctx, c.frame)
      for (let i = 1; i < 5; i++) rect(ctx, c.roof, i / 5, .13, .054, .74)
      return
    case 'radio-handle':
      rect(ctx, c.frame)
      rect(ctx, c.roof, 0, .102, 1, .085)
      for (const x of [.12, .88]) ellipse(ctx, c.accent, x, .79, .038, .108)
      return
    case 'radio-handle-edge':
      rect(ctx, c.roof)
      rect(ctx, c.frame, .04, 0, .92, 1)
      rect(ctx, c.roof, .42, 0, .16, 1)
      return
    case 'radio-battery':
      rect(ctx, c.frame)
      ctx.strokeStyle = c.roof
      ctx.lineWidth = .02
      ctx.strokeRect(.073, .111, .854, .778)
      for (let i = 0; i < 5; i++) rect(ctx, c.roof, .38, .276 + i * .082, .24, .026)
      return
    default:
      rect(ctx, c.frame)
  }
}

export const RADIO_ARTWORK = {
  'portable-radio-consist': {
    colors: { primary: '#892e35', secondary: '#f4dfb4', accent: '#c29253', roof: '#7e6250', window: '#63503f', frame: '#282326' },
    paint,
  },
}
