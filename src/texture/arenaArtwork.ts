import { ARENA_ART, TWIN_CANOPY_ARENA_ID } from '../core/schema/models/buildings/twinCanopyArena'
import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']
type Point = [number, number]

function block(ctx: CanvasRenderingContext2D, color: string, x=0, y=0, w=1, h=1) {
  ctx.fillStyle = color
  ctx.fillRect(x,y,w,h)
}

function line(ctx: CanvasRenderingContext2D, a: Point, b: Point, color: string, width: number) {
  ctx.beginPath()
  ctx.moveTo(...a)
  ctx.lineTo(...b)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function label(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color: string) {
  ctx.fillStyle = color
  ctx.font = `600 ${size}px ui-sans-serif, sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText(value,x,y)
}

function court(ctx: CanvasRenderingContext2D, c: Colors) {
  block(ctx,c.primary)
  const unitX = 2*ARENA_ART.halfWidth
  const unitZ = 2*ARENA_ART.halfLength
  const x = (mm: number) => .5+mm/unitX
  const y = (mm: number) => .5+mm/unitZ
  const area = (color: string, left: number, near: number, width: number, length: number) =>
    block(ctx,color,x(left),y(near),width/unitX,length/unitZ)
  const mark = (a: Point, b: Point, color='#f9efe5', width=.0045) =>
    line(ctx,[x(a[0]),y(a[1])],[x(b[0]),y(b[1])],color,width)
  const ellipse = (cx: number, cy: number, radius: number, from=0, to=2*Math.PI) => {
    ctx.beginPath()
    ctx.ellipse(x(cx),y(cy),radius/unitX,radius/unitZ,0,from,to)
    ctx.strokeStyle = '#f9efe5'
    ctx.lineWidth = .0045
    ctx.stroke()
  }

  area('#c8d2ec',-48,-59,96,118)
  area('#e1e6f3',-43,-55,86,110)
  for (let z=-60;z<=60;z+=10) mark([-49,z],[49,z],'#a9b5d2',.002)
  for (const col of [-46,-39,39,46]) mark([col,-60],[col,60],'#f4f5fb',.004)
  area(c.frame,-22,-40,44,80)
  area('#e7b787',-19,-36,38,72)
  const wood = ['#e9c798','#f0d3aa','#eecba0','#f1d6af','#e5c498']
  for (let i=0;i<15;i++) {
    const along = -19 + (i*38)/15
    area(wood[i%wood.length],along,-36,38/15-.15,72)
    for (let z=-37 + (i%4)*3.8;z<34;z+=15) mark([along,z],[along+2.45,z],'#c5a078',.0018)
  }

  ctx.strokeStyle = '#faf0df'
  ctx.lineWidth = .005
  ctx.strokeRect(x(-17.3),y(-32.5),34.6/unitX,65/unitZ)
  mark([-17.3,0],[17.3,0])
  area(c.accent,-5.8,-32.5,11.6,12.2)
  area(c.accent,-5.8,20.3,11.6,12.2)
  ctx.strokeStyle = '#faf0df'
  ctx.lineWidth = .0045
  ctx.strokeRect(x(-5.8),y(-32.5),11.6/unitX,12.2/unitZ)
  ctx.strokeRect(x(-5.8),y(20.3),11.6/unitX,12.2/unitZ)
  ellipse(0,0,5.1)
  ellipse(0,-20.3,5.8,0,Math.PI)
  ellipse(0,20.3,5.8,Math.PI,2*Math.PI)
  ellipse(0,-32,14.6,0,Math.PI)
  ellipse(0,32,14.6,Math.PI,2*Math.PI)
  mark([-2.8,-29],[2.8,-29])
  mark([-2.8,29],[2.8,29])
  mark([-3.1,2.2],[0,-2.4],c.frame,.012)
  mark([0,-2.4],[3.1,2.2],c.accent,.012)

  ctx.save()
  ctx.setLineDash([.009,.008])
  ctx.strokeStyle = c.frame
  ctx.lineWidth = .0035
  for (const mount of ARENA_ART.mounts) {
    const left = Math.min(...mount.corners.map(([x])=>x))
    const right = Math.max(...mount.corners.map(([x])=>x))
    const near = Math.min(...mount.corners.map(([,z])=>z))
    const far = Math.max(...mount.corners.map(([,z])=>z))
    ctx.strokeRect(x(left),y(near),(right-left)/unitX,(far-near)/unitZ)
    label(ctx,mount.code,x((left+right)/2),y((near+far)/2)+.012,.038,c.frame)
  }
  ctx.restore()
}

function seats(ctx: CanvasRenderingContext2D, slot: string, c: Colors) {
  const row = Number(slot.slice(-1))
  const perWing = slot.includes('-side-') ? 12 : 6
  const cell = .43 / perWing
  block(ctx,c.frame)
  block(ctx,c.roof,0,.13,1,.71)
  block(ctx,'#b4bdde',.475,0,.05,1)
  block(ctx,'#d9e1f3',0,.88,1,.088)
  for (const start of [.025,.546]) for (let i=0;i<perWing;i++) {
    const x = start+i*cell
    block(ctx,c.frame,x,.20,cell*.78,.50)
    block(ctx,row===2 ? '#8ba4f2' : '#5a78d3',x+.002,.29,cell*.78-.004,.30)
    block(ctx,'#bbc9f5',x+.002,.29,cell*.78-.004,.038)
  }
}

function concourse(ctx: CanvasRenderingContext2D, c: Colors, code: string) {
  block(ctx,c.primary)
  block(ctx,c.frame,0,.77,1,.23)
  for (let bay=0;bay<7;bay++) {
    const x = bay/7
    block(ctx,c.frame,x+.016,.16,.109,.55)
    block(ctx,c.window,x+.029,.23,.082,.42)
    block(ctx,'#a6b4e5',x+.032,.26,.023,.34)
    block(ctx,c.frame,x+.066,.22,.010,.45)
  }
  block(ctx,c.roof,0,0,1,.15)
  block(ctx,c.accent,0,.102,1,.065)
  block(ctx,c.frame,.37,.585,.26,.337)
  label(ctx,code,.50,.806,.126,c.secondary)
}

function paintArena(slot: string, ctx: CanvasRenderingContext2D, c: Colors) {
  if (slot.startsWith('arena-seat-')) {
    seats(ctx,slot,c)
    return
  }
  if (slot.startsWith('arena-concourse-')) {
    concourse(ctx,c,slot.slice(-2))
    return
  }

  switch (slot) {
    case 'arena-court':
      court(ctx,c)
      break
    case 'arena-canopy-inner':
    case 'arena-canopy-top': {
      const roof = ctx.createLinearGradient(0,0,0,1)
      roof.addColorStop(0,c.secondary)
      roof.addColorStop(.75,slot==='arena-canopy-inner'?'#d6def5':'#eceefa')
      roof.addColorStop(1,'#b7c3e8')
      ctx.fillStyle = roof
      ctx.fillRect(0,0,1,1)
      for (const u of [.07,.24,.41,.58,.75,.92]) {
        line(ctx,[u,0],[u,1],'#a0acd3',.0055)
        line(ctx,[u+.009,0],[u+.009,1],c.secondary,.004)
      }
      block(ctx,c.accent,0,.064,1,.070)
      block(ctx,c.frame,0,.95,1,.033)
      break
    }
    case 'arena-canopy-wall':
    case 'arena-canopy-fascia':
      block(ctx,slot==='arena-canopy-wall'?c.primary:c.roof)
      block(ctx,c.accent,0,.22,1,.105)
      block(ctx,c.secondary,0,.085,1,.047)
      for (const u of [.07,.24,.41,.58,.75,.92]) block(ctx,'#899bc9',u,.33,.012,.67)
      break
    case 'arena-rib':
      block(ctx,c.accent)
      block(ctx,'#f6ae94',0,.02,1,.053)
      block(ctx,c.frame,0,.81,1,.041)
      break
    case 'arena-upper-walk':
      block(ctx,'#cbd4ee')
      block(ctx,c.frame,0,.06,1,.045)
      block(ctx,c.secondary,0,.82,1,.09)
      ctx.save()
      ctx.strokeStyle = c.frame
      ctx.lineWidth = .005
      ctx.setLineDash([.014,.014])
      for (const foot of ARENA_ART.ribFeet) ctx.strokeRect(...foot)
      ctx.restore()
      break
    case 'arena-riser':
      block(ctx,'#657bc2')
      block(ctx,c.frame,0,.02,1,.21)
      block(ctx,'#d4dcf3',.475,0,.05,1)
      break
    case 'arena-cheek':
      block(ctx,'#c7d2ec')
      block(ctx,c.frame,0,.79,1,.21)
      block(ctx,c.accent,0,.72,1,.062)
      break
    case 'arena-base-edge':
      block(ctx,c.frame)
      block(ctx,c.roof,0,.11,1,.71)
      block(ctx,'#c0c8e4',0,.085,1,.075)
      break
    default:
      block(ctx,c.secondary)
  }
}

export const ARENA_ARTWORK = {
  [TWIN_CANOPY_ARENA_ID + '-consist']: {
    colors:{ primary:'#e1e7f4', secondary:'#f9f8fc', accent:'#e47560', roof:'#5368bd', window:'#52679d', frame:'#303f6c' },
    paint:paintArena,
  },
}
