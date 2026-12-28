import { SUSPENDED_MONORAIL } from '../core/schema/models/transport/expanded/suspendedMonorail'
import { ellipse, line, mountingBox, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'

const model = SUSPENDED_MONORAIL
const colors: Colors = {
  primary:'#ebece6',secondary:'#fbf7ec',accent:'#d5833e',roof:'#aebcc0',window:'#325773',frame:'#273c4b',
}

function pane(ctx: CanvasRenderingContext2D, c: Colors, x: number, y: number, width: number, height: number) {
  ctx.beginPath()
  ctx.roundRect(x,y,width,height,.85)
  ctx.fillStyle = c.window
  ctx.fill()
  rect(ctx,'#223e55',x+.48,y+height*.72,width-.96,height*.19)
  rect(ctx,'#96aab5',x+.68,y+.67,width-1.36,.28)
}

function bodySide(ctx: CanvasRenderingContext2D, c: Colors) {
  const length = model.carLength
  const height = model.roof - model.floor
  ctx.save()
  ctx.scale(1/length, 1/height)
  rect(ctx,c.primary,0,0,length,height)
  rect(ctx,c.secondary,0,4.2,length,4.9)
  rect(ctx,c.frame,0,8, length, 10.7)
  rect(ctx,c.accent,0,19.15,length,2.2)
  rect(ctx,c.frame,0,26.4,length,2.6)
  for (const x of [11.5,35.5,48.4,61.3,74.2,102.2]) pane(ctx,c,x,9.23,10.4,8.15)
  for (const x of [23,89.2]) {
    rect(ctx,c.roof,x,7.64,11.2,17.55)
    rect(ctx,c.primary,x+.38,7.98,10.44,16.88)
    pane(ctx,c,x+1.02,9.17,4.19,8.32)
    pane(ctx,c,x+5.99,9.17,4.19,8.32)
    rect(ctx,c.frame,x+5.48,8.07,.25,16.68)
    rect(ctx,c.accent,x+4.5,19.83,2.15,.63)
    rect(ctx,c.frame,x+.72,24.68,9.76,.36)
  }
  for (const x of [4.6,115.1]) {
    rect(ctx,c.roof,x,21.8,4.2,2)
    for (let i=0;i<4;i++) rect(ctx,c.frame,x+.37+i*.96,22.35,.52,.83)
  }
  ctx.restore()
  const aspect = length/height
  surfaceLabel(ctx,'LANWAN',{color:c.frame,x:.50,y:23.8/height,height:2.45/height,width:20/length,aspect})
  surfaceLabel(ctx,'L07',{color:c.frame,x:.635,y:23.8/height,height:1.76/height,width:5/length,aspect})
}

function cabinRoof(ctx: CanvasRenderingContext2D, c: Colors) {
  const width = 2*(model.halfBodyWidth-model.bevel)
  rect(ctx,c.roof)
  for (const x of [.065,.914]) rect(ctx,c.secondary,x,.035,.021,.93)
  for (const y of [.205,.70]) {
    rect(ctx,c.primary,.25,y,.50,.09)
    for (let n=0;n<7;n++) rect(ctx,c.frame,.29+n*.065,y+.02,.017,.05)
  }
  for (const [index,z] of model.hangerCenters.entries()) {
    const x = .5-model.neckHalfWidth/width
    const y = .5+(z-model.shoeLength/2)/96
    rect(ctx,c.secondary,x,y,2*model.neckHalfWidth/width,model.shoeLength/96)
    mountingBox(ctx,c.frame,x,y,2*model.neckHalfWidth/width,model.shoeLength/96)
    surfaceLabel(ctx,`H${index+1}`,{color:c.frame,x:.30,y:y+model.shoeLength/192,height:1.8/96,width:.23,aspect:width/96})
  }
}

const paint: Painter = (slot,ctx,c) => {
  switch (slot) {
    case 'lanwan-side':
      bodySide(ctx,c)
      break
    case 'lanwan-roof':
      cabinRoof(ctx,c)
      break
    case 'lanwan-windshield':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.10,.10,.80,.80)
      rect(ctx,c.window,.15,.14,.70,.67)
      rect(ctx,c.frame,.486,.16,.028,.66)
      rect(ctx,'#8da5b4',.168,.29,.665,.032)
      break
    case 'lanwan-end':
      rect(ctx,c.secondary)
      rect(ctx,c.frame,.08,.12,.84,.58)
      rect(ctx,c.window,.13,.26,.74,.38)
      rect(ctx,c.frame,.486,.26,.028,.38)
      rect(ctx,c.accent,0,.735,1,.085)
      for (const x of [.16,.84]) {
        ellipse(ctx,c.frame,x,.787,.068,.072)
        ellipse(ctx,'#faf1c9',x,.787,.042,.044)
      }
      surfaceLabel(ctx,'07',{color:c.secondary,x:.50,y:.195,height:.095,width:.23,aspect:21.8/18.1})
      break
    case 'lanwan-shoulder':
      rect(ctx,c.roof)
      rect(ctx,c.secondary,0,.06,1,.20)
      break
    case 'lanwan-skirt':
      rect(ctx,c.frame)
      rect(ctx,c.accent,0,.80,1,.12)
      break
    case 'lanwan-floor':
    case 'lanwan-hanger-pad':
      rect(ctx,c.frame)
      break
    case 'lanwan-hanger':
      rect(ctx,c.frame)
      rect(ctx,'#70868d',.065,.19,.87,.12)
      rect(ctx,'#acb9b7',.21,.37,.58,.046)
      break
    case 'lanwan-shoe':
      rect(ctx,'#52636d')
      rect(ctx,'#8f9b9f',.06,.19,.88,.20)
      break
    case 'lanwan-beam-wall':
      rect(ctx,'#536571')
      rect(ctx,'#82929b',0,.12,1,.075)
      rect(ctx,'#344956',0,.74,1,.19)
      for (let i=1;i<13;i++) {
        const x=i/13
        rect(ctx,'#6d818b',x,.24,.007,.45)
        for (const y of [.281,.636]) ellipse(ctx,'#aab7ba',x+.014,y,.0022,.023)
      }
      break
    case 'lanwan-beam-ledge':
      rect(ctx,'#374b58')
      rect(ctx,'#71828a',0,.25,1,.46)
      break
    case 'lanwan-beam-roof':
      rect(ctx,'#738691')
      for (const z of model.pierCenters) {
        const left=.5+(z-7)/model.beamLength
        rect(ctx,'#c3cecc',left,0,14/model.beamLength,1)
        mountingBox(ctx,'#354a59',left+.001,.07,14/model.beamLength-.002,.86)
      }
      for (const z of model.collarCenters) {
        const width=model.collarLength/model.beamLength
        mountingBox(ctx,'#b6c3c2',.5+z/model.beamLength-width/2,.07,width,.86)
      }
      break
    case 'lanwan-collar-side':
      rect(ctx,'#445866')
      for (const x of [.14,.86]) rect(ctx,'#a0abad',x,.13,.043,.74)
      for (const x of [.27,.73]) for (const y of [.21,.78]) ellipse(ctx,'#90a1a8',x,y,.032)
      break
    case 'lanwan-collar-cap':
      rect(ctx,'#738691')
      break
    case 'lanwan-pylon':
      rect(ctx,'#c9ceca')
      rect(ctx,'#e1e5df',.10,.035,.17,.93)
      rect(ctx,'#9eadaf',.82,.025,.045,.95)
      rect(ctx,c.accent,0,.083,1,.049)
      rect(ctx,c.frame,0,.923,1,.067)
      break
    case 'lanwan-arm':
      rect(ctx,'#a4b1b5')
      rect(ctx,'#d0d9d8',0,.09,1,.11)
      rect(ctx,'#526875',0,.777,1,.14)
      break
    case 'lanwan-foot-edge':
      rect(ctx,'#556672')
      rect(ctx,c.accent,0,.14,1,.19)
      break
    case 'lanwan-foot-top':
      rect(ctx,'#adb9b7')
      for (const x of [.052,.952]) line(ctx,'#dce0d9',.008,[[x,.08],[x,.92]])
      for (const z of [.30,.68]) line(ctx,'#92a0a1',.006,[[.055,z],[.945,z]])
      rect(ctx,'#dde1d9',7/64,6/26,12/64,14/26)
      mountingBox(ctx,'#4a5b63',7.55/64,6.4/26,10.9/64,13.2/26)
      break
    default:
      rect(ctx,'#76868d')
  }
}

export const SUSPENDED_MONORAIL_ARTWORK = {
  [`${model.id}-consist`]: {colors,paint,pixelSize:(slot: string):readonly [number,number] | undefined => {
    if (slot==='lanwan-side') return [1984,464]
    if (slot==='lanwan-roof') return [352,1536]
    if (slot.startsWith('lanwan-beam-')) return [2208,216]
  }},
}
