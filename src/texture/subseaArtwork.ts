import { ellipse, mountingBox, rect, type Colors, type Painter } from './objectPaint'

type Canvas = CanvasRenderingContext2D
type Point = [number, number]

function polygon(ctx: Canvas, color: string, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function stencil(ctx: Canvas, value: string, color: string, x: number, y: number, size: number, width: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(.01, .01)
  ctx.font = `700 ${size * 100}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(value, 0, 0, width * 100)
  ctx.restore()
}

function glass(ctx: Canvas, c: Colors, x: number, y: number, rx: number, ry: number) {
  ellipse(ctx, c.frame, x, y, rx, ry)
  ellipse(ctx, c.secondary, x, y, rx * .87, ry * .88)
  ellipse(ctx, c.window, x, y, rx * .76, ry * .76)
  ellipse(ctx, '#638d98', x - rx * .15, y - ry * .19, rx * .43, ry * .44)
  ellipse(ctx, '#203e51', x + rx * .03, y + ry * .08, rx * .43, ry * .45)
  ellipse(ctx, '#ccdfe2', x - rx * .26, y - ry * .35, rx * .17, ry * .11)
}

function subHull(ctx: Canvas, c: Colors, broadside: boolean) {
  rect(ctx, c.primary)
  rect(ctx, c.roof, 0, 0, 1, .12)
  rect(ctx, c.secondary, 0, .51, 1, .07)
  rect(ctx, c.window, 0, .58, 1, .42)
  rect(ctx, c.accent, 0, .549, 1, .034)
  rect(ctx, c.frame, 0, .83, 1, .17)
  for (const x of [.207, .789]) {
    rect(ctx, '#101d294d', x, .05, .004, .9)
    rect(ctx, '#fdfff462', x + .006, .07, .004, .89)
  }
  if (!broadside) return

  for (const x of [.34, .40, .46]) glass(ctx, c, x, .376, .0145, .071)
  stencil(ctx, 'OCEAN SURVEY', c.frame, .61, .34, .105, .173)
  for (const x of [.262, .708]) {
    for (let row = 0; row < 3; row++) rect(ctx, c.secondary, x, .665 + row * .051, .043, .014)
  }
}

const submarine: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'subsea_sub_broadside':
    case 'subsea_sub_hull':
      subHull(ctx, c, slot === 'subsea_sub_broadside')
      break
    case 'subsea_sub_crown':
      rect(ctx, c.roof)
      rect(ctx, c.secondary, .476, .043, .048, .914)
      for (const x of [.15, .824]) rect(ctx, c.frame, x, .231, .011, .485)
      mountingBox(ctx, c.frame, 10.5 / 29, 72 / 180, 8 / 29, 29 / 180)
      polygon(ctx, c.accent, [[.5, .068], [.61, .123], [.545, .123], [.545, .151], [.455, .151], [.455, .123], [.39, .123]])
      break
    case 'subsea_sub_bow':
      rect(ctx, c.primary)
      ellipse(ctx, c.frame, .5, .55, .361, .328)
      ellipse(ctx, c.secondary, .5, .55, .304, .267)
      ellipse(ctx, c.window, .5, .55, .261, .229)
      for (const x of [.137, .863]) ellipse(ctx, c.accent, x, .546, .05, .059)
      break
    case 'subsea_sub_stern':
      rect(ctx, c.window)
      ellipse(ctx, c.frame, .5, .52, .381, .32)
      ellipse(ctx, c.secondary, .5, .52, .246, .203)
      ellipse(ctx, c.window, .5, .52, .188, .158)
      break
    case 'subsea_sub_keel':
    case 'subsea_sub_tab':
      rect(ctx, c.frame)
      break
    case 'subsea_sub_sail_side':
    case 'subsea_sub_sail':
      rect(ctx, c.primary)
      rect(ctx, c.window, 0, .2, 1, .165)
      rect(ctx, c.accent, 0, .363, 1, .059)
      rect(ctx, c.secondary, 0, .805, 1, .195)
      if (slot === 'subsea_sub_sail_side') rect(ctx, c.frame, .46, .56, .167, .052)
      break
    case 'subsea_sub_sail_top':
      rect(ctx, c.roof)
      mountingBox(ctx, c.secondary, .282, .285, .17, .43)
      break
    case 'subsea_sub_mast':
      rect(ctx, c.window)
      rect(ctx, c.secondary, .18, .11, .61, .185)
      break
    case 'subsea_sub_planes':
      rect(ctx, c.window)
      polygon(ctx, c.frame, [[0, 0], [.74, .03], [.48, .7], [0, 1]])
      polygon(ctx, c.accent, [[.77, 0], [1, 0], [1, 1], [.54, 1]])
      break
    case 'subsea_sub_rudder':
      rect(ctx, c.window)
      polygon(ctx, c.primary, [[0, 0], [1, 0], [.7, .37], [.28, .34]])
      rect(ctx, c.accent, 0, .335, 1, .082)
      break
  }
}

function hazardEdge(ctx: Canvas, c: Colors, x: number, y: number, width: number) {
  for (let stripe = 0; stripe < 3; stripe++) {
    const start = x + stripe * width * .26
    polygon(ctx, c.window, [[start, y], [start + width * .12, y], [start + width * .24, y + .115], [start + width * .12, y + .115]])
  }
}

const rov: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'subsea_rov_frame':
      rect(ctx, c.primary)
      rect(ctx, c.roof, 0, 0, 1, .038)
      rect(ctx, c.frame, 0, .917, 1, .083)
      for (const x of [.078, .827]) {
        ellipse(ctx, c.frame, x, .568, .016, .027)
        ellipse(ctx, c.secondary, x, .568, .007, .012)
      }
      hazardEdge(ctx, c, .20, .045, .223)
      hazardEdge(ctx, c, .58, .045, .223)
      break
    case 'subsea_rov_top_beam':
      rect(ctx, c.frame)
      rect(ctx, c.primary, 0, .08, 1, .14)
      rect(ctx, c.primary, 0, .78, 1, .14)
      break
    case 'subsea_rov_observation':
      rect(ctx, c.frame)
      polygon(ctx, c.secondary, [[.09, .185], [.91, .185], [.97, .51], [.91, .84], [.09, .84], [.03, .51]])
      glass(ctx, c, .50, .52, .232, .356)
      for (const x of [.121, .879]) {
        rect(ctx, c.frame, x - .111, .21, .222, .31)
        mountingBox(ctx, c.roof, x - .087, .243, .174, .223)
      }
      polygon(ctx, c.window, [[.54, .919], [.69, .837], [.90, .837], [.90, .967], [.54, .967]])
      break
    case 'subsea_rov_pod_side':
    case 'subsea_rov_pod_back':
      rect(ctx, c.frame)
      rect(ctx, c.window, .067, .195, .866, .608)
      rect(ctx, c.accent, .064, .738, .874, .058)
      for (let n = 0; n < 5; n++) rect(ctx, c.secondary, .21 + n * .089, .304, .018, .224)
      break
    case 'subsea_rov_pod_roof':
      rect(ctx, c.frame)
      rect(ctx, c.secondary, .13, .114, .74, .772)
      rect(ctx, c.accent, .182, .19, .636, .62)
      break
    case 'subsea_rov_buoyancy':
    case 'subsea_rov_buoyancy_top':
      rect(ctx, c.primary)
      rect(ctx, c.roof, .063, .055, .874, .89)
      for (const y of [.258, .701]) rect(ctx, c.frame, 0, y, 1, .054)
      if (slot === 'subsea_rov_buoyancy_top') stencil(ctx, 'OCEAN ROV', c.window, .5, .49, .139, .64)
      break
    case 'subsea_rov_skid':
    case 'subsea_rov_tab':
      rect(ctx, c.window)
      rect(ctx, c.frame, .065, .17, .87, .661)
      break
    case 'subsea_rov_lamp_case':
      rect(ctx, c.frame)
      rect(ctx, c.secondary, .3, .05, .4, .9)
      break
    case 'subsea_rov_lamp_glass':
      rect(ctx, c.frame)
      ellipse(ctx, c.window, .5, .5, .426)
      ellipse(ctx, c.secondary, .5, .5, .353)
      ellipse(ctx, '#fff0b1', .5, .5, .266)
      ellipse(ctx, '#fffcdf', .43, .408, .133)
      break
    case 'subsea_rov_arm_side':
      rect(ctx, c.frame)
      polygon(ctx, c.accent, [[0, .36], [.39, .18], [.64, .59], [1, .65], [1, .88], [.63, .79], [.39, .38], [0, .54]])
      ellipse(ctx, c.window, .49, .44, .116, .19)
      ellipse(ctx, c.secondary, .49, .44, .07, .11)
      ellipse(ctx, c.secondary, .86, .648, .049, .075)
      break
    case 'subsea_rov_arm_edge':
      rect(ctx, c.window)
      rect(ctx, c.accent, .15, .18, .69, .64)
      break
    case 'subsea_rov_jaw':
      rect(ctx, c.frame)
      rect(ctx, c.secondary, 0, .065, 1, .444)
      for (const x of [.175, .814]) ellipse(ctx, c.window, x, .385, .042, .046)
      break
  }
}

export const SUBSEA_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  'research-submarine-consist': {
    colors: { primary: '#eff1e8', secondary: '#aabdc5', accent: '#d76d49', roof: '#dfe8e6', window: '#12314b', frame: '#29435a' },
    paint: submarine
  },
  'deep-sea-rov-consist': {
    colors: { primary: '#e6ab3e', secondary: '#a6cdd1', accent: '#337872', roof: '#f4cb75', window: '#15262d', frame: '#374c55' },
    paint: rov
  }
}
