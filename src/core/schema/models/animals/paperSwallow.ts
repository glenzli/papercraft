import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import { boxPart, mappedPanel } from '../transport/physicalParts'
import { profilePrism, type Vertex } from '../transport/paperShapes'

const body = profilePrism('cutwork-swallow-body','B 燕身 / Folded body',8,
  [[-30,40],[-14,40],[-8,35],[14,35],[25,43],[34,47],[26,53],[14,57],[-4,56],[-18,49]])
body.faces.forEach((face,i)=>{
  face.slotName=i===0?'swallow-body-starboard':i===1?'swallow-body-port':i>1&&i<=5?'swallow-belly':'swallow-back'
})
const wingOutline: CutPoint[] = [[0,-15],[13,-25],[38,-36],[64,-48],[71,-44],[62,-34],[43,-14],[30,7],[15,18],[0,13]]
const wingHoles: CutPoint[][] = [
  [[16,-13],[26,-21],[45,-28],[34,-16]],
  [[24,-9],[39,-17],[55,-30],[47,-21],[36,-8]],
  [[13,0],[25,-4],[31,-4],[24,4],[13,8]],
]

function wing(side: -1|1, code: string): SchemaPart {
  const raised=([u,z]: CutPoint): Vertex => [side*(8+u),49+.11*u,z]
  const foot = mappedPanel('foot','swallow-belly',[[side*8,49,-15],[side*8,49,13],[side*8,45,13],[side*8,45,-15]])
  return {
    id:`cutwork-swallow-wing-${code}`,name:`${code} 镂空羽翼 / Cutwork wing`,isAccessory:true,
    faces:[cutPanel('feathers','swallow-wing',wingOutline,wingHoles,raised,([u,z])=>[u/71,(z+48)/66],side>0),foot],
  }
}

const tailOutline: CutPoint[] = [[-6,-19],[6,-19],[7,-35],[16,-61],[10,-55],[0,-44],[-10,-55],[-16,-61],[-7,-35]]
const tail = mappedPanel('fork','swallow-tail',tailOutline.map(([x,z])=>[x,40,z]))
tail.uvCoords=tail.vertices3D.map(([x,,z])=>[(x+16)/32,(z+61)/42])

const rest = frontProfile('cutwork-swallow-rest','A2 弯桥托座 / Arched display support',
  [[-17,5],[5,5],[5,12],[-1,23],[6,35],[-6,35],[-13,24],[-6,13],[-17,13]],-4,4,
  {front:'swallow-rest',back:'swallow-rest',walls:Array(9).fill('swallow-rest')})

const base = boxPart('cutwork-swallow-base','A1 水纹底座 / Water-ripple base',-34,34,0,5,-27,27,'swallow-water-edge')
const water = base.faces.find(face=>face.id==='top')!
water.slotName='swallow-water-top'
water.uvCoords=water.vertices3D.map(([x,,z])=>[(x+34)/68,(z+27)/54])

const parts: SchemaPart[] = [
  base,
  rest,body,wing(-1,'C1'),wing(1,'C2'),
  {id:'cutwork-swallow-tail',name:'D 叉形燕尾 / Forked tail',faces:[tail],isAccessory:true},
]

export const cutworkSwallow: PapercraftModelSchema = {
  version:'2.0',id:'cutwork-paper-swallow',name:'掠水镂空纸燕',nameEn:'Cutwork swallow over water',category:'animal',
  description:'燕尾分叉，展开的两翼各有三道真正裁空的羽缝。翼根有独立胶翼，弯桥式纸托撑住掠水姿态。',
  descriptionEn:'A fork-tailed swallow with three cut-through feather openings on each raised wing, separate mounting flanges, and a shaped display support.',
  dimensions:paperDimensions(parts),difficulty:'medium',recommendedAge:'12+',estimatedTime:'50–80 分钟',parts,
  assemblySteps:[
    {text:'分别闭合水纹底座 A1 与弯桥托座 A2。让 A2 窄端朝上，长底脚贴在水纹底座的虚线框内。',textEn:'Close the water base A1 and shaped support A2. Glue the wide foot at the printed mark with the narrow end pointing upward.'},
    {text:'合拢 B 燕身，腹面中段平贴 A2 顶端。D 叉尾的短根贴在腹面后端较高的平段，叉口朝外。',textEn:'Close body B and glue its middle belly panel onto the support. Set the short root of tail D against the higher, flat rear belly panel, with the fork pointing outward.'},
    {text:'先裁开 C1、C2 各三个内窗，再剪外轮廓。按折线将胶翼向下预折，让左右羽翼在翼根处平贴燕身标记处、翼尖略翘。',textEn:'Cut all three apertures on each wing before releasing it. Fold the root flanges downward and glue them against the matching body marks with the tips raised slightly.'},
    {text:'干装时从正面看两翼是否对称，再用少量胶固定。纸筋较细的地方用余纸托住再压折。',textEn:'Dry-fit both wings and sight across them from the front. Support the narrow paper ribs with an offcut while scoring.'},
  ],
}
