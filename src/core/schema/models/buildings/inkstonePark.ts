import type { SchemaFace, SchemaPart } from '../../papercraftSchema'
import { cutPanel, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import type { Vertex } from '../transport/paperShapes'
import { footprintSolid, mappedPanel } from '../transport/physicalParts'
import { finishedBox } from './cityTransit'
import { harborBuilding, harborStep } from './harborCity'
import { foldedTree } from './harborDistricts'
import { groundRectangle, groundSheets, groundTiles } from './jihaiGround'

export const INKSTONE = {
  ridge:'inkstone-twin-ridge', falls:'inkstone-cascade', valley:'inkstone-valley-garden',
  ridgeWidth:352, fallsWidth:176, mountainDepth:352, valleyWidth:528, valleyDepth:288, ledge:34,
} as const
const {ridge, falls, valley, ridgeWidth, fallsWidth, mountainDepth, valleyWidth, valleyDepth, ledge} = INKSTONE
export const INKSTONE_TILES = {
  [ridge]:groundTiles(ridge,{width:ridgeWidth,depth:mountainDepth,outline:groundRectangle(ridgeWidth,mountainDepth)},2,2),
  [falls]:groundTiles(falls,{width:fallsWidth,depth:mountainDepth,outline:groundRectangle(fallsWidth,mountainDepth)},1,2),
  [valley]:groundTiles(valley,{width:valleyWidth,depth:valleyDepth,outline:groundRectangle(valleyWidth,valleyDepth)},3,2),
}

const foot: Vertex[] = [[-155,0,-97],[-68,0,-142],[49,0,-148],[149,0,-77],[155,0,35],[83,0,112],[-67,0,112],[-151,0,49]]
const rim: Vertex[] = [[-106,ledge,-72],[-48,ledge,-107],[39,ledge,-109],[104,ledge,-58],[103,ledge,24],[52,ledge,80],[-48,ledge,80],[-105,ledge,34]]
const bluff: Vertex[] = [[-83,ledge,-59],[-36,ledge,-84],[32,ledge,-88],[80,ledge,-44],[78,ledge,17],[39,ledge,59],[-33,ledge,59],[-82,ledge,25]]
const summit: Vertex[] = [[-65,85,-40],[-22,114,-70],[33,137,-61],[64,101,-29],[48,77,12],[18,82,39],[-40,121,30],[-62,99,-2]]
const saddle: Vertex = [-4,86,-12]

function ridgeShell(): SchemaPart {
  const faces: SchemaFace[] = []
  const regions: NonNullable<SchemaPart['unfoldRegions']> = []
  for (let i=0;i<foot.length;i++) {
    const j=(i+1)%foot.length
    const lower = [foot[j],foot[i],rim[i],rim[j]]
    const upper = [bluff[j],bluff[i],summit[i],summit[j]]
    const inward = (v: Vertex): Vertex => [v[0]*.946,0,v[2]*.946]
    const band = (id: string, slot: string, [a,b,c,d]: Vertex[]) => [
      mappedPanel(`${id}-a-${i}`,slot,[a,b,c]), mappedPanel(`${id}-b-${i}`,slot,[a,c,d]),
    ]
    const sector = [mappedPanel(`anchor-${i}`,'inkstone-anchor',[foot[i],foot[j],inward(foot[j]),inward(foot[i])]),
      ...band('scree',`inkstone-scree-${i}`,lower),
      mappedPanel(`trail-${i}`,'inkstone-terrace',[rim[j],rim[i],bluff[i],bluff[j]]),
      ...band('face',`inkstone-bluff-${i}`,upper),
      mappedPanel(`ridge-${i}`,`inkstone-crest-${i}`,[summit[j],summit[i],saddle])]
    faces.push(...sector)
    regions.push({id:`slope-${i}`,name:`B${i+1} 碎石坡与步道 / Scree and trail`,faces:sector.slice(0,4).map(({id})=>({faceId:id}))},
      {id:`ridge-${i}`,name:`C${i+1} 山脊 / Ridge sector`,faces:sector.slice(4).map(({id})=>({faceId:id}))})
  }
  return {id:'inkstone-ridge-shell',name:'双脊与环山步道 / Twin ridge and trail',faces,isAccessory:true,unfoldRegions:regions}
}

function ridgeSteps(): SchemaPart {
  const profile: [number,number][] = [[172,0],[164,0]]
  for(let step=0;step<17;step++) {
    const [start] = profile.at(-1)!
    const height = 2*(step+1)
    profile.push([start,height],[164-(step+1)*84/17,height])
  }
  profile.push([74,ledge])
  const faces = profile.slice(0,-1).map(([z,y],i)=>{
    const [nextZ,nextY]=profile[i+1]
    return mappedPanel(`step-${i}`,i===0 ? 'inkstone-anchor' : y===nextY ? 'inkstone-deck' : 'inkstone-riser',
      [[-12,y,z],[12,y,z],[12,nextY,nextZ],[-12,nextY,nextZ]])
  })
  return {id:'inkstone-ridge-steps',name:'D 环山梯道 / Folded trail steps',faces,isAccessory:true}
}

function lookout(left:number,index:number) {
  const width=30
  const outline: CutPoint[] = [[0,0],[width,0],[width,12],[0,12]]
  const holes: CutPoint[][] = Array.from({length:3},(_,i)=>{
    const x=2+i*9
    return [[x,2.2],[x+7,2.2],[x+7,9.8],[x,9.8]]
  })
  return {id:`inkstone-lookout-screen-${index}`,name:`E${index+1} 镂空观景栏 / Trail overlook rail`,isAccessory:true,faces:[
    cutPanel('rail','inkstone-rail',outline,holes,([x,y])=>[left+x,ledge+y,80],([x,y])=>[x/width,y/12]),
    mappedPanel('foot','inkstone-anchor',[[left,ledge,80],[left+width,ledge,80],[left+width,ledge,76],[left,ledge,76]]),
  ]}
}

function parkTrees(prefix:string,points:[number,number,number][]) {
  return points.map(([x,z,height],index)=>{
    const tree=foldedTree(`${prefix}-${index}`,x,z,0,height,index%3!==1)
    return {...tree,name:`T${index+1} 折冠景树 / Folded park tree`,faces:tree.faces.map(face=>({...face,
      slotName:face.id==='root' ? 'inkstone-anchor' : index%3===1 ? 'inkstone-tree-ochre' : 'inkstone-tree-slate'}))}
  })
}

const mountain = harborBuilding({
  id:ridge,name:'砚峰 · 双脊与环山道',nameEn:'Inkstone Park · Twin Ridge Trail',
  description:'分片折出双峰、鞍部和实体环山台地。十七级折梯通上步道，登高可见裁空的观景栏。',
  descriptionEn:'Folded sectors form twin peaks, a saddle and a real walkable-looking terrace. Seventeen scored steps reach the cutwork overlook.',
  difficulty:'hard',estimatedTime:'2–3 小时',
  parts:[groundSheets(ridge,INKSTONE_TILES[ridge]),ridgeShell(),ridgeSteps(),...[-46,16].map(lookout),
    ...parkTrees('inkstone-ridge-tree',[[-155,129,27],[-117,147,36],[138,-108,31],[157,-80,25]])],
  assemblySteps:[
    harborStep('按 A1 至 A4 拼好山脚。先同号接好 B 碎石坡，再把每片底脚贴在山脚轮廓内。整圈浅色面留作平步道。',
      'Join the four base pads. Close matched B scree seams and glue the feet inside the outline. Keep the pale terrace level around the ridge.'),
    harborStep('先试围八片 C，按同号把 C 底缘贴到 B 坡顶，再合拢峰间低鞍。可用余纸贴在山背内侧加强长缝。',
      'Dry-fit the eight C sectors. Match their bases to the B terraces, then close the saddle seams. Reinforce long joins on the inside with offcuts.'),
    harborStep('D 交替压山、谷折，宽脚贴山前步道，顶部搭在环道上。各裁空 E 的三个洞口，分列梯道两侧。',
      'Alternate the folds of D. Glue its lower foot to the path and its top to the terrace. Cut three openings in each E rail and leave the stair gap clear.'),
    harborStep('T 沿树冠中线压折，折脚贴山下树丛标记。', 'Score the T crowns along the center and glue the feet over the grove marks.'),
  ],
})

const stone = {walls:'inkstone-cut-rock',top:'inkstone-stone'}
const decking = {walls:'inkstone-rail',top:'inkstone-deck'}

function cascadeCliff() {
  const part = frontProfile('inkstone-waterfall-cliff','B 折瀑岩体 / Cascade cliff',
    [[-136,0],[85,0],[85,8],[39,8],[21,27],[-5,27],[-28,49],[-56,49],[-84,83],[-111,83],[-136,65]],
    -42,42,{front:'inkstone-cut-rock',back:'inkstone-cut-rock',walls:[
      'inkstone-anchor','inkstone-stone','inkstone-pool','inkstone-falling-water','inkstone-pool','inkstone-falling-water',
      'inkstone-pool','inkstone-falling-water','inkstone-pool','inkstone-cut-rock','inkstone-cut-rock',
    ]})
  return {...part,faces:part.faces.map(face=>({...face,vertices3D:face.vertices3D.map(([x,y,z]):Vertex=>[-z,y,x])}))}
}

const waterfall = harborBuilding({
  id:falls,name:'砚峰 · 叠瀑与听水台',nameEn:'Inkstone Park · Cascade and Lookout',
  description:'三段实体折瀑连着浅潭，旁有跨在岩角上的观瀑栏台，溪水从南缘接峡谷游园。',
  descriptionEn:'Three folded drops connect shallow pools beside a lookout, with the stream continuing into the valley garden to the south.',
  difficulty:'hard',estimatedTime:'80–120 分钟',
  parts:[
    groundSheets(falls,INKSTONE_TILES[falls]),cascadeCliff(),
    ...[[-62,32],[-69,68],[55,68],[55,112],[-43,118]].map(([x,z],i)=>footprintSolid(`inkstone-rock-${i}`,`C${i+1} 溪岸岩块 / Stream rock`,
      [[x-10,z-7],[x+4,z-9],[x+11,z-3],[x+7,z+8],[x-7,z+6]],0,6+(i%3)*2,'inkstone-stone')),
    finishedBox('inkstone-falls-deck','D 听水台 / Cascade deck',[45,80,10,14,-13,44],decking),
    ...[-6,33].map((z,i)=>finishedBox(`inkstone-falls-pier-${i}`,`E${i+1} 台脚 / Deck pier`,[54,72,0,10,z-5,z+5],stone)),
    {id:'inkstone-falls-rail',name:'F 观瀑栏 / Lookout rail',isAccessory:true,faces:[
      mappedPanel('rail','inkstone-rail',[[45,14,-12],[45,14,43],[45,24,43],[45,24,-12]]),
      mappedPanel('foot','inkstone-deck',[[45,14,-12],[45,14,43],[49,14,43],[49,14,-12]]),
    ]},
  ],
  assemblySteps:[
    harborStep('先合 B 的两块侧壁，再把蓝灰相间的连带折成三段瀑布和四级浅潭。让最低一段朝南。',
      'Close both B cliff cheeks. Score the blue-grey wrap into three drops and four pools, with the lowest pool to the south.'),
    harborStep('溪岸岩块 C 放在水线外，E 脚托住听水台 D，F 栏面向瀑布。地台南口与峡谷水面齐接。',
      'Place the C rocks outside the stream. Stand D on both E piers, with F facing the falls. Match the stream at the south edge to the valley water.'),
  ],
})

function valleyBridge() {
  const outline: CutPoint[] = [[-53,0],[53,0],[45,13],[25,24],[0,30],[-25,24],[-45,13]]
  const holes: CutPoint[][] = [[[-44,4],[-29,4],[-29,14],[-39,9]],[[-25,4],[-9,4],[-9,22],[-25,17]],
    [[-5,4],[12,4],[12,21],[-5,25]],[[16,4],[32,4],[32,13],[16,19]],[[36,4],[44,4],[38,10]]]
  const rail = (x: number, i:number) => ({id:`inkstone-valley-arch-${i}`,name:`D${i+1} 拱形镂空栏 / Cut arch rail`,isAccessory:true,faces:[
    cutPanel('arch','inkstone-rail',outline,holes,([z,y])=>[x,14+y,z+4],([z,y])=>[(z+53)/106,y/30],i===1),
    mappedPanel('mount','inkstone-anchor',[[x,14,-49],[x+(i===0 ? 2 : -2),14,-49],[x+(i===0 ? 2 : -2),14,57],[x,14,57]]),
  ]})
  return [
    finishedBox('inkstone-valley-bridge','B 溪桥桥面 / Gorge bridge deck',[-105,-71,10,14,-49,57],decking),
    ...[-43,51].map((z,i)=>finishedBox(`inkstone-valley-pier-${i}`,`C${i+1} 石桥座 / Abutment`,[-108,-68,0,10,z-6,z+6],stone)),
    rail(-105,0),rail(-71,1),
    ...[[-70,-49,0,14],[57,78,14,0]].map(([a,b,ya,yb],i)=>{
      const ramp=frontProfile(`inkstone-bridge-step-${i}`,`E${i+1} 引道 / Bridge approach`,
        ya===0 ? [[a,0],[b,0],[b,yb]] : [[a,0],[b,0],[a,ya]],71,105,
        {front:'inkstone-stone',back:'inkstone-stone',walls:['inkstone-anchor','inkstone-deck','inkstone-deck']})
      return {...ramp,faces:ramp.faces.map(face=>({...face,vertices3D:face.vertices3D.map(([x,y,z]):Vertex=>[-z,y,x])}))}
    }),
  ]
}

const lowerGarden = harborBuilding({
  id:valley,name:'砚峰 · 峡谷游园',nameEn:'Inkstone Park · Ravine Garden',
  description:'窄溪折入湖湾，拱形纸桥、石阶、浅色休憩亭与临水廊道组成能接双脊和瀑布的游园。',
  descriptionEn:'A creek bends into a small lake, with a cutwork bridge, sheltered terrace and paths that meet the ridge and cascade tiles.',
  difficulty:'hard',estimatedTime:'90–130 分钟',
  parts:[
    groundSheets(valley,INKSTONE_TILES[valley]),...valleyBridge(),
    finishedBox('inkstone-visitor-deck','F 游园长台 / Visitor terrace',[62,159,0,6,74,126],stone),
    ...[69,151].flatMap((x,i)=>[80,120].map((z,j)=>finishedBox(`inkstone-visitor-post-${i}-${j}`,`G${i+1}.${j+1} 廊柱 / Pavilion post`,
      [x-2.5,x+2.5,6,31,z-2.5,z+2.5],decking))),
    frontProfile('inkstone-visitor-roof','H 双坡长亭 / Folded pavilion roof',[[61,31],[160,31],[160,35],[118,47],[81,42],[61,35]],72,129,
      {front:'inkstone-stone',back:'inkstone-stone',walls:['inkstone-rail','inkstone-rail','inkstone-zinc','inkstone-zinc','inkstone-zinc','inkstone-rail']}),
    ...[-201,-159,173,214].map((x,i)=>finishedBox(`inkstone-seat-${i}`,`I${i+1} 石木长凳 / Trail seat`,
      [x-13,x+13,0,7,99-(i%2)*46,108-(i%2)*46],decking)),
    finishedBox('inkstone-park-board','J 石基立式园牌 / Park sign',[-188,-139,0,21,118,124],
      {walls:['inkstone-rail','inkstone-rail','inkstone-name','inkstone-rail'],top:'inkstone-zinc'}),
    ...parkTrees('inkstone-valley-tree',[[-216,-97,32],[-190,-118,40],[-129,-115,30],[48,-87,32],[93,-103,41],
      [126,-76,32],[-207,70,37],[-190,64,30],[191,55,38],[219,107,29]]),
  ],
  assemblySteps:[
    harborStep('先沿岸线对齐六片 A。桥座 C 跨在两岸定位区，放好 B 再贴两个 E 引道。',
      'Match the banks across the six A tiles. Place C on both abutment marks, then set B and butt the E approaches against it.'),
    harborStep('裁空两个 D，底脚折向桥心。F、G、H 依次组成湖边长亭，J 立牌的字面向步道。',
      'Cut the openings in both D rails and fold their feet toward the deck. Build the pavilion from F, G and H. Face the J sign toward the path.'),
    harborStep('T 树冠沿中线折起，把小脚贴到步道外侧的树丛标记。', 'Fold the T crowns along the center and place their feet on the grove marks off the paths.'),
  ],
})

export const INKSTONE_BUILDINGS = [mountain,waterfall,lowerGarden] as const
