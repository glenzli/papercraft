import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../papercraftSchema'
import { mappedPanel, boxPart, singleTransport } from './physicalParts'
import { loftFaces, panel, type Vertex } from './paperShapes'

export const JET_RADIUS=14,JET_ROOT=14*Math.cos(Math.PI/12),JET_BELLY=30-JET_ROOT,JET_ROOF=30+JET_ROOT
export const JET_LAYOUT = {
  barrel: { rear: -86, front: 86 },
  noseTip: 126,
  tailTip: -120,
  tailplane: { rear: -78, front: -56 },
  fin: { rear: -80, front: -56 },
  wing: { rear: -20, front: 40 },
  stand: { rear: -12, front: 12 },
} as const
const mainWingHalfSpan = 104
// Keep the wing plane through the existing engine pylon pads when its tip moves outward.
const dihedralSlope = 4.5 / (98 - JET_ROOT)
export const jetWingHeight=(x:number)=>27+(Math.abs(x)-JET_ROOT)*dihedralSlope
const barrelLength = JET_LAYOUT.barrel.front - JET_LAYOUT.barrel.rear
const noseLength = JET_LAYOUT.noseTip - JET_LAYOUT.barrel.front
const ring=(z:number,radius=JET_RADIUS,centreY=30):Vertex[]=>Array.from({length:12},(_,i)=>{const a=Math.PI/12+i*Math.PI/6;return [radius*Math.cos(a),centreY+radius*Math.sin(a),z]})
const rear=ring(JET_LAYOUT.barrel.rear),front=ring(JET_LAYOUT.barrel.front),bodyFaces:SchemaFace[]=[]
for (let i=0;i<12;i++) {
  const j = (i+1)%12
  const vertices = [rear[i],rear[j],front[j],front[i]]
  const left = i>=3&&i<=7
  const slot = i===2 ? 'roof' : i===8 ? 'belly' : left ? 'left' : 'right'
  const half = JET_RADIUS * Math.sin(Math.PI/12)
  const uv = vertices.map(([x,y,z]): [number,number] => {
    const along = (z-JET_LAYOUT.barrel.rear)/barrelLength
    if (slot==='roof'||slot==='belly') return [.5+(slot==='roof'?x:-x)/(2*half),along]
    return [left?1-along:along,(y-16)/28]
  })
  bodyFaces.push(panel(`body-${i}`,'jet_fuselage_'+slot,vertices,uv))
  bodyFaces.push(mappedPanel(`tail-${i}`,'jet_tail',[rear[j],rear[i],[0,33,JET_LAYOUT.tailTip]]))
}

const noseZ = (offset: number) => JET_LAYOUT.barrel.front+offset
const noseRings = [front, ring(noseZ(12),13.4,29.25), ring(noseZ(24),11.8,28.5), ring(noseZ(33),9.2,27.4)]
bodyFaces.push(...loftFaces(noseRings, (vertices, side, band) => {
  // Unwrap the entire nose from a seam on the underside so the cockpit crosses the folds.
  const start = (side + 3) % 12
  const uv = vertices.map(([, , z], corner): [number, number] => [
    1 - (start + (corner === 1 || corner === 2 ? 1 : 0)) / 12,
    (z - JET_LAYOUT.barrel.front) / noseLength,
  ])
  return panel(`nose-${band}-${side}`, 'jet_nose', vertices, uv, '弧形机头 / Rounded nose')
}))

// Pair twelve barrel facets into a six-edged cap so each front seam remains wide enough to cut.
const lastRing = noseRings[noseRings.length - 1]
const radomeRing = ring(JET_LAYOUT.noseTip, 5.1, 26.65)
const radome: Vertex[] = []
for (let side = 1; side < 12; side += 2) {
  const after = (side + 1) % 12
  const end = (side + 2) % 12
  const startUV = (side + 3) % 12
  const atRear = (point: Vertex, step: number): [Vertex, [number, number]] => [point, [1 - (startUV + step) / 12, 33 / noseLength]]
  const atTip = (point: Vertex, step: number): [Vertex, [number, number]] => [point, [1 - (startUV + step) / 12, 1]]
  const first = atRear(lastRing[side], 0)
  const middle = atRear(lastRing[after], 1)
  const last = atRear(lastRing[end], 2)
  const tipStart = atTip(radomeRing[side], 0)
  const tipEnd = atTip(radomeRing[end], 2)
  radome.push(radomeRing[side])
  const pieces = [[first, middle, tipStart], [middle, last, tipEnd], [middle, tipEnd, tipStart]]
  pieces.forEach((piece, index) => {
    bodyFaces.push(panel(`nose-tip-${side}-${index}`, 'jet_nose', piece.map(([vertex]) => vertex), piece.map(([, uv]) => uv)))
  })
}
bodyFaces.push(mappedPanel('nose-cap', 'jet_radome', radome))

const fuselageRegions = [
  { id: 'body', name: '机身 / Fuselage' },
  { id: 'nose', name: '弧形机头 / Rounded nose' },
  { id: 'tail', name: '机尾 / Tail' },
].map(region => ({
  ...region,
  faces: bodyFaces.filter(face => face.id.startsWith(`${region.id}-`)).map(face => ({ faceId: face.id })),
}))

function wing(sign:number,tail=false):SchemaPart {
  const span = tail?43:mainWingHalfSpan
  const {front:rf,rear:rr} = tail?JET_LAYOUT.tailplane:JET_LAYOUT.wing
  const tf=tail?-79:-8,tr=tail?-93:-35,ty=tail?29:jetWingHeight(span)
  let v:Vertex[]=[[sign*JET_ROOT,27,rf],[sign*span,ty,tf],[sign*span,ty,tr],[sign*JET_ROOT,27,rr]]
  if(sign<0)v=v.reverse()
  const mount:Vertex[]=[[sign*JET_ROOT,27,rr],[sign*JET_ROOT,27,rf],[sign*JET_ROOT,33,rf],[sign*JET_ROOT,33,rr]]
  const faces=[mappedPanel('sheet',tail?'jet_tailplane':sign<0?'jet_wing_left':'jet_wing_right',v),mappedPanel('mount','air_mount',sign>0?mount.reverse():mount)]
  if(!tail){const tip:Vertex[]=[[sign*span,ty,tr],[sign*span,ty,tf],[sign*span,ty+12,tf-3],[sign*span,ty+12,tr-3]];faces.push(mappedPanel('winglet','jet_winglet',sign<0?tip.reverse():tip))}
  return {id:`jet-${sign<0?'left':'right'}-${tail?'tailplane':'wing'}`,name:`${sign<0?'左':'右'}${tail?'平尾':'主翼'} / ${sign<0?'Left':'Right'} ${tail?'tailplane':'wing'}`,isAccessory:true,faces}
}
function engine(sign:number):SchemaPart {
  const r=8/Math.cos(Math.PI/8),cx=sign*40
  const contour=(z:number):Vertex[]=>Array.from({length:8},(_,i)=>{const a=Math.PI/8+i*Math.PI/4;return [cx+r*Math.cos(a),15+r*Math.sin(a),z]})
  const a=contour(4),b=contour(36),faces=[mappedPanel('exhaust','jet_exhaust',[...a].reverse()),mappedPanel('intake','jet_intake',b)]
  for(let i=0;i<8;i++){const j=(i+1)%8;const vertices=[a[i],a[j],b[j],b[i]];faces.push(panel(`pod-${i}`,'jet_engine',vertices,[[0,0],[1,0],[1,1],[0,1]]))}
  return {id:`jet-${sign<0?'left':'right'}-engine`,name:`${sign<0?'左':'右'}发动机 / ${sign<0?'Left':'Right'} engine`,faces}
}
function pylon(sign:number):SchemaPart {
  const x0=sign*40-2.5,x1=sign*40+2.5,z0=10,z1=22,b=23,t0=jetWingHeight(x0),t1=jetWingHeight(x1)
  const faces=[
    mappedPanel('bottom','air_mount',[[x0,b,z0],[x1,b,z0],[x1,b,z1],[x0,b,z1]]),
    mappedPanel('top','air_mount',[[x0,t0,z1],[x1,t1,z1],[x1,t1,z0],[x0,t0,z0]]),
    mappedPanel('left','jet_pylon',[[x0,b,z0],[x0,b,z1],[x0,t0,z1],[x0,t0,z0]]),
    mappedPanel('right','jet_pylon',[[x1,b,z1],[x1,b,z0],[x1,t1,z0],[x1,t1,z1]]),
    mappedPanel('front','jet_pylon',[[x0,b,z1],[x1,b,z1],[x1,t1,z1],[x0,t0,z1]]),
    mappedPanel('back','jet_pylon',[[x1,b,z0],[x0,b,z0],[x0,t0,z0],[x1,t1,z0]])
  ]
  return {id:`jet-${sign<0?'left':'right'}-pylon`,name:'发动机吊架 / Engine pylon',faces}
}
const standBase=boxPart('jet-stand-base','展示底座 / Stand base',-35,35,0,5,-35,35,'stand')
const top=standBase.faces.find(f=>f.id==='top')!.vertices3D
standBase.faces[1]=panel('top','stand_top',top,top.map(([x,,z])=>[1-(x+35)/70,(35-z)/70]))
export const jetAirlinerSchema:PapercraftModelSchema={
  version:'2.0',id:'twin-engine-airliner',name:'双发窄体喷气客机',nameEn:'Twin-engine jet airliner',category:'aircraft',difficulty:'hard',recommendedAge:'14+',estimatedTime:'100–140 分钟',
  description:'细长客舱、下倾圆机鼻和环绕风挡，配后掠翼、双发动机及展示底座。',descriptionEn:'An elongated cabin, rounded drooping nose and wraparound cockpit glazing, with swept wings and twin engine pods.',
  dimensions:{length:JET_LAYOUT.noseTip-JET_LAYOUT.tailTip,width:mainWingHalfSpan*2,height:68},
  parts:[
    {id:'jet-fuselage',name:'圆筒机身 / Round fuselage',faces:bodyFaces,unfoldRegions:fuselageRegions},
    wing(-1),wing(1),wing(-1,true),wing(1,true),
    {id:'jet-fin',name:'垂直尾翼 / Fin',isAccessory:true,faces:[
      mappedPanel('fin','jet_fin',[[0,JET_ROOF,JET_LAYOUT.fin.rear],[0,JET_ROOF,JET_LAYOUT.fin.front],[0,68,-76]]),
      mappedPanel('mount','air_mount',[[0,JET_ROOF,JET_LAYOUT.fin.front],[0,JET_ROOF,JET_LAYOUT.fin.rear],[3,JET_ROOF,JET_LAYOUT.fin.rear],[3,JET_ROOF,JET_LAYOUT.fin.front]])]},
    engine(-1),engine(1),pylon(-1),pylon(1),
    standBase,boxPart('jet-stand-post','支柱 / Stand post',-3,3,5,JET_BELLY,JET_LAYOUT.stand.rear,JET_LAYOUT.stand.front,'stand_post')
  ],
  assemblySteps:[
    {text:'先卷合十二面机身段。机头从粗到细压折四段短折线，沿风挡中线对准机身顶部，沿同号缝粘合。最后合上窄端盖和尾锥。',textEn:'Close the twelve-panel barrel. Score the four nose bands from widest to narrowest. Align the windscreen centre with the top of the barrel, match numbered seams, and fit the front cap and tail cone last.'},
    {text:'主翼先用同形余纸从背面粘合补强，避开根部安装翼与翼梢折线。根部 6 mm 安装翼向上折，贴合机身 WING 区并保持翼面微向上倾斜；翼梢向上折，平尾和垂尾按标记安装。',textEn:'Bond a matching offcut behind each main wing, leaving root flange and winglet folds free. Fold 6 mm root flanges up flush onto WING, preserving the slight upward wing slope. Fold winglets up; attach tailplanes and fin at their marks.'},
    {text:'每个发动机先围合八面外壳，再粘进气口与尾盖。吊架下端 5×12 mm 面粘在发动机平顶中央，上端斜面贴合主翼白色背面，从根部量出 26.5 mm 定位。吊架前缘位于机翼前缘后方。',textEn:'Close each eight-panel engine pod, then fit inlet and exhaust caps. Glue its 5×12 mm pylon bottom to the flat engine top. The sloped upper face fits the wing underside, 26.5 mm out from the root; keep it behind the leading edge.'},
    {text:'底座与支柱分别闭合，支柱下端居中粘在底座，上端 6×24 mm 面贴合机腹 STAND 区。等机翼补强层与全部连接处完全干燥再展示。没有起落架，底座是真实承重结构。',textEn:'Close base and post separately. Centre the post on the base and glue its 6×24 mm top onto belly STAND. Let wing reinforcement and all joints dry fully. This model uses a load-bearing stand instead of landing gear.'},
    {text:'使用 200–220 g/m² 纸。发动机重量、翼面下垂与胶合强度仍需实物试装验证；固定展示模型不可投掷飞行。',textEn:'Use 200–220 gsm stock. Engine weight, wing sag and glue strength require a physical trial. This fixed display model must not be thrown or flown.'}
  ]
}
export const jetAirlinerConsist=singleTransport(jetAirlinerSchema,'twin-engine-airliner-consist','jet-sunset')
