import type { PapercraftModelSchema } from '../../papercraftSchema'
import { panel, profilePrism } from './paperShapes'
import { rollWheelArches, wheelArchProfile, wheelPart, underframe, singleTransport } from './physicalParts'
const wheels=(inner:number,z:number)=>['fl','fr','rl','rr'].map(label=>wheelPart(label,label.endsWith('l')?-1:1,inner,label.startsWith('f')?z:-z,true))
const wheelSteps=[
  {text:'先用圆笔杆把轮胎围带卷成圆弧，再闭合接头，贴外轮片及带方框的内轮片。FL/FR 是左前和右前，RL/RR 是左后和右后。',textEn:'Pre-curve the tyre belt around a round pen before closing its seam. Glue on the outer disc and square-marked inner disc. FL/FR are front left/right and RL/RR are rear left/right.'},
  {text:'只把底架上表面粘在车壳平直底面，轮拱下方留空。按 FL/FR/RL/RR 对应粘合 7×7 mm 支臂端面和内轮片定位框。定位框上方三角朝上，轮胎底部平面朝下，四轮同时落地。',textEn:'Glue the underframe top to the flat shell underside, leaving the arches open. Match FL/FR/RL/RR and glue each 7×7 mm arm end to its inner-disc square. Point the triangle up and rest all four flat tread faces on the ground.'},
  {text:'车轮是静态粘合结构，无旋转轴。使用 180–220 g/m² 纸；先试装轮拱间隙与四轮水平，胶干后再移动。',textEn:'Wheels are glued static parts without rotating axles. Use 180–220 gsm stock. Dry-fit arch clearance and four-wheel alignment, then let the glue dry before handling.'}
]
export const compactCarSchema:PapercraftModelSchema={
  version:'2.0',id:'compact-hatchback',name:'城市两厢车',nameEn:'City hatchback',category:'vehicle',difficulty:'medium',recommendedAge:'12+',estimatedTime:'55–75 分钟',
  description:'圆弧轮拱和离地底架，四个可卷的纸轮带多辐合金轮盘涂装。',descriptionEn:'Rounded recessed arches and a raised underframe, with curled paper tyre bands and illustrated multi-spoke alloy wheels.',dimensions:{length:110,width:50,height:42},
  parts:[profilePrism('hatchback-body','两厢车壳 / Hatchback shell',21,[...wheelArchProfile(110,[-33,33]),[55,24],[32,29],[15,42],[-28,42],[-55,29]],undefined,{minZ:-55,maxZ:55,minY:0,maxY:42}),underframe('hatchback-frame',12,17,[-33,33],48),...wheels(17,33)],
  assemblySteps:[{text:'先压折风挡、车顶与引擎盖，再按编号粘合左右侧墙。轮拱内围带轻卷成圆弧，底部各平直段最后粘合。',textEn:'Score windshield, roof and hood, then join side walls by seam number. Curve the arch liners gently and close the flat underside segments last.'},...wheelSteps]
}
export const pickupSchema:PapercraftModelSchema={
  version:'2.0',id:'utility-pickup',name:'开放货斗皮卡',nameEn:'Open-bed pickup',category:'vehicle',difficulty:'medium',recommendedAge:'12+',estimatedTime:'70–95 分钟',
  description:'开放货斗、独立驾驶室与实体轮拱，四个独立纸轮采用六孔钢轮盘图案和块状胎纹。',descriptionEn:'Open bed, separate cab, real wheel arches, and four separately built wheels with six-hole steel-wheel artwork and block tread.',dimensions:{length:132,width:56,height:54},
  parts:[
    profilePrism('pickup-chassis','轮拱底盘 / Arched chassis',24,[...wheelArchProfile(132,[-44,44]),[66,27],[-66,27]],undefined,{minZ:-66,maxZ:66,minY:0,maxY:54}),
    profilePrism('pickup-cab','驾驶室 / Cab',24,[[-15,27],[66,27],[66,34],[42,34],[24,54],[-15,54]],['bottom','front','hood','windshield','roof','cab_back'],{minZ:-66,maxZ:66,minY:0,maxY:54}),
    {id:'pickup-bed',name:'开放货斗 / Open cargo bed',isAccessory:true,faces:[
      panel('floor','bed_floor',[[-24,27,-66],[24,27,-66],[24,27,-15],[-24,27,-15]],[[0,0],[1,0],[1,1],[0,1]]),
      panel('left','bed_side',[[-24,27,-15],[-24,27,-66],[-24,42,-66],[-24,42,-15]],[[0,0],[1,0],[1,1],[0,1]]),
      panel('right','bed_side',[[24,27,-66],[24,27,-15],[24,42,-15],[24,42,-66]],[[0,0],[1,0],[1,1],[0,1]]),
      panel('rear','bed_side',[[-24,27,-66],[24,27,-66],[24,42,-66],[-24,42,-66]],[[0,0],[1,0],[1,1],[0,1]]),
      panel('front','bed_side',[[24,27,-15],[-24,27,-15],[-24,42,-15],[24,42,-15]],[[0,0],[1,0],[1,1],[0,1]])
    ]},underframe('pickup-frame',14,20,[-44,44],60),...wheels(20,44)
  ],
  assemblySteps:[
    {text:'闭合带轮拱的底盘与驾驶室。驾驶室底面粘在顶板 CAB 前部（车头 +Z），货斗底面粘在 BED 后部。轮拱上方保留 4 mm 连接带。',textEn:'Close the arched chassis and cab. Glue the cab floor to the forward CAB deck (+Z nose), and the bed to rear BED. Preserve the 4 mm web above each arch.'},
    {text:'货斗四壁沿底板折起，图案朝内，按同号接缝粘合角部，顶部保持开放。外侧为白色纸背，可自行上色。',textEn:'Fold bed walls up with artwork inside, then join numbered corners. Leave the top open. The outside is the white paper back; color it by hand if desired.'},...wheelSteps
  ]
}
export const compactCarConsist=singleTransport(compactCarSchema,'compact-hatchback-consist','hatchback-coral')
const hatchFaces=compactCarSchema.parts[0].faces
rollWheelArches(compactCarSchema.parts[0],2)
hatchFaces.slice(2,-6).forEach(f=>{f.slotName='bottom'})
;['front','hood','windshield','roof','rear_window','back'].forEach((slot,i)=>{hatchFaces[hatchFaces.length-6+i].slotName=slot})
const chassisFaces=pickupSchema.parts[0].faces
rollWheelArches(pickupSchema.parts[0],2)
chassisFaces.slice(2,-3).forEach(f=>{f.slotName='bottom'})
chassisFaces.at(-2)!.slotName='pickup_deck'
export const pickupConsist=singleTransport(pickupSchema,'utility-pickup-consist','pickup-mist-violet')
