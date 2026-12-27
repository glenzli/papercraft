import { ARCHED_GLASSHOUSE_ID, GLASSHOUSE_ART } from '../core/schema/models/buildings/archedGlasshouse'
import { FAN_STAY_FOOTBRIDGE_ID, FOOTBRIDGE_ART } from '../core/schema/models/buildings/fanStayFootbridge'
import { SETBACK_SKYSCRAPER_ID, SKYLINE_ART } from '../core/schema/models/buildings/setbackSkyscraper'
import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']
type Point = [number, number]

function block(ctx: CanvasRenderingContext2D, color: string, x=0, y=0, w=1, h=1) {
  ctx.fillStyle = color
  ctx.fillRect(x,y,w,h)
}

function stroke(ctx: CanvasRenderingContext2D, color: string, width: number, points: Point[], closed=false) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  if (closed) ctx.closePath()
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

function guide(ctx: CanvasRenderingContext2D, points: Point[], color: string) {
  ctx.save()
  ctx.setLineDash([.012,.008])
  stroke(ctx,color,.0035,points,true)
  ctx.restore()
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string) {
  ctx.fillStyle = color
  ctx.font = `600 ${size}px ui-sans-serif, sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText(text,x,y)
}

function paintSkyline(ctx: CanvasRenderingContext2D, slot: string, c: Colors) {
  if (slot.startsWith('skyline-deck-')) {
    const level = slot.slice('skyline-deck-'.length) as keyof typeof SKYLINE_ART
    block(ctx,level==='plaza'?c.primary:'#e8e4dc')
    for (const y of [.15,.31,.47,.63,.79,.95]) stroke(ctx,'#bab8b5',.004,[[0,y],[1,y]])
    for (const x of [.18,.37,.56,.75,.94]) stroke(ctx,'#bab8b5',.004,[[x,0],[x,1]])
    if (level==='plaza') {
      block(ctx,c.frame,0,.855,1,.145)
      block(ctx,c.accent,0,.870,1,.008)
      for (const x of [.36,.403,.446,.489,.532,.575]) block(ctx,c.secondary,x,.896,.029,.071)
    } else {
      ctx.strokeStyle = c.accent
      ctx.lineWidth = .013
      ctx.strokeRect(.045,.055,.91,.89)
    }
    guide(ctx,SKYLINE_ART[level],c.frame)
    return
  }
  if (slot.startsWith('skyline-wall-') || slot==='skyline-door') {
    const rows = slot==='skyline-wall-main' ? 12 : slot==='skyline-wall-upper' ? 7 : 3
    block(ctx,c.primary)
    block(ctx,c.frame,0,.105,1,.789)
    for (let row=0;row<rows;row++) {
      const y = .12 + row*.76/rows
      const pane = .62/rows
      block(ctx,c.roof,.038,y,.924,pane)
      for (let bay=0;bay<5;bay++) {
        const x = .07+bay*.18
        const lit = (row*7+bay*11)%13===3
        block(ctx,lit?'#e0b978':c.window,x,y+.007,.132,pane-.012)
        block(ctx,lit?'#fbe2b4':'#91abd0',x+.006,y+.012,.027,pane-.022)
      }
    }
    for (const x of [.027,.222,.402,.582,.762,.954]) {
      block(ctx,c.accent,x,0,.022,1)
      block(ctx,c.secondary,x+.015,0,.004,1)
    }
    for (const y of [.026,.075,.913,.955]) block(ctx,c.frame,0,y,1,.010)
    if (slot==='skyline-door') {
      block(ctx,c.primary,.29,.41,.42,.59)
      block(ctx,c.accent,.313,.47,.374,.53)
      block(ctx,c.window,.36,.56,.28,.44)
      block(ctx,c.secondary,.486,.58,.022,.42)
      label(ctx,'ATRIUM',.5,.546,.062,c.frame)
    }
    return
  }

  switch (slot) {
    case 'skyline-flute':
      block(ctx,c.primary)
      block(ctx,c.frame,.22,.095,.56,.81)
      block(ctx,c.accent,.29,0,.11,1)
      block(ctx,c.secondary,.407,0,.022,1)
      block(ctx,c.roof,.51,.13,.12,.74)
      break
    case 'skyline-crown':
      block(ctx,c.accent)
      block(ctx,c.secondary,0,.12,1,.06)
      block(ctx,c.frame,0,.85,1,.095)
      for (const x of [.045,.476,.920]) block(ctx,'#f7e3ba',x,.02,.031,.92)
      break
    case 'skyline-lantern':
      block(ctx,'#97744c')
      block(ctx,'#ffd89a',.13,.10,.74,.81)
      block(ctx,'#ead49f',.15,.125,.22,.77)
      for (const y of [.22,.47,.72]) block(ctx,'#a27e52',.13,y,.74,.038)
      break
    case 'skyline-roof':
      block(ctx,c.accent)
      block(ctx,c.frame,0,.72,1,.26)
      for (const x of [.13,.31,.50,.69,.87]) {
        stroke(ctx,'#ead4a1',.009,[[x,0],[x,1]])
      }
      break
    case 'skyline-foundation':
      block(ctx,c.frame)
      block(ctx,c.roof,0,.12,1,.73)
      block(ctx,c.accent,0,.08,1,.075)
      break
    default:
      block(ctx,c.secondary)
  }
}

function paintRiver(ctx: CanvasRenderingContext2D, c: Colors) {
  const x = (mm: number) => .5+mm/62
  const y = (mm: number) => .5+mm/164
  const shore = ctx.createLinearGradient(0,.168,1,.851)
  shore.addColorStop(0,'#a3d6f0')
  shore.addColorStop(.48,'#69a6de')
  shore.addColorStop(1,'#4f80c3')
  ctx.fillStyle = shore
  ctx.fillRect(0,0,1,1)
  for (let i=0;i<10;i++) {
    const at = .21+i*.064
    ctx.beginPath()
    ctx.moveTo(-.04,at+.04)
    ctx.bezierCurveTo(.32,at-.065,.56,at+.075,1.04,at-.015)
    ctx.strokeStyle = i%3 ? '#b1d5f4' : '#d2e7fa'
    ctx.lineWidth = i%3 ? .003 : .005
    ctx.stroke()
  }
  for (const upper of [true,false]) {
    const start = upper ? 0 : .79
    const edge = upper ? .195 : .789
    block(ctx,c.primary,0,start,1,.21)
    block(ctx,'#9aacc5',0,upper?.015:.948,1,.047)
    block(ctx,c.accent,0,edge,1,.012)
    block(ctx,c.secondary,.28,start,.44,.21)
  }
  for (const [left,near,width,length] of [...FOOTBRIDGE_ART.landings,...FOOTBRIDGE_ART.pylons]) {
    block(ctx,'#d6dfeb',x(left-1.4),y(near-1.1),(width+2.8)/62,(length+2.2)/164)
    guide(ctx,[[x(left),y(near)],[x(left+width),y(near)],[x(left+width),y(near+length)],[x(left),y(near+length)]],c.frame)
  }
}

function paintFootbridge(ctx: CanvasRenderingContext2D, slot: string, c: Colors) {
  switch (slot) {
    case 'footbridge-river':
      paintRiver(ctx,c)
      break
    case 'footbridge-walkway':
      block(ctx,'#d8b498')
      for (let row=0;row<38;row++) {
        const y = row/38
        block(ctx,row%3?'#ead0b4':'#d7b193',.17,y,.66,1/38-.0017)
      }
      block(ctx,c.frame,0,0,.12,1)
      block(ctx,c.frame,.88,0,.12,1)
      block(ctx,c.accent,.105,0,.027,1)
      block(ctx,c.accent,.868,0,.027,1)
      break
    case 'footbridge-stays':
      block(ctx,c.accent)
      block(ctx,'#ffa998',0,.06,1,.033)
      block(ctx,c.frame,0,.92,1,.041)
      break
    case 'footbridge-deck-edge':
    case 'footbridge-beam':
      block(ctx,c.frame)
      block(ctx,c.accent,0,.12,1,.25)
      block(ctx,'#f5a89d',0,.37,1,.041)
      break
    case 'footbridge-pylon':
      block(ctx,c.secondary)
      block(ctx,'#bec8db',.18,0,.12,1)
      block(ctx,c.accent,.72,.005,.13,.995)
      block(ctx,c.frame,0,.045,1,.063)
      break
    case 'footbridge-concrete':
    case 'footbridge-base-edge':
      block(ctx,c.roof)
      block(ctx,c.frame,0,.76,1,.18)
      break
    default:
      block(ctx,c.secondary)
  }
}

function paintGlasshouse(ctx: CanvasRenderingContext2D, slot: string, c: Colors) {
  switch (slot) {
    case 'glasshouse-floor': {
      block(ctx,c.primary)
      block(ctx,'#f1d8c5',.389,0,.222,1)
      for (let row=0;row<16;row++) {
        const y = row/16
        stroke(ctx,'#bcb9cb',.004,[[.035,y],[.965,y]])
        const x = row%2 ? .5 : .435
        stroke(ctx,'#ceb39f',.003,[[x,y],[x,y+.0625]])
      }
      for (const mount of GLASSHOUSE_ART.mounts) {
        guide(ctx,mount.map(([x,z])=>[.5+x/74,.5+z/114]),c.frame)
      }
      label(ctx,'BOTANIC',.5,.065,.035,c.frame)
      break
    }
    case 'glasshouse-frame':
    case 'glasshouse-portal':
      block(ctx,c.frame)
      block(ctx,c.secondary,.025,.034,.95,.932)
      block(ctx,c.roof,.477,0,.046,1)
      block(ctx,c.roof,0,.865,1,.086)
      break
    case 'glasshouse-ridge': {
      const enamel = ctx.createLinearGradient(0,0,0,1)
      enamel.addColorStop(0,'#dcdff3')
      enamel.addColorStop(.45,'#f9f7fd')
      enamel.addColorStop(1,c.window)
      ctx.fillStyle = enamel
      ctx.fillRect(0,0,1,1)
      for (const x of [.047,.245,.501,.755,.950]) {
        block(ctx,c.frame,x-.008,0,.016,1)
        block(ctx,c.roof,x+.012,0,.009,1)
      }
      block(ctx,c.roof,0,.83,1,.074)
      break
    }
    case 'glasshouse-terracotta':
      block(ctx,c.accent)
      block(ctx,'#f7baa3',0,.11,1,.11)
      block(ctx,'#9d594f',0,.8,1,.13)
      break
    case 'glasshouse-leaves': {
      const leaves = ctx.createLinearGradient(0,1,0,0)
      leaves.addColorStop(0,'#365443')
      leaves.addColorStop(.61,'#659759')
      leaves.addColorStop(1,'#becd88')
      ctx.fillStyle = leaves
      ctx.fillRect(0,0,1,1)
      for (const x of [.084,.249,.416,.583,.749,.917]) {
        stroke(ctx,'#bdd5a2',.010,[[x,.82],[x+.018,.29]])
        stroke(ctx,'#8cb383',.008,[[x+.011,.57],[x-.036,.41]])
      }
      break
    }
    case 'glasshouse-soil':
      block(ctx,'#675c47')
      for (let i=0;i<24;i++) {
        block(ctx,'#87755b',((i*7)%25)/25,((i*11)%26)/26,.025,.026)
      }
      break
    case 'glasshouse-base-edge':
      block(ctx,c.frame)
      block(ctx,c.primary,0,.10,1,.68)
      block(ctx,c.roof,0,.81,1,.077)
      break
    default:
      block(ctx,c.secondary)
  }
}

export const CITY_STRUCTURES_ARTWORK = {
  [SETBACK_SKYSCRAPER_ID + '-consist']: {
    colors:{ primary:'#e5e2db', secondary:'#faf6ed', accent:'#c5a573', roof:'#8099bd', window:'#3c5c87', frame:'#354866' },
    paint:(slot: string, ctx: CanvasRenderingContext2D, colors: Colors)=>paintSkyline(ctx,slot,colors),
  },
  [FAN_STAY_FOOTBRIDGE_ID + '-consist']: {
    colors:{ primary:'#d8dfea', secondary:'#f7f1e9', accent:'#e56859', roof:'#8298bf', window:'#5089c4', frame:'#354f77' },
    paint:(slot: string, ctx: CanvasRenderingContext2D, colors: Colors)=>paintFootbridge(ctx,slot,colors),
  },
  [ARCHED_GLASSHOUSE_ID + '-consist']: {
    colors:{ primary:'#ede9ef', secondary:'#fdf7ee', accent:'#da8875', roof:'#aa9bcf', window:'#bfc5e3', frame:'#615a80' },
    paint:(slot: string, ctx: CanvasRenderingContext2D, colors: Colors)=>paintGlasshouse(ctx,slot,colors),
  },
}
