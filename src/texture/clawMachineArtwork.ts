import { CAPSULE_SEATS, CLAW_CABINET, CLAW_RAIL_MOUNT, CLAW_STAGE_FOOTPRINT, CONTROL_SEATS } from '../core/schema/models/objects/clawMachine'
import { ellipse, mark, mountingBox, rect, type Colors, type Painter } from './objectPaint'

type Canvas = CanvasRenderingContext2D
type Point = [number, number]

const BOUTIQUE_COLORS: Colors = {
  primary: '#ece8df', secondary: '#a1aaa1', accent: '#b74432', roof: '#777c78', window: '#cecdc4', frame: '#303535'
}
const legacyCapsuleSeats = [
  { id: 'coral', x: -8, z: 8 }, { id: 'amber', x: 17, z: -9 }, { id: 'blue', x: -23, z: -11 }
]

function polygon(ctx: Canvas, color: string, points: Point[]) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fill()
}

function ring(ctx: Canvas, color: string, x: number, y: number, rx: number, ry: number, width: number) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

function label(ctx: Canvas, value: string, color: string, x: number, y: number, size: number, aspect: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1 / aspect, 1)
  ctx.fillStyle = color
  ctx.font = `800 ${size}px system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(value, 0, 0)
  ctx.restore()
}

function lowerFront(ctx: Canvas, c: Colors) {
  rect(ctx, c.primary)
  rect(ctx, c.secondary, 0, .326, 1, .604)
  rect(ctx, c.roof, 0, .896, 1, .104)
  rect(ctx, c.accent, 0, .361, 1, .055)
  mountingBox(ctx, c.roof, .156, .01, .688, .297)
  polygon(ctx, c.frame, [[.211, .507], [.741, .507], [.779, .614], [.779, .823], [.734, .9], [.217, .9], [.174, .823], [.174, .615]])
  rect(ctx, c.roof, .204, .625, .545, .197)
  rect(ctx, c.window, .232, .657, .489, .114)
  rect(ctx, c.secondary, .291, .772, .382, .024)
  label(ctx, 'PRIZE', c.primary, .474, .584, .096, 88 / 31)
  rect(ctx, c.frame, .851, .56, .086, .248)
  rect(ctx, c.accent, .866, .589, .056, .045)
  rect(ctx, c.primary, .873, .697, .042, .031)
}

function marquee(ctx: Canvas, c: Colors) {
  rect(ctx, c.secondary)
  polygon(ctx, c.roof, [[.086, .113], [.918, .113], [.954, .391], [.916, .845], [.081, .845], [.046, .391]])
  rect(ctx, c.frame, .179, .138, .64, .67)
  rect(ctx, c.accent, .204, .119, .591, .052)
  rect(ctx, c.secondary, .197, .761, .606, .04)
  label(ctx, 'CLAW', c.primary, .5, .48, .47, 88 / 13)
  for (const x of [.108, .888]) {
    ellipse(ctx, c.accent, x, .482, .036, .19)
    ellipse(ctx, c.primary, x, .452, .014, .082)
  }
}

function boothBackdrop(ctx: Canvas, c: Colors) {
  rect(ctx, c.window)
  rect(ctx, c.secondary, 0, .79, 1, .21)
  polygon(ctx, c.secondary, [[.117, 0], [.238, 0], [.099, .741], [0, .891], [0, .615]])
  polygon(ctx, c.secondary, [[.755, 0], [.877, 0], [1, .643], [1, .899], [.904, .75]])
  ring(ctx, c.primary, .501, .485, .289, .287, .033)
  ring(ctx, c.roof, .501, .485, .279, .274, .011)
  for (const [x, y] of [[.318, .21], [.661, .215], [.161, .482], [.822, .516], [.328, .646], [.701, .711]]) {
    polygon(ctx, c.primary, [[x, y - .026], [x + .018, y], [x, y + .026], [x - .018, y]])
  }
  for (const x of [.124, .497, .868]) rect(ctx, c.accent, x, .863, .044, .028)
}

function capsuleColor(id: string, c: Colors) {
  return id === 'coral' ? c.accent : id === 'amber' ? '#e8b664' : '#72b7d3'
}

function capsule(ctx: Canvas, c: Colors, slot: string) {
  const [, , id, segment] = slot.split('-')
  const color = capsuleColor(id, c)
  rect(ctx, color)
  if (segment === 'ring') {
    rect(ctx, c.roof, 0, .083, 1, .114)
    rect(ctx, c.primary, 0, .197, 1, .14)
    rect(ctx, c.primary, 0, .821, 1, .096)
    return
  }
  polygon(ctx, c.primary, [[.127, .207], [.394, .122], [.649, .152], [.678, .279], [.443, .299], [.199, .433]])
  ellipse(ctx, c.primary, .354, .362, .039, .068)
  rect(ctx, c.roof, 0, .954, 1, .046)
}

const paintLegacy: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'claw-front-panel':
      lowerFront(ctx, c)
      return
    case 'claw-marquee':
      marquee(ctx, c)
      return
    case 'claw-backdrop':
      boothBackdrop(ctx, c)
      return
    case 'claw-bay-floor':
      rect(ctx, c.roof)
      mountingBox(ctx, c.primary, .009, .009, .982, .087)
      mountingBox(ctx, c.primary, .01, .902, .065, .088)
      mountingBox(ctx, c.primary, .925, .902, .065, .088)
      mountingBox(ctx, c.primary, .144, .173, .709, .654)
      return
    case 'claw-roof-interior':
      rect(ctx, c.roof)
      mountingBox(ctx, c.primary, .121, .307, .759, .17)
      return
    case 'claw-roof-top':
      rect(ctx, c.primary)
      rect(ctx, c.secondary, .094, .098, .812, .804)
      rect(ctx, c.roof, .181, .188, .638, .624)
      rect(ctx, c.primary, .213, .229, .574, .541)
      return
    case 'claw-service-panel':
      rect(ctx, c.secondary)
      rect(ctx, c.roof, .122, .207, .756, .514)
      for (let i = 0; i < 9; i++) rect(ctx, c.window, .172 + .075 * i, .264, .03, .4)
      return
    case 'claw-base-trim':
    case 'claw-base-edge':
      rect(ctx, c.secondary)
      rect(ctx, c.roof, 0, .812, 1, .188)
      return
    case 'claw-roof-edge':
    case 'claw-control-edge':
      rect(ctx, c.primary)
      rect(ctx, c.accent, 0, .58, 1, .27)
      return
    case 'claw-wall-edge':
      rect(ctx, c.roof)
      rect(ctx, c.secondary, .153, 0, .085, 1)
      return
    case 'claw-stage-side':
      rect(ctx, c.roof)
      return
    case 'claw-stage-top':
      rect(ctx, c.secondary)
      for (const seat of legacyCapsuleSeats) {
        const x = .5 + seat.x / 68
        const y = .5 + seat.z / 44
        ellipse(ctx, capsuleColor(seat.id, c), x, y, 6 / 68, 6 / 44)
        ring(ctx, c.primary, x, y, 6.2 / 68, 6.2 / 44, .012)
      }
      return
    case 'claw-control-top':
      rect(ctx, c.primary)
      rect(ctx, c.secondary, .08, .115, .84, .713)
      for (const [x, z] of [[-13, 43], [15, 43]]) {
        ellipse(ctx, c.frame, .5 + x / 62, (z - 33) / 21, .144, .387)
        ellipse(ctx, c.roof, .5 + x / 62, (z - 33) / 21, .125, .329)
      }
      rect(ctx, c.accent, .445, .294, .117, .054)
      rect(ctx, c.primary, .445, .373, .117, .035)
      return
    case 'claw-joystick-side':
      rect(ctx, c.roof)
      rect(ctx, c.secondary, 0, .136, 1, .18)
      return
    case 'claw-joystick-cap':
      rect(ctx, c.roof)
      ellipse(ctx, c.secondary, .5, .5, .382)
      ellipse(ctx, c.primary, .365, .337, .082, .053)
      return
    case 'claw-button-cap':
      rect(ctx, c.accent)
      ellipse(ctx, c.primary, .5, .5, .351)
      polygon(ctx, c.accent, [[.374, .331], [.664, .5], [.374, .669]])
      return
    case 'claw-button-side':
      rect(ctx, c.accent)
      rect(ctx, c.roof, 0, .768, 1, .232)
      return
    case 'claw-rail':
      rect(ctx, c.roof)
      rect(ctx, c.window, 0, .27, 1, .394)
      rect(ctx, c.primary, 0, .6, 1, .085)
      return
    case 'claw-carriage':
      rect(ctx, c.accent)
      rect(ctx, c.frame, 0, .648, 1, .249)
      return
    case 'claw-machined':
      rect(ctx, c.roof)
      rect(ctx, c.secondary, 0, .212, 1, .19)
      return
    case 'claw-hub-cap':
      rect(ctx, c.frame)
      ellipse(ctx, c.accent, .5, .5, .321)
      ellipse(ctx, c.primary, .5, .5, .183)
      return
    case 'claw-finger-face':
      rect(ctx, c.roof)
      polygon(ctx, c.primary, [[.106, .107], [.796, .68], [.774, .81], [.702, .804], [.066, .203]])
      rect(ctx, c.accent, 0, .827, 1, .173)
      return
    case 'claw-capsule-lower':
      rect(ctx, c.primary)
      rect(ctx, c.secondary, 0, .229, 1, .088)
      return
    default:
      capsule(ctx, c, slot)
  }
}

const { width, depth, baseTop, height, roofBottom, postWidth, stageWidth, stageDepth, controlWidth, controlDepth } = CLAW_CABINET

function boutiqueFront(ctx: Canvas, c: Colors) {
  rect(ctx, c.primary)
  const deckLeft = (width - controlWidth) / 2
  mountingBox(ctx, c.roof, (deckLeft + 1) / width, 1 / baseTop, (controlWidth - 2) / width, 4 / baseTop)
  rect(ctx, c.window, .07, .33, .86, .016)
  polygon(ctx, c.frame, [[.237, .52], [.744, .52], [.762, .571], [.762, .794], [.743, .835], [.237, .835], [.218, .794], [.218, .571]])
  rect(ctx, c.roof, .245, .59, .49, .021)
  rect(ctx, '#232727', .245, .613, .49, .143)
  rect(ctx, c.window, .245, .756, .49, .029)
  label(ctx, 'PRIZE', c.frame, .491, .447, .084, width / baseTop)
  ellipse(ctx, c.roof, .864, .707, .017, .034)
  rect(ctx, c.frame, .862, .689, .004, .035)
  rect(ctx, c.frame, .062, .922, .876, .019)
}

function boutiqueMountingFloor(ctx: Canvas, c: Colors) {
  rect(ctx, c.window)
  const xStops = [1, width - postWidth + 1]
  const zStops = [1, depth - postWidth + 1]
  for (const x of xStops) {
    for (const z of zStops) {
      mountingBox(ctx, c.roof, x / width, z / depth, (postWidth - 2) / width, (postWidth - 2) / depth)
    }
  }
  mountingBox(ctx, c.roof, (postWidth + 1) / width, 1 / depth, (width - 2 * postWidth - 2) / width, (postWidth - 2) / depth)
  mountingBox(ctx, c.roof, (postWidth + 1) / width, (depth - postWidth + 1) / depth, (width - 2 * postWidth - 2) / width, (postWidth - 2) / depth)
  const insetX = (stageWidth - 1.6) / stageWidth
  const insetZ = (stageDepth - 1.6) / stageDepth
  mark(ctx, c.roof, CLAW_STAGE_FOOTPRINT.map(([x, z]) => [.5 + insetX * x / width, .5 + insetZ * z / depth]))
}

function boutiqueControl(ctx: Canvas, c: Colors) {
  rect(ctx, c.frame)
  rect(ctx, c.roof, .04, .075, .92, .05)
  for (const [x, z] of Object.values(CONTROL_SEATS)) {
    ellipse(ctx, c.roof, .5 + x / controlWidth, (z - depth / 2) / controlDepth, 4.9 / controlWidth, 4.6 / controlDepth)
    ellipse(ctx, '#242828', .5 + x / controlWidth, (z - depth / 2) / controlDepth, 3.7 / controlWidth, 3.5 / controlDepth)
  }
  rect(ctx, c.secondary, .418, .72, .096, .035)
}

function brushMetal(ctx: Canvas, c: Colors) {
  rect(ctx, c.secondary)
  for (const y of [.13, .27, .39, .49, .77, .9]) rect(ctx, c.window, 0, y, 1, .008)
  rect(ctx, c.roof, 0, .95, 1, .05)
}

const paintBoutique: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'boutique-base-front':
      boutiqueFront(ctx, c)
      return
    case 'boutique-marquee':
      rect(ctx, c.primary)
      rect(ctx, c.window, 0, .78, 1, .037)
      rect(ctx, c.frame, 0, .821, 1, .179)
      label(ctx, 'C L A W', c.frame, .5, .385, .335, width / (height - roofBottom))
      return
    case 'boutique-backdrop':
      rect(ctx, c.window)
      rect(ctx, c.primary, .125, .033, .75, .053)
      rect(ctx, c.primary, .249, .086, .006, .848)
      rect(ctx, c.primary, .745, .086, .006, .848)
      rect(ctx, c.secondary, 0, .933, 1, .067)
      return
    case 'boutique-base-edge':
    case 'boutique-roof-edge':
      rect(ctx, c.primary)
      return
    case 'boutique-roof-top':
      rect(ctx, c.primary)
      rect(ctx, c.window, .064, .056, .872, .018)
      return
    case 'boutique-roof-interior': {
      rect(ctx, c.frame)
      const { width: railWidth, rear, front } = CLAW_RAIL_MOUNT
      mountingBox(ctx, c.window, .5 - (railWidth / 2 - 1) / width, .5 - (front - 1) / depth, (railWidth - 2) / width, (front - rear - 2) / depth)
      return
    }
    case 'boutique-service':
      rect(ctx, c.primary)
      rect(ctx, c.window, .16, .683, .68, .198)
      for (let i = 0; i < 6; i++) rect(ctx, c.roof, .221 + .101 * i, .754, .049, .021)
      return
    case 'boutique-frame':
      rect(ctx, c.frame)
      return
    case 'boutique-bay-floor':
      boutiqueMountingFloor(ctx, c)
      return
    case 'boutique-stage-top':
      rect(ctx, c.primary)
      for (const z of [-17, 17]) rect(ctx, c.window, .114, .5 + z / stageDepth, .772, .012)
      for (const { x, z } of CAPSULE_SEATS) {
        ellipse(ctx, c.secondary, .5 + x / stageWidth, .5 + z / stageDepth, 4.7 / stageWidth, 4.5 / stageDepth)
      }
      return
    case 'boutique-stage-side':
      rect(ctx, c.window)
      rect(ctx, c.secondary, 0, .821, 1, .179)
      return
    case 'boutique-control-edge':
      rect(ctx, c.frame)
      rect(ctx, c.roof, 0, .146, 1, .088)
      return
    case 'boutique-control-top':
      boutiqueControl(ctx, c)
      return
    case 'boutique-joystick-cap':
      rect(ctx, c.frame)
      ellipse(ctx, c.roof, .5, .5, .312)
      ellipse(ctx, c.frame, .5, .5, .26)
      ellipse(ctx, c.secondary, .352, .345, .077, .036)
      return
    case 'boutique-button-cap':
      rect(ctx, c.accent)
      ring(ctx, '#d08c7b', .5, .5, .331, .331, .023)
      return
    case 'boutique-rail':
      rect(ctx, c.frame)
      rect(ctx, c.roof, 0, .208, 1, .075)
      rect(ctx, c.secondary, 0, .303, 1, .035)
      return
    case 'boutique-carriage':
      rect(ctx, c.roof)
      rect(ctx, c.window, 0, .209, 1, .08)
      return
    case 'boutique-metal':
    case 'boutique-finger-face':
      brushMetal(ctx, c)
      return
    case 'boutique-prize-sage':
      rect(ctx, c.secondary)
      return
    case 'boutique-prize-stone':
      rect(ctx, c.window)
      return
    case 'boutique-prize-sage-seam':
    case 'boutique-prize-stone-seam':
      rect(ctx, slot === 'boutique-prize-sage-seam' ? c.secondary : c.window)
      rect(ctx, c.roof, 0, .465, 1, .08)
      rect(ctx, c.primary, 0, .545, 1, .045)
      return
  }
}

export const CLAW_MACHINE_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  'mini-claw-machine-consist': {
    colors: BOUTIQUE_COLORS,
    paint: (slot, ctx, colors) => {
      if (slot.startsWith('boutique-')) paintBoutique(slot, ctx, colors)
      else paintLegacy(slot, ctx, colors)
    }
  }
}
