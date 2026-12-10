import { ROAD_WHEEL_SIZE } from '../core/schema/models/transport/physicalParts'
import type { TextureTheme } from './types'

type Canvas = CanvasRenderingContext2D
type Point = [number, number]
type PaintSlot = (name: string, width: number, height: number, base: string, paint: (ctx: Canvas) => void) => void

const rubber = '#252b30'
const groove = '#161c21'
const shoulder = '#424c53'
const center = ROAD_WHEEL_SIZE.diameter / 2

function rect(ctx: Canvas, fill: string, x: number, y: number, width: number, height: number) {
  ctx.fillStyle = fill
  ctx.fillRect(x, y, width, height)
}

function circle(ctx: Canvas, fill: string, x: number, y: number, radius: number) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.fillStyle = fill
  ctx.fill()
}

function polar(angle: number, radius: number): Point {
  return [center + radius * Math.cos(angle), center + radius * Math.sin(angle)]
}

function polygon(ctx: Canvas, color: string, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function line(ctx: Canvas, color: string, width: number, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function sidewall(ctx: Canvas) {
  circle(ctx, '#171e22', center, center, 9.81)
  circle(ctx, shoulder, center, center, 9.43)
  circle(ctx, rubber, center, center, 9.22)
  for (let index = 0; index < 32; index++) {
    const angle = index * Math.PI / 16
    const long = index % 4 === 0
    line(ctx, long ? '#6a757b' : '#3b454c', long ? .18 : .12, [polar(angle, long ? 8.33 : 8.65), polar(angle, 9.05)])
  }
}

function alloyWheel(ctx: Canvas, accent: string) {
  sidewall(ctx)
  circle(ctx, '#67737c', center, center, 7.94)
  circle(ctx, '#dce0dc', center, center, 7.66)
  circle(ctx, '#858f93', center, center, 7.4)
  circle(ctx, '#282f34', center, center, 6.95)
  circle(ctx, '#3e454a', center, center, 5.31)
  circle(ctx, '#2d3339', center, center, 4.78)
  for (let index = 0; index < 8; index++) {
    const angle = (index + .5) * Math.PI / 4
    polygon(ctx, '#818d94', [polar(angle - .25, 2.45), polar(angle + .32, 2.93), polar(angle + .16, 7.2), polar(angle - .135, 7.2)])
    polygon(ctx, '#d3d8d6', [polar(angle - .225, 2.45), polar(angle + .03, 2.93), polar(angle + .055, 7.18), polar(angle - .118, 7.18)])
    line(ctx, '#f0f0e9', .14, [polar(angle - .18, 3.26), polar(angle - .08, 6.8)])
  }
  circle(ctx, '#737c82', center, center, 2.96)
  circle(ctx, '#c1c8c6', center, center, 2.65)
  for (let index = 0; index < 5; index++) {
    const [x, y] = polar(index * 2 * Math.PI / 5, 1.95)
    circle(ctx, '#374047', x, y, .27)
  }
  circle(ctx, '#424b51', center, center, 1.48)
  circle(ctx, accent, center, center, .86)
  circle(ctx, '#333a3e', center, center, .53)
}

function steelWheel(ctx: Canvas, accent: string) {
  sidewall(ctx)
  circle(ctx, '#536169', center, center, 7.84)
  circle(ctx, '#d5d5cc', center, center, 7.6)
  circle(ctx, '#747f81', center, center, 7.32)
  circle(ctx, '#414d54', center, center, 6.78)
  circle(ctx, '#8a9492', center, center, 6.26)
  for (let index = 0; index < 6; index++) {
    const angle = (index + .5) * Math.PI / 3
    const [x, y] = polar(angle, 4.63)
    circle(ctx, '#586063', x, y + .16, 1.17)
    circle(ctx, '#bfc3b6', x, y - .11, 1.14)
    circle(ctx, '#242e33', x, y, .89)
    circle(ctx, '#303e46', x - .17, y + .18, .52)
    const [boltX, boltY] = polar(angle + .16, 2.32)
    circle(ctx, '#454e54', boltX, boltY, .44)
    circle(ctx, '#e0ded0', boltX, boltY - .06, .21)
  }
  circle(ctx, '#3d494d', center, center, 1.82)
  circle(ctx, '#babfb1', center, center, 1.5)
  circle(ctx, accent, center, center, .68)
}

function treadBelt(ctx: Canvas, utility: boolean) {
  const { width, treadLength } = ROAD_WHEEL_SIZE
  for (const x of [0, width - .41]) rect(ctx, shoulder, x, 0, .41, treadLength)
  for (const x of [.43, width - .63]) rect(ctx, groove, x, 0, .2, treadLength)

  if (utility) {
    for (let lane = 0; lane < 4; lane++) {
      const left = .76 + 1.65 * lane
      const shift = lane < 2 ? .26 : -.26
      rect(ctx, groove, left - .10, 0, .2, treadLength)
      for (const y of [1.1, 4.98]) {
        polygon(ctx, '#475258', [[left, y], [left + 1.42, y + shift], [left + 1.42, y + 2.37 + shift], [left, y + 2.73]])
        line(ctx, '#5c676a', .14, [[left + .17, y + .26], [left + 1.23, y + .28 + shift]])
      }
    }
  } else {
    for (const x of [1.78, 3.15, 4.85, 6.22]) rect(ctx, groove, x - .11, 0, .22, treadLength)
    for (const y of [1.55, 4.16, 6.77]) {
      line(ctx, '#59656d', .17, [[.62, y + .25], [1.61, y - .46]])
      line(ctx, '#3f4c53', .25, [[2.05, y - .2], [3.01, y + .49]])
      line(ctx, '#3f4c53', .25, [[4.99, y + .49], [5.95, y - .2]])
      line(ctx, '#59656d', .17, [[6.39, y - .46], [7.38, y + .25]])
    }
  }
}

// Older packages may map the axle along either axis of this slot.
function legacyTread(ctx: Canvas) {
  for (const y of [2, 4, 6]) for (const x of [2, 4, 6]) {
    polygon(ctx, '#49545b', [[x, y - .78], [x + .78, y], [x, y + .78], [x - .78, y]])
    polygon(ctx, '#59636a', [[x, y - .58], [x + .53, y], [x, y - .18], [x - .53, y]])
  }
}

function tag(ctx: Canvas, label: string, x: number, y: number, size: number) {
  ctx.save()
  ctx.font = `700 ${size}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#29373d'
  ctx.fillText(label, x, y, size * 1.7)
  ctx.restore()
}

function innerMount(ctx: Canvas, label: string) {
  const { pad } = ROAD_WHEEL_SIZE
  const x = center - pad / 2
  const y = center - pad / 2 + .5
  circle(ctx, '#647076', center, center, 7.8)
  circle(ctx, '#39454b', center, center, 7.33)
  rect(ctx, '#9fa4a0', x - .22, y - .22, pad + .44, pad + .44)
  rect(ctx, '#f5f3e8', x, y, pad, pad)
  tag(ctx, label, center, y + pad / 2 + .11, 3.15)
  polygon(ctx, '#d1dbd7', [[center, 2.56], [center + 1.12, 4.05], [center - 1.12, 4.05]])
  line(ctx, '#d1dbd7', .25, [[center - 1.8, 17.1], [center + 1.8, 17.1]])
}

export function paintRoadWheels(
  style: 'alloy' | 'utility',
  color: TextureTheme['colors'],
  paint: PaintSlot
) {
  const { diameter, width, treadLength, pad } = ROAD_WHEEL_SIZE
  paint('wheel_hub', diameter, diameter, rubber, ctx => {
    if (style === 'alloy') alloyWheel(ctx, color.accent)
    else steelWheel(ctx, color.accent)
  })
  paint('wheel_tread_axial', width, treadLength, rubber, ctx => treadBelt(ctx, style === 'utility'))
  paint('wheel_tread', width, width, rubber, legacyTread)
  for (const label of ['fl', 'fr', 'rl', 'rr']) {
    const code = label.toUpperCase()
    paint(`wheel_inner_${label}`, diameter, diameter, rubber, ctx => innerMount(ctx, code))
    paint(`wheel_mount_${label}`, pad, pad, '#f5f3e8', ctx => tag(ctx, code, pad / 2, pad / 2, 3.15))
  }
}
