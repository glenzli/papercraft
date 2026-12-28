import type { SchemaPart } from '../../papercraftSchema'
import { mappedPanel } from '../transport/physicalParts'

export type GroundPoint = [x: number, z: number]
export type GroundPlot = { width: number; depth: number; outline: GroundPoint[] }
export type GroundTile = { id: string; x: number; z: number; width: number; depth: number; outline: GroundPoint[] }

export const groundRectangle = (width: number, depth: number): GroundPoint[] => [
  [-width/2,-depth/2],[-width/2,depth/2],[width/2,depth/2],[width/2,-depth/2],
]

export function groundTiles(id: string, plot: GroundPlot, across: number, down: number, chamfer = 0): GroundTile[] {
  const width = plot.width/across, depth = plot.depth/down
  return Array.from({length:across*down},(_,index)=>{
    const col=index%across, row=Math.floor(index/across)
    const l=-plot.width/2+col*width, r=-plot.width/2+(col+1)*width
    const b=-plot.depth/2+row*depth, f=-plot.depth/2+(row+1)*depth
    const outline: GroundPoint[] = chamfer && col===0 && row===down-1
      ? [[l,b],[l,f-chamfer],[l+chamfer,f],[r,f],[r,b]]
      : [[l,b],[l,f],[r,f],[r,b]]
    return { id:`${id}-tile-${row+1}-${col+1}`,x:l,z:b,width,depth,outline }
  })
}

/** One flat sheet per numbered tile, joined on the underside along the matching seams. */
export function groundSheets(id: string, patches: GroundTile[]): SchemaPart {
  const faces=patches.map(tile=>{
    const local=tile.outline.map(([x,z]):GroundPoint=>[x-tile.x,z-tile.z])
    const face=mappedPanel(tile.id,tile.id,tile.outline.map(([x,z])=>[x,0,z]),'铺装 / Paving')
    face.uvCoords=local.map(([x,z])=>[x/tile.width,z/tile.depth])
    face.vertices2D=local.map(([x,z])=>[x,-z])
    return face
  })
  return {
    id:`${id}-ground`,name:'编号地台 / Numbered ground tiles',faces,isAccessory:true,
    unfoldRegions:patches.map(tile=>{
      const number=tile.id.split('-').slice(-2).join('.')
      return {id:tile.id,name:`A${number} 地台 / Ground tile`,faces:[{faceId:tile.id}]}
    }),
  }
}
