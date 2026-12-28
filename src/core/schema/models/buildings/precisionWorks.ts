import { cutPanel, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import { foldedStrip } from '../transport/expanded/paperTrack'
import { finishedBox } from './cityTransit'
import { harborBuilding, harborStep } from './harborCity'
import { groundRectangle, groundSheets, groundTiles } from './jihaiGround'

export const PRECISION_WORKS = {
  hall: 'lingguang-assembly-hall', lab: 'lingguang-metrology-lab', yard: 'lingguang-freight-court',
  hallWidth: 352, labWidth: 208, depth: 288, yardDepth: 144, docks: [-94, 0, 94],
} as const

const { hall, lab, yard, hallWidth, labWidth, depth, yardDepth, docks } = PRECISION_WORKS
export const PRECISION_TILES = {
  [hall]: groundTiles(hall, { width: hallWidth, depth, outline: groundRectangle(hallWidth, depth) }, 2, 2),
  [lab]: groundTiles(lab, { width: labWidth, depth, outline: groundRectangle(labWidth, depth) }, 2, 2),
  [yard]: groundTiles(yard, { width: hallWidth, depth: yardDepth, outline: groundRectangle(hallWidth, yardDepth) }, 2, 1),
}

const beam = { walls: 'works-graphite', top: 'works-roof' }
const foot = { walls: 'works-plinth', top: 'works-concrete' }

const assembly = harborBuilding({
  id: hall, name: '棱光 · 精密装配厂', nameEn: 'Prism Works · Assembly Hall',
  description: '四道锯齿形采光顶、三座凹入式装卸口、外挑雨棚和设备冷却架，组成一座现代装配车间。',
  descriptionEn: 'Four folded clerestories light a modern assembly hall with three recessed-looking docks, a projecting canopy and an external cooling rack.',
  difficulty: 'hard', estimatedTime: '2–3 小时',
  parts: [
    groundSheets(hall, PRECISION_TILES[hall]),
    ...[-144, 0].map((left, i) => finishedBox(`lingguang-hall-core-${i}`, `B${i + 1} 车间围护 / Hall shell`,
      [left,left+144,0,43,-118,34], { walls: ['works-cladding','works-cladding','works-dock-facade','works-cladding'], top: 'works-roof' })),
    ...[-144,-72,0,72].map((left,i)=>frontProfile(`lingguang-clerestory-${i}`, `C${i + 1} 锯齿采光顶 / Clerestory bay`,
      [[left,43],[left+72,43],[left+72,49],[left+15,78],[left,78]],-118,34,
      { front:'works-saw-end',back:'works-saw-end',walls:['works-concrete','works-graphite','works-seam-roof','works-roof','works-saw-glass'] })),
    ...[-141,0].map((left,i)=>finishedBox(`lingguang-dock-canopy-${i}`,`D${i+1} 装卸雨棚 / Dock canopy`,
      [left,left+141,31,37,34,62],beam)),
    ...docks.flatMap((x,i)=>[
      finishedBox(`lingguang-dock-bay-${i}`,`E${i+1} 装卸台 / Loading sill`,[x-24,x+24,0,5.6,34,52],foot),
      ...[-21,21].map((d,j)=>foldedStrip(`lingguang-bollard-${i}-${j}`,`F${i+1}.${j+1} 防撞片 / Bollard`,46,50,
        [[x+d+(d>0?-4:4),5.6],[x+d,5.6],[x+d,14]],['works-concrete','works-amber'])),
    ]),
    ...[-102,-72,-42].map((z,i)=>finishedBox(`lingguang-air-handling-${i}`,`G${i+1} 外置换气箱 / Air handling unit`,
      [145,168,0,18,z-11,z+11],{walls:'works-louvers',top:'works-fan-panel'})),
    finishedBox('lingguang-hall-marker','H 立式厂牌 / Works marker',[93,161,0,22,104,111],
      {walls:['works-graphite','works-graphite','works-nameplate','works-graphite'],top:'works-roof'}),
  ],
  assemblySteps: [
    harborStep('按正面装卸区朝南拼四块 A 地台。两只 B 并排，装卸面齐平，再把四个 C 的竖玻璃面统一朝西。',
      'Join the four A ground sheets with the docks facing south. Set both B shells side by side. Seat all four C bays with their upright glazing to the west.'),
    harborStep('D 靠南立面，上缘齐高。把 E 贴在门口，F 粘在装卸台边的色块上。',
      'Butt the D canopies against the south wall. Set the E dock sills at the doors and the F bollards on the colored end marks.'),
    harborStep('东侧排开三只 G，最南边立 H。装卸车道和东侧步道可接棱光园区其他地台。',
      'Line up the three G units on the east service strip and stand H near the south entry. Match the vehicle and pedestrian paths to the adjacent Works modules.'),
  ],
})

function shadeScreen() {
  const holes: CutPoint[][] = [0,1,2,3,4].map(i=>{
    const x = -48+i*15
    return [[x,27],[x+12,27],[x+12,62],[x,62]]
  })
  return {id:'lingguang-lab-brise-soleil',name:'D 镂空遮阳格栅 / Cutwork sun screen',isAccessory:true,faces:[
    cutPanel('brise','works-screen',[[-51,23],[28,23],[28,66],[-51,66]],holes,([x,y])=>[x,y,17],([x,y])=>[(x+51)/79,y/66]),
  ]}
}

const metrology = harborBuilding({
  id:lab,name:'棱光 · 计量研发楼',nameEn:'Prism Works · Metrology Lab',
  description:'铜色遮阳格栅、退台玻璃研发楼、试样连廊和屋顶机组，共用一条厂前步道。',
  descriptionEn:'A copper cutwork screen fronts a stepped lab with a glazed annex, a specimen bridge and roof plant beside the campus walk.',
  difficulty:'hard',estimatedTime:'75–110 分钟',
  parts:[
    groundSheets(lab,PRECISION_TILES[lab]),
    finishedBox('lingguang-lab-main','B 计量主楼 / Metrology building',[-54,52,0,73,-96,8],{walls:'works-office-glass',top:'works-roof'}),
    finishedBox('lingguang-lab-ledge','C 遮阳基座 / Screen sill',[-52,50,18,23,8,20],beam),
    shadeScreen(),
    finishedBox('lingguang-lab-screen-cap','E 遮阳帽梁 / Screen cap',[-52,50,64,69,8,17],beam),
    finishedBox('lingguang-lab-archive','F 样品副楼 / Sample annex',[-64,57,0,38,58,116],{walls:'works-office-annex',top:'works-roof'}),
    finishedBox('lingguang-lab-skyway','G 架空连廊 / Specimen bridge',[29,50,25,38,8,58],{walls:'works-corridor-glass',top:'works-roof'}),
    ...[-35,25].map((x,i)=>finishedBox(`lingguang-lab-roof-unit-${i}`,`H${i+1} 屋顶机组 / Roof unit`,[x-13,x+13,73,80,-61,-38],
      {walls:'works-louvers',top:'works-fan-panel'})),
    ...[-51,39].map((x,i)=>finishedBox(`lingguang-forecourt-planter-${i}`,`I${i+1} 花池 / Planter`,[x-15,x+15,0,7,30,44],
      {walls:'works-plinth',top:'works-planting'})),
  ],
  assemblySteps:[
    harborStep('合上主楼 B 与副楼 F，朝南立面沿底图放好。把 C 和 E 贴在主楼前。',
      'Close the main lab B and annex F and match the south-facing plan marks. Fix C and E in front of the main lab.'),
    harborStep('剪开 D 的五个窗洞，先粘下沿 C，再把上沿贴到 E 前边。G 接在主楼东侧与副楼之间。',
      'Cut all five D openings. Glue its bottom to C and the upper edge to the front of E. Butt G between the east sides of the two buildings.'),
    harborStep('装屋顶机组 H 和庭院花池 I。地台西边贴装配车间，保留连廊下的步行空间。',
      'Place the H roof units and I planters. Join the west side to the assembly hall, keeping the walk beneath the bridge open.'),
  ],
})

const loadingYard = harborBuilding({
  id:yard,name:'棱光 · 装卸与周转院',nameEn:'Prism Works · Freight Court',
  description:'装卸车位与厂房门对齐，独立司机等候棚、托盘堆栈和服务岛位于车道外。',
  descriptionEn:'Loading lanes line up with the factory doors, with a driver shelter, pallet stacks and a service island clear of the lanes.',
  difficulty:'medium',estimatedTime:'45–70 分钟',
  parts:[
    groundSheets(yard,PRECISION_TILES[yard]),
    finishedBox('lingguang-service-island','B 司机岛 / Driver island',[128,169,0,4,-62,61],foot),
    ...[-36,24].map((z,i)=>finishedBox(`lingguang-driver-post-${i}`,`C${i+1} 廊柱 / Post`,[151,156,4,24,z-3,z+3],beam)),
    frontProfile('lingguang-driver-awning','D 折坡候车棚 / Driver shelter',[ [130,24],[168,24],[168,28],[141,34],[130,28]],-45,35,
      {front:'works-roof',back:'works-roof',walls:['works-graphite','works-graphite','works-seam-roof','works-seam-roof','works-graphite']}),
    ...[[-155,-33],[-151,-5],[-156,22],[-22,47]].map(([x,z],i)=>finishedBox(`lingguang-pallets-${i}`,`E${i+1} 托盘堆 / Pallet stack`,
      [x-8,x+8,0,5+i%2*4,z-8,z+8],{walls:'works-cargo',top:'works-cargo'})),
  ],
  assemblySteps:[
    harborStep('两片 A 端对端接好。三条倒车位对上装配厂的三个装卸台。',
      'Join both A pads and align the three reversing lanes with the hall docks.'),
    harborStep('在右侧立 B 服务岛、C 廊柱和 D 棚顶。将托盘 E 放在车道外的四个色框内。',
      'Fit the B island, C posts and D canopy to the right. Place the E pallets on the four marks outside the vehicle lanes.'),
  ],
})

export const PRECISION_BUILDINGS = [assembly, metrology, loadingYard] as const
