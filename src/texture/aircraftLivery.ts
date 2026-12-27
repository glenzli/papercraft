import type { TextureTheme } from './types'
import type { BakeOptions } from './textureBaker'
import { JET_LAYOUT } from '../core/schema/models/transport/jetAirliner'
import { PROPELLER_TAIL_MOUNT, PROPELLER_WING_SPAN } from '../core/schema/models/transport/travelPlane'

type Colors = TextureTheme['colors']
type Context = CanvasRenderingContext2D
type Point = [number, number]
type Paint = (ctx: Context) => void
type Store = (slot: string, width: number, height: number, fill: string, paint?: Paint) => void

const propId = 'travel-propeller-plane-consist'
const floatId = 'twin-float-seaplane-consist'
const jetId = 'twin-engine-airliner-consist'
const helicopterId = 'rescue-helicopter-consist'

function theme(id: string, name: string, nameEn: string, target: string, primary: string, secondary: string, accent: string): TextureTheme {
  return {
    id, name, nameEn, category: 'custom', liveryStyle: 'custom',
    compatibleCategories: ['all'], targetConsistIds: [target],
    description: '原创涂装，带风挡分框、机身细节和关键安装位置。',
    descriptionEn: 'Original artwork with framed glazing, airframe details and fitting locations.',
    colors: { primary, secondary, accent, roof: primary, window: '#142f43', frame: '#526b78' },
    stripes: { style: 'single', width: 3 },
  }
}

export const AIRCRAFT_THEMES = [
  theme('plane-sky','天空蓝白','Sky blue & white',propId,'#f7f6ed','#2b6686','#edaf49'),
  theme('plane-retro','奶油复古红','Cream & vintage red',propId,'#fff2d9','#994539','#cf9b4e'),
  theme('plane-rescue','山地救援黄','Mountain rescue yellow',propId,'#f1cf67','#934534','#375164'),
  theme('jet-ocean','海洋蓝白','Ocean blue & white',jetId,'#f6f7f3','#1c5275','#429f9f'),
  theme('jet-sunset','日落橙紫','Sunset orange & plum',jetId,'#fff5e9','#79465f','#e08851'),
  theme('jet-retro','复古奶油绿','Vintage cream & green',jetId,'#faedce','#3c6e63','#d4aa62'),
  theme('heli-rescue','橙白救援','Orange & white rescue',helicopterId,'#f4f1e6','#c75832','#e8ad52'),
  theme('heli-medical','蓝白医疗','Blue & white medical',helicopterId,'#f3f7f8','#286d8e','#cd554d'),
  theme('heli-forest','森林作业绿','Forest utility green',helicopterId,'#dfe5d7','#436950','#dbab55'),
  theme('float-retro','湖畔复古红','Lakeside vintage red',floatId,'#f8edcf','#984d44','#ca9752'),
  theme('float-coast','海岸救援黄','Coastal rescue yellow',floatId,'#f1cf63','#245c72','#f7eee0'),
]

function box(ctx: Context, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

function rounded(ctx: Context, x: number, y: number, width: number, height: number, radius: number, color: string) {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fillStyle = color
  ctx.fill()
}

function trace(ctx: Context, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  points.slice(1).forEach(point => ctx.lineTo(...point))
  ctx.closePath()
}

function polygon(ctx: Context, points: Point[], fill: string) {
  trace(ctx, points)
  ctx.fillStyle = fill
  ctx.fill()
}

function circle(ctx: Context, x: number, y: number, radius: number, color: string) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
}

function line(ctx: Context, x: number, y: number, x2: number, y2: number, color: string, width = .28) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x2, y2)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function text(ctx: Context, value: string, x: number, y: number, size: number, color: string, width: number) {
  ctx.fillStyle = color
  ctx.font = '700 ' + size + 'px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(value, x, y, width)
}

function glass(ctx: Context, points: Point[], c: Colors) {
  ctx.save()
  polygon(ctx, points, c.window)
  ctx.clip()
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  const w = Math.max(...xs) - x
  const h = Math.max(...ys) - y
  polygon(ctx, [[x,y],[x+w,y],[x+w,y+h*.14],[x,y+h*.51]], '#487083')
  ctx.restore()
  trace(ctx, points)
  ctx.strokeStyle = c.frame
  ctx.lineWidth = .26
  ctx.stroke()
}

function fitting(ctx: Context, name: string, x: number, y: number, width: number, height: number) {
  box(ctx, x, y, width, height, '#e1e7e9')
  text(ctx, name, x + width / 2, y + height * .67, Math.min(2, height * .42), '#526571', width - 1)
}

function aircraftMark(options: BakeOptions, fallback: string) {
  return options.customText.enabled && options.customText.kidName.trim() ? options.customText.kidName : fallback
}

function bakeJet(put: Store, c: Colors, options: BakeOptions) {
  const legacy = options.surfaceSlots?.has('jet_cockpit')
  // Earlier model packages retain their shorter UV chart and matching assembly marks.
  const oldBarrel = options.surfaceSlots?.has('jet_left') && !options.surfaceSlots.has('jet_fuselage_left')
  const {rear,front} = oldBarrel ? {rear:-68,front:70} : JET_LAYOUT.barrel
  const tail = oldBarrel ? {rear:-64,front:-42} : JET_LAYOUT.tailplane
  const fin = oldBarrel ? {rear:-66,front:-42} : JET_LAYOUT.fin
  const width = front-rear
  const prefix = oldBarrel ? 'jet_' : 'jet_fuselage_'
  const mark = aircraftMark(options, options.theme.id === 'jet-sunset' ? 'SOLSTICE' : options.theme.id === 'jet-retro' ? 'MERIDIAN' : 'PELAGIC')
  for (const side of ['left', 'right']) {
    put(prefix + side, width, 28, c.primary, ctx => {
      const pos = (z: number) => side === 'left' ? z - rear : front - z
      box(ctx, 0, 18, width, 10, c.secondary)
      box(ctx, 0, 17.1, width, .65, c.accent)
      polygon(ctx, [[pos(rear),5],[pos(rear+10),6],[pos(rear+34),18],[pos(rear+11),22],[pos(rear),22]], c.secondary)
      polygon(ctx, [[pos(rear),8],[pos(rear+8),8],[pos(rear+30),18],[pos(rear+22),18]], c.accent)
      for (let z = rear+20; z <= front-19; z += 5.5) {
        rounded(ctx, pos(z)-1.32, 9.7, 2.64, 3.2, .62, c.window)
        line(ctx,pos(z)-.75,10.15,pos(z)+.6,10.15,'#79959e',.22)
      }
      for (const z of [rear+11,front-11]) {
        rounded(ctx,pos(z)-2.1,7.6,4.2,11.2,1,c.frame)
        rounded(ctx,pos(z)-1.85,7.85,3.7,10.7,.8,c.primary)
        rounded(ctx,pos(z)-.8,9.15,1.6,1.9,.35,c.window)
        line(ctx,pos(z)+.55,13.4,pos(z)+1.3,13.4,c.frame,.32)
      }
      fitting(ctx,'WING',Math.min(pos(JET_LAYOUT.wing.rear),pos(JET_LAYOUT.wing.front)),11,JET_LAYOUT.wing.front-JET_LAYOUT.wing.rear,6)
      fitting(ctx,'TAIL',Math.min(pos(tail.rear),pos(tail.front)),11,tail.front-tail.rear,6)
      text(ctx,mark,pos(23),7,4.25,c.secondary,54)
      text(ctx,'A I R W A Y S',pos(23),24.2,2.25,c.primary,50)
      text(ctx,oldBarrel?'PC–220':'PC–246',pos(-29),22.6,2.3,c.primary,26)
    })
  }

  if (legacy) {
    put('jet_nose', 28, 25, c.primary)
    put('jet_cockpit', 30, 25, c.primary, ctx => {
      glass(ctx, [[4,7],[14,7],[14,16],[3,17]],c)
      glass(ctx, [[16,7],[26,7],[27,17],[16,16]],c)
    })
    put('jet_wing', 60, 60, c.primary, ctx => box(ctx, 0, 0, 60, 5, c.accent))
  } else {
    put('jet_nose', 72, 40, c.primary, ctx => {
      polygon(ctx, [[0,0],[8,0],[12.2,40],[0,40]], c.secondary)
      polygon(ctx, [[65,0],[72,0],[72,40],[53.8,40]], c.secondary)
      line(ctx, 8.5,0,13,40,c.accent,.55)
      line(ctx, 64.5,0,53,40,c.accent,.55)
      polygon(ctx, [[16.8,25.5],[20.8,14],[24,10],[42,10],[46,14],[49.2,25.5],[44.5,28],[38.2,23.5],[27.8,23.5],[21.5,28]], '#738997')
      const panes: Point[][] = [
        [[17.8,25],[21.2,15.3],[23.2,15.3],[21.2,26.6]],
        [[22.3,26.6],[24,13.7],[27,11.2],[28.8,22.3]],
        [[29.7,22.3],[27.8,11.2],[32.5,11.2],[32.5,22.3]],
      ]
      for (const pane of panes) {
        glass(ctx, pane, c)
        glass(ctx, pane.map(([x,y]) => [66-x,y]), c)
      }
      line(ctx,23.6,7,42.4,7,'#bac6c7',.22)
    })
    put('jet_radome', 10.2, 10.2, c.primary, ctx => line(ctx, 2,8.4,8.2,8.4,'#9cadb1'))
  }

  put('jet_tail', 30, 30, c.primary, ctx => box(ctx, 0,24,30,3,c.secondary))
  const pad = (14 * Math.sin(Math.PI/12) - 3) * 8 / (28 * Math.sin(Math.PI/12))
  put(prefix+'roof',8,width,c.roof,ctx => fitting(ctx,'FIN',pad,front-fin.front,4-pad,fin.front-fin.rear))
  put(prefix+'belly',8,width,c.secondary,ctx => fitting(ctx,'STAND',pad,front-JET_LAYOUT.stand.front,8-2*pad,JET_LAYOUT.stand.front-JET_LAYOUT.stand.rear))
  for (const side of ['left','right']) {
    put('jet_wing_' + side, 60, 85, '#e6e9e7', ctx => {
      const tip = side === 'left' ? 85 : 0
      polygon(ctx,[[0,11],[14,16],[14,70],[0,75]],'#cbd5d6')
      line(ctx,15,15,15,72,'#a5b4b8',.32)
      line(ctx,19,20,19,69,'#b1bec0',.25)
      box(ctx,0,tip===0?0:76,60,9,c.secondary)
      box(ctx,0,tip===0?8:76,60,1.25,c.accent)
    })
  }
  put('jet_tailplane',46,46,'#e0e7e6',ctx => line(ctx,10,2,10,44,'#9dadb2',.4))
  put('jet_fin',40,34,c.secondary, ctx => {
    polygon(ctx,[[0,34],[10,34],[40,6],[40,0],[34,0]],c.accent)
    polygon(ctx,[[6,34],[10,34],[40,8],[40,5]],c.primary)
  })
  put('jet_winglet',26,12,c.secondary,ctx => polygon(ctx,[[0,12],[26,4],[26,1],[0,9]],c.accent))
  put('jet_engine',20,32,c.primary,ctx => {
    box(ctx,0,0,20,2.7,'#a0afb5')
    box(ctx,0,3.6,20,1.35,c.accent)
    box(ctx,0,5.2,20,20,c.secondary)
    box(ctx,0,26.8,20,5.2,'#809198')
    line(ctx,0,29.2,20,29.2,'#aebbc0',.36)
  })
  put('jet_pylon',16,16,c.primary)
  put('jet_intake',16,16,'#869ca3',ctx => {
    circle(ctx,8,8,6.9,'#c6d2d3')
    circle(ctx,8,8,6.45,'#182c3a')
    for (let i=0; i<14; i++) {
      const angle = i*Math.PI/7
      polygon(ctx,[
        [8+2*Math.cos(angle),8+2*Math.sin(angle)],
        [8+5.9*Math.cos(angle+.3),8+5.9*Math.sin(angle+.3)],
        [8+5.5*Math.cos(angle+.48),8+5.5*Math.sin(angle+.48)],
        [8+2*Math.cos(angle+.3),8+2*Math.sin(angle+.3)],
      ],'#56707a')
    }
    circle(ctx,8,8,1.8,'#8f9fa7')
    circle(ctx,8,8,.56,'#dce5e7')
  })
  put('jet_exhaust',16,16,'#8e9ca0',ctx => {
    circle(ctx,8,8,5.8,'#354c56')
    circle(ctx,8,8,4.4,'#263d48')
    circle(ctx,8,8,1.85,'#748b8d')
  })
  put('stand',70,70,'#c5d0d4')
  put('stand_top',70,70,'#e0e8e9',ctx => fitting(ctx,'POST',32,23,6,24))
  put('stand_post',24,12,'#b7c6cc')
}

function bakeHelicopter(put: Store, c: Colors, options: BakeOptions) {
  const legacy = options.surfaceSlots?.has('side_left')
  const mark = aircraftMark(options, options.theme.id === 'heli-medical' ? 'MEDICAL' : options.theme.id === 'heli-forest' ? 'FOREST SERVICE' : 'RESCUE')
  for (const side of ['left','right']) {
    put('heli_' + side,90,28,c.primary,ctx => {
      const pos = (z: number) => side === 'left' ? z+45 : 45-z
      const shape = (points: Point[], fill: string) => polygon(ctx,points.map(([z,y]) => [pos(z),y]),fill)
      shape([[-45,17],[-12,17],[5,20],[41,19],[45,22],[45,28],[-45,28]],c.secondary)
      shape([[-45,16],[-13,16],[3,19],[40,18.4],[43,19.3],[4,20],[-13,17.2],[-45,17.2]],c.accent)
      shape([[-26,10],[-7,8.6],[-7,15.6],[-25,15.6]],c.frame)
      const sideGlass = (points: Point[]) => glass(ctx, points.map(([z,y]) => [pos(z),y]), c)
      sideGlass([[-25.2,10.55],[-8,9.2],[-8,15],[-24.3,15]])
      sideGlass([[-3.5,8.5],[9.5,8.5],[11.8,15.1],[-3.5,15.1]])
      sideGlass([[13,8.7],[23,10.4],[33.2,14.6],[32.5,17.1],[14.4,15.1]])
      line(ctx,pos(-5),8.5,pos(-5),18.5,c.frame,.24)
      line(ctx,pos(13),15.4,pos(13),22.2,c.frame,.22)
      line(ctx,pos(-.5),16.65,pos(3.5),16.65,c.frame,.42)
      text(ctx,mark,pos(-14),23.2,2.9,c.primary,42)
      rounded(ctx,pos(33)-1.2,19.7,2.4,1.15,.32,'#dfe7e4')
    })
    if (legacy) put('side_' + side,90,50,c.primary,ctx => {
      const pos = (z: number) => side === 'left' ? z+45 : 45-z
      box(ctx,0,29,90,6,c.secondary)
      rounded(ctx,Math.min(pos(-18),pos(27)),7.5,45,12,1,c.window)
      line(ctx,pos(5),7.5,pos(5),19.5,c.primary,1.3)
      text(ctx,mark,pos(-3),34,3.5,c.primary,46)
    })
  }
  put('heli_roof',34,90,c.roof,ctx => {
    polygon(ctx,[[5,6.1],[9.2,4.2],[24.8,4.2],[29,6.1],[32,14],[29.3,21.5],[25.2,25],[8.8,25],[4.7,21.5],[2,14]],'#79909a')
    const panes: Point[][] = [
      [[5.5,7.25],[8.4,6.2],[8.6,22.4],[5.35,20.5],[2.9,14.2]],
      [[9.5,6],[16.35,5.35],[16.35,23.9],[9.7,23.45]],
    ]
    for(const pane of panes) {
      glass(ctx,pane,c)
      glass(ctx,pane.map(([x,y])=>[34-x,y]),c)
    }
    polygon(ctx,[[9,29],[14,26.5],[20,26.5],[25,29],[24,31],[10,31]],c.accent)
    fitting(ctx,'MAST',14,41,6,8)
    line(ctx,14.7,52,14.7,59,c.frame,.25)
    line(ctx,19.3,52,19.3,59,c.frame,.25)
    for(let y=53;y<59;y+=1.5) line(ctx,15.4,y,18.6,y,c.frame,.3)
  })
  put('heli_chin',16,12,c.secondary,ctx => {
    box(ctx,0,0,16,3,c.primary)
    rounded(ctx,5.5,7,5,2.2,.65,'#405963')
    rounded(ctx,6.3,7.4,3.4,1.4,.38,'#e6eee2')
  })
  put('heli_cabin_back',24,16,c.secondary,ctx => fitting(ctx,'BOOM',7,0,10,10))
  put('heli_belly',34,90,c.secondary,ctx => {
    for(const x of [2.5,26.5]) for (const y of [24,60]) fitting(ctx,'LEG',x,y,5,6)
  })
  if (legacy) {
    put('roof',40,40,c.roof)
    put('front',40,40,c.window,ctx => line(ctx,20,0,20,40,c.primary,1.1))
    put('back',40,40,c.primary)
    put('bottom',40,40,c.secondary)
  }
  put('heli_boom',48,14,c.secondary,ctx => {
    box(ctx,0,0,48,3,c.primary)
    polygon(ctx,[[0,14],[10,0],[14,0],[3.7,14]],c.accent)
  })
  put('heli_hub',20,20,'#697d84',ctx => box(ctx,0,0,20,4,c.accent))
  put('heli_skid',34,25,'#4c666c',ctx => line(ctx,2,2,32,2,'#8da5a6',.55))
  put('heli_fin',33,24,c.secondary,ctx => polygon(ctx,[[0,24],[33,5],[33,1],[0,19]],c.accent))
  for(const slot of ['heli_rotor','heli_tail_rotor']) put(slot,60,60,'#3d555e',ctx => {
    for(const edge of [0,55]) {
      box(ctx,edge,0,5,60,c.accent)
      box(ctx,0,edge,60,5,c.accent)
    }
    circle(ctx,30,30,3.35,'#789095')
  })
}

function bakePropellerPlane(put: Store, c: Colors, options: BakeOptions) {
  const sea = options.consistId === floatId
  const mark = aircraftMark(options, sea ? 'LAKE SERVICE' : options.theme.id === 'plane-rescue' ? 'ALPINE' : 'AERO CLUB')
  const tapered = !options.surfaceSlots || options.surfaceSlots.has('plane_tapered_roof')
  const bodySlot = tapered ? 'plane_tapered_' : 'plane_'
  const tail = tapered ? PROPELLER_TAIL_MOUNT : { rear: -44, front: -28 }
  const fin = tapered ? PROPELLER_TAIL_MOUNT : { rear: -48, front: -26 }
  for(const side of ['left','right']) {
    put(bodySlot + side,160,24,c.primary,ctx => {
      const pos = (z: number) => side === 'left' ? z+80 : 80-z
      const shape = (points: Point[], fill: string) => polygon(ctx,points.map(([z,y])=>[pos(z),y]),fill)
      shape([[-80,12],[-39,14],[8,17.1],[44,16.7],[70,13],[80,11.7],[80,24],[-80,24]],c.secondary)
      shape([[-80,10.75],[-40,12.95],[8,15.9],[44,15.4],[69,11.8],[80,10.5],[80,11.4],[69,12.7],[44,16.1],[8,16.6],[-40,13.7],[-80,11.5]],c.accent)
      const sideGlass = (points: Point[]) => glass(ctx,points.map(([z,y])=>[pos(z),y]),c)
      sideGlass([[5.5,6.65],[26.7,6.65],[29,12.4],[7.2,12.4]])
      sideGlass([[30,6.65],[43.4,6.65],[53.6,10.2],[48.4,12.1],[32.6,12.1]])
      line(ctx,pos(3.2),6.4,pos(4),16.45,c.frame,.26)
      line(ctx,pos(32),12.55,pos(33),16.75,c.frame,.24)
      line(ctx,pos(25.5),13.45,pos(29.2),13.45,c.frame,.48)
      text(ctx,mark,pos(-17.5),21.35,2.6,c.primary,49)
      fitting(ctx,'WING',Math.min(pos(-18),pos(20)),6,38,6)
      fitting(ctx,'TAIL',Math.min(pos(tail.rear),pos(tail.front)),tapered?6.6:6,tail.front-tail.rear,tapered?5.4:6)
      for(let z=62;z<74;z+=2.5) line(ctx,pos(z),8.45,pos(z-.85),10.6,c.frame,.38)
    })
  }
  put(bodySlot + 'roof',24,160,c.roof,ctx => {
    polygon(ctx,[[3,35.8],[4.9,27],[7.4,22.45],[16.6,22.45],[19.1,27],[21,35.8]],'#849ca5')
    const pane: Point[]=[[4.0,34.95],[5.75,27.2],[8,23.4],[11.55,23.4],[11.55,34.95]]
    glass(ctx,pane,c)
    glass(ctx,pane.map(([x,y])=>[24-x,y]),c)
    polygon(ctx,[[11.1,1],[12.9,1],[13.3,13.5],[12,19],[10.7,13.5]],c.accent)
    line(ctx,8,15.8,16,15.8,c.frame,.23)
    fitting(ctx,'FIN',tapered?7.5:7,80-fin.front,tapered?4.5:5,fin.front-fin.rear)
  })
  put('plane_cowl_cap',15.2,12.2,c.primary,ctx => {
    for(const x of [1.6,10.1]) {
      rounded(ctx,x,4,3.5,2.3,.68,c.window)
      line(ctx,x+.45,4.65,x+3.05,4.65,'#91a3a9',.25)
    }
    circle(ctx,7.6,5.4,2.35,c.frame)
  })
  put('plane_tail_cap',16,16,c.primary)
  put('plane_belly',24,160,c.secondary,ctx => {
    if(sea) for(const x of [6.5,12.5]) for(const y of [57,97]) fitting(ctx,'STRUT',x,y,5,6)
  })
  const oldWing = options.surfaceSlots?.has('wing') && !options.surfaceSlots.has('plane_wing')
  const span = oldWing ? 150 : PROPELLER_WING_SPAN
  put(oldWing?'wing':'plane_wing',span,160,'#e8ebdf',ctx => {
    const paintWingtip = (x: number) => {
      box(ctx,x,0,16,160,c.secondary)
      for(const y of [79,93]) line(ctx,x,y,x+16,y,'#6a8189',.25)
    }
    paintWingtip(0)
    paintWingtip(span-16)
    box(ctx,16,0,2.5,160,c.accent)
    box(ctx,span-18.5,0,2.5,160,c.accent)
    line(ctx,7,93,span/2-10,93,'#9caba8',.45)
    line(ctx,span/2+10,93,span-7,93,'#9caba8',.45)
    line(ctx,20,86,span/2-12,86,'#adb9b3',.22)
    line(ctx,span/2+12,86,span-20,86,'#adb9b3',.22)
  })
  put('fin',26,23,c.secondary,ctx => {
    polygon(ctx,[[0,18],[26,6],[26,2],[0,14]],c.accent)
    polygon(ctx,[[0,21],[26,9],[26,7.9],[0,19.9]],c.primary)
  })
  put('wing_mount',38,6,'#e1e7e9',ctx=>text(ctx,'GLUE',19,4,2,'#526571',35))
  put('fin_mount',26,5,'#e1e7e9',ctx=>text(ctx,'GLUE',13,3.5,1.7,'#526571',24))
  put('propeller',46,16,'#354c5a',ctx => {
    box(ctx,0,0,4,16,c.accent)
    box(ctx,42,0,4,16,c.accent)
    line(ctx,4.3,5.3,17.2,6.7,'#809296',.45)
    line(ctx,28.8,9,41.7,10.5,'#809296',.45)
  })
  put('prop_hub',11,11,'#82969b')
  put('prop_spinner',11,11,c.secondary,ctx => {
    box(ctx,0,0,11,1.65,c.accent)
    line(ctx,2.4,4.1,6.6,2.4,c.primary,.58)
  })
  if (sea) {
    put('float_side',115,8,c.primary,ctx => {
      box(ctx,0,4.7,115,3.3,c.secondary)
      line(ctx,0,4.3,115,4.3,c.accent,.55)
      polygon(ctx,[[0,0],[13,0],[24,8],[0,8]],c.secondary)
      polygon(ctx,[[115,0],[102,0],[91,8],[115,8]],c.secondary)
    })
    put('float_roof',115,14,c.primary,ctx => {
      box(ctx,0,5.4,115,3.2,'#b0b7b1')
      line(ctx,0,7,115,7,'#d8dcd4',.52)
    })
    put('float_bottom',30,14,c.secondary)
    put('float_nose',20,14,c.secondary,ctx => line(ctx,0,10,20,10,c.accent,.55))
    put('float_tail',20,14,c.secondary)
    put('float_strut',12,18,'#778c94',ctx => line(ctx,3,0,3,18,'#b9c7c9',.55))
  }
}

export function bakeAircraftLivery(options: BakeOptions): Map<string, HTMLCanvasElement> | null {
  const id = options.consistId
  const propellerPlane = id === propId || id === floatId
  if (!propellerPlane && id !== jetId && id !== helicopterId) return null
  // Earlier exported propeller models use the original side and roof slots.
  const slots = options.surfaceSlots
  if (propellerPlane && slots?.has('side_left') && !slots.has('plane_left') && !slots.has('plane_tapered_left')) return null

  const colors = { ...options.theme.colors, ...(options.useCustomColors ? options.customColors : {}) }
  const textures = new Map<string, HTMLCanvasElement>()
  const put: Store = (slot,width,height,fill,paint) => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width * 10)
    canvas.height = Math.ceil(height * 10)
    const ctx = canvas.getContext('2d')!
    ctx.scale(canvas.width/width,canvas.height/height)
    box(ctx,0,0,width,height,fill)
    paint?.(ctx)
    textures.set(slot,canvas)
    textures.set(slot + '_3d',canvas)
  }

  if (propellerPlane) bakePropellerPlane(put,colors,options)
  else if (id === jetId) bakeJet(put,colors,options)
  else bakeHelicopter(put,colors,options)
  put('air_mount',24,6,'#e1e7e9',ctx=>text(ctx,'GLUE',12,4,2,'#526571',20))
  return textures
}
