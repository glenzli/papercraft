import { HARBOR_TILE, METRO_ROAD } from '../core/schema/models/buildings/harborCity'
import { HARBOR_CURVE_ROAD } from '../core/schema/models/buildings/harborCurveRoad'
import { HARBOR_ROAD_TURN } from '../core/schema/models/buildings/harborRoadTurn'
import { DISTRICT_FINISH as stonework, DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'
import { paintHarborBend, paintHarborTurn } from './harborCurveRoadArtwork'
import { mountingBox, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'

const { streetHalfWidth: half, roadLeft, roadRight, quayEdge } = HARBOR_TILE

function pavers(ctx: CanvasRenderingContext2D, rows = 16, columns = 4) {
  rect(ctx, stonework.paving)
  for (let i = 0; i < rows; i++) {
    const y = i / rows
    rect(ctx, '#b7b6b5', 0, y, 1, .0018)
    for (let j = 0; j < columns; j++) {
      rect(ctx, '#b7b6b5', (j + (i % 2) * .5) / columns, y, .0024, 1 / rows)
    }
  }
}

function junction(ctx: CanvasRenderingContext2D) {
  const size = 2 * half
  const draw = (ink: string, x0: number, x1: number, z0: number, z1: number) =>
    rect(ctx, ink, (x0 + half) / size, (half - z1) / size, (x1 - x0) / size, (z1 - z0) / size)
  const marks = '#f0f1ed'
  rect(ctx, stonework.asphalt)
  for (const [inner, outer] of [[-46, -38], [39, 47]]) {
    for (let x = roadLeft + 5; x < roadRight - 3; x += 5.7) draw(marks, x, x + 2.85, inner, outer)
    for (let z = -roadRight + 4; z < -roadLeft - 3; z += 5.7) draw(marks, inner, outer, z, z + 2.85)
  }
  for (const [x0, x1] of [[-half, roadLeft], [roadRight, half]]) {
    for (const [z0, z1] of [[-half, -roadRight], [-roadLeft, half]]) draw(stonework.paving, x0, x1, z0, z1)
  }
  for (const x of [roadLeft + .5, roadRight - .5]) {
    draw(marks, x - .19, x + .19, -half, -roadRight)
    draw(marks, x - .19, x + .19, -roadLeft, half)
  }
  for (const z of [-roadRight + .5, -roadLeft - .5]) {
    draw(marks, -half, roadLeft, z - .19, z + .19)
    draw(marks, roadRight, half, z - .19, z + .19)
  }
}

function plotGuide(ctx: CanvasRenderingContext2D, c: Colors, width: number, depth: number, x0: number, x1: number, z0: number, z1: number) {
  mountingBox(ctx, c.frame, .5 + x0 / width, .5 - z1 / depth, (x1 - x0) / width, (z1 - z0) / depth)
}

function verticalBays(ctx: CanvasRenderingContext2D, c: Colors, rows: number, columns: number) {
  rect(ctx, c.primary)
  rect(ctx, c.roof, .07, .035, .86, .915)
  for (let row = 0; row < rows; row++) {
    const y = .06 + row * .865 / rows
    for (let i = 0; i < columns; i++) {
      const x = .088 + i * .835 / columns
      const width = .803 / columns
      rect(ctx, c.frame, x, y, width, .64 / rows)
      rect(ctx, [c.window, '#606d82', '#787483'][(row + i * 2) % 3], x + .009, y + .009, width - .018, .51 / rows)
      rect(ctx, '#bbbdc5', x + .011, y + .01, width - .023, .006)
    }
    rect(ctx, c.secondary, .065, y + .72 / rows, .87, .008)
  }
  for (const x of [.06, .93]) rect(ctx, c.secondary, x, 0, .015, 1)
  rect(ctx, c.frame, 0, .985, 1, .015)
}

function publicFront(ctx: CanvasRenderingContext2D, c: Colors, isLibrary: boolean, sign: boolean) {
  rect(ctx, c.primary)
  if (isLibrary) {
    rect(ctx, c.accent, 0, .28, 1, .036)
    rect(ctx, c.frame, .045, .412, .91, .52)
  } else {
    rect(ctx, c.frame, .045, .247, .91, .646)
  }
  const y = isLibrary ? .45 : .306
  for (let i = 0; i < 9; i++) {
    const x = .06 + i * .099
    rect(ctx, i % 3 === 2 ? '#6a758a' : c.window, x, y, .09, isLibrary ? .448 : .552)
    rect(ctx, '#9fa5b3', x + .006, y + .017, .076, .012)
    rect(ctx, c.roof, x, .694, .09, .013)
    if (i !== 4) for (let l = 0; l < 4; l++) {
      rect(ctx, l % 2 ? '#a88c66' : '#c2ac86', x + .01 + l * .016, .754, .011, .046 + (l % 3) * .015)
    }
  }
  rect(ctx, c.secondary, .444, .721, .112, .211)
  rect(ctx, c.window, .454, .73, .043, .201)
  rect(ctx, c.window, .503, .73, .043, .201)
  rect(ctx, c.secondary, 0, .945, 1, .055)
  if (sign) surfaceLabel(ctx, isLibrary ? '潮 汐 图 书 馆' : 'TIDE HOUSE', {
    color: c.frame, x: .5, y: isLibrary ? .366 : .149, height: isLibrary ? .068 : .105,
    width: .68, aspect: isLibrary ? 88 / 47 : 84 / 22,
  })
}

const paint: Painter = (slot, ctx, c) => {
  const width = 2 * half
  switch (slot) {
    case HARBOR_ROAD_TURN.slot:
      paintHarborTurn(ctx)
      break
    case HARBOR_CURVE_ROAD.planSlots[0]:
      paintHarborBend(ctx, 0)
      break
    case HARBOR_CURVE_ROAD.planSlots[1]:
      paintHarborBend(ctx, 1)
      break
    case 'harbor-road-lanes':
    case 'harbor-road-crossing':
    case METRO_ROAD.avenue.slot:
    case METRO_ROAD.approach.slot:
    case 'harbor-road-avenue': {
      const crossing = slot === 'harbor-road-crossing'
      const avenue = slot === 'harbor-road-avenue'
      const metro = Object.values(METRO_ROAD).find(road=>road.slot===slot)
      const depth = metro?.length ?? (crossing ? HARBOR_TILE.connectorLength : avenue ? HARBOR_TILE.avenueLength : HARBOR_TILE.length)
      rect(ctx, stonework.asphalt)
      for (const x of [.005, .988]) rect(ctx, '#eeedef', x, 0, .006, 1)
      for (let z = 6; z < depth - 7; z += 15) {
        if (!crossing || Math.abs(z - depth / 2) > 13) rect(ctx, '#ebe9e9',
          (-1.2 - roadLeft) / (roadRight - roadLeft), z / depth, .012, 7 / depth)
      }
      if (crossing) for (let i = 1; i < 12; i++) rect(ctx, '#e8ebea', i / 12, .452, .04, .096)
      if (avenue) {
        for (const y of [.25, .50, .75]) rect(ctx, '#d6e1e0', .80, y, .17, .004)
        rect(ctx, '#d6e1e0', .80, .25, .007, .50)
      }
      break
    }
    case 'harbor-closure-pavers':
      pavers(ctx, 9, 4)
      rect(ctx, '#b2b6c1', .06, .08, .88, .022)
      rect(ctx, '#b2b6c1', .06, .90, .88, .022)
      break
    case 'harbor-junction-plan':
      junction(ctx)
      break
    case 'harbor-corner-pavers':
      pavers(ctx, 4, 3)
      rect(ctx, stonework.amber, .22, .22, .56, .56)
      for (let i = 0; i < 5; i++) rect(ctx, '#ead0a8', .26, .29 + i * .092, .48, .02)
      break
    case 'harbor-pavers':
      pavers(ctx, 18, 2)
      break
    case 'harbor-office-plot':
      pavers(ctx, 11, 10)
      plotGuide(ctx, c, width, HARBOR_TILE.towerDepth, -42, 42, -35, 29)
      break
    case 'harbor-library-plot': {
      pavers(ctx, 18, 10)
      plotGuide(ctx, c, width, HARBOR_TILE.hallDepth, -44, 44, -43, 34)
      plotGuide(ctx, c, width, HARBOR_TILE.hallDepth, -20, 20, 34, 48)
      for (const x of [-33, 33]) plotGuide(ctx, c, width, HARBOR_TILE.hallDepth, x - 9, x + 9, 53, 59)
      break
    }
    case 'harbor-podium-roof':
      pavers(ctx, 10, 12)
      plotGuide(ctx, c, 84, 64, -32, 25, -27, 21)
      break
    case 'harbor-tower-roof':
      pavers(ctx, 7, 7)
      plotGuide(ctx, c, 57, 48, -21.5, 16.5, -20, 12)
      break
    case 'harbor-tower':
      verticalBays(ctx, c, 8, 5)
      break
    case 'harbor-crown':
      verticalBays(ctx, c, 2, 4)
      break
    case 'harbor-podium':
    case 'harbor-podium-door':
      publicFront(ctx, c, false, slot.endsWith('-door'))
      break
    case 'harbor-library-front':
    case 'harbor-library-back':
      publicFront(ctx, c, true, slot.endsWith('-front'))
      break
    case 'harbor-library-side':
      verticalBays(ctx, c, 2, 8)
      break
    case 'harbor-standing-seam':
    case 'harbor-terracotta-seam': {
      const terracotta = slot === 'harbor-terracotta-seam'
      rect(ctx, terracotta ? c.accent : c.roof)
      for (let i = 1; i < 19; i++) {
        rect(ctx, terracotta ? '#85493f' : '#7d879b', i / 19, 0, .007, 1)
        rect(ctx, terracotta ? '#cf8f7e' : '#cbd0dc', i / 19 + .007, 0, .003, 1)
      }
      break
    }
    case 'harbor-quay-pavers':
      pavers(ctx, 18, 5)
      rect(ctx, '#efeeec', .911, 0, .089, 1)
      for (const z of [-40, 40]) {
        plotGuide(ctx, c, quayEdge + half, HARBOR_TILE.length, -23 + (half - quayEdge) / 2, -17 + (half - quayEdge) / 2, z - 10, z + 10)
      }
      break
    case 'harbor-quay-wall':
      rect(ctx, '#aeb3bf')
      rect(ctx, c.secondary, 0, .035, 1, .24)
      for (let i = 0; i < 18; i++) rect(ctx, '#8790a0', i / 18, .3, .003, .7)
      break
    case 'harbor-shade-plot':
      pavers(ctx, 15, 12)
      rect(ctx, '#eeedf0', .17, .2, .62, .57)
      for (const x of [-12, 12]) for (const z of [-24, 8]) {
        plotGuide(ctx, c, width, HARBOR_TILE.parkDepth, x - 2.5, x + 2.5, z - 2.5, z + 2.5)
      }
      for (const z of [-25, 18]) plotGuide(ctx, c, width, HARBOR_TILE.parkDepth, 38, 48, z - 15, z + 15)
      plotGuide(ctx, c, width, HARBOR_TILE.parkDepth, -24, 24, 26, 33)
      break
    case 'harbor-shade-roof':
      rect(ctx, '#e5e8f0')
      for (const x of [.025, .965]) rect(ctx, '#7e8da6', x, 0, .013, 1)
      for (const y of [.035, .955]) rect(ctx, '#8e98ad', 0, y, 1, .014)
      break
    case 'harbor-shade-column':
      rect(ctx, '#506381')
      rect(ctx, '#8c98ac', .25, 0, .13, 1)
      break
    case 'harbor-shade-planter':
      rect(ctx, '#b8bcc7')
      rect(ctx, '#697587', 0, 0, 1, .13)
      break
    case 'harbor-garden-planting':
      rect(ctx, '#b9c5b5')
      for (let i = 0; i < 14; i++) {
        const x = .047 + (i * 11 % 85) / 100
        const y = .056 + (i * 33 % 81) / 100
        rect(ctx, i % 3 ? '#789488' : '#97aa8f', x, y, .07, .12)
        rect(ctx, '#ccdbbd', x + .017, y, .011, .12)
      }
      break
    case 'harbor-terrace-plot':
      pavers(ctx, 17, 10)
      rect(ctx, '#eeedf0', .768, 0, .15, 1)
      plotGuide(ctx, c, width, HARBOR_TILE.parkDepth, -35, 28, -34, 34)
      for (const z of [-44, 44]) plotGuide(ctx, c, width, HARBOR_TILE.parkDepth, -38, 24, z - 6, z + 6)
      break
    case 'harbor-terrace-end':
    case 'harbor-terrace-riser':
      rect(ctx, '#9ba9c0')
      rect(ctx, '#dce2ed', 0, .06, 1, .1)
      break
    case 'harbor-terrace-tread':
      rect(ctx, '#baaba2')
      for (let i = 1; i < 7; i++) rect(ctx, '#8d817c', 0, i / 7, 1, .014)
      break
    case 'harbor-water-edge':
    case 'harbor-water':
      rect(ctx, '#7595ba')
      if (slot === 'harbor-water-edge') break
      rect(ctx, '#9db4d1', 0, 0, .087, 1)
      for (let i = 0; i < 18; i++) {
        const y = .035 + i / 19
        const x = .10 + ((i * 193) % 71) / 100
        rect(ctx, i % 3 ? '#a8bed9' : '#c8d8eb', x, y, Math.min(.12 + .02 * (i % 4), .98 - x), .0036)
        if (i % 2) rect(ctx, '#85a6c9', .39, y + .025, .15, .0036)
      }
      mountingBox(ctx, c.frame, .004, .5 - 25 / HARBOR_TILE.length, 15 / (HARBOR_TILE.waterEdge - quayEdge), 50 / HARBOR_TILE.length)
      break
    case 'harbor-slat':
      rect(ctx, stonework.timber)
      for (let i = 1; i < 7; i++) rect(ctx, '#76655d', 0, i / 7, 1, .012)
      break
    case 'harbor-trim':
      rect(ctx, c.frame)
      break
    default:
      rect(ctx, c.primary)
  }
}

export const HARBOR_CITY_ARTWORK = {
  [`${METRO_ROAD.avenue.id}-consist`]: { colors: DISTRICT_INFRASTRUCTURE, paint },
  [`${METRO_ROAD.approach.id}-consist`]: { colors: DISTRICT_INFRASTRUCTURE, paint },
  [`${HARBOR_ROAD_TURN.id}-consist`]: { colors: DISTRICT_INFRASTRUCTURE, paint },
  [`${HARBOR_CURVE_ROAD.id}-consist`]: { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-road-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-road-link-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-avenue-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-curb-closure-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-junction-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-office-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-library-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-quay-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-canopy-square-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
  'city-harbor-terrace-garden-consist': { colors: DISTRICT_INFRASTRUCTURE, paint },
}
