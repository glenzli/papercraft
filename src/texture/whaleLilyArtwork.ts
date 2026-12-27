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
  wash(ctx, colors.primary, colors.roof)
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
  ctx.strokeStyle = '#8c9db9'
  for (let i = 0; i < 6; i++) {
    const y = .675 + i * .026
    ctx.beginPath()
    ctx.moveTo(.038, y)
    ctx.bezierCurveTo(.18,y-.055,.32,y+.01,.47 + i*.016,y+.063)
    ctx.stroke()
  }
  ctx.strokeStyle = '#253454'
  ctx.lineWidth = .013
  ctx.beginPath()
  ctx.moveTo(.023,.614)
  ctx.bezierCurveTo(.099,.563,.170,.569,.245,.623)
  ctx.stroke()
  dot(ctx, .157,.488,.026,'#81a3d0')
  dot(ctx, .157,.488,.018,'#1d2c4a')
  dot(ctx, .152,.482,.006,'#f4f3de')
  for (let i = 0; i < 8; i++) dot(ctx, .268 + .026*i,.514 + Math.sin(i) * .037,.005,'#92b1da')
}

function waveArtwork(ctx: CanvasRenderingContext2D, colors: Colors, wave: typeof WHALE_WAVES[number]) {
  const sea = wave.id === 'front' ? '#83c3ed' : wave.id === 'middle' ? colors.secondary : '#6286ca'
  wash(ctx, sea, wave.id === 'front' ? '#488bc9' : '#34538e')
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  for (const [offset, width, color] of [[.006,.047,colors.accent],[.048,.011,'#c3def3'],[.087,.009,'#8db8e5']] as const) {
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
    dot(ctx, x,y,.005 + (i%3)*.002,'#bad8f2')
  }
}

function paintWhale(slot: string, ctx: CanvasRenderingContext2D, colors: Colors) {
  const wave = WHALE_WAVES.find(({ id }) => slot === 'whale-wave-' + id)
  if (wave) {
    waveArtwork(ctx, colors, wave)
  } else if (slot === 'whale-body' || slot === 'whale-cheek') {
    whaleSkin(ctx, colors, slot === 'whale-cheek')
  } else if (slot === 'whale-back') {
    wash(ctx, '#5579ad', colors.primary)
  } else if (slot === 'whale-belly') {
    fill(ctx, colors.accent)
  } else if (slot === 'whale-flipper') {
    wash(ctx, colors.primary, colors.accent)
    ctx.strokeStyle = '#adc4e0'
    ctx.lineWidth = .022
    ctx.beginPath()
    ctx.moveTo(.59,.2)
    ctx.bezierCurveTo(.42,.38,.48,.66,.51,.92)
    ctx.stroke()
  } else if (slot === 'whale-tail') {
    wash(ctx, '#7799c7', colors.primary)
    ctx.strokeStyle = '#aec4e4'
    ctx.lineWidth = .012
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.moveTo(.08,.76 + .07*i)
      ctx.bezierCurveTo(.32,.97,.59,.62,.93,.40 + i*.03)
      ctx.stroke()
    }
  } else if (slot === 'whale-deck') {
    wash(ctx, '#8ab8e4', '#527fb8')
    ctx.strokeStyle = '#e6eff9'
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
    wash(ctx, colors.window, '#2a4169')
    ctx.fillStyle = '#dfbc87'
    ctx.fillRect(0,.18,1,.043)
  } else if (slot === 'whale-grip') {
    wash(ctx, '#df9b79', '#a95c4b')
  } else if (slot === 'whale-mount') {
    fill(ctx, '#9fbde0')
  } else {
    wash(ctx, '#f2d39f', colors.frame)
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
    wash(ctx, slot === 'lily-bud' ? '#c5d3ab' : colors.window, colors.accent)
    ctx.strokeStyle = '#fdfaf0'
    ctx.lineWidth = .045
    ctx.beginPath()
    ctx.moveTo(.51,.26)
    ctx.quadraticCurveTo(.56,.6,.52,.88)
    ctx.stroke()
  } else if (slot === 'lily-vase-glaze') {
    wash(ctx, colors.secondary, colors.roof)
    ctx.fillStyle = '#f3f6ef'
    ctx.fillRect(0,.22,1,.017)
    ctx.fillStyle = '#d1e5e2'
    ctx.fillRect(.18,.29,.023,.47)
  } else if (slot === 'lily-vase-rim') {
    wash(ctx, '#f0f4ed', colors.secondary)
  } else if (slot === 'lily-vase-seat' || slot === 'lily-vase-inside') {
    fill(ctx, '#6f939d')
  } else if (slot === 'lily-vase-foot') {
    fill(ctx, '#8eaeb4')
  } else {
    wash(ctx, '#879d62', colors.primary)
  }
}

export const WHALE_LILY_ARTWORK: Record<string, {
  colors: Colors
  paint: (slot: string, ctx: CanvasRenderingContext2D, colors: Colors) => void
}> = {
  [CRANK_WHALE_ID + '-consist']: {
    colors: { primary: '#365686', secondary: '#60a6df', accent: '#faf2de', roof: '#7495c3', window: '#5478ac', frame: '#bf8555' },
    paint: paintWhale,
  },
  [LILY_OF_THE_VALLEY_ID + '-consist']: {
    colors: { primary: '#345b3f', secondary: '#d2e6e0', accent: '#fffaf0', roof: '#91b2ba', window: '#e9e5d6', frame: '#92a96f' },
    paint: paintLily,
  },
}
