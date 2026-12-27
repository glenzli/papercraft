import { ellipse, line, rect, type Colors } from './objectPaint'

export const RESCUE_PATROL_LIVERY = 'coast-rescue-harbor-patrol'
export const RESCUE_TRAINING_LIVERY = 'coast-rescue-training'

export const BEGINNER_RESCUE_COLORS: Colors = {
  primary: '#e75b35', secondary: '#f7f5ec', accent: '#f7c75a',
  roof: '#c6d4dd', window: '#1c4b69', frame: '#263950',
}

type Point = [number, number]

function solid(ctx: CanvasRenderingContext2D, color: string, points: Point[]) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(...points[0])
  points.slice(1).forEach(point => ctx.lineTo(...point))
  ctx.closePath()
  ctx.fill()
}

function letter(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, width: number) {
  ctx.font = `700 ${size}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(text, x, y, width)
}

function glass(ctx: CanvasRenderingContext2D, c: Colors, points: Point[]) {
  ctx.save()
  solid(ctx, c.frame, points)
  ctx.clip()
  const y = Math.min(...points.map(point => point[1]))
  const pane = ctx.createLinearGradient(.12, y, .53, y + .45)
  pane.addColorStop(0, c.roof)
  pane.addColorStop(.18, c.window)
  pane.addColorStop(1, c.frame)
  ctx.fillStyle = pane
  ctx.fillRect(0, 0, 1, 1)
  ctx.restore()
  line(ctx, c.frame, .023, [...points, points[0]])
}

function hull(ctx: CanvasRenderingContext2D, c: Colors, broadside: boolean, variant: string) {
  const training = variant === RESCUE_TRAINING_LIVERY
  const patrol = variant === RESCUE_PATROL_LIVERY
  rect(ctx, c.primary)
  rect(ctx, c.frame, 0, 0, 1, .075)
  rect(ctx, c.secondary, 0, .075, 1, .085)
  rect(ctx, c.frame, 0, .82, 1, .18)
  rect(ctx, c.accent, 0, .779, 1, .039)
  if (!broadside) return

  if (training) {
    solid(ctx, c.accent, [[.095,.16],[.25,.16],[.36,.779],[.205,.779]])
    solid(ctx, c.secondary, [[.25,.16],[.282,.16],[.392,.779],[.36,.779]])
  } else {
    for (const x of patrol ? [.11] : [.095, .161, .227]) {
      solid(ctx, c.secondary, [[x,.25],[x+.034,.25],[x+.105,.69],[x+.071,.69]])
    }
    if (patrol) rect(ctx, c.secondary, .211, .53, .113, .052)
  }
  const ink = training ? c.frame : c.secondary
  const service = training ? 'RESCUE TRAINING' : patrol ? 'HARBOR PATROL' : 'COAST RESCUE'
  letter(ctx, service, .55, .473, .215, ink, .405)
  line(ctx, ink, .008, [[.807,.3],[.807,.663]])
  letter(ctx, training ? '12' : patrol ? '07' : '01', .898, .49, .24, ink, .097)
}

function deck(ctx: CanvasRenderingContext2D, c: Colors, variant: string) {
  rect(ctx, c.secondary)
  solid(ctx, c.roof, [[.08,.34],[.25,.15],[.75,.15],[.92,.34],[.89,.94],[.11,.94]])
  solid(ctx, c.frame, [[.30,.19],[.70,.19],[.81,.30],[.19,.30]])
  for (const y of [.225,.25,.276]) rect(ctx, c.roof, .33, y, .34, .004)
  rect(ctx, c.frame, .16,.658,.68,.278)
  for (let row=0; row<11; row++) rect(ctx,c.roof,.19,.667+row*.024,.62,.0035)
  for (const x of [.181,.808]) rect(ctx,c.accent,x,.677,.012,.228)
  rect(ctx,c.secondary,.465,.679,.07,.226)
  rect(ctx,c.frame,.469,.679,.062,.226)
  line(ctx,c.accent,.011,[[.19,.919],[.41,.919]])
  line(ctx,c.accent,.011,[[.59,.919],[.81,.919]])
  rect(ctx,c.frame,.417,.824,.166,.055)
  letter(ctx, variant === RESCUE_TRAINING_LIVERY ? '12' : variant === RESCUE_PATROL_LIVERY ? '07' : '01', .5, .855, .048, c.secondary, .135)
  for (const x of [.12,.88]) {
    ellipse(ctx,c.frame,x,.608,.021,.008)
    ellipse(ctx,c.secondary,x,.607,.012,.003)
  }
}

function sideGlazing(ctx: CanvasRenderingContext2D, c: Colors, bowAtRight: boolean) {
  const pane = (points: Point[]) => glass(ctx,c,points.map(([x,y]) => [bowAtRight ? x : 1-x,y]))
  rect(ctx,c.secondary)
  rect(ctx,c.primary,0,.79,1,.16)
  rect(ctx,c.frame,0,.95,1,.05)
  pane([[.09,.139],[.368,.139],[.368,.485],[.09,.485]])
  pane([[.434,.139],[.588,.139],[.8,.485],[.434,.485]])
  const door = bowAtRight ? .073 : .603
  line(ctx,c.frame,.014,[[door,.53],[door,.757],[door+.323,.757],[door+.323,.53]])
  rect(ctx,c.frame,door+.15,.597,.1,.018)
}

export function paintBeginnerRescue(slot: string, ctx: CanvasRenderingContext2D, c: Colors, variant: string) {
  switch (slot) {
    case 'hull_broadside':
    case 'hull_end':
      hull(ctx,c,slot === 'hull_broadside',variant)
      break
    case 'hull_keel':
    case 'cabin_floor':
      rect(ctx,c.frame)
      break
    case 'rescue_deck':
      deck(ctx,c,variant)
      break
    case 'rescue_roof':
      rect(ctx,c.roof)
      rect(ctx,c.secondary,.09,.08,.82,.84)
      for (const x of [.17,.78]) rect(ctx,c.primary,x,.12,.045,.76)
      break
    case 'rescue_cabin_side': // Older packages use the same artwork slot on both sides.
      rect(ctx,c.secondary)
      rect(ctx,c.primary,0,.79,1,.16)
      glass(ctx,c,[[.27,.15],[.73,.15],[.8,.46],[.2,.46]])
      break
    case 'rescue_cabin_port':
    case 'rescue_cabin_starboard':
      sideGlazing(ctx,c,slot === 'rescue_cabin_starboard')
      break
    case 'rescue_windshield':
      rect(ctx,c.secondary)
      glass(ctx,c,[[.075,.1],[.476,.1],[.476,.802],[.105,.802]])
      glass(ctx,c,[[.524,.1],[.925,.1],[.895,.802],[.524,.802]])
      rect(ctx,c.primary,.10,.901,.80,.074)
      break
    case 'rescue_bow_panel':
      rect(ctx,c.secondary)
      rect(ctx,c.primary,0,.49,1,.31)
      rect(ctx,c.frame,.13,.44,.74,.066)
      break
    case 'rescue_bulkhead':
    case 'rescue_aft_door':
      rect(ctx,c.secondary)
      rect(ctx,c.primary,0,.79,1,.16)
      rect(ctx,c.frame,.23,.127,.54,.785)
      rect(ctx,c.roof,.254,.161,.492,.716)
      glass(ctx,c,[[.304,.21],[.696,.21],[.696,.49],[.304,.49]])
      rect(ctx,c.frame,.6,.623,.1,.025)
      break
    case 'rescue_beacon':
      rect(ctx,c.frame)
      rect(ctx,c.accent,.055,.124,.421,.61)
      rect(ctx,c.primary,.524,.124,.421,.61)
      rect(ctx,c.secondary,.096,.17,.809,.077)
      break
  }
}
