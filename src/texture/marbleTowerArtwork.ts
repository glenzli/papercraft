import { ellipse, rect, type Colors, type Painter } from './objectPaint'

function brassBed(ctx: CanvasRenderingContext2D, colors: Colors) {
  rect(ctx, colors.accent)
  rect(ctx, '#f1d8a9', 0, 0, .035, 1)
  rect(ctx, '#f1d8a9', .965, 0, .035, 1)
  rect(ctx, '#be975f', .043, 0, .008, 1)
  rect(ctx, '#be975f', .949, 0, .008, 1)
}

function ribFace(ctx: CanvasRenderingContext2D, colors: Colors) {
  rect(ctx, colors.primary)
  for (const x of [.056, .934]) {
    ellipse(ctx, colors.frame, x, .956, .013, .014)
    ellipse(ctx, '#d3b986', x, .955, .008, .0086)
    rect(ctx, '#5d5242', x - .0044, .953, .0088, .003)
  }
}

const paint: Painter = (slot, ctx, colors) => {
  if (slot.startsWith('marble-floor-')) {
    brassBed(ctx, colors)
    return
  }
  if (slot.startsWith('marble-rail-')) {
    rect(ctx, '#d9b981')
    rect(ctx, '#f1d8a9', 0, 0, 1, .11)
    rect(ctx, '#b48d59', 0, .92, 1, .08)
    return
  }

  switch (slot) {
    case 'marble-loading-stop':
    case 'marble-catching-stop':
      rect(ctx, '#d9b981')
      rect(ctx, '#f1d8a9', 0, .035, 1, .06)
      break
    case 'marble-jacket-end':
    case 'marble-jacket-rail':
      rect(ctx, colors.secondary)
      rect(ctx, colors.window, 0, .015, 1, .075)
      rect(ctx, colors.frame, 0, .955, 1, .045)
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
      primary: '#788fc5', secondary: '#5c647a', accent: '#dfc18d',
      roof: '#f0d8ae', window: '#838ca3', frame: '#474f66',
    },
    paint,
  },
}
