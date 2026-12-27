import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

function wood(ctx: CanvasRenderingContext2D, c: Colors, shade: string) {
  rect(ctx, shade)
  ctx.save()
  ctx.globalAlpha = .37
  for (let row = 0; row < 21; row++) {
    const y = (row + .5) / 21
    ctx.strokeStyle = row % 4 === 0 ? c.secondary : c.frame
    ctx.lineWidth = row % 3 === 0 ? .007 : .0025
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(.30, y + Math.sin(row) * .046, .61, y - Math.cos(row * 1.6) * .055, 1, y + .009 * Math.sin(row * 3))
    ctx.stroke()
  }
  ctx.restore()
}

function ring(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, rx: number, ry = rx, width = .008) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
  ctx.stroke()
}

function metal(ctx: CanvasRenderingContext2D, dark: string, light: string) {
  const shine = ctx.createLinearGradient(0, 0, 0, 1)
  shine.addColorStop(0, dark)
  shine.addColorStop(.25, light)
  shine.addColorStop(.53, light)
  shine.addColorStop(1, dark)
  ctx.fillStyle = shine
  ctx.fillRect(0, 0, 1, 1)
}

function label(ctx: CanvasRenderingContext2D, text: string, color: string, size: number, x: number, y: number) {
  ctx.fillStyle = color
  ctx.font = `600 ${size}px sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText(text, x, y)
}

const paintTurntable: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'turntable-deck':
      rect(ctx, c.frame)
      rect(ctx, c.roof, .035, .045, .93, .91)
      rect(ctx, c.window, .059, .068, .882, .864)
      ctx.save()
      ctx.globalAlpha = .62
      ctx.setLineDash([.015, .014])
      ring(ctx, c.secondary, 46 / 124, .5, 33 / 124, 33 / 102)
      ring(ctx, c.secondary, 107 / 124, 24 / 102, 8 / 124, 8 / 102)
      ring(ctx, c.secondary, 105 / 124, 87 / 102, 6 / 124, 6 / 102)
      ctx.restore()
      line(ctx, c.secondary, .005, [[.70, .771], [.92, .771]])
      label(ctx, '33   /   45', c.secondary, .031, .833, .747)
      return
    case 'turntable-wood':
      wood(ctx, c, c.primary)
      line(ctx, c.secondary, .021, [[0, .078], [1, .078]])
      line(ctx, c.frame, .063, [[0, .932], [1, .932]])
      return
    case 'turntable-record-face':
      rect(ctx, c.frame)
      for (let i = 0; i < 21; i++) {
        ring(ctx, i % 5 === 0 ? c.roof : c.window, .5, .5, .197 + .0133 * i, .197 + .0133 * i, i % 5 === 0 ? .006 : .002)
      }
      ellipse(ctx, c.accent, .5, .5, .182)
      ellipse(ctx, c.secondary, .5, .5, .146)
      ellipse(ctx, c.frame, .5, .5, .021)
      label(ctx, 'SIDE A', c.frame, .047, .5, .461)
      line(ctx, c.accent, .006, [[.425, .56], [.575, .56]])
      return
    case 'turntable-platter-edge':
      metal(ctx, c.roof, c.secondary)
      for (const y of [.13, .45, .76]) line(ctx, c.roof, .037, [[0, y], [1, y]])
      return
    case 'turntable-platter-top':
      rect(ctx, c.roof)
      ring(ctx, c.secondary, .5, .5, .463, .463, .028)
      return
    case 'turntable-metal':
      metal(ctx, c.roof, c.secondary)
      return
    case 'turntable-cartridge':
      rect(ctx, c.accent)
      rect(ctx, c.secondary, 0, .11, 1, .12)
      return
    case 'turntable-speed-top':
      rect(ctx, c.frame)
      ellipse(ctx, c.secondary, .5, .5, .419)
      ellipse(ctx, c.roof, .5, .5, .344)
      line(ctx, c.frame, .058, [[.5, .204], [.5, .46]])
      return
    default:
      rect(ctx, c.frame)
  }
}

function reel(ctx: CanvasRenderingContext2D, c: Colors, inner: boolean) {
  rect(ctx, c.roof)
  ellipse(ctx, c.accent, .5, .5, .469)
  ring(ctx, c.secondary, .5, .5, .434, .434, .013)
  for (let i = 0; i < 5; i++) {
    const radians = i * Math.PI * .4
    const x = .5 + .28 * Math.sin(radians)
    const y = .5 - .28 * Math.cos(radians)
    ellipse(ctx, c.roof, x, y, .109)
    ellipse(ctx, c.frame, x, y, .082)
  }
  ellipse(ctx, c.roof, .5, .5, .14)
  ellipse(ctx, c.secondary, .5, .5, .112)
  ellipse(ctx, c.frame, .5, .5, inner ? .046 : .058)
  if (!inner) line(ctx, c.accent, .021, [[.46, .54], [.54, .46]])
}

const paintProjector: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'projector-reel-face':
    case 'projector-reel-back':
      reel(ctx, c, slot === 'projector-reel-back')
      return
    case 'projector-film':
      rect(ctx, c.frame)
      for (let i = 0; i < 8; i++) line(ctx, c.roof, .017, [[0, i / 8], [1, i / 8]])
      for (const y of [.13, .85]) for (let i = 0; i < 5; i++) rect(ctx, c.secondary, .07 + .18 * i, y, .039, .08)
      return
    case 'projector-reel-rim':
    case 'projector-lens-metal':
      metal(ctx, c.roof, c.accent)
      return
    case 'projector-lens-band':
      rect(ctx, c.frame)
      for (let i = 1; i < 6; i++) rect(ctx, c.roof, i / 6, .15, .04, .64)
      line(ctx, c.secondary, .044, [[0, .09], [1, .09]])
      return
    case 'projector-glass': {
      rect(ctx, c.frame)
      ellipse(ctx, c.accent, .5, .5, .443)
      ellipse(ctx, c.roof, .5, .5, .381)
      const glass = ctx.createLinearGradient(.20, .18, .75, .88)
      glass.addColorStop(0, c.window)
      glass.addColorStop(.63, c.frame)
      glass.addColorStop(1, c.window)
      ctx.fillStyle = glass
      ctx.beginPath()
      ctx.ellipse(.5, .5, .328, .328, 0, 0, Math.PI * 2)
      ctx.fill()
      ellipse(ctx, c.secondary, .377, .356, .079, .024)
      ellipse(ctx, c.window, .666, .664, .053, .034)
      return
    }
    case 'projector-front':
      rect(ctx, c.primary)
      rect(ctx, c.roof, .08, .164, .84, .655)
      rect(ctx, c.frame, .105, .186, .79, .594)
      ctx.save()
      ctx.setLineDash([.018, .013])
      ring(ctx, c.secondary, .5, (62 - 37) / 54, 11 / 44, 11 / 54)
      ctx.restore()
      label(ctx, '16 mm', c.secondary, .067, .5, .901)
      return
    case 'projector-right':
    case 'projector-side':
    case 'projector-rear':
      rect(ctx, c.primary)
      rect(ctx, c.frame, .187, .24, .626, .421)
      for (let i = 0; i < 8; i++) rect(ctx, c.roof, .206 + i * .073, .301, .028, .3)
      if (slot === 'projector-right') {
        for (const z of [-21, 21]) mountingBox(ctx, c.secondary, (30 - z - 5) / 63, .025, 10 / 63, 15 / 46 - .025)
      }
      return
    case 'projector-deck':
      rect(ctx, c.roof)
      mountingBox(ctx, c.secondary, 10 / 62, 9 / 84, 42 / 62, 62 / 84)
      return
    case 'projector-edge':
    case 'projector-roof':
      metal(ctx, c.primary, c.roof)
      return
    case 'projector-upright':
      rect(ctx, c.roof)
      rect(ctx, c.frame, .095, .065, .81, .87)
      return
    case 'projector-control-face':
      rect(ctx, c.frame)
      ellipse(ctx, c.accent, .5, .5, .392)
      line(ctx, c.frame, .052, [[.51, .214], [.51, .47]])
      return
    default:
      rect(ctx, c.frame)
  }
}

const paintGrinder: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'grinder-front':
      wood(ctx, c, c.primary)
      rect(ctx, c.roof, .294, .139, .412, .16)
      rect(ctx, c.accent, .308, .153, .384, .132)
      label(ctx, 'BURR', c.frame, .066, .5, .243)
      mountingBox(ctx, c.roof, 8 / 62, 17 / 44, 46 / 62, 18 / 44)
      return
    case 'grinder-drawer-face':
      wood(ctx, c, c.primary)
      ctx.strokeStyle = c.roof
      ctx.lineWidth = .017
      ctx.strokeRect(.068, .15, .864, .70)
      ellipse(ctx, c.roof, .5, .5, .087, .188)
      return
    case 'grinder-cabinet-top':
      wood(ctx, c, c.roof)
      ring(ctx, c.accent, 25 / 54, .5, 18 / 54, 18 / 48)
      return
    case 'grinder-base-top':
      wood(ctx, c, c.roof)
      mountingBox(ctx, c.secondary, 4 / 70, 3 / 60, 62 / 70, 54 / 60)
      return
    case 'grinder-wood':
    case 'grinder-back':
      wood(ctx, c, c.primary)
      return
    case 'grinder-dark-wood':
      wood(ctx, c, c.roof)
      return
    case 'grinder-enamel':
      metal(ctx, '#bfae9c', c.window)
      line(ctx, c.accent, .025, [[0, .085], [1, .085]])
      return
    case 'grinder-brass':
      metal(ctx, c.roof, c.accent)
      return
    case 'grinder-brass-top':
      rect(ctx, c.roof)
      ellipse(ctx, c.accent, .5, .5, .455)
      ring(ctx, c.secondary, .5, .5, .307)
      ellipse(ctx, c.roof, .5, .5, .143)
      return
    case 'grinder-lid-top':
      rect(ctx, c.window)
      for (const r of [.174, .394]) ring(ctx, c.accent, .5, .5, r, r, .017)
      return
    case 'grinder-hopper-seat':
      rect(ctx, c.roof)
      ring(ctx, c.accent, .5, .5, .459, .459, .041)
      return
    default:
      rect(ctx, c.frame)
  }
}

export const DESK_OBJECT_ARTWORK = {
  'walnut-turntable-consist': {
    colors: { primary: '#926044', secondary: '#f5e9d3', accent: '#cf8a62', roof: '#7a7480', window: '#52505d', frame: '#34313b' },
    paint: paintTurntable,
  },
  'twin-reel-film-projector-consist': {
    colors: { primary: '#bb6a59', secondary: '#f5e9db', accent: '#e7bb8b', roof: '#a38484', window: '#867ba6', frame: '#59434f' },
    paint: paintProjector,
  },
  'hand-crank-coffee-grinder-consist': {
    colors: { primary: '#b98355', secondary: '#f7ead7', accent: '#d8a771', roof: '#6c4835', window: '#f3e5d0', frame: '#51403d' },
    paint: paintGrinder,
  },
}
