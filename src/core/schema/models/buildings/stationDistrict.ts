import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { mappedPanel } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'
import { CITY_TRANSIT, finishedBox } from './cityTransit'

const width = CITY_TRANSIT.streetHalfWidth
const baseY = CITY_TRANSIT.roadSurfaceY
const step = (text: string, textEn: string) => ({ text, textEn })

function building(input: Omit<PapercraftModelSchema, 'version' | 'category' | 'dimensions'>): PapercraftModelSchema {
  return {...input,version:'2.0',category:'building',dimensions:paperDimensions(input.parts)}
}

const shopFront: SchemaPart = {
  id: 'district-shop-cutfacade', name: 'C 三窗橱面 / Cutwork storefront', isAccessory: true,
  faces: [
    cutPanel('wall','district-shop-display-frame',[[-28,5],[28,5],[28,25],[-28,25]],
      [[-25,-10],[-6,6],[10,25]].map(([x0,x1]): CutPoint[] => [[x0,7],[x0,22],[x1,22],[x1,7]]),
      ([x,y])=>[x,y,19],([x,y])=>[(x+28)/56,(y-5)/20]),
    ...[5,25].map((y,i)=>mappedPanel(i===0?'foot':'head','district-ground',[
      [-28,y,19],[28,y,19],[28,y,13],[-28,y,13],
    ])),
  ],
}

export const districtBookshop = building({
  id:'district-corner-bookshop',name:'站前转角书店',nameEn:'Station corner bookshop',
  description:'站前街区的转角店铺，楼上有凸窗，三个真正裁开的橱窗在外墙以内露出书架。',
  descriptionEn:'A station district bookshop with bay windows, recessed shelves behind three real openings, and a striped street canopy.',
  difficulty:'hard',recommendedAge:'12+',estimatedTime:'65–90 分钟',
  parts:[
    finishedBox('district-shop-plot','A 路沿底板 / Pavement tile',[-width,width,0,baseY,-29,29],
      {walls:'district-ground',top:'district-shop-plan'}),
    finishedBox('district-shop-interior','B 书架内墙 / Recessed bookshelf block',[-28,28,baseY,25,-24,12],
      {walls:['district-shop-brick','district-shop-brick','district-shop-shelves','district-shop-brick']}),
    shopFront,
    finishedBox('district-shop-upstairs','D 上层楼体 / Upper storeys',[-29,29,25,57,-24,22],
      {walls:['district-shop-brick','district-shop-wall','district-shop-front','district-shop-wall'],bottom:'district-shop-underfloor'}),
    finishedBox('district-shop-awning','E 条纹雨檐 / Striped canopy',[-26,26,25,30,22,29],
      {walls:['district-shop-trim','district-shop-trim','district-shop-sign','district-shop-trim'],top:'district-shop-awning'}),
    finishedBox('district-shop-cornice','F 屋顶压檐 / Roof cornice',[-31,31,57,62,-26,24],
      {walls:'district-shop-trim',top:'district-shop-roof'}),
    ...[-16,16].map((x,i)=>finishedBox(`district-shop-bay-${i+1}`,`G${i+1} 凸窗 / Bay window`,[x-8,x+8,34,51,22,28],
      {walls:['district-shop-trim','district-shop-bay','district-shop-bay','district-shop-bay'],top:'district-shop-trim'})),
  ],
  assemblySteps:[
    step('闭合 A 底板与 B 书架内墙，书脊一面朝底板较宽的人行道。先把 B 对齐底板上的长框。',
      'Close pavement A and bookshelf block B. Place B on the long guide with the book spines facing the wider sidewalk.'),
    step('先裁开 C 的三个窗洞，再沿外缘剪下。把两张胶翼向内折，底胶翼贴到底板的小框，留出橱窗与书架之间的进深。',
      'Cut C’s three windows before cutting around the outline. Fold both flanges inward and fit the lower one to the narrow pavement guide, leaving a recess in front of B.'),
    step('D 的底板同时贴合 B 顶面和 C 上胶翼。上层窗面朝向大橱窗，在正面 E、G1、G2 处粘雨檐和两扇凸窗，再压上 F 的屋顶边框。',
      'Seat D on both the top of B and C’s upper flange. Face its windows toward the front. Glue the E canopy and G1 and G2 bays to their marks, then close with cornice F.'),
    step('按 100% 原尺寸打印，可与站前公交站和口袋公园并排摆放，作街角店铺。',
      'Print at 100% and place beside the bus stop or pocket park as a corner shop in the district.'),
  ],
})

export const PLAZA_TREES = [{x:-12,z:-4,size:1,code:'T1'},{x:13,z:2,size:.84,code:'T2'}]
const treeStem = 3.2

export function plazaTreeFootprint({x,z,size}: (typeof PLAZA_TREES)[number]): CutPoint[] {
  const edgeX = x-.91*treeStem*size
  const edgeZ = z+.42*treeStem*size
  return [[x,z],[edgeX,edgeZ],[edgeX,edgeZ-7],[x,z-7]]
}

function foldedTree(tree: (typeof PLAZA_TREES)[number]): SchemaPart {
  const {x,z,size,code} = tree
  const y0=10
  const outline: CutPoint[]=[[0,0],[treeStem,0],[treeStem,9],[8,9],[12,14],[13,21],[8,28],[0,31]]
  const holes: CutPoint[][]=[[[3.5,11],[5.8,18],[3.5,21],[2.2,14]]]
  const faces=[-1,1].map((side,index)=>{
    const point=([u,y]: CutPoint): Vertex => [x+side*.91*u*size,y0+y*size,z+.42*u*size]
    return cutPanel(`leaf-${index}`,'district-plaza-tree',outline,holes,point,([u,y])=>[u/13,y/31],side<0)
  })
  faces.push(mappedPanel('foot','district-ground',plazaTreeFootprint(tree).map(([x,z])=>[x,y0,z])))
  return {id:`district-plaza-tree-${code}`,name:`${code} 折冠树 / Folded tree`,isAccessory:true,faces}
}

export const districtPocketPark = building({
  id:'district-pocket-park',name:'站前口袋公园',nameEn:'Station pocket park',
  description:'站前街区的小广场，带两株中脊折树、抬高花池和长座椅，可沿人行道摆放。',
  descriptionEn:'A station district plaza with two folded cutwork trees, a raised planter and benches along the sidewalk.',
  difficulty:'medium',recommendedAge:'11+',estimatedTime:'35–60 分钟',
  parts:[
    finishedBox('district-plaza-tile','A 铺装广场 / Plaza tile',[-width,width,0,baseY,-36,36],
      {walls:'district-ground',top:'district-plaza-plan'}),
    finishedBox('district-plaza-planter','B 抬高花池 / Raised planter',[-21,21,baseY,10,-17,12],
      {walls:'district-plaza-planter-side',top:'district-plaza-planter'}),
    ...PLAZA_TREES.map(foldedTree),
    ...[-15,15].map((x,i)=>finishedBox(`district-plaza-bench-${i+1}`,`P${i+1} 广场长座 / Plaza bench`,[x-9,x+9,baseY,11,20,25],
      {walls:'district-ground',top:'district-plaza-seat'})),
  ],
  assemblySteps:[
    step('闭合 A 广场和 B 花池，花池贴到地面 B 框内。把两条长座按 P1、P2 贴在花池外侧。',
      'Close plaza A and planter B. Fit the planter to its ground mark and add benches P1 and P2 outside it.'),
    step('T1、T2 树冠各有左右两个镂空。先裁小孔，再沿外边剪下，在中脊轻压折线让两半树冠错开。',
      'Cut the two interior openings in T1 and T2 before releasing their outlines. Score the center rib and spread the two canopy halves.'),
    step('把每株树的单片宽胶脚折平，按 T1、T2 贴入花池。将广场铺在公交站或书店的人行道尽端。',
      'Fold one wide foot flat on each tree and glue to the T1 and T2 marks. Position the plaza at the end of the station sidewalk or next to the bookshop.'),
  ],
})
