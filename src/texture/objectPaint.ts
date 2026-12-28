import type { TextureTheme } from './types'

export type Colors = TextureTheme['colors']
export type Painter = (slot: string, ctx: CanvasRenderingContext2D, colors: Colors) => void

export function rect(ctx: CanvasRenderingContext2D, color: string, x = 0, y = 0, width = 1, height = 1) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, width, height)
}

export function ellipse(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, rx: number, ry = rx) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

export function line(ctx: CanvasRenderingContext2D, color: string, width: number, points: [number, number][]) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(...points[0])
  points.slice(1).forEach(point => ctx.lineTo(...point))
  ctx.stroke()
}

export function mark(ctx: CanvasRenderingContext2D, color: string, outline: [number, number][]) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = .012
  ctx.setLineDash([.022, .017])
  ctx.beginPath()
  ctx.moveTo(...outline[0])
  outline.slice(1).forEach(point => ctx.lineTo(...point))
  ctx.closePath()
  ctx.stroke()
  ctx.restore()
}

export function mountingBox(ctx: CanvasRenderingContext2D, color: string, left: number, top: number, width: number, height: number) {
  mark(ctx, color, [[left, top], [left + width, top], [left + width, top + height], [left, top + height]])
}

interface SurfaceLabel {
  color: string
  x: number
  y: number
  height: number
  width: number
  aspect: number
  weight?: number
  flipY?: boolean
}

/** Size type in the proportions of the paper face before mapping it to a square UV canvas. */
export function surfaceLabel(ctx: CanvasRenderingContext2D, value: string, {
  color, x, y, height, width, aspect, weight = 700, flipY = false,
}: SurfaceLabel) {
  const units = 100
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1 / (aspect * units), (flipY ? -1 : 1) / units)
  const font = (size: number) => `${weight} ${size}px system-ui, sans-serif`
  ctx.font = font(height * units)
  const measured = ctx.measureText(value).width
  const limit = width * aspect * units
  if (measured > limit) ctx.font = font(height * units * limit / measured)
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(value, 0, 0)
  ctx.restore()
}
