import {
  BUTTERFLY_ROOT_WINDOWS, BUTTERFLY_TIP_WINDOWS, FOLDWING_BUTTERFLY_ID,
} from '../core/schema/models/objects/foldwingButterfly'
import { NAUTILUS_ART, SPIRAL_NAUTILUS_ID } from '../core/schema/models/objects/spiralNautilus'
import type { CutPoint } from '../core/schema/models/objects/paperDecorParts'
import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']
type Painter = (slot: string, ctx: CanvasRenderingContext2D, colors: Colors) => void

function fill(ctx: CanvasRenderingContext2D, color: string | CanvasGradient) {
  ctx.fillStyle = color
  ctx.fillRect(0,0,1,1)
}

function gradient(ctx: CanvasRenderingContext2D, stops: [number,string][], end: CutPoint = [1,1]) {
  const wash = ctx.createLinearGradient(0,0,...end)
  for (const [where,color] of stops) wash.addColorStop(where,color)
  fill(ctx,wash)
}

function trace(ctx: CanvasRenderingContext2D, points: CutPoint[], close = false) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  if (close) ctx.closePath()
}

function fleck(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x,y,r,0,2*Math.PI)
  ctx.fill()
}

const butterflyWindows = [...BUTTERFLY_ROOT_WINDOWS,...BUTTERFLY_TIP_WINDOWS]
  .map(window => window.map(([u,z]): CutPoint => [u/74, 1-(z+45)/87]))

function paintWing(ctx: CanvasRenderingContext2D, colors: Colors) {
  gradient(ctx, [[0,colors.primary],[.28,'#246f78'],[.52,colors.secondary],[.73,'#15526e'],[1,colors.primary]], [1,.4])
  ctx.lineCap = ctx.lineJoin = 'round'
  for (const window of butterflyWindows) {
    trace(ctx,window,true)
    ctx.strokeStyle = '#18333f'
    ctx.lineWidth = .071
    ctx.stroke()
    ctx.strokeStyle = colors.accent
    ctx.lineWidth = .026
    ctx.stroke()
    ctx.strokeStyle = '#e7ddae'
    ctx.lineWidth = .007
    ctx.stroke()
  }

  ctx.strokeStyle = '#88c0ba'
  ctx.lineWidth = .009
  for (const [x,y,slope] of [[.85,.09,-.09],[.94,.22,-.04],[.92,.42,.09],[.78,.57,.11],[.64,.73,.15],[.51,.91,.13]]) {
    ctx.beginPath()
    ctx.moveTo(.1,.52)
    ctx.bezierCurveTo(.32,.53+slope,.58,y+.20,x,y)
    ctx.stroke()
  }
  ctx.fillStyle = '#e5c58a'
  for (let i=0;i<18;i++) {
    const theta = -.94+i*.110
    fleck(ctx,.26+.61*Math.cos(theta),.48+.43*Math.sin(theta),i%4===0?.010:.005)
  }
  ctx.fillStyle = '#dbe0be'
  for (let i=0;i<11;i++) fleck(ctx,.09+i*.036,.57+.012*Math.sin(i*.85),.005)
}

const paintButterfly: Painter = (slot, ctx, colors) => {
  if (slot === 'butterfly-wing') {
    paintWing(ctx,colors)
  } else if (slot === 'butterfly-deck') {
    gradient(ctx,[[0,'#e9e4c7'],[1,'#a2b79b']])
    ctx.strokeStyle = '#718979'
    ctx.lineWidth = .009
    ctx.strokeRect(.085,.085,.83,.83)
    ctx.strokeStyle = '#5c7866'
    ctx.setLineDash([.018,.012])
    ctx.strokeRect((39-4.6)/78,43/68,9.2/78,9/68)
    ctx.setLineDash([])
    for (const sign of [-1,1]) {
      ctx.save()
      ctx.translate(.5, .67)
      ctx.scale(sign,1)
      ctx.strokeStyle = '#869b80'
      ctx.beginPath()
      ctx.moveTo(.023,.13)
      ctx.quadraticCurveTo(.27,.08,.38,-.42)
      ctx.stroke()
      for (let i=0;i<6;i++) {
        ctx.beginPath()
        ctx.moveTo(.14+i*.043,.075-i*.069)
        ctx.quadraticCurveTo(.25+i*.028,.12-i*.073,.34+i*.012,.04-i*.074)
        ctx.stroke()
      }
      ctx.restore()
    }
  } else if (slot === 'butterfly-brass' || slot === 'butterfly-link') {
    gradient(ctx,[[0,'#ebc98a'],[.57,colors.accent],[1,'#a86b43']],[1,0])
    ctx.fillStyle = '#f2dcb1'
    ctx.fillRect(.18,0,.03,1)
  } else if (slot === 'butterfly-body' || slot === 'butterfly-feelers') {
    gradient(ctx,[[0,'#183338'],[1,'#34544a']])
    ctx.fillStyle = '#527568'
    for (let i=1;i<7;i++) ctx.fillRect(0,i/7,1,.017)
  } else if (slot === 'butterfly-glue') {
    fill(ctx,'#d9d4ba')
  } else {
    gradient(ctx,[[0,'#496b5c'],[1,'#263f3f']])
    ctx.fillStyle = '#cbb48d'
    ctx.fillRect(0,.14,1,.025)
  }
}

const paintNautilus: Painter = (slot, ctx, colors) => {
  ctx.lineCap = ctx.lineJoin = 'round'
  if (slot === 'nautilus-front') {
    gradient(ctx,[[0,'#f2e6c9'],[.48,colors.accent],[1,'#c38c65']],[.6,1])
    trace(ctx,NAUTILUS_ART.front,true)
    ctx.strokeStyle = '#95634e'
    ctx.lineWidth = .014
    ctx.stroke()
    for (const cell of NAUTILUS_ART.openings) {
      trace(ctx,cell,true)
      ctx.strokeStyle = '#a66e55'
      ctx.lineWidth = .018
      ctx.stroke()
      ctx.strokeStyle = '#e9c791'
      ctx.lineWidth = .007
      ctx.stroke()
    }
  } else if (slot === 'nautilus-backing') {
    gradient(ctx,[[0,'#1b353b'],[.45,colors.primary],[1,'#6eaca2']],[.8,1])
    const chamberColors = ['#48777b','#41676f','#3d6b62','#456867']
    NAUTILUS_ART.openings.forEach((cell, i) => {
      trace(ctx,cell,true)
      ctx.fillStyle = chamberColors[i%chamberColors.length]
      ctx.fill()
      ctx.lineWidth = .010
      ctx.strokeStyle = '#a5c0a5'
      ctx.stroke()
    })
    ctx.setLineDash([.013,.009])
    ctx.lineWidth = .006
    ctx.strokeStyle = '#c3d7af'
    for (const septum of NAUTILUS_ART.septa) {
      trace(ctx,septum)
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.lineWidth = .015
    for (const { points, color } of NAUTILUS_ART.outerRims) {
      trace(ctx,points)
      ctx.strokeStyle = color
      ctx.stroke()
    }
    ctx.strokeStyle = '#dbc49a'
    for (const points of NAUTILUS_ART.innerRims) {
      trace(ctx,points)
      ctx.stroke()
    }
  } else if (slot === 'nautilus-deck') {
    gradient(ctx,[[0,'#e7d8ad'],[1,'#ba946d']])
    ctx.strokeStyle = '#856953'
    ctx.lineWidth = .006
    ctx.strokeRect(.06,.10,.88,.8)
    ctx.setLineDash([.015,.010])
    ctx.strokeRect(...NAUTILUS_ART.deckSupport)
    ctx.setLineDash([])
  } else if (slot === 'nautilus-inner' || slot === 'nautilus-septum' || slot.startsWith('nautilus-rim-')) {
    const index = Number(slot.slice(-1))
    const rim = NAUTILUS_ART.outerRims[index]?.color ?? '#ba8661'
    gradient(ctx,[[0,'#f1ddae'],[.47,slot==='nautilus-septum'?'#e0b889':rim],[1,'#9f6854']],[0,1])
    ctx.fillStyle = '#f6e5bf'
    ctx.fillRect(0,.11,1,.025)
    ctx.fillRect(0,.21,1,.012)
  } else if (slot === 'nautilus-glue') {
    fill(ctx,'#e0d4b4')
  } else {
    gradient(ctx,[[0,'#52716b'],[1,'#273d44']])
    ctx.fillStyle = '#ba9472'
    ctx.fillRect(0,.18,1,.030)
  }
}

export const PAPER_DECOR_ARTWORK: Record<string,{ colors: Colors; paint: Painter }> = {
  [FOLDWING_BUTTERFLY_ID + '-consist']: {
    colors: { primary:'#183744',secondary:'#309a96',accent:'#c9a467',roof:'#455c5d',window:'#9bcabc',frame:'#325a53' },
    paint: paintButterfly,
  },
  [SPIRAL_NAUTILUS_ID + '-consist']: {
    colors: { primary:'#426e6d',secondary:'#bc825d',accent:'#e6cc9d',roof:'#d6a284',window:'#b2c0a8',frame:'#3f615e' },
    paint: paintNautilus,
  },
}
