import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import type { Vertex } from '../transport/paperShapes'
import { boxPart, footprintSolid, mappedPanel } from '../transport/physicalParts'
import { cutPanel, paperDimensions, type CutPoint } from './paperDecorParts'

export const SPIRAL_NAUTILUS_ID = 'spiral-nautilus'
const baseTop = 8
const frontZ = 11
const rearZ = -10
const turns = 1.6 * 2*Math.PI
const start = .45-turns
const samples = Array.from({ length: 49 }, (_, i) => turns*i/48)

function spiralPoint(t: number, width: number, curve = 0): CutPoint {
  const r = 14.25 * Math.exp(.154*t) * (.435+.565*width)
  const theta = start+t-curve*Math.sin(Math.PI*width)
  return [r*Math.cos(theta),r*Math.sin(theta)]
}

const outline = [
  ...samples.map(t => spiralPoint(t,1)),
  ...samples.slice().reverse().map(t => spiralPoint(t,0)),
]
const bounds = [0,1].map(axis => ({
  min: Math.min(...outline.map(p => p[axis])),
  max: Math.max(...outline.map(p => p[axis])),
}))
const midX = (bounds[0].min+bounds[0].max)/2
const shellY = baseTop - bounds[1].min
const shellWidth = bounds[0].max-bounds[0].min
const frontUV = ([x,y]: CutPoint): CutPoint => [
  (x-bounds[0].min)/shellWidth, (y-bounds[1].min)/(bounds[1].max-bounds[1].min),
]
const modelPoint = ([x,y]: CutPoint,z: number): Vertex => [x-midX,y+shellY,z]

const chamberStations = [1.92,2.90,3.83,4.70,5.49,6.25,6.98,7.68,8.36,9.02,9.64,turns]
function chamber(low: number, high: number): CutPoint[] {
  const center = (low+high)/2
  const margin = 1.52 / (14.25*Math.exp(.154*center)*.76)
  const from = low+margin, to = high-margin
  const corners: CutPoint[] = [
    [from+.07,.82],[from+(to-from)*.29,.85],[from+(to-from)*.56,.85],
    [from+(to-from)*.80,.84],[to-.046,.82],[to,.67],[to,.42],
    [to-.06,.22],[from+(to-from)*.59,.19],[from+(to-from)*.30,.19],
    [from+.048,.22],[from,.42],[from,.67],
  ]
  return corners.map(([t,width]) => spiralPoint(t,width,.16))
}

const openings = chamberStations.slice(1).map((t, i) => chamber(chamberStations[i], t))
const front: SchemaPart = {
  id: 'nautilus-front', name: 'A 镂空螺旋面 / Cutwork spiral', isAccessory: true,
  faces: [cutPanel('windows','nautilus-front', outline, openings, point => modelPoint(point,frontZ), frontUV)],
}
const backing: SchemaPart = {
  id: 'nautilus-backing', name: 'B 舱室背板 / Chamber backing', isAccessory: true,
  faces: [cutPanel('bed','nautilus-backing', outline, [], point => modelPoint(point,rearZ), frontUV)],
}

function chamberWall(t: number): CutPoint[] {
  return [.12,.36,.61,.86,.94].map(width => spiralPoint(t,width,.16))
}
const dividerStations = chamberStations.slice(1,-1)
const dividerDepth = (index: number) => 3 + (index%3)*1.5
const rimColors = ['#b6774c','#bf8054','#cb9365','#d7a879','#deb787']
const outerRanges = [[0,11],[11,21],[21,30],[30,39],[39,48]]
const innerRanges = [[20,34],[34,48]]

function stripBetween(
  id: string, name: string, slot: string, run: CutPoint[], depth: number,
  tabs: { index: number; toward: [CutPoint,CutPoint]; front: boolean }[],
): SchemaPart {
  const faces = run.slice(1).map((b, i) => {
    const a = run[i]
    return mappedPanel('wall-' + i,slot,[
      modelPoint(a,rearZ),modelPoint(b,rearZ),modelPoint(b,depth),modelPoint(a,depth),
    ])
  })
  for (const { index, toward, front } of tabs) {
    const a = run[index], b = run[index+1]
    for (const [z, key] of (front ? [[rearZ,'back'],[depth,'front']] : [[rearZ,'back']]) as [number,string][]) {
      faces.push(mappedPanel('glue-' + index + '-' + key,'nautilus-glue', [
        modelPoint(b,z),modelPoint(a,z),modelPoint(toward[0],z),modelPoint(toward[1],z),
      ]))
    }
  }
  return { id,name,faces,isAccessory:true }
}

function rim([first,last]: number[], index: number, inside = false): SchemaPart {
  const range = samples.slice(first,last+1)
  const lip = inside ? 0 : 1
  const foot = inside ? .085 : .935
  const id = (inside ? 'I' : 'O') + (index+1)
  const mounting = [Math.floor((range.length-1)*.27),Math.floor((range.length-1)*.65)]
  return stripBetween('nautilus-rim-' + id, id + ' 螺旋围带 / Spiral band',
    inside ? 'nautilus-inner' : 'nautilus-rim-' + index, range.map(t => spiralPoint(t,lip)), frontZ,
    mounting.map(i => ({ index:i, toward:[spiralPoint(range[i],foot),spiralPoint(range[i+1],foot)], front:true })))
}

function divider(t: number, index: number): SchemaPart {
  const run = chamberWall(t)
  const footT = t+.074
  return stripBetween('nautilus-divider-' + (index+1), 'S' + (index+1) + ' 弧形舱隔 / Curved septum',
    'nautilus-septum', run, dividerDepth(index),
    [{ index:1, toward:[spiralPoint(footT,.36,.16),spiralPoint(footT,.61,.16)], front:false }])
}

const rest = modelPoint(spiralPoint(-Math.PI/2-start,.70),rearZ)
const support = boxPart('nautilus-stand', 'D 背面支脚 / Rear support',
  rest[0]-8,rest[0]+8,baseTop,rest[1]+7,-21,rearZ,'nautilus-stand')
const half = shellWidth/2+5
const plinth = footprintSolid('nautilus-base','C 折边展台 / Beveled plinth',[
  [-half,-22],[-half+8,-30],[half-8,-30],[half,-22],
  [half,17],[half-8,25],[-half+8,25],[-half,17],
], 0,baseTop,'nautilus-stand')
const deck = plinth.faces.find(face => face.id === 'top')!
deck.slotName = 'nautilus-deck'
deck.uvCoords = deck.vertices3D.map(([x, , z]) => [(x+half)/(2*half),(z+30)/55])

const sections = [
  ...outerRanges.map((range,i) => rim(range,i)),
  ...innerRanges.map((range,i) => rim(range,i,true)),
]
const parts = [plinth, support, backing, front, ...sections, ...dividerStations.map(divider)]

function artPoint(point: CutPoint): CutPoint {
  const [u,v] = frontUV(point)
  return [1-u,1-v]
}
export const NAUTILUS_ART = {
  front: outline.map(artPoint),
  openings: openings.map(window => window.map(artPoint)),
  septa: dividerStations.map(t => chamberWall(t).map(artPoint)),
  outerRims: outerRanges.map(([first,last],i) => ({
    color: rimColors[i], points: samples.slice(first,last+1).map(t => artPoint(spiralPoint(t,.98))),
  })),
  innerRims: innerRanges.map(([first,last]) => samples.slice(first,last+1).map(t => artPoint(spiralPoint(t,.045)))),
  deckSupport: [(rest[0]-8+half)/(2*half),35/55,16/(2*half),11/55] as [number,number,number,number],
}

export const spiralNautilus: PapercraftModelSchema = {
  version:'2.0', id:SPIRAL_NAUTILUS_ID, name:'纸雕鹦鹉螺', nameEn:'Layered nautilus cutaway',
  category:'object', difficulty:'hard', recommendedAge:'14+', estimatedTime:'100–135 分钟',
  description:'十一扇镂空舱窗沿螺旋展开，十道弧形纸舱隔与内外围带撑起前后两层。',
  descriptionEn:'Eleven openings follow a cut-paper spiral. Ten curved septa and inner and outer bands hold the two layers apart.',
  dimensions:paperDimensions(parts), parts,
  assemblySteps:[
    { text:'先裁掉 A 螺旋面的十一扇内窗，再裁最内侧的螺旋缝和外缘。保留窗与窗之间的窄纸筋。B 背板沿实线单独裁。',
      textEn:'Cut the eleven interior windows of A first, then the inner spiral slit and outside outline. Keep the narrow bridges between windows. Cut backing B separately.' },
    { text:'从螺心向外摆好 O1–O5，沿 B 外缘的同色弧线逐段粘后侧脚。I1、I2 贴到 B 内缘的浅色弧线。先粘一端，再逐段压折围带，使纸沿螺旋转弯。',
      textEn:'Arrange O1–O5 from the small end outward and glue their rear feet to the matching colored arcs on B. Place I1 and I2 along its pale inner arcs. Start at one end and score each segment as the bands turn.' },
    { text:'按 B 上的虚线，由内至外安装 S1–S10。每道舱隔只有一只后胶脚，顶部向 A 伸出，按折线形成弧形。',
      textEn:'Fit S1–S10 from the center outward along the dashed guides on B. Each septum uses one rear glue foot. Score the curve and leave the forward edge free.' },
    { text:'将 A 的镂空面与 B 外缘对齐，贴到各围带的前胶脚。先等宽端定位胶干，再固定螺心，保留约 21 mm 的前后间距。',
      textEn:'Align cutwork A with the outline of B and glue it to the front band feet. Let the wide end set before securing the center. Keep about 21 mm between the two layers.' },
    { text:'围合 C 底座，将 D 支脚先贴在底座定位框内，再把 B 的低处贴到支脚正面。装配时让宽开口朝右上，避免压到纸窗。',
      textEn:'Close plinth C and glue support D to its guide. Fit the lower part of backing B against the support front. Keep the wide opening up and to the right without pressing on the windows.' },
  ],
}
