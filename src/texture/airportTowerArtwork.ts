import { AIRPORT_TOWER_ID, TOWER_ART } from '../core/schema/models/buildings/airportTower'
import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']
type Point = [number, number]

function block(ctx: CanvasRenderingContext2D, color: string, x=0, y=0, w=1, h=1) {
  ctx.fillStyle = color
  ctx.fillRect(x,y,w,h)
}

function line(ctx: CanvasRenderingContext2D, points: Point[], color: string, width: number, closed=false) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  if (closed) ctx.closePath()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function label(ctx: CanvasRenderingContext2D, value: string, color: string, x: number, y: number, size: number) {
  ctx.fillStyle = color
  ctx.font = `600 ${size}px ui-monospace, monospace`
  ctx.textAlign = 'center'
  ctx.fillText(value,x,y)
}

function apron(ctx: CanvasRenderingContext2D, c: Colors) {
  block(ctx,c.primary)
  block(ctx,'#d6dfe9',0,.015,1,.69)
  for (let row=0;row<4;row++) for (let column=0;column<5;column++) {
    if ((row+column)%3===1) block(ctx,'#e3eaf1',column*.20,row*.17,.196,.165)
  }
  for (const x of [.20,.40,.60,.80]) line(ctx,[[x,0],[x,.71]],'#acb9cc',.003)
  for (const y of [.17,.34,.51,.68]) line(ctx,[[0,y],[1,y]],'#acb9cc',.003)

  block(ctx,'#415674',0,.72,1,.255)
  block(ctx,c.secondary,0,.727,1,.008)
  block(ctx,c.secondary,0,.958,1,.009)
  line(ctx,[[0,.844],[1,.844]],'#f4cf72',.012)
  line(ctx,[[.374,.56],[.374,.66],[.43,.75],[.50,.844]],'#f4cf72',.009)
  for (const x of [.115,.150,.185,.220]) block(ctx,c.secondary,x,.659,.019,.029)
  for (const x of [.67,.72,.77,.82,.87]) block(ctx,c.secondary,x,.770,.026,.038)
  block(ctx,'#f2c468',.65,.912,.18,.051)
  label(ctx,'TWR 04',c.frame,.74,.949,.033)
  label(ctx,'A',c.secondary,.129,.919,.049)

  ctx.save()
  ctx.setLineDash([.010,.008])
  line(ctx,TOWER_ART.shaftFoot,c.frame,.0035,true)
  ctx.restore()
}

function towerWall(ctx: CanvasRenderingContext2D, c: Colors, slot: string) {
  const finish = ctx.createLinearGradient(0,0,1,0)
  finish.addColorStop(0,'#b6c7dc')
  finish.addColorStop(.32,c.secondary)
  finish.addColorStop(.88,c.primary)
  ctx.fillStyle = finish
  ctx.fillRect(0,0,1,1)
  block(ctx,c.frame,.015,0,.044,1)
  block(ctx,'#ffffff',.08,0,.018,1)
  for (const y of [.22,.43,.64,.84]) block(ctx,c.frame,.06,y,.94,.004)
  block(ctx,c.accent,.80,.04,.067,.907)
  block(ctx,'#879ab4',.866,.04,.014,.907)

  if (slot === 'tower-entry') {
    block(ctx,c.frame,.31,.53,.25,.25)
    for (const y of [.56,.64,.72]) {
      block(ctx,c.window,.335,y,.20,.043)
      block(ctx,'#a6d2f5',.347,y+.008,.056,.023)
    }
    block(ctx,c.frame,.24,.84,.43,.16)
    block(ctx,'#77a9d7',.29,.865,.33,.135)
    block(ctx,c.secondary,.44,.871,.021,.129)
    label(ctx,'04',c.frame,.465,.810,.059)
  } else if (slot === 'tower-service') {
    for (const y of [.13,.35,.57,.79]) {
      block(ctx,c.frame,.33,y,.18,.124)
      block(ctx,c.window,.353,y+.013,.134,.094)
    }
  } else {
    block(ctx,c.frame,.40,.27,.108,.45)
    block(ctx,'#8bb9e2',.431,.289,.044,.41)
    for (const y of [.42,.56]) block(ctx,c.frame,.402,y,.10,.012)
  }
}

function glazing(ctx: CanvasRenderingContext2D, c: Colors) {
  const glass = ctx.createLinearGradient(0,0,.18,1)
  glass.addColorStop(0,c.frame)
  glass.addColorStop(.43,c.window)
  glass.addColorStop(.75,'#86bff2')
  glass.addColorStop(1,'#285b97')
  ctx.fillStyle = glass
  ctx.fillRect(0,0,1,1)
  ctx.save()
  ctx.globalAlpha = .23
  block(ctx,'#e5f2ff',0,.15,1,.21)
  ctx.restore()
  for (const u of [.018,.493,.962]) {
    block(ctx,c.frame,u,0,.022,1)
    block(ctx,'#abcae7',u+.019,0,.005,1)
  }
  block(ctx,c.secondary,0,.027,1,.044)
  block(ctx,c.frame,0,.902,1,.073)
  block(ctx,'#d7e4f3',0,.875,1,.027)
  for (const x of [.086,.582]) {
    line(ctx,[[x,.67],[x+.27,.45]],'#a5cef1',.008)
    block(ctx,'#dae3ee',x+.045,.80,.056,.023)
    block(ctx,'#d5b58f',x+.148,.80,.036,.023)
  }
}

function paintTower(slot: string, ctx: CanvasRenderingContext2D, c: Colors) {
  switch (slot) {
    case 'tower-apron':
      apron(ctx,c)
      break
    case 'tower-concrete':
    case 'tower-entry':
    case 'tower-service':
      towerWall(ctx,c,slot)
      break
    case 'tower-glazing':
      glazing(ctx,c)
      break
    case 'tower-roof': {
      block(ctx,c.roof)
      for (const x of [.14,.29,.44,.59,.74,.89]) {
        line(ctx,[[x,.015],[x,.985]],c.frame,.009)
        line(ctx,[[x+.012,.015],[x+.012,.985]],'#a6badd',.004)
      }
      label(ctx,'04',c.secondary,.5,.76,.22)
      const [[x,top],[right,bottom]] = TOWER_ART.antennaFoot
      ctx.save()
      ctx.strokeStyle = c.secondary
      ctx.lineWidth = .009
      ctx.setLineDash([.023,.016])
      ctx.strokeRect(x,top,right-x,bottom-top)
      ctx.restore()
      break
    }
    case 'tower-cantilever':
      block(ctx,c.roof)
      block(ctx,c.frame,0,.79,1,.15)
      block(ctx,c.secondary,0,.043,1,.074)
      line(ctx,[[.06,.12],[.16,.78],[.84,.78],[.94,.12]],'#b9c9df',.009)
      break
    case 'tower-antenna':
      block(ctx,c.accent)
      block(ctx,c.secondary,0,.18,1,.123)
      block(ctx,c.frame,0,.725,1,.053)
      break
    case 'tower-fascia':
      block(ctx,c.secondary)
      block(ctx,c.accent,0,.27,1,.25)
      block(ctx,c.frame,0,.78,1,.22)
      break
    case 'tower-apron-edge':
      block(ctx,c.frame)
      block(ctx,c.roof,0,.16,1,.60)
      block(ctx,c.accent,0,.07,1,.063)
      break
    default:
      block(ctx,c.secondary)
  }
}

export const AIRPORT_TOWER_ARTWORK = {
  [AIRPORT_TOWER_ID + '-consist']: {
    colors:{ primary:'#e3eaf3', secondary:'#f8fafc', accent:'#ec644a', roof:'#6185b1', window:'#397fbd', frame:'#2c4366' },
    paint:paintTower,
  },
}
