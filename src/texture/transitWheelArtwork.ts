import {
  BUS_WHEEL_AXLE_Y, BUS_WHEEL_FACE_SLOT, BUS_WHEEL_PAD_SLOT, BUS_WHEEL_RADIUS,
  type BusWheelLayout
} from '../core/schema/models/transport/busWheelReliefs'
import {
  D51_DRIVER_AXLES, D51_DRIVER_FACE_SLOT, D51_DRIVER_FRONT, D51_DRIVER_PAD_SLOT,
  D51_DRIVER_RADIUS, D51_DRIVER_REAR, D51_DRIVER_TOP
} from '../core/schema/models/pro/d51DriverReliefs'

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | CanvasGradient) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function backingCanvas(color: string) {
  const pad = document.createElement('canvas')
  pad.width = pad.height = 8
  const ctx = pad.getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, pad.width, pad.height)
  return pad
}

export function bakeBusWheelArt(): Map<string, HTMLCanvasElement> {
  const face = document.createElement('canvas')
  face.width = face.height = 384
  const ctx = face.getContext('2d')!
  ctx.scale(192, 192)
  ctx.fillStyle = '#161d22'
  ctx.fillRect(0, 0, 2, 2)

  const rubber = ctx.createLinearGradient(0, 0, 0, 2)
  rubber.addColorStop(0, '#475055')
  rubber.addColorStop(.28, '#282f33')
  rubber.addColorStop(.8, '#171e24')
  rubber.addColorStop(1, '#303940')
  disc(ctx, 1, 1, .978, '#11181d')
  disc(ctx, 1, 1, .934, rubber)
  ctx.strokeStyle = '#4b555a'
  ctx.lineWidth = .018
  ctx.beginPath()
  ctx.arc(1, 1, .85, 0, Math.PI * 2)
  ctx.stroke()

  const steel = ctx.createLinearGradient(.55, .35, 1.4, 1.7)
  steel.addColorStop(0, '#edf0ed')
  steel.addColorStop(.47, '#9aa4a5')
  steel.addColorStop(1, '#49575e')
  disc(ctx, 1, 1, .715, '#0c1419')
  disc(ctx, 1, 1, .662, steel)
  disc(ctx, 1, 1, .59, '#536168')
  disc(ctx, 1, 1, .555, '#87969a')
  for (let index = 0; index < 8; index++) {
    const angle = index * Math.PI / 4
    const x = Math.cos(angle)
    const y = Math.sin(angle)
    disc(ctx, 1 + .465 * x, 1 + .465 * y, .059, '#202a2f')
    disc(ctx, 1 + .448 * x, 1 + .448 * y, .031, '#4a565b')
    disc(ctx, 1 + .259 * x, 1 + .259 * y, .026, '#d9d9cb')
  }
  disc(ctx, 1, 1, .178, '#d8dfda')
  disc(ctx, 1, 1, .132, steel)
  disc(ctx, 1, 1, .060, '#5c6b70')

  return new Map([[BUS_WHEEL_FACE_SLOT, face], [BUS_WHEEL_PAD_SLOT, backingCanvas('#303940')]])
}

export function bakeD51DriverArt(accentColor: string): Map<string, HTMLCanvasElement> {
  const width = D51_DRIVER_FRONT - D51_DRIVER_REAR
  const height = D51_DRIVER_TOP
  const radius = D51_DRIVER_RADIUS
  const axleY = height - radius
  const face = document.createElement('canvas')
  face.width = Math.round(width * 18)
  face.height = Math.round(height * 18)
  const ctx = face.getContext('2d')!
  ctx.scale(face.width / width, face.height / height)
  ctx.fillStyle = '#242727'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#3d403d'
  ctx.fillRect(0, .52, width, .25)

  const centers = D51_DRIVER_AXLES.map(z => z - D51_DRIVER_REAR)
  for (const x of centers) {
    disc(ctx, x, axleY, radius, '#161a1b')
    disc(ctx, x, axleY, radius - .22, '#929b96')
    disc(ctx, x, axleY, radius - .72, '#303838')
    disc(ctx, x, axleY, radius - 1.23, '#151a1a')
    ctx.lineCap = 'round'
    ctx.lineWidth = .54
    ctx.strokeStyle = '#777d75'
    for (let index = 0; index < 12; index++) {
      const a = index * Math.PI / 6
      const dx = Math.cos(a)
      const dy = Math.sin(a)
      ctx.beginPath()
      ctx.moveTo(x + dx * 1.53, axleY + dy * 1.53)
      ctx.lineTo(x + dx * (radius - 1.40), axleY + dy * (radius - 1.40))
      ctx.stroke()
    }
    ctx.fillStyle = '#6a6b63'
    ctx.beginPath()
    ctx.arc(x, axleY, radius - 1.25, Math.PI * .30, Math.PI * .70)
    ctx.arc(x, axleY, radius - 3.1, Math.PI * .70, Math.PI * .30, true)
    ctx.closePath()
    ctx.fill()
    disc(ctx, x, axleY, 1.82, '#737a72')
    disc(ctx, x, axleY, 1.04, accentColor)
  }

  const rodY = axleY + 2.03
  const x0 = centers[0] - .1
  const x1 = centers[centers.length - 1] + 1.6
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#1b2120'
  ctx.lineWidth = 2.3
  ctx.beginPath()
  ctx.moveTo(x0, rodY)
  ctx.lineTo(x1, rodY)
  ctx.stroke()
  ctx.strokeStyle = '#abaea2'
  ctx.lineWidth = 1.46
  ctx.beginPath()
  ctx.moveTo(x0, rodY)
  ctx.lineTo(x1, rodY)
  ctx.stroke()
  ctx.strokeStyle = '#e0ddd1'
  ctx.lineWidth = .30
  ctx.beginPath()
  ctx.moveTo(x0, rodY - .32)
  ctx.lineTo(x1, rodY - .32)
  ctx.stroke()
  for (const x of centers) {
    disc(ctx, x, rodY, .78, '#525950')
    disc(ctx, x, rodY, .39, '#d7d7cc')
  }
  return new Map([[D51_DRIVER_FACE_SLOT, face], [D51_DRIVER_PAD_SLOT, backingCanvas('#242727')]])
}

export function drawBusWheelLocators(ctx: CanvasRenderingContext2D, layout: BusWheelLayout, w: number, h: number, isLeft: boolean) {
  const y = (1 - BUS_WHEEL_AXLE_Y / layout.bodyHeight) * h
  const rx = (BUS_WHEEL_RADIUS + 1) * w / layout.length
  const ry = (BUS_WHEEL_RADIUS + 1) * h / layout.bodyHeight
  ctx.save()
  for (const axle of layout.axles) {
    // The two original side UV maps run in opposite directions along the body.
    const x = (.5 + (isLeft ? -axle.z : axle.z) / layout.length) * w
    ctx.fillStyle = '#252d32'
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, 0, Math.PI, 2 * Math.PI)
    ctx.lineTo(x + rx, h)
    ctx.lineTo(x - rx, h)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#d8dcd8'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(x - 6, y)
    ctx.lineTo(x + 6, y)
    ctx.moveTo(x, y - 6)
    ctx.lineTo(x, y + 6)
    ctx.stroke()
  }
  ctx.restore()
}
