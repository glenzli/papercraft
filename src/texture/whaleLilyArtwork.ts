import { CRANK_WHALE_ID, WHALE_WAVES, WHALE_WAVE_ART_HEIGHT } from '../core/schema/models/objects/crankWhale'
import { LILY_OF_THE_VALLEY_ID } from '../core/schema/models/objects/lilyOfTheValley'
import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']

function fill(ctx: CanvasRenderingContext2D, color: string | CanvasGradient) {
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
}

function wash(ctx: CanvasRenderingContext2D, top: string, bottom: string) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 1)
  gradient.addColorStop(0, top)
  gradient.addColorStop(1, bottom)
  fill(ctx, gradient)
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
}

function whaleSkin(ctx: CanvasRenderingContext2D, colors: Colors, cheek: boolean) {
  wash(ctx, colors.primary, '#53788a')
  ctx.fillStyle = colors.accent
  ctx.beginPath()
  ctx.moveTo(0, .64)
  ctx.bezierCurveTo(.18,.55,.31,.58,.45,.69)
  ctx.bezierCurveTo(.61,.82,.81,.69,1,.60)
  ctx.lineTo(1,1)
  ctx.lineTo(0,1)
  ctx.closePath()
  ctx.fill()
  if (!cheek) return

  ctx.lineCap = 'round'
  ctx.lineWidth = .009
  ctx.strokeStyle = '#7b9ba3'
  for (let i = 0; i < 6; i++) {
    const y = .675 + i * .026
    ctx.beginPath()
    ctx.moveTo(.038, y)
    ctx.bezierCurveTo(.18,y-.055,.32,y+.01,.47 + i*.016,y+.063)
    ctx.stroke()
  }
  ctx.strokeStyle = '#152d3a'
  ctx.lineWidth = .013
  ctx.beginPath()
  ctx.moveTo(.023,.614)
  ctx.bezierCurveTo(.099,.563,.170,.569,.245,.623)
  ctx.stroke()
  dot(ctx, .157,.488,.026,'#6a939e')
  dot(ctx, .157,.488,.018,'#132632')
  dot(ctx, .152,.482,.006,'#f4f3de')
  for (let i = 0; i < 8; i++) dot(ctx, .268 + .026*i,.514 + Math.sin(i) * .037,.005,'#779ba3')
}

function waveArtwork(ctx: CanvasRenderingContext2D, colors: Colors, wave: typeof WHALE_WAVES[number]) {
  const sea = wave.id === 'front' ? '#419eab' : wave.id === 'middle' ? colors.secondary : '#284d64'
  wash(ctx, sea, wave.id === 'front' ? '#21617c' : '#183549')
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  for (const [offset, width, color] of [[.006,.047,colors.accent],[.048,.011,'#94c7c1'],[.087,.009,'#70abb4']] as const) {
    ctx.beginPath()
    wave.ridge.forEach(([z, y], i) => {
      const x = 1 - (z+75)/150, v = 1 - (y-8)/WHALE_WAVE_ART_HEIGHT + offset
      if (i === 0) ctx.moveTo(x,v)
      else ctx.lineTo(x,v)
    })
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  for (let i = 0; i < 15; i++) {
    const x = .05 + i*.061, y = .80 + .055*Math.sin(1.6*i)
    dot(ctx, x,y,.005 + (i%3)*.002,'#9ec5c0')
  }
}

function paintWhale(slot: string, ctx: CanvasRenderingContext2D, colors: Colors) {
  const wave = WHALE_WAVES.find(({ id }) => slot === 'whale-wave-' + id)
  if (wave) {
    waveArtwork(ctx, colors, wave)
  } else if (slot === 'whale-body' || slot === 'whale-cheek') {
    whaleSkin(ctx, colors, slot === 'whale-cheek')
  } else if (slot === 'whale-back') {
    wash(ctx, '#385a69', colors.primary)
  } else if (slot === 'whale-belly') {
    fill(ctx, colors.accent)
  } else if (slot === 'whale-flipper') {
    wash(ctx, colors.primary, colors.accent)
    ctx.strokeStyle = '#9cbdbe'
    ctx.lineWidth = .022
    ctx.beginPath()
    ctx.moveTo(.59,.2)
    ctx.bezierCurveTo(.42,.38,.48,.66,.51,.92)
    ctx.stroke()
  } else if (slot === 'whale-tail') {
    wash(ctx, '#638f9d', colors.primary)
    ctx.strokeStyle = '#9fb8b7'
    ctx.lineWidth = .012
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.moveTo(.08,.76 + .07*i)
      ctx.bezierCurveTo(.32,.97,.59,.62,.93,.40 + i*.03)
      ctx.stroke()
    }
  } else if (slot === 'whale-deck') {
    wash(ctx, '#589392', '#2e646d')
    ctx.strokeStyle = '#9bc2b9'
    ctx.setLineDash([.019,.013])
    ctx.lineWidth = .008
    for (const { x } of WHALE_WAVES) {
      const u = (x+44)/88
      ctx.beginPath()
      ctx.moveTo(u,0)
      ctx.lineTo(u,1)
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.strokeRect(23/88,110/150,8/88,8/150)
  } else if (slot === 'whale-plinth') {
    wash(ctx, '#385c68', '#152f43')
    ctx.fillStyle = '#c5a77b'
    ctx.fillRect(0,.18,1,.043)
  } else if (slot === 'whale-grip') {
    wash(ctx, '#527e84', '#1d3d4d')
  } else if (slot === 'whale-mount') {
    fill(ctx, '#7ca8a1')
  } else {
    wash(ctx, '#edcf91', '#af7744')
  }
}

function paintLily(slot: string, ctx: CanvasRenderingContext2D, colors: Colors) {
  if (slot === 'lily-leaf-dark' || slot === 'lily-leaf-light') {
    const gradient = ctx.createLinearGradient(0,.25,1,.8)
    gradient.addColorStop(0, slot === 'lily-leaf-dark' ? '#658454' : '#a5b981')
    gradient.addColorStop(1, colors.primary)
    fill(ctx, gradient)
    ctx.strokeStyle = slot === 'lily-leaf-dark' ? '#a2b48a' : '#d2d6a2'
    ctx.lineWidth = .012
    for (let i = 0; i < 8; i++) {
      const y = .26 + .081*i
      ctx.beginPath()
      ctx.moveTo(.99,y)
      ctx.quadraticCurveTo(.66,y-.13,.24 + Math.abs(i-3)*.03,y-.22)
      ctx.stroke()
    }
    ctx.fillStyle = '#a8b675'
    ctx.fillRect(.978,0,.022,1)
  } else if (slot === 'lily-bell' || slot === 'lily-bud') {
    wash(ctx, slot === 'lily-bud' ? '#b6c89a' : '#d4ddbf', colors.accent)
    ctx.strokeStyle = '#fdfaf0'
    ctx.lineWidth = .045
    ctx.beginPath()
    ctx.moveTo(.51,.26)
    ctx.quadraticCurveTo(.56,.6,.52,.88)
    ctx.stroke()
  } else if (slot === 'lily-vase-glaze') {
    wash(ctx, colors.secondary, '#456f68')
    ctx.fillStyle = '#ebecda'
    ctx.fillRect(0,.22,1,.017)
    ctx.fillStyle = '#a8c1ad'
    ctx.fillRect(.18,.29,.023,.47)
  } else if (slot === 'lily-vase-rim') {
    wash(ctx, '#e4ead7', colors.secondary)
  } else if (slot === 'lily-vase-seat' || slot === 'lily-vase-inside') {
    fill(ctx, '#486e63')
  } else if (slot === 'lily-vase-foot') {
    fill(ctx, '#618479')
  } else {
    wash(ctx, '#879d62', colors.primary)
  }
}

export const WHALE_LILY_ARTWORK: Record<string, {
  colors: Colors
  paint: (slot: string, ctx: CanvasRenderingContext2D, colors: Colors) => void
}> = {
  [CRANK_WHALE_ID + '-consist']: {
    colors: { primary: '#233f54', secondary: '#2c7588', accent: '#eee9d7', roof: '#567f92', window: '#486c79', frame: '#ba8956' },
    paint: paintWhale,
  },
  [LILY_OF_THE_VALLEY_ID + '-consist']: {
    colors: { primary: '#345b3f', secondary: '#a5bfa8', accent: '#fff9ea', roof: '#486e63', window: '#d4ddbf', frame: '#92a96f' },
    paint: paintLily,
  },
}
