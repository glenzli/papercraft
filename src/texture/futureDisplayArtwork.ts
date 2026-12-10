import { observationMounts } from '../core/schema/models/transport/expanded/futureDisplays'
import { ellipse, line, mark, rect, type Colors, type Painter } from './objectPaint'

type Canvas = CanvasRenderingContext2D
type Point = [number, number]

function polygon(ctx: Canvas, color: string, points: Point[]) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fill()
}

function mantaWing(ctx: Canvas, c: Colors, left: boolean, contoured: boolean) {
  const pts = (points: Point[]): Point[] => points.map(([x, y]) => [left ? 1 - x : x, y])
  rect(ctx, c.primary)
  polygon(ctx, c.roof, pts([[0, .81], [.31, .713], [.81, .38], [1, .327], [1, .463], [.56, .841], [0, .982]]))
  polygon(ctx, c.window, pts([[0, .09], [.23, .212], [.42, .167], [.64, .297], [.84, .251], [1, .292], [1, 0], [0, 0]]))
  polygon(ctx, c.secondary, pts([[.074, .624], [.39, .55], [.67, .396], [.67, .433], [.42, .597], [.074, .672]]))
  polygon(ctx, c.accent, pts([[.574, .485], [.867, .324], [.901, .347], [.601, .52]]))
  line(ctx, c.window, .014, pts([[0, .272], [.21, .355], [.422, .303], [.571, .402]]))
  line(ctx, c.frame, .009, pts([[.006, .732], [.29, .636], [.421, .604]]))
  if (contoured) {
    mark(ctx, c.secondary, pts([[.116, .25], [.267, .25], [.334, .307], [.334, .552],
      [.267, .601], [.116, .601], [.049, .552], [.049, .307]]))
    for (const y of [.472, .497, .522]) line(ctx, c.secondary, .009, pts([[.57, y], [.616, y - .028]]))
    line(ctx, c.secondary, .012, pts([[.8, .195], [.851, .211], [.913, .181]]))
  }
}

const paintManta: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'manta-wing-left':
    case 'manta-wing-right':
    case 'manta-contoured-wing-left':
    case 'manta-contoured-wing-right':
      mantaWing(ctx, c, slot.endsWith('left'), slot.includes('contoured'))
      return
    case 'manta-deck':
    case 'manta-center-deck':
      rect(ctx, c.primary)
      polygon(ctx, c.roof, [[.168, 0], [.832, 0], [.834, .651], [.685, .887], [.5, 1], [.315, .887], [.166, .651]])
      polygon(ctx, c.secondary, [[.322, .778], [.5, .881], [.678, .778], [.685, .851], [.5, .956], [.315, .851]])
      line(ctx, c.window, .017, [[.281, .109], [.281, .314], [.338, .357]])
      line(ctx, c.window, .017, [[.719, .109], [.719, .314], [.662, .357]])
      if (slot === 'manta-deck') {
        mark(ctx, c.frame, [[.208, .412], [.792, .412], [.792, .704], [.208, .704]])
      } else {
        mark(ctx, c.secondary, [[.312, .133], [.688, .133], [.858, .311], [.858, .722], [.688, .898], [.312, .898], [.142, .722], [.142, .311]])
      }
      rect(ctx, c.accent, .445, .244, .11, .022)
      return
    case 'manta-spine-deck':
      rect(ctx, c.primary)
      rect(ctx, c.secondary, .031, 0, .052, 1)
      rect(ctx, c.secondary, .917, 0, .052, 1)
      mark(ctx, c.frame, [[.16, .17], [.84, .17], [.934, .317], [.934, .728], [.84, .908], [.16, .908], [.066, .728], [.066, .317]])
      return
    case 'manta-spine':
      rect(ctx, c.primary)
      rect(ctx, c.roof, 0, .12, 1, .116)
      rect(ctx, c.window, 0, .78, 1, .22)
      return
    case 'manta-spine-end':
    case 'manta-canopy-frame':
    case 'manta-shoulder-shell':
      rect(ctx, c.window)
      rect(ctx, c.roof, 0, .13, 1, .14)
      return
    case 'manta-glass':
    case 'manta-canopy-pane':
      rect(ctx, c.window)
      rect(ctx, c.frame, 0, 0, 1, .12)
      rect(ctx, c.frame, 0, .85, 1, .15)
      polygon(ctx, c.roof, [[0, .425], [1, .195], [1, .283], [0, .528]])
      rect(ctx, c.secondary, .466, .17, .024, .656)
      return
    case 'manta-shoulder-rim':
      rect(ctx, c.secondary)
      rect(ctx, c.roof, 0, .34, 1, .55)
      return
    case 'manta-shoulder-well':
      rect(ctx, c.frame)
      return
    case 'manta-shoulder-insert':
      rect(ctx, c.frame)
      rect(ctx, c.window, .094, .11, .812, .779)
      for (let i = 0; i < 6; i++) rect(ctx, c.primary, .17, .198 + i * .111, .66, .029)
      rect(ctx, c.accent, .441, .818, .118, .042)
      return
    case 'manta-belly':
      rect(ctx, c.frame)
      rect(ctx, c.window, 0, .152, 1, .028)
      return
    default:
      rect(ctx, c.window)
  }
}

function arc(ctx: Canvas, color: string, radius: number, width: number, start = 0, end = Math.PI * 2) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.arc(.5, .5, radius, start, end)
  ctx.stroke()
}

function ringFace(ctx: Canvas, c: Colors) {
  rect(ctx, c.primary)
  arc(ctx, c.roof, .462, .08)
  arc(ctx, c.frame, .408, .023)
  arc(ctx, c.secondary, .435, .059, -1.43, -.13)
  arc(ctx, c.secondary, .435, .059, 1.71, 3.01)
  arc(ctx, c.accent, .474, .026, .21, 1.26)
  arc(ctx, c.accent, .474, .026, 3.35, 4.4)
  arc(ctx, c.secondary, .483, .011)
  for (let sector = 0; sector < 4; sector++) {
    const turn = (sector + .32) * Math.PI / 2
    for (let i = 0; i < 5; i++) arc(ctx, c.window, .451, .009, turn + i * .089, turn + i * .089 + .049)
  }
}

function observationFace(ctx: Canvas, c: Colors) {
  rect(ctx, c.primary)
  arc(ctx, c.roof, .419, .12)
  arc(ctx, c.secondary, .46, .018)
  arc(ctx, c.accent, .391, .025)
  for (let section = 0; section < 3; section++) {
    const start = -(section + 1) * Math.PI / 2 - Math.PI / 12 + .14
    arc(ctx, c.secondary, .422, .079, start, start + 1.26)
    for (let pane = 0; pane < 5; pane++) {
      const from = start + .1 + pane * .215
      arc(ctx, c.frame, .421, .056, from, from + .151)
      arc(ctx, c.window, .428, .026, from + .014, from + .137)
      arc(ctx, c.roof, .444, .009, from + .021, from + .132)
    }
  }
}

function observationGuides(ctx: Canvas, c: Colors) {
  for (const { x, y } of observationMounts) {
    const u = .5 + x / 120
    const v = 1 - y / 120
    mark(ctx, c.frame, [[u - .02, v - .02], [u + .02, v - .02], [u + .02, v + .02], [u - .02, v + .02]])
  }
}

const paintAurora: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'aurora-ring-face':
      ringFace(ctx, c)
      return
    case 'aurora-ring-front':
      ringFace(ctx, c)
      observationGuides(ctx, c)
      return
    case 'aurora-observation-face':
      observationFace(ctx, c)
      return
    case 'aurora-observation-back':
      ctx.save()
      ctx.translate(1, 0)
      ctx.scale(-1, 1)
      observationFace(ctx, c)
      observationGuides(ctx, c)
      ctx.restore()
      return
    case 'aurora-observation-wall':
      rect(ctx, c.secondary)
      return
    case 'aurora-observation-post':
      rect(ctx, c.roof)
      rect(ctx, c.accent, .076, .077, .126, .846)
      return
    case 'aurora-ring-wall':
      rect(ctx, c.secondary)
      return
    case 'aurora-ring-inner':
      rect(ctx, c.window)
      return
    case 'aurora-bridge':
      rect(ctx, c.roof)
      rect(ctx, c.secondary, 0, .363, 1, .274)
      rect(ctx, c.accent, 0, .637, 1, .079)
      return
    case 'aurora-core-window':
      rect(ctx, c.accent)
      ellipse(ctx, c.frame, .5, .498, .39, .34)
      ellipse(ctx, c.window, .5, .498, .319, .265)
      polygon(ctx, c.roof, [[.259, .408], [.656, .314], [.717, .378], [.269, .483]])
      ellipse(ctx, c.secondary, .455, .616, .038)
      return
    case 'aurora-core-roof':
      rect(ctx, c.primary)
      polygon(ctx, c.secondary, [[.07, .02], [.93, .02], [.878, .63], [.815, .826], [.186, .826], [.122, .63]])
      rect(ctx, c.window, .228, .211, .544, .411)
      for (const y of [.295, .381, .467, .553]) line(ctx, c.roof, .019, [[.255, y], [.747, y]])
      line(ctx, c.accent, .026, [[.164, .169], [.841, .169]])
      return
    case 'aurora-core-forward':
      rect(ctx, c.primary)
      rect(ctx, c.accent, 0, .089, 1, .145)
      return
    case 'aurora-core-aft':
      rect(ctx, c.window)
      return
    case 'aurora-dock-base':
      rect(ctx, c.primary)
      rect(ctx, c.roof, 0, .555, 1, .445)
      return
    case 'aurora-dock-band':
      rect(ctx, c.secondary)
      rect(ctx, c.primary, 0, .29, 1, .11)
      return
    case 'aurora-dock-lip':
      rect(ctx, c.accent)
      rect(ctx, c.secondary, 0, .621, 1, .097)
      return
    case 'aurora-dock-shadow':
      rect(ctx, c.frame)
      return
    case 'aurora-dock-window':
      rect(ctx, c.window)
      ellipse(ctx, c.roof, .5, .5, .343)
      ellipse(ctx, c.secondary, .5, .5, .276)
      rect(ctx, c.window, .265, .492, .47, .027)
      return
    case 'aurora-blister-window':
      rect(ctx, c.accent)
      polygon(ctx, c.frame, [[.087, .496], [.173, .292], [.847, .245], [.913, .646], [.225, .731]])
      polygon(ctx, c.window, [[.196, .416], [.774, .336], [.801, .527], [.24, .627]])
      rect(ctx, c.roof, .433, .401, .044, .178)
      rect(ctx, c.roof, .638, .366, .044, .179)
      return
    case 'aurora-pod':
      rect(ctx, c.accent)
      polygon(ctx, c.secondary, [[0, .193], [1, .336], [1, .779], [0, .684]])
      polygon(ctx, c.frame, [[.19, .435], [.81, .511], [.81, .66], [.19, .568]])
      for (const x of [.31, .5, .69]) ellipse(ctx, c.roof, x, .535 + x * .091, .034, .035)
      return
    case 'aurora-pod-wall':
      rect(ctx, c.accent)
      return
    case 'aurora-joint':
      rect(ctx, c.roof)
      return
    default:
      rect(ctx, c.primary)
  }
}

export const FUTURE_DISPLAY_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  'night-manta-flying-wing-consist': {
    colors: { primary: '#536d79', secondary: '#a9c5c7', accent: '#db9874', roof: '#8299a4', window: '#395260', frame: '#273943' },
    paint: paintManta
  },
  'aurora-ring-craft-consist': {
    colors: { primary: '#e8e3d4', secondary: '#5c9a95', accent: '#e5a461', roof: '#afc7bd', window: '#476c78', frame: '#2f4852' },
    paint: paintAurora
  }
}
