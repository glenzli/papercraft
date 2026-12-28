import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { paperDimensions } from '../objects/paperDecorParts'
import { CITY_RAIL, straightEnds, trackEndCuts, trackKey, trackRails } from '../transport/expanded/cityRail'
import { CITY_SCALE_FACTOR, districtEdition } from '../transport/expanded/cityScale'
import { foldedStrip } from '../transport/expanded/paperTrack'
import { mappedPanel } from '../transport/physicalParts'
import { CITY_TRANSIT, cityBusStop, cityElevatedStation, cityFootbridge, cityRailViaduct, finishedBox } from './cityTransit'
import { districtBookshop, districtPocketPark } from './stationDistrict'

export const DISTRICT_DECK = {
  length:CITY_TRANSIT.moduleLength*CITY_SCALE_FACTOR,
  centers:CITY_TRANSIT.trackCenters.map(x=>x*CITY_SCALE_FACTOR),
  stationPlan:'city-district-station-plan',
  viaductPlan:'city-district-viaduct-plan',
} as const

export const DISTRICT_STREET = {
  id:'city-inset-track-street',plan:'city-inset-street-plan',bedPlan:'city-inset-foundation-plan',
  length:CITY_RAIL.straightLength,
  halfWidth:CITY_TRANSIT.streetHalfWidth*CITY_SCALE_FACTOR,
  roadLeft:-22*CITY_SCALE_FACTOR,roadRight:19*CITY_SCALE_FACTOR,
  curbHeight:CITY_TRANSIT.roadSurfaceY*CITY_SCALE_FACTOR,
  asphalt:CITY_RAIL.bedHeight+CITY_RAIL.railHeight,
  tramX:-13.5,
  medianHalfWidth:3.35,
} as const

const street=DISTRICT_STREET
export const TRAM_TERMINALS = {
  north: 'city-tram-street-north-terminal', south: 'city-tram-street-south-terminal', apron: 22,
} as const
export const METRO_TRAM = {
  length:176, straight:'city-jihai-tram-avenue', north:'city-jihai-tram-north', south:'city-jihai-tram-south',
  junction:'city-jihai-tram-crossing', lanes:'jihai-inset-plan', bed:'jihai-inset-bed',
  junctionLanes:'jihai-inset-crossing-plan', junctionBed:'jihai-inset-crossing-bed',
} as const
type TerminalEnd = 'north' | 'south'
type MetroTrack = 'avenue' | 'junction'

function streetTop(face: SchemaPart['faces'][number], length: number) {
  face.uvCoords=face.vertices3D.map(([x,,z])=>[.5+x/(2*street.halfWidth),.5+z/length])
}

function streetBand(id: string, name: string, left: number, right: number, base: number, top: number, length: number, slot: string) {
  const piece=finishedBox(id,name,[left,right,base,top,-length/2,length/2],{walls:'city-concrete',top:slot})
  streetTop(piece.faces.find(face=>face.id==='top')!,length)
  return piece
}

function curbs(prefix: string, base: number, length: number, slot: string) {
  return [streetBand(`${prefix}-west`,'S1 左侧人行道 / West pavement',-street.halfWidth,street.roadLeft,base,street.curbHeight,length,slot),
    streetBand(`${prefix}-east`,'S2 右侧人行道 / East pavement',street.roadRight,street.halfWidth,base,street.curbHeight,length,slot)]
}

/** The raised tongue reaches the asphalt slit, while the low tongue enters an exposed track bed. */
function insetTransition(): SchemaPart {
  const x=street.tramX,y=street.asphalt,bed=CITY_RAIL.bedHeight,z=-street.length/2
  const d=CITY_RAIL.keyInset,w=CITY_RAIL.keyWidth/2,drop=CITY_RAIL.keyDepth
  const section:[number,number][]=[[-d,bed-drop],[-d,bed],[0,bed],[0,y],[d,y],[d,y-drop]]
  return {id:'city-inset-transition-key',name:'T 高低接头 / Stepped join key',isAccessory:true,
    faces:section.slice(0,-1).map(([p,h],i)=>{
      const [q,k]=section[i+1]
      return mappedPanel(`fold-${i}`,'city-track-key',[[x-w,h,z+p],[x-w,k,z+q],[x+w,k,z+q],[x+w,h,z+p]])
    }),
  }
}

function insetStreet(terminal?: TerminalEnd, metro?: MetroTrack): PapercraftModelSchema {
  const {halfWidth,asphalt,roadLeft,roadRight,tramX,medianHalfWidth}=street
  const junction=metro==='junction'
  const length=junction ? 2*halfWidth : metro ? METRO_TRAM.length : street.length
  const plan=junction ? METRO_TRAM.junctionLanes : metro ? METRO_TRAM.lanes : street.plan
  const bedSlot=junction ? METRO_TRAM.junctionBed : metro ? METRO_TRAM.bed : street.bedPlan
  const y=CITY_RAIL.bedHeight
  const outer=(CITY_RAIL.centers+CITY_RAIL.headWidth)/2
  const frame=straightEnds(length,tramX)
  if (terminal === 'north') frame[0].z += TRAM_TERMINALS.apron
  if (terminal === 'south') frame[1].z -= TRAM_TERMINALS.apron
  const [rear, front] = frame.map(point => point.z)
  function asphaltCover(id:string,name:string,x0:number,x1:number,foot:number,z0=rear,z1=front) {
    const part=foldedStrip(id,name,z0,z1,
      [[x0+foot,y],[x0,y],[x0,asphalt],[x1,asphalt],[x1,y],[x1-foot,y]],
      ['city-concrete','city-concrete',plan,'city-concrete','city-concrete'])
    streetTop(part.faces[2],length)
    return part
  }
  const median=asphaltCover('inset-median','C 槽间路面 / Inset center paving',tramX-medianHalfWidth,tramX+medianHalfWidth,1.6)
  const cuts=trackEndCuts(frame,asphalt)
  median.faces[2].cuts3D=terminal === 'north' ? cuts.slice(1) : terminal === 'south' ? cuts.slice(0, 1) : cuts
  const bed=foldedStrip('inset-street-bed','A 连续路基 / Street foundation',-length/2,length/2,
    [[-halfWidth,0],[-halfWidth,y],[halfWidth,y],[halfWidth,0]],['city-concrete',bedSlot,'city-concrete'])
  streetTop(bed.faces[1],length)
  const parts=[
    {...bed,isAccessory:false},
    asphaltCover('inset-left-lane','B1 西侧路面 / West asphalt',roadLeft,tramX-outer,2.4),
    asphaltCover('inset-right-lane','B2 混行车道 / Shared roadway',tramX+outer,roadRight,2.4),
    median,
  ]
  if (junction) {
    for (const [i,[x0,x1]] of [[-halfWidth,roadLeft],[roadRight,halfWidth]].entries()) {
      parts.push(asphaltCover(`inset-arm-${i}`,`S${i+1} 横街支臂 / Cross-street arm`,x0,x1,4,-roadRight,-roadLeft))
      for (const [end,[z0,z1]] of [[-halfWidth,-roadRight],[-roadLeft,halfWidth]].entries()) {
        const corner=finishedBox(`inset-corner-${i}-${end}`,`P${i+1}-${end+1} 街角 / Corner curb`,
          [x0,x1,y,street.curbHeight,z0,z1],{walls:'city-concrete',top:plan})
        streetTop(corner.faces.find(face=>face.id==='top')!,length)
        parts.push(corner)
      }
    }
  } else parts.push(...curbs('inset-sidewalk',y,length,plan))
  parts.push(...trackRails('inset-street-rail',frame,y))
  if (terminal) {
    const z0 = terminal === 'north' ? -length / 2 : front
    const z1 = terminal === 'north' ? rear : length / 2
    const stop = terminal === 'north' ? rear - 5 : front
    parts.push(
      asphaltCover('tram-terminal-apron','D 终点路面 / Terminal apron',roadLeft,roadRight,4,z0,z1),
      finishedBox('tram-terminal-buffer','E 电车止挡 / Tram buffer',
        [tramX-10,tramX+10,asphalt,asphalt+7,stop,stop+5],{ walls:'city-terminal-stop', top:'city-metal' }),
      finishedBox('tram-terminal-sign','F 终到站牌 / Terminus sign',
        [-45,-39,street.curbHeight,25,stop-2.5,stop+2.5],{ walls:'city-terminal-sign', top:'city-metal' }),
    )
    if (metro && terminal==='north') parts.push(trackKey('inset-street-key','J 街轨插扣 / Street join key',frame[1],asphalt))
  } else {
    parts.push(trackKey('inset-street-key','J 街轨插扣 / Street join key',frame[1],asphalt))
    if (!metro) parts.push(insetTransition())
  }
  if (terminal) return {
    version:'2.0', id:metro ? METRO_TRAM[terminal] : TRAM_TERMINALS[terminal], category:'building', difficulty:'medium', recommendedAge:'12+',
    name:`${metro ? '霁海街道' : '云桥街道'} · 电车${terminal==='north'?'北':'南'}终到站`,
    nameEn:`${metro ? 'Jihai street' : 'Yunqiao street'} · ${terminal==='north'?'North':'South'} tram terminus`,
    dimensions:paperDimensions(parts), parts, estimatedTime:'50–70 分钟',
    description:'电车抵达实际止挡后折返，旁边的汽车道继续通向路口。开口端接混行嵌轨街。',
    descriptionEn:'A real buffer ends the tram line while street traffic continues alongside. Connect the open end to an inset street.',
    assemblySteps:[
      { text:'照嵌轨街做 A 路基、两侧沥青、人行道和槽中路面。两根轨头齐平，另一端接续嵌轨直段。',
        textEn:'Assemble the foundation, pavements, flangeways and both rails as on an inset street. The open end meets a matching inset tile.' },
      { text:'把 D 补在较短的轨端，E 止挡贴在轨头末端，F 站牌贴在同侧人行道。两条人行道、车道入口与标准路板对齐。',
        textEn:'Close the shorter end with apron D. Fit buffer E against the rail tips and sign F on the matching sidewalk. Align both curbs and the road with the adjoining tile.' },
      ...(metro && terminal==='north' ? [{ text:'把 J 的两翼向下折，分别插入终到站开口端和下一段嵌轨街的小槽。',
        textEn:'Fold both tongues of J down and insert them into the slots of the open end and the adjoining inset segment.' }] : []),
    ],
  }
  if (metro) return {
    version:'2.0', id:junction ? METRO_TRAM.junction : METRO_TRAM.straight,
    category:'building', difficulty:'medium', recommendedAge:'12+',
    name:junction?'霁海街道 · 电车十字路口':'霁海街道 · 混行电车大道',
    nameEn:junction?'Jihai streets · Tram crossing':'Jihai streets · Mixed-traffic tram boulevard',
    dimensions:paperDimensions(parts), parts, estimatedTime:'50–70 分钟',
    description:junction?'电车轨穿过十字路口，两侧横街继续通车。':'176 毫米混行直段，轨头和路面齐平。',
    descriptionEn:junction?'Continuous tram rails across a four-way road junction.':'A 176 mm mixed-traffic street with railheads flush with the asphalt.',
    assemblySteps:[
      {text:'把 A 的两边向下折直角，R 折成纸轨后贴入道床标记。C 放在槽内，B1、B2 贴到槽外。保持两道轮缘槽开放。',
        textEn:'Fold the foundation edges and mount rails R along the guides. Place the center paving C and road covers B outside the open flangeways.'},
      {text:junction?'S1、S2 接出横街，四个 P 补齐街角。用插扣 J 接同系列电车街，两边轮缘槽对齐。'
          :'贴好两边人行道，再用插扣 J 接电车直段、车站或十字路口。',
        textEn:junction?'Fit both cross-street arms and all four raised corners. Join the tram approach with J and align both flangeways.'
          :'Fit both sidewalks and join avenues, terminals or crossings with key J.'},
    ],
  }
  return {version:'2.0',id:street.id,name:'云桥街道 · 嵌轨直段',nameEn:'Yunqiao street · Inset track',
    category:'building',difficulty:'medium',recommendedAge:'12+',estimatedTime:'50–70 分钟',parts,dimensions:paperDimensions(parts),
    description:'约 1:100 的混行街道。左股嵌轨与沥青齐平，右侧是车道，外侧人行道略高。可接普通直轨或重复拼成有轨电车街。',
    descriptionEn:'A mixed-traffic street at 1:100. Its inset track sits flush with the asphalt, with a lane beside it and raised sidewalks. Join ordinary straight rail or repeat for a tram street.',
    assemblySteps:[
      {text:'按 100% 原尺寸打印。把 A 的两边向下折直角，闭合两侧人行道。折好两条 R 纸轨，把两侧贴脚粘进 A 的轨位框。',
        textEn:'Print at 100%. Fold A’s aprons down square and close both sidewalks. Fold both R rails and glue their feet into the track guides on A.'},
      {text:'打开 C 两端的小切槽。向下折两侧立边，把两只短贴脚向内收，再把 C 放到两轨中间。每侧保留 2.15 毫米的轮缘槽。',
        textEn:'Open the slots at the ends of C. Fold its walls down and tuck both short feet inward. Set C between the rails, leaving a 2.15 mm flangeway on each side.'},
      {text:'B1、B2 跟 C 一样折下立边、内收贴脚，再贴在轨外。沥青与轨头同高，离桌面 5.8 毫米。S1、S2 接到路基两边，路沿略高。',
        textEn:'Fold down the walls of B1 and B2 and tuck their feet in as for C. Glue them outside the rails with asphalt and crowns 5.8 mm above the table. Fit S1 and S2 for slightly raised curbs.'},
      {text:'两段街轨用 J 插扣。接普通地面直轨时用 T，把高端插入街轨的槽、低端插入直轨道床的槽；两种轨头本来就同高。',
        textEn:'Use J between inset streets. For a ground-level straight use stepped key T, with its high tongue in the street and its low tongue in the exposed bed. The rail heads are already level.'},
    ],
  }
}

export const districtInsetStreet=insetStreet()
export const districtNorthTramTerminal = insetStreet('north')
export const districtSouthTramTerminal = insetStreet('south')
export const metroTramAvenue = insetStreet(undefined,'avenue')
export const metroTramCrossing = insetStreet(undefined,'junction')
export const metroTramNorth = insetStreet('north','avenue')
export const metroTramSouth = insetStreet('south','avenue')

function districtBusRoad(): PapercraftModelSchema {
  const model=districtEdition(cityBusStop,'约 1:100 的 108.8 毫米宽路板，沥青与嵌轨街齐平，路沿接天桥和街区铺装。',
    'A 108.8 mm street at 1:100, with asphalt level with the inset tram street and matching sidewalks for the footbridge and buildings.')
  const l=DISTRICT_DECK.length
  const parts=[streetBand('city-road-tile','A 路面 / Roadway',street.roadLeft,street.roadRight,0,street.asphalt,l,'city-road-plan'),
    ...curbs('city-stop-curb',0,l,'city-road-plan'),...model.parts.slice(1)]
  const [, ...subsequent]=model.assemblySteps ?? []
  return {...model,parts,dimensions:paperDimensions(parts),assemblySteps:[
    {text:'分别闭合 A 路面和 S1、S2 人行道，端面齐整后贴合。人行道比沥青高一点。裁开 B 的三处窗，再剪外缘和压折上下胶脚。',
      textEn:'Close road box A and sidewalks S1 and S2, square the ends and join them. Let the curbs stand above the asphalt. Cut the three openings in B before cutting the outline and scoring its feet.'},
    ...subsequent,
  ]}
}

function elevatedEdition(source: PapercraftModelSchema, station: boolean): PapercraftModelSchema {
  const model=districtEdition(source,
    station?'约 1:100 的双线车站，四条立体纸轨与拼城高架同高。也可在任一股道接入单线直段或弯段。':'约 1:100 的双线高架，每跨 230.4 毫米。四条立体纸轨和插扣槽对齐拼城版云桥站。',
    station?'A 1:100 twin-track station with four folded rails at the district viaduct height. Either lane also accepts a single straight or curve.':'A repeatable 230.4 mm twin-track viaduct at 1:100. Its four folded rails and end slots match the district station.')
  const deck = model.parts[0].faces.find(face=>face.id==='top')!
  deck.slotName=station ? DISTRICT_DECK.stationPlan : DISTRICT_DECK.viaductPlan
  const frames = DISTRICT_DECK.centers.map(x=>straightEnds(DISTRICT_DECK.length,x))
  const top = CITY_RAIL.deckHeight
  deck.cuts3D=frames.flatMap(ends=>trackEndCuts(ends,top))
  const rails=frames.flatMap((ends,i)=>trackRails(`city-district-line-${i+1}-rail`,ends,top).map((part,j)=>({
    ...part,name:`R${i+1}-${j+1} 折叠纸轨 / Folded rail`,
  })))
  const keys=frames.map((ends,i)=>trackKey(`city-district-key-${i+1}`,`J${i+1} 双舌插扣 / Join key`,ends[1],top))
  const parts=[...model.parts,...rails,...keys]
  const original = model.assemblySteps ?? []
  const steps=original.slice(0,-1)
  if (steps.length) {
    steps[0]=station ? {
      text:'闭合 B 站厅并压平顶板。先裁开 A 两端的四处小切槽，再闭合 A。把 A 底部 B 框贴在站厅顶板上，站台朝上。',
      textEn:'Close B and flatten its roof. Open the four end slots in A before closing the deck, then glue its B mark to the concourse roof with the platforms facing up.',
    } : {
      text:'先裁开 A 两端的四处小切槽。闭合 A 梁箱，轨枕朝上，P1、P2 框朝下，两个端面压成直角。',
      textEn:'Open the four end slots in A before closing the girder. Face the sleepers up and the P1 and P2 marks down. Square both end faces.',
    }
  }
  return {...model,parts,dimensions:paperDimensions(parts),estimatedTime:station?'100–145 分钟':'55–80 分钟',assemblySteps:[
    ...steps,
    {text:'把四条 R 的贴脚按道床上的虚线粘牢。R1 组和 R2 组各为一股道，四根轨头都与梁端齐平。',textEn:'Glue the feet of both R1 strips and both R2 strips in the printed guides. The four rail heads end flush with the deck.'},
    {text:'所有图纸按 100% 打印。两段端面对齐后，将 J 的两舌分别插进接缝两侧的小槽。双线接两枚 J；单线轨段抬高后接其中一股，只用一枚。',textEn:'Print all sheets at 100%. Butt the deck ends and insert the two tongues of J into the slots on either side. Use two keys for a twin-track join or one for a raised single-track branch.'},
  ]}
}

export const districtElevatedStation=elevatedEdition(cityElevatedStation,true)
export const districtRailViaduct=elevatedEdition(cityRailViaduct,false)

export const LARGE_CITY_BUILDINGS = [districtElevatedStation,districtRailViaduct,districtBusRoad(),districtInsetStreet,districtNorthTramTerminal,districtSouthTramTerminal,
  metroTramAvenue,metroTramCrossing,metroTramNorth,metroTramSouth,
  districtEdition(cityFootbridge,'约 1:100。两座电梯落在 108.8 毫米拼城路板之外，桥梁跨过两条车道。','A 1:100 footbridge with both lifts outside the district’s 108.8 mm street tile.'),
  districtEdition(districtBookshop,'约 1:100。转角书店的路沿和公交路板等高，可沿同一人行道布置。','A 1:100 corner bookshop with pavement at the same height as the district bus stop.'),
  districtEdition(districtPocketPark,'约 1:100。口袋公园沿用拼城路面的铺装高度，可在书店旁拼成休憩街角。','A 1:100 pocket park with matching district pavement height, ready to place beside the bookshop.'),
]
