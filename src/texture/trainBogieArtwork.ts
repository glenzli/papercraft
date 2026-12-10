import { BOGIE_PANEL_SIZE, BOGIE_WHEEL_GEOMETRY, TRAIN_BOGIE_STYLES, trainBogieSlots, type TrainBogieStyle } from '../core/schema/models/pro/detailedTrainBogies'

const railway = {
  cr400: { consistId: 'cr400-master-consist', beam: '#263239', rim: '#91a4aa', hub: '#6f8287', accent: '#c39c55' },
  gse: { consistId: 'romancecar-gse-master-consist', beam: '#322f31', rim: '#a4a3a2', hub: '#7b7978', accent: '#b77a55' },
  haruka: { consistId: 'haruka-281-pro-consist', beam: '#2e373c', rim: '#a7b0b1', hub: '#7b888b', accent: '#abc0c7' },
  rapit: { consistId: 'rapit-50000-pro-consist', beam: '#222c39', rim: '#7f8b9f', hub: '#65758a', accent: '#c2a875' },
} satisfies Record<TrainBogieStyle, { consistId: string; beam: string; rim: string; hub: string; accent: string }>

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

function drawBogie(side: HTMLCanvasElement, { beam, rim, hub, accent }: typeof railway[TrainBogieStyle]) {
  const { length, height } = BOGIE_PANEL_SIZE
  const { axleOffset, radius } = BOGIE_WHEEL_GEOMETRY
  side.width = length * 30
  side.height = height * 30
  const ctx = side.getContext('2d')!
  ctx.scale(30, 30)
  ctx.fillStyle = beam
  ctx.fillRect(0, 0, length, height)

  const ringScale = radius / 4.5
  for (const offset of [-axleOffset, axleOffset]) {
    ctx.save()
    ctx.translate(length / 2 + offset, height - radius)
    ctx.scale(ringScale, ringScale)
    disc(ctx, 0, 0, 4.42, '#1a2429')
    disc(ctx, 0, 0, 4.05, rim)
    disc(ctx, 0, 0, 3.65, '#596c72')
    disc(ctx, 0, 0, 3.28, '#34464c')
    disc(ctx, 0, 0, 2.85, hub)
    disc(ctx, 0, 0, 2.20, '#4a5b61')
    for (let stud = 0; stud < 6; stud++) {
      const a = stud * Math.PI / 3
      disc(ctx, Math.cos(a) * 1.72, Math.sin(a) * 1.72, .18, '#b4c1c0')
    }
    disc(ctx, 0, 0, 1.15, '#becbcb')
    disc(ctx, 0, 0, .62, '#46585f')
    ctx.restore()
  }

  ctx.fillStyle = '#202d34'
  ctx.fillRect(.9, .15, 22.2, 1.35)
  ctx.fillStyle = '#687d83'
  ctx.fillRect(1.1, .3, 21.8, .22)
  ctx.fillRect(8.4, 1.7, 7.2, .68)
  ctx.fillStyle = '#515e61'
  ctx.fillRect(8.15, 3.15, 7.7, .54)
  for (const x of [10, 14]) {
    ctx.strokeStyle = '#9babab'
    ctx.lineWidth = .17
    ctx.beginPath()
    ctx.moveTo(x - .53, 2.2)
    for (let turn = 0; turn < 7; turn++) ctx.lineTo(x + (turn % 2 === 0 ? .49 : -.49), 2.35 + .16 * turn)
    ctx.stroke()
    disc(ctx, x, 1.25, .20, accent)
  }

}

export function addTrainBogieArtwork(textures: Map<string, HTMLCanvasElement>, consistId?: string, surfaceSlots?: ReadonlySet<string>) {
  for (const style of TRAIN_BOGIE_STYLES) {
    const slots = trainBogieSlots(style)
    const palette = railway[style]
    if (consistId !== palette.consistId && !surfaceSlots?.has(slots.face)) continue

    const side = document.createElement('canvas')
    drawBogie(side, palette)
    textures.set(slots.face, side)

    const mount = document.createElement('canvas')
    mount.width = 8
    mount.height = 8
    const glue = mount.getContext('2d')!
    glue.fillStyle = '#39464b'
    glue.fillRect(0, 0, mount.width, mount.height)
    textures.set(slots.mount, mount)
  }
}
