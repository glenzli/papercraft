import { DETAILED_RESCUE_LAUNCH_ID, RESCUE_DETAIL_MARKS } from '../core/schema/models/watercraft/rescueLaunchDetail'
import { ellipse, line, mark, rect, type Colors, type Painter } from './objectPaint'

function paintMarks(ctx: CanvasRenderingContext2D, c: Colors, surface: keyof typeof RESCUE_DETAIL_MARKS) {
  for (const { label, outline } of RESCUE_DETAIL_MARKS[surface]) {
    mark(ctx, c.frame, outline)
    const x = outline.reduce((sum, point) => sum + point[0], 0) / outline.length
    const y = outline.reduce((sum, point) => sum + point[1], 0) / outline.length
    const xs = outline.map(([u]) => u)
    ctx.fillStyle = c.frame
    ctx.font = '700 .045px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, x, y, (Math.max(...xs) - Math.min(...xs)) * .76)
  }
}

function paintDeck(ctx: CanvasRenderingContext2D, c: Colors) {
  rect(ctx, c.roof)
  rect(ctx, c.secondary, .07, .075, .86, .855)
  rect(ctx, '#a8b8cb', .13, .65, .74, .27)
  for (let index = 0; index < 12; index++) {
    const y = .657 + index * .022
    rect(ctx, '#dce6ed', .14, y, .72, .003)
  }
  line(ctx, c.secondary, .011, [[.418, .65], [.418, .92]])
  line(ctx, c.secondary, .011, [[.582, .65], [.582, .92]])
  rect(ctx, c.accent, .21, .925, .58, .016)
  for (const x of [.16, .84]) {
    ellipse(ctx, c.frame, x, .61, .021, .007)
    ellipse(ctx, c.secondary, x, .609, .012, .003)
  }
  paintMarks(ctx, c, 'deck')
}

function paintUpperHull(ctx: CanvasRenderingContext2D, c: Colors, labelled: boolean) {
  rect(ctx, c.primary)
  rect(ctx, c.frame, 0, 0, 1, .10)
  rect(ctx, c.secondary, 0, .10, 1, .061)
  rect(ctx, c.frame, 0, .868, 1, .132)
  if (!labelled) return

  for (const x of [.091, .163, .235]) {
    ctx.fillStyle = c.secondary
    ctx.beginPath()
    ctx.moveTo(x, .25)
    ctx.lineTo(x + .035, .25)
    ctx.lineTo(x + .112, .745)
    ctx.lineTo(x + .077, .745)
    ctx.closePath()
    ctx.fill()
  }
  ctx.font = '700 .22px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = c.secondary
  ctx.fillText('COAST RESCUE', .633, .609, .62)
}

function paintCabinWindows(ctx: CanvasRenderingContext2D, c: Colors, panes: number) {
  rect(ctx, c.secondary)
  rect(ctx, c.frame, .028, .125, .944, .645)
  const glass = ctx.createLinearGradient(0, .1, .4, .8)
  glass.addColorStop(0, '#8ca9c5')
  glass.addColorStop(.29, c.window)
  glass.addColorStop(1, c.frame)
  ctx.fillStyle = glass
  ctx.fillRect(.054, .185, .892, .513)
  for (let index = 1; index < panes; index++) {
    rect(ctx, c.secondary, .054 + index * .892 / panes - .013, .13, .026, .636)
  }
  rect(ctx, c.primary, 0, .823, 1, .087)
  rect(ctx, c.accent, 0, .91, 1, .022)
}

const paint: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'rescue-detail-deck':
      paintDeck(ctx, c)
      break
    case 'rescue-detail-broadside':
    case 'rescue-detail-upper-hull':
      paintUpperHull(ctx, c, slot === 'rescue-detail-broadside')
      break
    case 'rescue-detail-lower-hull':
      rect(ctx, c.frame)
      rect(ctx, c.primary, 0, .84, 1, .12)
      break
    case 'rescue-detail-keel':
      rect(ctx, c.frame)
      break
    case 'rescue-detail-cabin-sill':
      rect(ctx, c.secondary)
      rect(ctx, c.primary, 0, .66, 1, .34)
      break
    case 'rescue-detail-cabin-glass':
      paintCabinWindows(ctx, c, 2)
      break
    case 'rescue-detail-cabin-side-glass':
      paintCabinWindows(ctx, c, 3)
      break
    case 'rescue-detail-cabin-door':
      rect(ctx, c.secondary)
      rect(ctx, c.frame, .264, .09, .472, .91)
      rect(ctx, c.roof, .282, .126, .436, .874)
      rect(ctx, c.window, .33, .21, .34, .32)
      rect(ctx, c.secondary, .36, .245, .28, .03)
      rect(ctx, c.primary, .57, .674, .086, .042)
      break
    case 'rescue-detail-cabin-roof':
      rect(ctx, c.secondary)
      rect(ctx, c.roof, .073, .14, .854, .732)
      rect(ctx, c.secondary, .12, .17, .76, .038)
      rect(ctx, c.frame, .12, .72, .76, .013)
      paintMarks(ctx, c, 'roof')
      break
    case 'rescue-detail-rail':
      rect(ctx, c.frame)
      rect(ctx, c.primary, 0, .063, 1, .182)
      rect(ctx, c.secondary, 0, .19, 1, .047)
      break
    case 'rescue-detail-light-lens':
    case 'rescue-detail-light-top':
      rect(ctx, c.frame)
      rect(ctx, '#79a7d9', .052, .14, .417, .69)
      rect(ctx, c.accent, .532, .14, .416, .69)
      rect(ctx, c.secondary, .072, .194, .852, .088)
      break
    case 'rescue-detail-mast':
      rect(ctx, c.secondary)
      rect(ctx, c.frame, 0, 0, 1, .21)
      rect(ctx, c.accent, .19, .229, .62, .121)
      rect(ctx, c.roof, .217, .66, .566, .06)
      break
    case 'rescue-detail-locker':
      rect(ctx, c.roof)
      rect(ctx, c.frame, 0, .793, 1, .207)
      rect(ctx, c.secondary, .34, .34, .32, .19)
      break
    case 'rescue-detail-locker-lid':
      rect(ctx, c.primary)
      rect(ctx, c.accent, .12, .105, .76, .105)
      line(ctx, c.secondary, .025, [[.19, .755], [.81, .755]])
      break
    default:
      rect(ctx, c.secondary)
  }
}

export const RESCUE_LAUNCH_DETAIL_ARTWORK = {
  [`${DETAILED_RESCUE_LAUNCH_ID}-consist`]: {
    colors: {
      primary: '#f17a4f', secondary: '#fdf4e9', accent: '#ffd382',
      roof: '#c2cfde', window: '#476385', frame: '#364459',
    },
    paint,
  },
} satisfies Record<string, { colors: Colors; paint: Painter }>
