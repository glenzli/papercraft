import { HARBOR_CURVE_ROAD, harborBendEdge, harborBendPoint, harborBendUV } from '../core/schema/models/buildings/harborCurveRoad'
import { HARBOR_TILE } from '../core/schema/models/buildings/harborCity'
import { ROAD_TURN_ART_SIZE, roadTurnEdge, roadTurnOutline, roadTurnUV } from '../core/schema/models/buildings/harborRoadTurn'
import { DISTRICT_FINISH } from './cityDistrictColors'
import { line, rect } from './objectPaint'

export function paintHarborBend(ctx: CanvasRenderingContext2D, side: 0 | 1) {
  const { halfLength: length, textureWidth: width } = HARBOR_CURVE_ROAD
  const { roadLeft, roadRight } = HARBOR_TILE
  const point = (world: [number, number]): [number, number] => {
    const [u, v] = harborBendUV(world, side)
    return [u * width, (1 - v) * length]
  }
  ctx.save()
  ctx.scale(1 / width, 1 / length)
  rect(ctx, DISTRICT_FINISH.paving, 0, 0, width, length)
  for (let row = 0; row * 9 < length; row++) {
    const y = row * 9
    rect(ctx, '#b8b7b5', 0, y, width, .22)
    for (let x = (row % 2) * 5; x < width; x += 10) rect(ctx, '#b8b7b5', x, y, .22, 9)
  }
  // Brick bands along the wide sidewalk lead to the adjacent sports hall.
  const right = width - 4
  for (let y = 12; y < length - 8; y += 18) {
    rect(ctx, '#af8781', right - 3.6, y, 3.6, 5)
  }
  const outline = [...harborBendEdge(roadLeft, side), ...harborBendEdge(roadRight, side).reverse()]
  ctx.fillStyle = DISTRICT_FINISH.asphalt
  ctx.beginPath()
  ctx.moveTo(...point(outline[0]))
  outline.slice(1).forEach(vertex => ctx.lineTo(...point(vertex)))
  ctx.closePath()
  ctx.fill()
  for (const offset of [roadLeft + .56, roadRight - .56]) {
    line(ctx, DISTRICT_FINISH.porcelain, .40, harborBendEdge(offset, side).map(point))
  }
  const start = side === 0 ? -length : 0
  for (let z = start + 6; z < start + length - 7; z += 15) {
    const dash = [z, z + 3.5, z + 7].map(distance => point(harborBendPoint(distance, -.9)))
    line(ctx, DISTRICT_FINISH.porcelain, .64, dash)
  }
  ctx.restore()
}

export function paintHarborTurn(ctx: CanvasRenderingContext2D) {
  const { width, depth } = ROAD_TURN_ART_SIZE
  const point = (world: [number,number]): [number,number] => {
    const [u,v] = roadTurnUV(world)
    return [u*width,(1-v)*depth]
  }
  ctx.save()
  ctx.scale(1/width,1/depth)
  rect(ctx,DISTRICT_FINISH.paving,0,0,width,depth)
  for (let y=0;y<depth;y+=8) rect(ctx,'#b8b7b5',0,y,width,.18)
  for (let x=0;x<width;x+=9) rect(ctx,'#b8b7b5',x,0,.18,depth)
  const outline=roadTurnOutline(true).map(point)
  ctx.fillStyle=DISTRICT_FINISH.asphalt
  ctx.beginPath()
  ctx.moveTo(...outline[0])
  outline.slice(1).forEach(p=>ctx.lineTo(...p))
  ctx.closePath()
  ctx.fill()
  for(const offset of [HARBOR_TILE.roadLeft+.58,HARBOR_TILE.roadRight-.58]) {
    line(ctx,DISTRICT_FINISH.porcelain,.40,roadTurnEdge(offset).map(point))
  }
  ctx.setLineDash([6,8])
  ctx.lineDashOffset=-3
  line(ctx,DISTRICT_FINISH.porcelain,.63,roadTurnEdge(-.9).map(point))
  ctx.restore()
}
