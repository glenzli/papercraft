import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../../papercraftSchema'
import { paperDimensions } from '../../objects/paperDecorParts'
import type { Vertex } from '../paperShapes'
import { boxPart, mappedPanel } from '../physicalParts'
import { foldedStrip } from './paperTrack'

export const CITY_RAIL = {
  streetScale: 100,
  centers: 14.4,
  headWidth: 3.4,
  railHeight: 2.8,
  footWidth: 2.5,
  bedWidth: 32,
  bedHeight: 3,
  deckHeight: 65.6,
  straightLength: 144,
  curveRadius: 900,
  curveAngle: Math.PI / 15,
  curveBays: 6,
  keyInset: 5,
  keyWidth: 4.6,
  slitWidth: 5.2,
  keyDepth: 2.2,
} as const

const rail = CITY_RAIL
type Point = [x: number, z: number]
export interface TrackFrame { x: number; z: number; angle: number }

export function railPoint(frame: TrackFrame, x: number, y: number, z = 0): Vertex {
  const c = Math.cos(frame.angle), s = Math.sin(frame.angle)
  return [frame.x + x*c + z*s, y, frame.z - x*s + z*c]
}

export function curveFrame(angle: number): TrackFrame {
  return {x:rail.curveRadius*(1-Math.cos(angle)),z:rail.curveRadius*Math.sin(angle),angle}
}

export const CURVE_FRAMES = Array.from({length:rail.curveBays+1},(_,i)=>curveFrame(rail.curveAngle*(i/rail.curveBays-.5)))

export function straightEnds(length: number, x = 0): [TrackFrame, TrackFrame] {
  return [{x,z:-length/2,angle:0},{x,z:length/2,angle:0}]
}

export function trackEndCuts(frames: readonly TrackFrame[], y: number): NonNullable<SchemaFace['cuts3D']> {
  return [-1,1].map((direction,index)=>{
    const frame = index===0 ? frames[0] : frames[frames.length-1]
    const z = -direction*rail.keyInset
    return [railPoint(frame,-rail.slitWidth/2,y,z),railPoint(frame,rail.slitWidth/2,y,z)]
  })
}

export function railProfile(y: number): [number,number][] {
  const h=rail.headWidth/2, foot=rail.footWidth, top=y+rail.railHeight
  return [[-h-foot,y],[-h,y],[-h,top],[h,top],[h,y],[h+foot,y]]
}

const railSlots = ['district-rail-foot','district-rail-web','district-rail-head','district-rail-web','district-rail-foot']

/** The same crown, web and foot profile is used through every straight and mitered joint. */
export function trackRails(prefix: string, frames: readonly TrackFrame[], y: number): SchemaPart[] {
  return frames.slice(0,-1).flatMap((rear,index)=>{
    const front=frames[index+1]
    return [-1,1].map((side,lane)=>{
      const center=side*rail.centers/2
      const number=lane+1
      const code=frames.length===2 ? `R${number}` : `R${number}-${index+1}`
      const profile=railProfile(y)
      const id=frames.length===2 ? `${prefix}-${number}` : `${prefix}-${number}-${index+1}`
      return {id,name:`${code} 折叠纸轨 / Folded rail`,isAccessory:true,
        faces:profile.slice(0,-1).map(([x0,y0],band)=>{
          const [x1,y1]=profile[band+1]
          const f=mappedPanel(`band-${band}`,railSlots[band],[
            railPoint(rear,center+x0,y0),railPoint(front,center+x0,y0),
            railPoint(front,center+x1,y1),railPoint(rear,center+x1,y1),
          ])
          f.uvCoords=[[0,0],[1,0],[1,1],[0,1]]
          return f
        }),
      }
    })
  })
}

/** A lift-out saddle. The two fold-down tongues use one end slit each. */
export function trackKey(id: string, name: string, frame: TrackFrame, y: number): SchemaPart {
  const w=rail.keyWidth/2, d=rail.keyInset, low=y-rail.keyDepth
  const point=(x:number, y:number, z:number)=>railPoint(frame,x,y,z)
  return {id,name,isAccessory:true,faces:[
    mappedPanel('top','city-track-key',[point(-w,y,-d),point(-w,y,d),point(w,y,d),point(w,y,-d)]),
    mappedPanel('rear','city-track-key',[point(-w,low,-d),point(-w,y,-d),point(w,y,-d),point(w,low,-d)]),
    mappedPanel('front','city-track-key',[point(w,low,d),point(w,y,d),point(-w,y,d),point(-w,low,d)]),
  ]}
}

export const CITY_TRACK = {
  straightId:'city-rail-straight',curveId:'city-rail-curve',pierId:'city-rail-riser',
  straightPlan:'city-rail-straight-plan',curvePlan:'city-rail-curve-plan',
} as const

function trackFoot(id: string, frame: TrackFrame): SchemaPart {
  const y=rail.bedHeight
  const part=foldedStrip(id,'P 折叠横撑 / Folded sleeper support',-9,9,[[-13,0],[-13,y],[13,y],[13,0]],
    ['district-display-track-edge','city-track-support','district-display-track-edge'])
  for (const face of part.faces) face.vertices3D=face.vertices3D.map(([x,y,z])=>railPoint(frame,x,y,z))
  return part
}

export function curveBedOutline(): Point[] {
  const edge=(side:number,frames:readonly TrackFrame[])=>frames.map(frame=>{
    const [x,,z]=railPoint(frame,side*rail.bedWidth/2,rail.bedHeight)
    return [x,z] as Point
  })
  return [...edge(-1,CURVE_FRAMES), ...edge(1,[...CURVE_FRAMES].reverse())]
}

function trackModel(curved: boolean): PapercraftModelSchema {
  const id = curved ? CITY_TRACK.curveId : CITY_TRACK.straightId
  const frames = curved ? CURVE_FRAMES : straightEnds(rail.straightLength)
  const y = rail.bedHeight
  const w = rail.bedWidth/2
  const deck = curved ? (()=>{
    const outline = curveBedOutline()
    const px = outline.map(([x])=>x), pz = outline.map(([,z])=>z)
    const x0=Math.min(...px), z0=Math.min(...pz), dx=Math.max(...px)-x0, dz=Math.max(...pz)-z0
    const top = mappedPanel('top',CITY_TRACK.curvePlan,outline.map(([x,z])=>[x,y,z]))
    top.uvCoords=top.vertices3D.map(([x,,z])=>[(x-x0)/dx,(z-z0)/dz])
    return {id:`${id}-bed`,name:'A 弧形道床 / Curved sleeper bed',faces:[top]}
  })() : foldedStrip(`${id}-bed`,'A 直线道床 / Straight sleeper bed',-rail.straightLength/2,rail.straightLength/2,
    [[-w,0],[-w,y],[w,y],[w,0]],['district-display-track-edge',CITY_TRACK.straightPlan,'district-display-track-edge'])
  const surface = deck.faces.find(f=>f.slotName===(curved ? CITY_TRACK.curvePlan : CITY_TRACK.straightPlan))!
  const front=frames.at(-1)!
  surface.cuts3D=trackEndCuts(frames,y)
  if (!curved) surface.uvCoords=surface.vertices3D.map(([x,,z])=>[.5+x/rail.bedWidth,.5+z/rail.straightLength])
  const feet=curved ? [-.083,0,.083].map((angle,i)=>trackFoot(`${id}-support-${i+1}`,curveFrame(angle))) : []
  const parts=[{...deck,isAccessory:false}, ...trackRails(`${id}-rail`,frames,y), ...feet,
    trackKey(`${id}-key`,'J 双舌插扣 / Removable join key',front,y)]
  return {
    version:'2.0',id,category:'building',difficulty:curved ? 'medium':'easy',recommendedAge:'12+',
    name:curved ? '云桥纸轨 · 弯段' : '云桥纸轨 · 直段',
    nameEn:curved ? 'Yunqiao paper track · Curve' : 'Yunqiao paper track · Straight',
    description:curved?'约 1:100 拼城轨道。12° 缓弯，两端有插扣槽。任选一端接入，可左转也可右转。':'约 1:100 拼城轨道。每段 144 毫米，折叠轨头与插扣槽对齐云桥电车、弯轨和高架。',
    descriptionEn:curved?'A 12° curve for the 1:100 district, with a key slot at each end. Connect either end to turn left or right.':'A 144 mm straight for the 1:100 district, with folded heads and keyed ends that match the curve and the elevated line.',
    dimensions:paperDimensions(parts),parts,estimatedTime:curved ? '45–65 分钟':'20–35 分钟',
    assemblySteps:[
      curved ? {text:'按 100% 原尺寸打印。打开 A 两头的小切槽。把三个 P 横撑沿折线压成倒 U，平面贴到 A 底部，分别托住中点和靠近两端的位置。',textEn:'Print at 100%. Open the two end slots in bed A. Fold the three P supports into upside-down U shapes and glue their tops under the middle and near both ends of A.'}
      : {text:'按 100% 原尺寸打印。打开 A 两端的小切槽，把两侧裙边向下折直角，使道床摆平。',textEn:'Print at 100%. Open the two narrow end slots in bed A. Fold both aprons down square so the bed rests flat.'},
      {text:curved?'按图上 R1、R2 与小段 1–6 放置两排纸轨。先压四条折线，再把底脚贴进道床虚线框，斜切端面依序接齐。':'给 R1、R2 各四条长折线压痕，折出轨头、立边和贴脚。两只贴脚对齐道床虚线框，轨头贯通道床两端。',
        textEn:curved?'Sort the rail feet into sides R1 and R2 and bays 1–6. Score each strip four times, glue the feet in the printed guides and butt the mitered ends in sequence.':'Score four long folds on each rail. Form the crown, webs and feet, then glue the feet in the dashed guides with the heads running to both ends.'},
      {text:'把两段端面靠紧。J 两舌下折，分别插进两侧的切槽，纸面桥搭在接缝上。提起 J 就能拆段。接拼城版云桥站或高架时，在轨段下放同系列抬高桥墩。',
        textEn:'Butt the two module ends. Fold the J tongues down and insert one in each slot so the saddle straddles the seam. Lift J out to disconnect. Use the matching risers for the elevated station or viaduct.'},
    ],
  }
}

export const cityStraightTrack=trackModel(false)
export const cityCurvedTrack=trackModel(true)

const riser=boxPart('city-riser-body','P 拼城轨道桥墩 / Modular track riser',
  -21,21,0,rail.deckHeight-rail.bedHeight,-14,14,'city-track-riser')
riser.faces[1].slotName='city-track-support'
export const cityTrackRiser: PapercraftModelSchema={
  version:'2.0',id:CITY_TRACK.pierId,category:'building',difficulty:'easy',recommendedAge:'10+',estimatedTime:'15–25 分钟',
  name:'云桥纸轨 · 抬高桥墩',nameEn:'Yunqiao paper track · Riser',dimensions:paperDimensions([riser]),parts:[riser],
  description:'把单线直段或弯段抬到拼城版车站与高架的高度。每个桥墩按需重复打印。',
  descriptionEn:'Raises a straight or curved single-track module to the district station and viaduct. Print more copies as needed.',
  assemblySteps:[
    {text:'闭合 P 桥墩为方盒，使顶底两面平整。直段下用两座，弯段底部的三个横撑下各用一座。',textEn:'Close P into a square box with flat top and bottom. Use two under a straight, or one under each of the three cross supports on a curve.'},
    {text:'把道床端面与拼城版车站或高架的其中一股轨道对齐，再插入 J。桥墩可独立移走。',textEn:'Align the track end with either track on the district station or viaduct, then fit key J. The risers can stay loose.'},
  ],
}

export const CITY_RAIL_TERMINAL = { id: 'city-rail-terminal', length: 72, stopZ: 24, plan: 'city-rail-terminal-bed' } as const

function terminalParts() {
  const { length, stopZ, plan } = CITY_RAIL_TERMINAL
  const w = rail.bedWidth / 2, y = rail.bedHeight
  const frames: TrackFrame[] = [{ x: 0, z: -length / 2, angle: 0 }, { x: 0, z: stopZ, angle: 0 }]
  const bed = foldedStrip('rail-terminal-bed', 'A 终到道床 / Terminal bed', -length / 2, length / 2,
    [[-w, 0], [-w, y], [w, y], [w, 0]], ['city-concrete', plan, 'city-concrete'])
  bed.faces[1].uvCoords = bed.faces[1].vertices3D.map(([x, , z]) => [.5 + x / (2 * w), .5 + z / length])
  bed.faces[1].cuts3D = trackEndCuts(frames, y).slice(0, 1)
  const stop = boxPart('rail-terminal-stop', 'B 止挡与检修踏面 / Buffer stop',
    -12, 12, y, y + 10, stopZ, stopZ + 7, 'city-terminal-stop')
  const key = trackKey('rail-terminal-key', 'J 接驳插扣 / Join key', frames[0], y)
  key.faces = key.faces.map(face => ({ ...face, vertices3D: face.vertices3D.map(([x, y, z]) => [x, y, z + rail.keyInset]) }))
  return [bed, ...trackRails('rail-terminal-rail', frames, y), stop, key]
}

const terminal = terminalParts()
export const cityRailTerminal: PapercraftModelSchema = {
  version: '2.0', id: CITY_RAIL_TERMINAL.id, category: 'building', difficulty: 'easy', recommendedAge: '11+',
  name: '云桥纸轨 · 终点止挡', nameEn: 'Yunqiao paper track · Terminus',
  dimensions: paperDimensions(terminal), parts: terminal, estimatedTime: '20–30 分钟',
  description: '两根折叠纸轨抵住端部止挡。入口接同规格纸轨，可抬高作高架终点。',
  descriptionEn: 'A folded paper buffer stop for a ground-level or raised line. Both crowns align with the standard Yunqiao track.',
  assemblySteps: [
    { text: '裁开 A 入口处的小槽，沿折线折下两侧裙边。把两根 R 折成纸轨，贴进虚线框。',
      textEn: 'Open the slot at the entrance of A. Fold down the aprons and glue the two folded rails in the guides.' },
    { text: '折好 B，红白标记朝来车方向。让 B 的前壁齐贴两根轨头末端，把它粘到道床上。抬高使用时在 A 下垫两座同规格桥墩。',
      textEn: 'Fold B with the painted stop facing the incoming track. Fit its front wall against both crowns. Use two standard risers beneath A for a raised terminus.' },
  ],
}

export const CITY_SINGLE_RAIL_BRIDGE = {
  id: 'city-single-rail-bridge', length: 176, pierOffset: 75, deckHeight: rail.deckHeight - rail.bedHeight,
} as const
const streetBridgeHeight = CITY_SINGLE_RAIL_BRIDGE.deckHeight - 12
const streetBridgeParts = [
  boxPart('single-rail-girder','A 单线支梁 / Single-track girder',-16,16,streetBridgeHeight,CITY_SINGLE_RAIL_BRIDGE.deckHeight,
    -CITY_SINGLE_RAIL_BRIDGE.length/2,CITY_SINGLE_RAIL_BRIDGE.length/2,'city-girder'),
  ...[-CITY_SINGLE_RAIL_BRIDGE.pierOffset,CITY_SINGLE_RAIL_BRIDGE.pierOffset].map((z,i)=>
    boxPart(`single-rail-pier-${i}`,`B${i+1} 跨街桥墩 / Street bridge pier`,
      -7-i*9,7-i*9,0,streetBridgeHeight,z-7,z+7,'city-track-riser')),
]
export const citySingleRailBridge: PapercraftModelSchema = {
  version:'2.0', id:CITY_SINGLE_RAIL_BRIDGE.id, category:'building', difficulty:'medium', recommendedAge:'11+',
  name:'云桥纸轨 · 单线跨街支梁', nameEn:'Yunqiao paper track · Single-track street span',
  description:'桥墩落在道路两侧，连续箱梁托住跨街接缝。梁顶同现有单线桥墩，沥青面到梁底高 44.8 毫米。',
  descriptionEn:'A continuous box girder supports the seam over a street. Its top matches the standard single-track risers with 50.6 mm underneath.',
  dimensions:paperDimensions(streetBridgeParts),parts:streetBridgeParts,estimatedTime:'35–50 分钟',
  assemblySteps:[
    {text:'闭合 A 箱梁和两座 B 桥墩。两墩距梁端各 13 毫米。B1 在梁中线上，B2 向车站一侧的左边移 9 毫米，让开侧街。',
      textEn:'Close girder A and both piers. Place each 13 mm from its end. Centre B1 on the girder and shift B2 9 mm to the left toward the station side to clear the adjoining street.' },
    {text:'桥墩在路板两侧，梁顶托住两段单线纸轨的接缝。它与标准抬高墩同高。',
      textEn:'Place one pier on each side of the road and use the girder to support the rail joint at standard riser height.' },
  ],
}

export const CITY_SLIM_RISER_ID = 'city-rail-slim-riser'
const slimRiserParts = [
  boxPart('city-slim-riser-post','A 窄桥柱 / Narrow pier',-7,7,0,53,-13,13,'city-track-riser'),
  boxPart('city-slim-riser-cap','B 桥帽 / Bearing cap',-16,16,53,rail.deckHeight-rail.bedHeight,-15,15,'city-girder'),
]
export const citySlimRiser: PapercraftModelSchema = {
  version:'2.0', id:CITY_SLIM_RISER_ID, category:'building', difficulty:'easy', recommendedAge:'11+',
  name:'云桥纸轨 · 临街窄墩', nameEn:'Yunqiao paper track · Narrow street pier',
  description:'14 毫米窄柱留出地台一侧的空间，32 毫米承台同标准抬高墩等高。',
  descriptionEn:'A 14 mm post leaves room beside city plots. Its 32 mm cap meets the standard raised rail height.',
  dimensions:paperDimensions(slimRiserParts), parts:slimRiserParts, estimatedTime:'15–25 分钟',
  assemblySteps:[
    {text:'闭合柱 A 和桥帽 B，居中粘合，短边朝街边。让上面平贴单线轨段的底面。',
      textEn:'Close post A and cap B and glue them centrally. Face the narrow dimension toward the roadside and seat the rail bed flat on top.'},
  ],
}

export const CITY_CANTILEVER_RISER_ID = 'city-rail-cantilever-riser'
const cantileverParts = [
  boxPart('city-cantilever-post','A 路外桥柱 / Offset pier',-39,-25,0,streetBridgeHeight,-11,11,'city-track-riser'),
  boxPart('city-cantilever-cap','B 悬臂承梁 / Cantilever cap',-40,16,streetBridgeHeight,
    CITY_SINGLE_RAIL_BRIDGE.deckHeight,-16,16,'city-girder'),
]
export const cityCantileverRiser: PapercraftModelSchema = {
  version:'2.0', id:CITY_CANTILEVER_RISER_ID, category:'building', difficulty:'medium', recommendedAge:'12+',
  name:'云桥纸轨 · 路侧悬臂墩', nameEn:'Yunqiao paper track · Roadside cantilever',
  description:'桥柱留在街道外，宽箱梁把纸轨托到人行道上方，梁下保持连续通行。',
  descriptionEn:'The pier sits off the street while a wide box cap carries the paper rails above the sidewalk.',
  dimensions:paperDimensions(cantileverParts), parts:cantileverParts, estimatedTime:'25–35 分钟',
  assemblySteps:[
    {text:'闭合 A、B，把柱顶贴在承梁偏向空地的一端，梁端比柱外边多出 1 毫米。另一端托住人行道上方纸轨。',
      textEn:'Close A and B. Attach the post near the landward end with 1 mm of cap beyond its outside edge. The other end carries the track above the sidewalk.'},
  ],
}
