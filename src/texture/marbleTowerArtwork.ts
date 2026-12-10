import { ellipse, rect, type Colors, type Painter } from './objectPaint'

function brassBed(ctx: CanvasRenderingContext2D, colors: Colors) {
  rect(ctx, colors.accent)
  rect(ctx, '#e0bd8a', 0, 0, .035, 1)
  rect(ctx, '#e0bd8a', .965, 0, .035, 1)
  rect(ctx, '#ac8454', .043, 0, .008, 1)
  rect(ctx, '#ac8454', .949, 0, .008, 1)
}

function ribFace(ctx: CanvasRenderingContext2D, colors: Colors) {
  rect(ctx, colors.primary)
  for (const x of [.056, .934]) {
    ellipse(ctx, '#282c2d', x, .956, .013, .014)
    ellipse(ctx, '#a78b64', x, .955, .008, .0086)
    rect(ctx, '#5d5242', x - .0044, .953, .0088, .003)
  }
}

const paint: Painter = (slot, ctx, colors) => {
  if (slot.startsWith('marble-floor-')) {
    brassBed(ctx, colors)
    return
  }
  if (slot.startsWith('marble-rail-')) {
    rect(ctx, '#bd9868')
    rect(ctx, '#dfbc88', 0, 0, 1, .11)
    rect(ctx, '#a68255', 0, .92, 1, .08)
    return
  }

  switch (slot) {
    case 'marble-loading-stop':
    case 'marble-catching-stop':
      rect(ctx, '#bd9868')
      rect(ctx, '#dfbc88', 0, .035, 1, .06)
      break
    case 'marble-jacket-end':
    case 'marble-jacket-rail':
      rect(ctx, colors.secondary)
      rect(ctx, '#555e62', 0, .015, 1, .075)
      rect(ctx, '#252b30', 0, .955, 1, .045)
      break
    case 'marble-jacket-bed':
      rect(ctx, colors.frame)
      break
    case 'marble-rib-R1':
    case 'marble-rib-R2':
      ribFace(ctx, colors)
      break
    case 'marble-rib-pad':
      rect(ctx, colors.roof)
      break
    default:
      rect(ctx, colors.primary)
  }
}

export const MARBLE_TOWER_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  'switchback-marble-tower-consist': {
    colors: {
      primary: '#41484b', secondary: '#343b40', accent: '#c59e6d',
      roof: '#dbc09a', window: '#617077', frame: '#2b3034',
    },
    paint,
  },
}
