import { CITY_TRANSIT, cityBusStop, cityElevatedStation, cityRailViaduct } from '../core/schema/models/buildings/cityTransit'
import type { PapercraftModelSchema } from '../core/schema/papercraftSchema'
import { mountingBox, rect, type Colors, type Painter } from './objectPaint'

const transit = CITY_TRANSIT
const halfLength = transit.moduleLength / 2
type Footprint = [left: number, right: number, rear: number, front: number]

function label(ctx: CanvasRenderingContext2D, text: string, color: string, x: number, y: number, size: number, width: number) {
  ctx.fillStyle = color
  ctx.font = `700 ${size}px system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text,x,y,width)
}

function footprint(model: PapercraftModelSchema, id: string): Footprint {
  const points = model.parts.find(part => part.id === id)!.faces.flatMap(face => face.vertices3D)
  const x = points.map(vertex => vertex[0]), z = points.map(vertex => vertex[2])
  return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]
}

function plan(ctx: CanvasRenderingContext2D, [left,right,rear,front]: Footprint) {
  const u = (x: number) => (x-left)/(right-left)
  const v = (z: number) => (front-z)/(front-rear)
  function area(color: string, [x0,x1,z0,z1]: Footprint) {
    rect(ctx,color,u(x0),v(z1),u(x1)-u(x0),v(z0)-v(z1))
  }
  function guide(c: Colors, code: string, [x0,x1,z0,z1]: Footprint) {
    const width = u(x1)-u(x0), height = v(z0)-v(z1)
    mountingBox(ctx,c.frame,u(x0),v(z1),width,height)
    label(ctx,code,c.frame,u((x0+x1)/2),v((z0+z1)/2),Math.min(.075,height*.7),width*.78)
  }
  return { area, guide, u, v }
}

function railPlan(ctx: CanvasRenderingContext2D, c: Colors, station: boolean) {
  const width = station ? transit.platformHalfWidth : transit.trackHalfWidth
  const {area,guide,u,v} = plan(ctx,[-width,width,-halfLength,halfLength])
  rect(ctx,c.primary)
  area('#7e8a93',[-transit.trackHalfWidth,transit.trackHalfWidth,-halfLength,halfLength])
  for (const x of transit.trackCenters) {
    area('#64717e',[x-8.8,x+8.8,-halfLength,halfLength])
    for (let z=-halfLength+3;z<halfLength;z+=6) {
      area('#39444f',[x-7.6,x+7.6,z-1,z+1])
      area('#9da5a9',[x-6.8,x+6.8,z+.13,z+.62])
    }
    for (const rail of [x-transit.trackGauge/2,x+transit.trackGauge/2]) {
      area('#303b48',[rail-.92,rail+.92,-halfLength,halfLength])
      area('#e0e5e6',[rail-.33,rail+.33,-halfLength,halfLength])
    }
  }
  if (!station) return
  for (const [side,code] of [[-1,'D'],[1,'E']] as const) {
    const x = side*33
    for (let z=-66;z<=66;z+=6) {
      area(c.roof,[x-8,x+8,z-.12,z+.12])
      area('#e7ba61',[side*24-1.15,side*24+1.15,z-1.9,z+1.9])
    }
    for (const n of [1,2]) guide(c,`${code}${n}`,footprint(cityElevatedStation,`city-platform-column-${code}${n}`))
    label(ctx,side < 0 ? '1' : '2',c.frame,u(x),v(63),.072,.11)
    label(ctx,side < 0 ? '1' : '2',c.frame,u(x),v(-63),.072,.11)
  }
}

function road(ctx: CanvasRenderingContext2D, c: Colors) {
  const extent = transit.streetHalfWidth
  const {area,guide,u,v} = plan(ctx,[-extent,extent,-halfLength,halfLength])
  rect(ctx,c.primary)
  area('#606973',[-22,19,-halfLength,halfLength])
  for (const x of [-22,19]) area('#fcf7eb',[x-.5,x+.5,-halfLength,halfLength])
  for (let z=-66;z<=66;z+=15) area('#edeee9',[-2.0,-1.0,z,z+7])
  for (let x=-20;x<18;x+=5) area('#f6f5ed',[x,x+2.4,40,49])
  area('#aeb9c2',[19,21,-42,19])
  for (let z=-39;z<17;z+=6) area('#f0bd61',[10.7,11.6,z,z+3.6])
  for (const z of [-44,19]) area('#f0bd61',[11,19,z,z+.7])
  for (let z=-64;z<72;z+=8) {
    area(c.roof,[-33.5,-22.5,z,z+.31])
    area(c.roof,[21.5,33.5,z,z+.31])
  }
  label(ctx,'BUS','#fff2d9',u(15),v(-10),.06,.1)
  guide(c,'B',[29.5,33,-34,12])
  guide(c,'D',footprint(cityBusStop,'city-stop-seat'))
  guide(c,'E',footprint(cityBusStop,'city-stop-sign'))
}

function glazedWall(ctx: CanvasRenderingContext2D, c: Colors, hall: boolean) {
  rect(ctx,c.primary)
  const glazing = ctx.createLinearGradient(0,.16,.35,.69)
  glazing.addColorStop(0,c.roof)
  glazing.addColorStop(.28,c.window)
  glazing.addColorStop(1,c.frame)
  ctx.fillStyle = glazing
  ctx.fillRect(.055,.18,.89,hall ? .637 : .731)
  for (const x of [.27,.49,.71]) rect(ctx,c.secondary,x,.175,.015,hall ? .65 : .74)
  rect(ctx,c.secondary,.055,.405,.89,.027)
  rect(ctx,c.accent,0,.092,1,.061)
  if (hall) {
    rect(ctx,c.frame,.417,.463,.168,.45)
    rect(ctx,c.window,.427,.5,.146,.34)
    rect(ctx,c.secondary,.495,.465,.012,.448)
    rect(ctx,c.accent,.351,.881,.296,.034)
  } else {
    rect(ctx,c.frame,.25,.727,.5,.248)
    rect(ctx,c.window,.283,.751,.434,.209)
    rect(ctx,c.secondary,.491,.748,.018,.211)
    rect(ctx,c.accent,.19,.681,.62,.034)
  }
}

function canopy(ctx: CanvasRenderingContext2D, c: Colors) {
  rect(ctx,c.roof)
  rect(ctx,c.secondary,.032,.115,.937,.77)
  rect(ctx,c.window,.04,.28,.92,.44)
  for (let i=1;i<12;i++) rect(ctx,c.secondary,i/12,.26,.008,.48)
  rect(ctx,c.accent,0,.92,1,.042)
}

const paint: Painter = (slot,ctx,c) => {
  switch (slot) {
    case 'city-station-plan':
    case 'city-viaduct-plan':
      railPlan(ctx,c,slot === 'city-station-plan')
      break
    case 'city-station-mounts':
      rect(ctx,c.primary)
      plan(ctx,[-transit.platformHalfWidth,transit.platformHalfWidth,-halfLength,halfLength])
        .guide(c,'B',footprint(cityElevatedStation,'city-station-hall'))
      break
    case 'city-viaduct-mounts': {
      rect(ctx,c.primary)
      const {guide} = plan(ctx,[-transit.trackHalfWidth,transit.trackHalfWidth,-halfLength,halfLength])
      for (let i=0;i<2;i++) guide(c,`P${i+1}`,footprint(cityRailViaduct,`city-viaduct-pier-${i}`))
      break
    }
    case 'city-canopy-mounts': {
      rect(ctx,c.secondary)
      const {guide} = plan(ctx,[-9,9,-54,54])
      for (const [index,z] of transit.canopyPosts.entries()) guide(c,`${index+1}`,[-3,3,z-4,z+4])
      break
    }
    case 'city-girder':
      rect(ctx,c.primary)
      rect(ctx,c.frame,0,.74,1,.26)
      rect(ctx,c.accent,0,.35,1,.19)
      rect(ctx,c.secondary,0,.24,1,.047)
      break
    case 'city-hall-entry':
    case 'city-hall-end':
      glazedWall(ctx,c,true)
      if (slot === 'city-hall-entry') mountingBox(ctx,c.frame,.26,5/34,.48,6/34)
      break
    case 'city-marquee':
      rect(ctx,c.accent)
      rect(ctx,c.frame,0,.82,1,.18)
      label(ctx,'新城站   JUNCTION',c.secondary,.5,.442,.39,.92)
      break
    case 'city-pier':
      rect(ctx,c.primary)
      rect(ctx,c.roof,.395,.195,.21,.68)
      rect(ctx,c.secondary,.416,.212,.041,.65)
      rect(ctx,c.frame,0,.942,1,.058)
      break
    case 'city-column':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.21,0,.08,1)
      rect(ctx,c.accent,0,.258,1,.085)
      break
    case 'city-canopy-slope':
    case 'city-stop-roof':
      canopy(ctx,c)
      break
    case 'city-road-plan':
      road(ctx,c)
      break
    case 'city-stop-screen':
      rect(ctx,c.frame)
      rect(ctx,c.accent,0,.044,1,.093)
      rect(ctx,c.window,0,.682,1,.126)
      break
    case 'city-stop-fascia':
      rect(ctx,c.accent)
      rect(ctx,c.secondary,0,.102,1,.104)
      label(ctx,'站前公交站  ·  STATION SQUARE',c.secondary,.5,.56,.235,.88)
      break
    case 'city-stop-mount':
      rect(ctx,c.secondary)
      plan(ctx,[21,34,-37,15]).guide(c,'B',[29.5,33,-34,12])
      break
    case 'city-seat':
      rect(ctx,'#b48260')
      rect(ctx,'#dfb28b',.093,0,.105,1)
      rect(ctx,'#dfb28b',.745,0,.105,1)
      break
    case 'city-bus-sign':
      rect(ctx,c.secondary)
      rect(ctx,c.accent,0,.064,1,.35)
      label(ctx,'06',c.secondary,.5,.248,.26,.84)
      for (const y of [.54,.612,.695]) rect(ctx,c.window,.18,y,.65,.027)
      rect(ctx,c.frame,0,.92,1,.08)
      break
    case 'city-lift-entry':
    case 'city-lift-window':
    case 'city-lift-landing':
      glazedWall(ctx,c,false)
      if (slot === 'city-lift-landing') {
        rect(ctx,c.primary,.125,15/56,.75,5/56)
        mountingBox(ctx,c.frame,.125,15/56,.75,5/56)
      }
      break
    case 'city-bridge-walk':
      rect(ctx,c.primary)
      rect(ctx,c.secondary,0,.24,1,.52)
      for (let i=1;i<18;i++) rect(ctx,c.roof,i/18,.244,.003,.512)
      mountingBox(ctx,c.frame,0,.016,1,.195)
      mountingBox(ctx,c.frame,0,.789,1,.195)
      break
    case 'city-bridge-truss':
      rect(ctx,c.accent)
      rect(ctx,c.frame,0,.916,1,.084)
      rect(ctx,c.secondary,0,.041,1,.069)
      break
    case 'city-metal':
      rect(ctx,c.roof)
      break
    default:
      rect(ctx,c.primary)
  }
}

const colors: Colors = {
  primary: '#d5e0e6', secondary: '#fcf8ee', accent: '#35649d', roof: '#a8b7c6', window: '#4d7899', frame: '#2d3e53',
}

export const CITY_TRANSIT_ARTWORK = {
  'city-elevated-station-consist': { colors, paint },
  'city-rail-viaduct-consist': { colors, paint },
  'city-bus-stop-consist': { colors, paint },
  'city-footbridge-consist': { colors, paint },
}
