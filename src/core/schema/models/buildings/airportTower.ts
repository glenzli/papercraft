import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { ringSolid } from '../objects/solids'
import type { Vertex } from '../transport/paperShapes'
import { footprintSolid, mappedPanel } from '../transport/physicalParts'

export const AIRPORT_TOWER_ID = 'airport-control-tower'
const apronTop = 6
const shaftTop = 81.5
const cabTop = 111
const roofTop = 117
const shaftBase: CutPoint = [-11, -8]
const cabCenter: CutPoint = [-7.5, -9.5]
const antennaCenter: CutPoint = [cabCenter[0], cabCenter[1] - 4]
const corners: CutPoint[] = [[-11,10],[11,10],[16,5],[16,-5],[11,-10],[-11,-10],[-16,-5],[-16,5]]
const apron: CutPoint[] = [[-44,-29],[-37,-36],[37,-36],[44,-29],[44,29],[37,36],[-37,36],[-44,29]]

function octagon(center: CutPoint, scale: number): CutPoint[] {
  return corners.map(([x,z]) => [center[0] + x*scale, center[1] + z*scale])
}

type ModuleLevel = [height: number, scale: number, center: CutPoint]

function towerModule(id: string, name: string, levels: ModuleLevel[], bands: string[],
  bottom: string, top: string, sections: { name: string; bands: number[] }[]): SchemaPart {
  const rings = levels.map(([y,scale,center]) => octagon(center,scale).map(([x,z]): Vertex => [x,y,z]))
  const body = ringSolid(id,name,rings,{ start:bottom, end:top, bands })
  return {
    ...body,
    unfoldRegions: [
      { id:'base', name:name + ' · 底盖 / Bottom', faces:[{ faceId:'start' }] },
      ...sections.map((section,index) => ({
        id:'wrap-' + index,
        name:section.name,
        faces:body.faces
          .filter(face => section.bands.some(band => face.id.startsWith(`band-${band}-`)))
          .map(face => ({ faceId:face.id })),
      })),
      { id:'cap', name:name + ' · 顶盖 / Cap', faces:[{ faceId:'end' }] },
    ],
  }
}

function topUV(x: number, z: number, center: CutPoint, halfWidth: number, halfDepth: number): CutPoint {
  return [.5 + (x-center[0])/(2*halfWidth), .5 - (z-center[1])/(2*halfDepth)]
}

function topArtworkPoint(x: number, z: number, center: CutPoint, halfWidth: number, halfDepth: number): CutPoint {
  const [u,v] = topUV(x,z,center,halfWidth,halfDepth)
  return [u,1-v]
}

const base = footprintSolid('tower-apron','A 机坪底座 / Apron display base',apron,0,apronTop,'tower-apron-edge')
const apronDeck = base.faces.find(face => face.id === 'top')!
apronDeck.slotName = 'tower-apron'
apronDeck.uvCoords = apronDeck.vertices3D.map(([x,,z]) => topUV(x,z,[0,0],44,36))

const shaft = towerModule('tower-shaft','B 锥形塔身 / Tapered shaft',[
  [apronTop,1,shaftBase],[shaftTop,.78,cabCenter],
], ['tower-concrete'],'tower-contact','tower-contact',[
  { name:'B 塔身围带 / Shaft wrap', bands:[0] },
])
shaft.faces.find(face => face.id === 'band-0-0')!.slotName = 'tower-entry'
shaft.faces.find(face => face.id === 'band-0-4')!.slotName = 'tower-service'

const cab = towerModule('tower-cab','C 管制室 / Control cab',[
  [shaftTop,.78,cabCenter],[91,1.44,cabCenter],[cabTop,1.63,cabCenter],
], ['tower-cantilever','tower-glazing'],'tower-contact','tower-contact',[
  { name:'C1 外挑托盘 / Cantilever soffit', bands:[0] },
  { name:'C2 斜窗带 / Sloping glazing belt', bands:[1] },
])

const roof = towerModule('tower-roof','D 悬挑屋檐 / Projecting roof',[
  [cabTop,1.77,cabCenter],[roofTop,1.64,cabCenter],
], ['tower-fascia'],'tower-contact','tower-roof',[
  { name:'D 檐口围带 / Roof fascia', bands:[0] },
])
const roofCap = roof.faces.find(face => face.id === 'end')!
roofCap.uvCoords = roofCap.vertices3D.map(([x,,z]) => topUV(x,z,cabCenter,16*1.64,10*1.64))

const antennaOutline: CutPoint[] = [[-10,0],[10,0],[6.5,7.8],[11,10.6],[10,13],[-5.5,11],[-8,8]]
const antennaOpening: CutPoint[] = [[-6.2,2.6],[6.2,2.6],[3.4,7.6],[-3.7,7.1]]
const antennaPoint = ([x,y]: CutPoint, depth = 0): Vertex => [antennaCenter[0]+x, roofTop+y, antennaCenter[1]+depth]
const antenna: SchemaPart = {
  id:'tower-antenna', name:'E 镂空天线 / Cutout antenna',
  faces:[
    cutPanel('frame','tower-antenna',antennaOutline,[antennaOpening],p=>antennaPoint(p),
      ([x,y])=>[(x+10)/21,y/13]),
    mappedPanel('foot','tower-contact',[
      antennaPoint([10,0]), antennaPoint([-10,0]), antennaPoint([-10,0],3.5), antennaPoint([10,0],3.5),
    ]),
  ],
}

const parts = [base,shaft,cab,roof,antenna]
export const TOWER_ART = {
  shaftFoot: octagon(shaftBase,1).map(([x,z]) => topArtworkPoint(x,z,[0,0],44,36)),
  antennaFoot: [
    topArtworkPoint(antennaCenter[0]-10,antennaCenter[1],cabCenter,16*1.64,10*1.64),
    topArtworkPoint(antennaCenter[0]+10,antennaCenter[1]+3.5,cabCenter,16*1.64,10*1.64),
  ],
}

export const airportTower: PapercraftModelSchema = {
  version:'2.0', id:AIRPORT_TOWER_ID, name:'机场管制塔台', nameEn:'Airport control tower',
  category:'building', difficulty:'medium', recommendedAge:'12+', estimatedTime:'55–80 分钟',
  description:'锥形塔身托起外挑的管制室，深蓝斜窗、双层檐口和镂空天线立在有滑行线的机坪上。',
  descriptionEn:'A tapered tower carries a cantilevered cab, sloping blue glazing, a layered eave and a cutout antenna above a marked apron.',
  dimensions:paperDimensions(parts), parts,
  assemblySteps:[
    { text:'先折好 A 机坪底座。把 B 塔身围带沿八角压折后合拢，装上顶盖与底盖，再把塔身贴在机坪定位线内，入口朝滑行线。',
      textEn:'Fold apron base A. Score and close the eight-sided shaft B, then add both caps. Glue the shaft inside the apron guide with its door toward the taxi line.' },
    { text:'分别合拢 C1 托盘和 C2 窗带，窗带较宽的一边朝上。按接缝号合好两带和盖板，再把托盘的窄底与塔身顶盖齐边粘牢。',
      textEn:'Close soffit C1 and glazing C2 separately, with the wider window edge up. Join the bands and caps by their seam numbers, then align the narrow soffit foot with the shaft cap.' },
    { text:'合上 D 屋顶的檐口围带和两块盖板，居中贴在窗带上。沿屋顶四周留出均匀的檐口。',
      textEn:'Close fascia D with its two caps and centre the roof over the glazing. Leave an even overhang on all sides.' },
    { text:'先从内侧裁出 E 天线的孔，再裁外轮廓。沿底部折线折起天线，胶脚贴进屋顶虚线框。',
      textEn:'Cut the opening in antenna E before cutting its outline. Fold the antenna upright and glue its foot inside the dashed roof guide.' },
  ],
}
