import type { BakeOptions } from './textureBaker'
import type { TextureTheme } from './types'
import { AIRCRAFT_THEMES, bakeAircraftLivery } from './aircraftLivery'
import { paintRoadWheels } from './roadWheelArtwork'
import { surfaceLabel } from './objectPaint'
export const TRANSPORT_THEMES:TextureTheme[]=[
  {id:'hatchback-coral',name:'珊瑚橙',nameEn:'Coral',category:'custom',liveryStyle:'custom',compatibleCategories:['vehicle'],targetConsistIds:['compact-hatchback-consist'],description:'珊瑚橙车壳与深色车顶。',descriptionEn:'Coral shell and dark roof.',colors:{primary:'#ea7056',secondary:'#ffe6c9',accent:'#f6bd60',roof:'#334155',window:'#16334a',frame:'#475569'},stripes:{style:'none',width:0}},
  {
    id: 'hatchback-lilac-silver', name: '银顶雾紫', nameEn: 'Lilac & silver',
    category: 'custom', liveryStyle: 'custom', compatibleCategories: ['vehicle'], targetConsistIds: ['compact-hatchback-consist'],
    description: '雾紫车壳、冰银车顶和深蓝车窗。', descriptionEn: 'A mist-lilac body with an ice-silver roof and deep-blue windows.',
    colors: { primary: '#9a82ad', secondary: '#efdfea', accent: '#ebb788', roof: '#dbe2ec', window: '#314c68', frame: '#4b4660' },
    stripes: { style: 'none', width: 0 },
  },
  {id:'pickup-forest',name:'森林绿',nameEn:'Forest',category:'custom',liveryStyle:'custom',compatibleCategories:['vehicle'],targetConsistIds:['utility-pickup-consist'],description:'深绿车身与原木色开放货斗。',descriptionEn:'Forest body with a wood-colored open bed.',colors:{primary:'#397568',secondary:'#bed8c5',accent:'#e2b575',roof:'#e4e6df',window:'#173445',frame:'#334155'},stripes:{style:'none',width:0}},
  {
    id: 'pickup-mist-violet', name: '雾紫银顶', nameEn: 'Mist violet',
    category: 'custom', liveryStyle: 'custom', compatibleCategories: ['vehicle'], targetConsistIds: ['utility-pickup-consist'],
    description: '雾紫车身、冰银车顶与浅木开放货斗。',
    descriptionEn: 'A mist-violet body, silver roof and light wood open bed.',
    colors: { primary: '#9e88bc', secondary: '#efe6f1', accent: '#e9ba8b', roof: '#f0edf2', window: '#3a4264', frame: '#514e65' },
    stripes: { style: 'none', width: 0 },
  },
  {
    id: 'hatchback-glacier-club', name: '冰川俱乐部', nameEn: 'Glacier club',
    category: 'custom', liveryStyle: 'custom', compatibleCategories: ['vehicle'], targetConsistIds: ['compact-hatchback-consist'],
    description: '冰青车漆配深石墨顶和俱乐部双线。', descriptionEn: 'Glacier paint with a graphite roof and twin club stripes.',
    colors: { primary: '#a4c2c7', secondary: '#e8eeeb', accent: '#b56560', roof: '#414d58', window: '#36515f', frame: '#35404b' },
    stripes: { style: 'none', width: 0 },
  },
  {
    id: 'hatchback-sunrise-pearl', name: '旭日珠光', nameEn: 'Sunrise pearl',
    category: 'custom', liveryStyle: 'custom', compatibleCategories: ['vehicle'], targetConsistIds: ['compact-hatchback-consist'],
    description: '暖珠白与低饱和陶红车顶，搭配双色后视识别线。', descriptionEn: 'Pearl white, muted clay roof and contrasting rear-quarter trim.',
    colors: { primary: '#e2d9c9', secondary: '#f4eee8', accent: '#be7968', roof: '#aa726a', window: '#4d6672', frame: '#474652' },
    stripes: { style: 'none', width: 0 },
  },
  {
    id: 'pickup-freight-copper', name: '铜灰工坊', nameEn: 'Copper workshop',
    category: 'custom', liveryStyle: 'custom', compatibleCategories: ['vehicle'], targetConsistIds: ['utility-pickup-consist'],
    description: '锻铜色车漆、烟灰翼子板和开放木货斗。', descriptionEn: 'Forged copper paint, smoked fenders and an open timber bed.',
    colors: { primary: '#ad806d', secondary: '#eee1d4', accent: '#c8aa82', roof: '#b6b1a9', window: '#435c65', frame: '#45474c' },
    stripes: { style: 'none', width: 0 },
  },
  {
    id: 'pickup-quay-service', name: '驳岸维护队', nameEn: 'Quay works',
    category: 'custom', liveryStyle: 'custom', compatibleCategories: ['vehicle'], targetConsistIds: ['utility-pickup-consist'],
    description: '海松灰车身、米白车门识别牌和浅铜侧码。', descriptionEn: 'Harbor-slate bodywork with cream door labels and small copper fleet graphics.',
    colors: { primary: '#637b82', secondary: '#e4e2d5', accent: '#bd9c75', roof: '#b0bfc0', window: '#3b5363', frame: '#35434b' },
    stripes: { style: 'none', width: 0 },
  },
  ...AIRCRAFT_THEMES
]
const canvas=(w:number,h:number,fill:string,paint:(ctx:CanvasRenderingContext2D)=>void,pixelsPerMm=10)=>{
  const c=document.createElement('canvas');c.width=Math.ceil(w*pixelsPerMm);c.height=Math.ceil(h*pixelsPerMm)
  const ctx=c.getContext('2d')!;ctx.scale(c.width/w,c.height/h);ctx.fillStyle=fill;ctx.fillRect(0,0,w,h);paint(ctx);return c
}
const text=(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,size:number,color='#334155',width=40,mirror=false)=>{ctx.save();if(mirror){ctx.translate(x*2,0);ctx.scale(-1,1)}ctx.font=`600 ${size}px sans-serif`;ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(value,x,y,width);ctx.restore()}
const box=(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
const line=(ctx:CanvasRenderingContext2D,x:number,y:number,a:number,b:number,color:string,width=.3)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}

type Colors = TextureTheme['colors']

function roundedPanel(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number, fill: string) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x,y,width,height,radius)
  ctx.fill()
}

function paintRoadSide(ctx: CanvasRenderingContext2D, c: Colors, position: (z: number) => number, length: number, height: number, pickup: boolean, liveryId: string) {
  const shoulder = pickup ? 24 : 20
  box(ctx,0,shoulder,length,height-shoulder,c.primary)
  ctx.save()
  ctx.globalAlpha = .51
  line(ctx,0,shoulder,length,shoulder,c.secondary,.46)
  ctx.restore()
  box(ctx,0,height-12.2,length,.62,c.accent)
  box(ctx,0,height-11.6,length,11.6,c.frame)

  const glassCorners: [number,number][] = pickup
    ? [[-9,16.9],[-9,4],[20,4],[29.5,14.4],[29.3,16.9]]
    : [[-39,15.6],[-38,9],[-26,3.9],[11,3.9],[23,12.2],[21,15.6]]
  ctx.beginPath()
  glassCorners.forEach(([z,y],i)=>i===0 ? ctx.moveTo(position(z),y) : ctx.lineTo(position(z),y))
  ctx.closePath()
  ctx.lineJoin = 'round'
  ctx.lineWidth = 1.45
  ctx.strokeStyle = c.frame
  ctx.stroke()
  ctx.fillStyle = c.window
  ctx.fill()
  ctx.save()
  ctx.clip()
  box(ctx,0,13,length,4,'#1d2a414c')
  ctx.restore()
  line(ctx,position(pickup?3:-10),4.4,position(pickup?3:-10),15.8,c.frame,1.4)

  ctx.save()
  ctx.globalAlpha = .70
  line(ctx,position(pickup?22:14),shoulder+1,position(pickup?17:10),height-12.2,c.frame,.56)
  line(ctx,position(pickup?-10:-28),shoulder+1,position(pickup?-9:-24),height-12.2,c.frame,.49)
  ctx.restore()
  const skirt=height-14.4
  line(ctx,position(pickup?-16:-23),skirt,position(pickup?33:23),skirt,c.frame,.48)
  const service=position(pickup?-33:-41)
  roundedPanel(ctx,service-2.2,shoulder+.85,4.4,3.1,.55,'#34435248')
  roundedPanel(ctx,service-1.88,shoulder+1.14,3.76,2.5,.42,c.primary)
  line(ctx,service+.64,shoulder+3.02,service+1.43,shoulder+3.02,c.frame,.19)
  const sideHandleY=shoulder+3
  const hz=position(pickup?0:-19)
  roundedPanel(ctx,hz-2.35,sideHandleY,4.7,.92,.46,c.frame)
  roundedPanel(ctx,hz-1.85,sideHandleY+.12,3.7,.31,.14,c.secondary)
  if (liveryId === 'hatchback-glacier-club') {
    const x = Math.min(position(-25), position(17))
    box(ctx,x,shoulder+8,42,1.2,c.accent)
    box(ctx,x,shoulder+9.5,42,.5,c.secondary)
    roundedPanel(ctx,position(-5)-4,shoulder+4,8,5,1.2,c.frame)
    text(ctx,'08',position(-5),shoulder+7.55,2.6,c.secondary,7)
  }
  if (liveryId === 'hatchback-sunrise-pearl') {
    const x = Math.min(position(-49),position(-33))
    box(ctx,x,shoulder+5.7,16,1.0,c.accent)
    box(ctx,x,shoulder+7.0,16,.48,c.frame)
  }
  if (liveryId === 'pickup-quay-service' || liveryId === 'pickup-freight-copper') {
    const x = Math.min(position(-10),position(15))
    roundedPanel(ctx,x,shoulder+7.2,25,4.9,.8,c.secondary)
    text(ctx,liveryId === 'pickup-quay-service' ? 'QUAY 26' : 'WORKSHOP',x+12.5,shoulder+10.5,2.3,c.frame,23)
  }
  const blink=position(pickup?48:44)
  roundedPanel(ctx,blink-1.2,shoulder+4.2,2.4,.62,.3,c.accent)
  const front=position(pickup?63:52)
  const rear=position(pickup?-62:-52)
  roundedPanel(ctx,front-2.3,shoulder+1.34,4.6,1.65,.53,c.secondary)
  roundedPanel(ctx,rear-2.3,shoulder+.9,4.6,1.3,.56,'#de665b')
}

function plateLettering(ctx: CanvasRenderingContext2D, c: Colors, position: number, aspect: number, designHeight: number) {
  ctx.save()
  ctx.scale(48,designHeight)
  surfaceLabel(ctx,'PC 04',{color:c.frame,x:.5,y:position,height:.10,width:.179,aspect,weight:680})
  ctx.restore()
}

function paintRoadEnd(ctx: CanvasRenderingContext2D, c: Colors, front: boolean, headlampsOnly = false) {
  for (const x of [3.2,34.3]) {
    roundedPanel(ctx,x,9.2,10.5,15.2,3.1,c.frame)
    roundedPanel(ctx,x+.96,11.5,8.58,9.8,2.5,front?'#faf0cf':'#cf534a')
    roundedPanel(ctx,x+1.35,14.5,7.78,4.4,1.4,front?'#fffdf0':'#f19072')
  }
  if (front) {
    roundedPanel(ctx,14.5,9.0,19,15.8,2.7,c.frame)
    for (const y of [13.4,17.5,21.6]) line(ctx,17.5,y,30.5,y,c.roof,.62)
    roundedPanel(ctx,22.6,4.4,2.8,2.9,1,c.accent)
  } else {
    line(ctx,14.8,22.0,33.2,22.0,c.accent,.65)
  }
  if (headlampsOnly) {
    box(ctx,0,36,48,12,c.frame)
    return
  }
  box(ctx,0,34.6,48,13.4,c.frame)
  line(ctx,4,34.6,44,34.6,c.roof,.76)
  roundedPanel(ctx,18.9,28.9,10.2,9.7,1.5,'#ecf0f1')
  plateLettering(ctx,c,33.75/48,front?42/11:42/16,48)
}

const bedWood = '#c5aa81'

function plankLines(ctx: CanvasRenderingContext2D) {
  for (let x=6;x<48;x+=6) line(ctx,x,0,x,51,'#a88b65',.24)
}

/** Aircraft and road geometry have their own artwork, rather than inheriting train windows. */
export function bakeTransportLivery(options:BakeOptions):Map<string,HTMLCanvasElement>|null {
  const aircraft=bakeAircraftLivery(options);if(aircraft)return aircraft
  // Reimported aircraft packages can still contain the original propeller-plane surfaces.
  const id=options.consistId,car=id==='compact-hatchback-consist',pickup=id==='utility-pickup-consist',plane=id==='travel-propeller-plane-consist'||id==='twin-float-seaplane-consist'
  if(!car&&!pickup&&!plane)return null
  const color={...options.theme.colors,...(options.useCustomColors?options.customColors:{})},slots=new Map<string,HTMLCanvasElement>()
  const length=car?110:pickup?132:160,height=car?42:pickup?54:24
  const store=(name:string,c:HTMLCanvasElement)=>{slots.set(name,c);slots.set(`${name}_3d`,c)}
  for(const side of ['left','right']) {
    const mirror=side==='left'
    store(`side_${side}`,canvas(length,height,color.primary,ctx=>{
      // Coordinates follow the side-specific UV direction, so letters stay upright in both nets.
      const position=(z:number)=>mirror?z+length/2:length/2-z
      if(plane) {
        box(ctx,0,13,length,3,color.secondary)
        box(ctx,Math.min(position(20),position(50)),3,30,7,color.window)
        for(const [z,label,w] of [[1,'WING',38],[-36,'TAIL',16]] as const){const x=Math.min(position(z+w/2),position(z-w/2));box(ctx,x,6,w,6,color.roof);text(ctx,label,x+w/2,10,2,color.frame,w-1)}
        text(ctx,'PC-160',position(-5),21,3,color.secondary,40)
      } else paintRoadSide(ctx,color,position,length,height,pickup,options.theme.id)
      if(options.customText.enabled)text(ctx,options.customText.kidName,position(0),height-3,2.5,options.customText.textColor||color.accent,50)
    },plane?10:14))
  }
  if (pickup) {
    store('pickup-headlamps',canvas(48,36,color.primary,ctx=>{
      ctx.scale(1,36/48)
      paintRoadEnd(ctx,color,true,true)
    }))
    store('pickup-bumper',canvas(48,24,color.primary,ctx=>{
      box(ctx,0,0,48,18,color.frame)
      line(ctx,3,3,45,3,color.roof,.46)
      roundedPanel(ctx,12,10.1,24,3.1,1,'#2b303d')
      roundedPanel(ctx,18.8,5.6,10.4,5,1.3,'#eaf0f1')
      plateLettering(ctx,color,8.15/24,48/14,24)
    }))
  }
  for(const [slot,fill] of Object.entries({roof:color.roof,hood:color.primary,windshield:color.window,rear_window:color.window,front:color.primary,back:color.primary,bottom:'#64748b',cab_back:color.primary})) {
    store(slot,canvas(48,48,fill,ctx=>{
      if (!plane && (slot==='front'||slot==='back')) {
        paintRoadEnd(ctx,color,slot==='front')
      } else if (!plane && (slot==='windshield'||slot==='rear_window'||slot==='cab_back')) {
        roundedPanel(ctx,1.5,2.8,45,40.4,4.1,color.frame)
        roundedPanel(ctx,4.0,5.8,40,29.0,3.6,color.window)
        roundedPanel(ctx,4.8,24,38.4,10,2.9,'#10223c45')
        line(ctx,7.8,8.9,40.5,8.9,'#dce6ed80',.7)
        if (slot==='windshield') {
          line(ctx,11.6,36.8,22.9,31.7,'#879aa8',.75)
          line(ctx,26.2,36.8,37.5,31.7,'#879aa8',.75)
        } else {
          for (const y of [18,22,26]) line(ctx,8,y,40,y,'#6c7a86',.35)
        }
      } else if (!plane && slot==='hood') {
        ctx.save()
        ctx.globalAlpha = .61
        line(ctx,5.7,5.7,9.1,42.7,color.secondary,.62)
        line(ctx,42.3,5.7,38.9,42.7,color.secondary,.62)
        ctx.restore()
        roundedPanel(ctx,22.2,8.2,3.6,4.3,1.0,color.frame)
        roundedPanel(ctx,22.92,8.77,2.16,2.37,.54,color.accent)
      } else if (!plane && slot==='roof') {
        ctx.save()
        ctx.globalAlpha=.29
        for(const x of [7.8,40.2]) {
          line(ctx,x,4.8,x,45,color.secondary,.46)
          line(ctx,x+.59,4.8,x+.59,45,color.frame,.34)
        }
        ctx.restore()
      } else if (slot==='front'||slot==='back') {
        for(const x of [7,35])box(ctx,x,28,6,3,slot==='front'?'#fff3c4':'#dc6652')
      }
      if(slot==='roof'&&plane){box(ctx,14,31.8,10,6.6,color.secondary);text(ctx,'FIN',19,36,2,'#fff',9)}
    }))
  }
  store('pickup_deck',canvas(48,132,color.roof,ctx=>{box(ctx,0,0,48,51,bedWood);plankLines(ctx);text(ctx,'CAB',24,95,4)}))
  store('bed_floor',canvas(48,51,bedWood,plankLines))
  store('bed_side',canvas(51,16,color.primary,ctx=>line(ctx,0,1,51,1,color.accent,.6)))
  if (pickup) {
    store('bed_exterior',canvas(51,15,color.primary,ctx=>{
      box(ctx,0,11.5,51,3.5,color.frame)
      line(ctx,0,10.4,51,10.4,color.accent,.47)
      line(ctx,0,1.4,51,1.4,color.secondary,.62)
    }))
    store('bed_rim',canvas(51,3,color.roof,ctx=>line(ctx,0,1,51,1,color.secondary,.52)))
  }
  store('wing',canvas(150,160,color.secondary,ctx=>{for(const x of [7,132])box(ctx,x,0,11,160,color.accent)}))
  store('wing_mount',canvas(38,6,'#e2e8f0',ctx=>text(ctx,'GLUE',19,4,2)))
  store('fin',canvas(26,23,color.secondary,ctx=>box(ctx,0,0,26,3,color.accent)))
  store('fin_mount',canvas(26,5,'#e2e8f0',ctx=>text(ctx,'GLUE',13,3.5,2)))
  store('propeller',canvas(46,15,'#475569',ctx=>{box(ctx,0,0,4,15,color.accent);box(ctx,42,0,4,15,color.accent)}))
  store('prop_hub',canvas(8,8,color.accent,()=>{}))
  store('frame',canvas(30,30,'#475569',()=>{}))
  if (car || pickup) {
    paintRoadWheels(pickup ? 'utility' : 'alloy', color, (slot, width, height, fill, paint) => {
      store(slot, canvas(width, height, fill, paint))
    })
  }
  for(const slot of ['float_side','float_roof','float_bottom','float_nose','float_tail','float_strut','air_mount'])store(slot,canvas(40,20,slot==='air_mount'?'#e2e8f0':slot==='float_strut'?'#64748b':color.secondary,()=>{}))
  return slots
}

/** Same mounting labels in 3D, SVG, PNG and PDF; the wings are physically part of each strip. */
export function jointLivery():Map<string,HTMLCanvasElement> {
  const slots=new Map<string,HTMLCanvasElement>()
  for(const [slot,width,height] of [['joint_front',54,38],['joint_rear',54,38],['joint_pleats',54,38],['joint_strap',50,12],['joint_strap_front',50,12],['joint_strap_rear',50,12],['joint_partition',40,44]] as const) {
    const c=canvas(width,height,slot==='joint_partition'?'#64748b':'#94a3b8',ctx=>{
      if(slot==='joint_front'||slot==='joint_rear'){box(ctx,0,0,width,height,'#e2e8f0');text(ctx,slot==='joint_front'?'FRONT':'REAR',slot==='joint_front'?width*.083:width*.917,height*.5,1.7,'#334155',8)}
      if(slot==='joint_strap_front'||slot==='joint_strap_rear'){box(ctx,0,0,width,height,'#e2e8f0');text(ctx,slot==='joint_strap_front'?'FRONT':'REAR',slot==='joint_strap_front'?5:45,7,1.7,'#334155',9)}
      if(slot==='joint_pleats')for(let x=9;x<=45;x+=6)line(ctx,x,0,x,height,'#475569',.2)
    })
    slots.set(slot,c);slots.set(`${slot}_3d`,c)
  }
  return slots
}
