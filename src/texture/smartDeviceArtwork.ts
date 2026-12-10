import { ellipse, line, mountingBox, rect, type Painter } from './objectPaint'

function surface(ctx: CanvasRenderingContext2D, dark: string, light: string) {
  const gradient = ctx.createLinearGradient(.06, 0, .95, 1)
  gradient.addColorStop(0, light)
  gradient.addColorStop(.62, light)
  gradient.addColorStop(1, dark)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 1, 1)
}

function roundBox(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, width: number, height: number, radius = .035) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fill()
}

function trace(ctx: CanvasRenderingContext2D, color: string, radius: number, start: number, end: number) {
  ctx.strokeStyle = color
  ctx.lineWidth = .026
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(.5, .5, radius, start, end)
  ctx.stroke()
}

const paintVacuum: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'vacuum-top':
      surface(ctx, c.roof, c.primary)
      ellipse(ctx, c.secondary, .5, .5, .446)
      ellipse(ctx, c.primary, .5, .5, .432)
      ellipse(ctx, c.window, (8 + 43) / 86, (43 + 4) / 86, .145)
      roundBox(ctx, c.window, 14 / 86, 26 / 86, 16 / 86, 34 / 86)
      roundBox(ctx, c.frame, .713, .36, .129, .237, .052)
      ellipse(ctx, c.accent, .777, .427, .024)
      line(ctx, c.secondary, .011, [[.754, .522], [.777, .501], [.8, .522], [.8, .542], [.754, .542], [.754, .522]])
      return
    case 'vacuum-lidar-window':
      rect(ctx, c.frame)
      rect(ctx, c.window, .12, .262, .76, .476)
      rect(ctx, c.accent, .21, .347, .56, .043)
      return
    case 'vacuum-lidar-top':
      ellipse(ctx, c.roof, .5, .5, .421)
      ellipse(ctx, c.secondary, .5, .5, .389)
      trace(ctx, c.accent, .284, Math.PI * .15, Math.PI * .81)
      trace(ctx, c.accent, .284, Math.PI * 1.15, Math.PI * 1.81)
      return
    case 'vacuum-bumper':
    case 'vacuum-bumper-dock':
      rect(ctx, c.window)
      rect(ctx, c.frame, 0, .602, 1, .29)
      rect(ctx, c.secondary, .075, .164, .85, .037)
      if (slot === 'vacuum-bumper-dock') mountingBox(ctx, c.roof, .12, .29, .76, .51)
      return
    case 'vacuum-shoulder':
    case 'vacuum-dock-edge':
      rect(ctx, c.primary)
      return
    case 'vacuum-lower':
      rect(ctx, c.frame)
      return
    case 'vacuum-floor':
      rect(ctx, c.frame)
      for (const x of [-30, 30]) mountingBox(ctx, c.roof, 31 / 80, (40 - x - 4) / 80, .19, .1)
      mountingBox(ctx, c.roof, 63 / 80, .45, .121, .1)
      return
    case 'vacuum-edge-brush':
      rect(ctx, c.accent)
      for (let i = 0; i < 12; i++) rect(ctx, c.frame, 0, .042 + i * .088, 1, .008)
      ellipse(ctx, c.frame, .49, .51, .105)
      return
    case 'vacuum-tread':
      rect(ctx, c.frame)
      for (let i = 1; i <= 7; i++) rect(ctx, c.window, i / 8, .077, .052, .846)
      return
    case 'vacuum-dock-front':
      surface(ctx, c.roof, c.primary)
      roundBox(ctx, c.frame, .179, .371, .642, .54)
      for (const x of [.342, .596]) roundBox(ctx, c.secondary, x, .64, .068, .186, .016)
      roundBox(ctx, c.window, .333, .198, .334, .068, .022)
      roundBox(ctx, c.accent, .423, .215, .154, .018, .007)
      return
    case 'vacuum-dock-base':
    case 'vacuum-mount':
      rect(ctx, c.roof)
      return
    case 'vacuum-dust-cover':
      rect(ctx, c.secondary)
      rect(ctx, c.roof, .165, .16, .67, .12)
      return
    default:
      surface(ctx, c.roof, c.primary)
  }
}

const paintWatch: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'watch-display':
      surface(ctx, c.window, c.frame)
      trace(ctx, c.accent, .394, Math.PI * .19, Math.PI * 1.66)
      trace(ctx, c.primary, .339, Math.PI * .28, Math.PI * .77)
      trace(ctx, c.roof, .339, Math.PI * 1.22, Math.PI * 1.73)
      ctx.fillStyle = c.secondary
      ctx.textAlign = 'center'
      ctx.font = '600 .258px sans-serif'
      ctx.fillText('10:24', .5, .581, .70)
      for (let i = 0; i < 5; i++) roundBox(ctx, i < 3 ? c.accent : c.roof, .34 + .067 * i, .672 - (i % 3) * .03, .043, .079 + (i % 3) * .03, .015)
      return
    case 'watch-case-sensors':
      rect(ctx, c.frame)
      ellipse(ctx, c.roof, .5, .5, .27)
      ellipse(ctx, c.window, .5, .5, .222)
      for (const x of [.424, .576]) for (const y of [.429, .571]) ellipse(ctx, c.accent, x, y, .026)
      return
    case 'watch-metal':
      rect(ctx, c.roof)
      return
    case 'watch-strap-outer':
    case 'watch-strap-side':
      rect(ctx, c.primary)
      return
    case 'watch-strap-inner':
    case 'watch-strap-seat':
      rect(ctx, c.roof)
      return
    case 'watch-strap-vent':
      rect(ctx, c.primary)
      for (const y of [.22, .5, .78]) for (const x of [.32, .68]) ellipse(ctx, c.frame, x, y, .072, .065)
      return
    case 'watch-key':
      surface(ctx, c.frame, c.roof)
      return
    case 'watch-crown-face':
      rect(ctx, c.roof)
      ellipse(ctx, c.accent, .5, .5, .407)
      ellipse(ctx, c.frame, .5, .5, .318)
      ellipse(ctx, c.roof, .5, .5, .239)
      return
    case 'watch-crown-band':
      rect(ctx, c.frame)
      for (let i = 1; i <= 5; i++) rect(ctx, c.roof, i / 6, .1, .046, .80)
      return
    case 'watch-stand':
      surface(ctx, c.roof, c.secondary)
      return
    default:
      rect(ctx, c.frame)
  }
}

export const SMART_DEVICE_ARTWORK = {
  'robot-vacuum-dock-consist': {
    colors: { primary: '#d8dddd', secondary: '#f6f8f5', accent: '#38b6ac', roof: '#9da9ab', window: '#48575e', frame: '#222d35' },
    paint: paintVacuum,
  },
  'sport-smartwatch-dock-consist': {
    colors: { primary: '#db794c', secondary: '#f7f1e8', accent: '#57d2be', roof: '#768083', window: '#203945', frame: '#17232b' },
    paint: paintWatch,
  },
}
