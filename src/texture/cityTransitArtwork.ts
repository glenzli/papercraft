import { CITY_TRANSIT, STATION_SIGN, cityBusStop, cityElevatedStation, cityRailViaduct } from '../core/schema/models/buildings/cityTransit'
import type { PapercraftModelSchema } from '../core/schema/papercraftSchema'
import { line, mountingBox, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'
import { CITY_CANTILEVER_RISER_ID, CITY_RAIL, CITY_RAIL_TERMINAL, CITY_SINGLE_RAIL_BRIDGE, CITY_SLIM_RISER_ID, CITY_TRACK, CURVE_FRAMES, curveBedOutline, railPoint, straightEnds, type TrackFrame } from '../core/schema/models/transport/expanded/cityRail'
import { CITY_SCALE_FACTOR } from '../core/schema/models/transport/expanded/cityScale'
import { HARBOR_RAIL_CROSSING, HARBOR_TILE, harborRailOverpass } from '../core/schema/models/buildings/harborCity'
import { DISTRICT_DECK,DISTRICT_STREET,METRO_TRAM,TRAM_TERMINALS } from '../core/schema/models/buildings/cityDistrictKit'
import { paintRailFinish } from './cityVehiclesArtwork'
import { DISTRICT_FINISH,DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'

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

function railPlan(ctx: CanvasRenderingContext2D, c: Colors, station: boolean, raised = false) {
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
    if (raised) {
      const halfFoot=(CITY_RAIL.headWidth/2+CITY_RAIL.footWidth)/CITY_SCALE_FACTOR
      for (const center of [x-CITY_RAIL.centers/2/CITY_SCALE_FACTOR,x+CITY_RAIL.centers/2/CITY_SCALE_FACTOR]) {
        mountingBox(ctx,'#dce4df',u(center-halfFoot),0,u(center+halfFoot)-u(center-halfFoot),1)
      }
    } else for (const rail of [x-transit.trackGauge/2,x+transit.trackGauge/2]) {
      area('#303b48',[rail-.92,rail+.92,-halfLength,halfLength])
      area('#e0e5e6',[rail-.33,rail+.33,-halfLength,halfLength])
    }
  }
  if (!station) return
  for (const [side,code] of [[-1,'D'],[1,'E']] as const) {
    const x = side*33
    for (let z=-66;z<=66;z+=6) {
      area(c.roof,[x-8,x+8,z-.12,z+.12])
      area(raised ? DISTRICT_FINISH.amber : '#e7ba61',[side*24-1.15,side*24+1.15,z-1.9,z+1.9])
    }
    for (const n of [1,2]) guide(c,`${code}${n}`,footprint(cityElevatedStation,`city-platform-column-${code}${n}`))
    for (const z of [-63,63]) surfaceLabel(ctx,side<0 ? '1' : '2',{
      color:c.frame,x:u(x),y:v(z),height:.066,width:.1,aspect:width/halfLength,flipY:true,
    })
  }
}

function slotBed(ctx: CanvasRenderingContext2D,c:Colors,curved:boolean) {
  const {bedWidth,straightLength,centers,headWidth,footWidth}=CITY_RAIL
  const outline = curveBedOutline()
  const frames = curved ? CURVE_FRAMES : straightEnds(straightLength)
  const [left,right,rear,front] = curved ? [Math.min(...outline.map(([x])=>x)),Math.max(...outline.map(([x])=>x)),
    Math.min(...outline.map(([,z])=>z)),Math.max(...outline.map(([,z])=>z))] : [-bedWidth/2,bedWidth/2,-straightLength/2,straightLength/2]
  const width = right-left, length=front-rear
  const canvasPoint=(frame:TrackFrame,x:number,z=0):[number,number]=>{
    const [px,,pz]=railPoint(frame,x,0,z)
    return [px-left,front-pz]
  }
  rect(ctx,DISTRICT_FINISH.paving)
  ctx.save()
  ctx.scale(1/width,1/length)
  for (const [i,a] of frames.slice(0,-1).entries()) {
    const b = frames[i+1]
    const segmentLength=Math.hypot(a.x-b.x,a.z-b.z)
    const count=Math.round(segmentLength/6)
    for (let n=0;n<count;n++) {
      const t=(n+.5)/count
      const frame={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,angle:a.angle+(b.angle-a.angle)*t}
      line(ctx,'#666e70',1.8,[canvasPoint(frame,-11.8),canvasPoint(frame,11.8)])
      line(ctx,'#a0a39a',.33,[canvasPoint(frame,-11.8,.78),canvasPoint(frame,11.8,.78)])
    }
    const halfFoot=headWidth/2+footWidth
    for (const x of [-centers/2,centers/2]) {
      const feet = [canvasPoint(a,x-halfFoot),canvasPoint(b,x-halfFoot),canvasPoint(b,x+halfFoot),canvasPoint(a,x+halfFoot)]
      ctx.setLineDash([1.7,1])
      line(ctx,'#e6eae2',.18,[...feet,feet[0]])
      ctx.setLineDash([])
    }
    for (const x of [-13.8,13.8]) line(ctx,c.accent,.5,[canvasPoint(a,x),canvasPoint(b,x)])
    if (curved) {
      const frame={x:(a.x+b.x)/2,z:(a.z+b.z)/2,angle:(a.angle+b.angle)/2}
      ctx.font='600 1.8px system-ui, sans-serif'
      ctx.fillStyle=c.frame
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      for (const x of [-14.85,14.85]) {
        ctx.save()
        ctx.translate(...canvasPoint(frame,x))
        ctx.scale(1,-1)
        ctx.fillText(String(i+1),0,0)
        ctx.restore()
      }
    }
  }
  ctx.restore()
}

function insetStreetPlan(ctx:CanvasRenderingContext2D,c:Colors,foundation:boolean,length=DISTRICT_STREET.length as number,crossing=false) {
  const {halfWidth,tramX,roadLeft,roadRight,medianHalfWidth}=DISTRICT_STREET
  const rear=-length/2,front=length/2
  const {area,u}=plan(ctx,[-halfWidth,halfWidth,rear,front])
  const guide=(left:number,right:number)=>mountingBox(ctx,c.frame,u(left),.005,u(right)-u(left),.99)
  rect(ctx,DISTRICT_FINISH.paving)
  if (foundation) {
    const halfFoot=CITY_RAIL.headWidth/2+CITY_RAIL.footWidth
    const outer=(CITY_RAIL.centers+CITY_RAIL.headWidth)/2
    for (const side of [-1,1]) {
      const center=tramX+side*CITY_RAIL.centers/2
      guide(center-halfFoot,center+halfFoot)
    }
    guide(roadLeft,tramX-outer)
    guide(tramX+outer,roadRight)
    guide(tramX-medianHalfWidth,tramX+medianHalfWidth)
    return
  }
  area(DISTRICT_FINISH.asphalt,[roadLeft,roadRight,rear,front])
  if (crossing) {
    area(DISTRICT_FINISH.asphalt,[-halfWidth,halfWidth,-roadRight,-roadLeft])
    for(const [x0,x1] of [[-46,-40],[40,46]]) {
      for(let z=-roadRight+3;z<-roadLeft-3;z+=5.7) area('#f0efe8',[x0,x1,z,z+2.85])
    }
    for(const [z0,z1] of [[-46,-41],[41,46]]) {
      for(let x=roadLeft+4;x<roadRight-3;x+=5.7) {
        if (Math.abs(x-tramX)>11) area('#f0efe8',[x,x+2.85,z0,z1])
      }
    }
    return
  }
  for (const edge of [roadLeft,roadRight]) area('#f0efe8',[edge-.22,edge+.22,rear,front])
  for (let z=rear+6;z<front-5;z+=12) area('#dedfd9',[-.7,-.2,z,z+5])
  for (let z=rear+4;z<front;z+=8) {
    area(c.roof,[-halfWidth,roadLeft,z-.14,z+.14]);area(c.roof,[roadRight,halfWidth,z-.14,z+.14])
  }
  for (const x of [roadLeft-5.8,roadRight+5.8]) area(c.roof,[x-.13,x+.13,rear,front])
}

function road(ctx: CanvasRenderingContext2D, c: Colors, district: boolean) {
  const extent = transit.streetHalfWidth
  const {area,guide,u,v} = plan(ctx,[-extent,extent,-halfLength,halfLength])
  rect(ctx,district ? DISTRICT_FINISH.paving : c.primary)
  area(district ? DISTRICT_FINISH.asphalt : '#606973',[-22,19,-halfLength,halfLength])
  for (const x of [-22,19]) area('#fcf7eb',[x-.5,x+.5,-halfLength,halfLength])
  for (let z=-66;z<=66;z+=15) area('#edeee9',[-2.0,-1.0,z,z+7])
  for (let x=-20;x<18;x+=5) area('#f6f5ed',[x,x+2.4,40,49])
  area('#aeb9c2',[19,21,-42,19])
  const bay=district ? DISTRICT_FINISH.amber : '#f0bd61'
  for (let z=-39;z<17;z+=6) area(bay,[10.7,11.6,z,z+3.6])
  for (const z of [-44,19]) area(bay,[11,19,z,z+.7])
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
  rect(ctx,c.frame,.055,.18,.89,hall ? .637 : .731)
  rect(ctx,c.window,.061,.19,.878,.33)
  rect(ctx,c.roof,.061,.194,.878,.026)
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

function paintSurfaces(slot:string,ctx:CanvasRenderingContext2D,c:Colors,district:boolean) {
  if (paintRailFinish(slot,ctx,c)) return
  switch (slot) {
    case 'city-station-plan':
    case 'city-viaduct-plan':
      railPlan(ctx,c,slot === 'city-station-plan')
      break
    case DISTRICT_DECK.stationPlan:
    case DISTRICT_DECK.viaductPlan:
      railPlan(ctx,c,slot===DISTRICT_DECK.stationPlan,true)
      break
    case CITY_TRACK.straightPlan:
    case CITY_TRACK.curvePlan:
      slotBed(ctx,c,slot===CITY_TRACK.curvePlan)
      break
    case CITY_RAIL_TERMINAL.plan: {
      rect(ctx,DISTRICT_FINISH.paving)
      const end = .5 - CITY_RAIL_TERMINAL.stopZ / CITY_RAIL_TERMINAL.length
      rect(ctx,c.primary,.07,end,.86,1-end)
      for(let y=end+.023;y<.98;y+=.076) rect(ctx,c.frame,.14,y,.72,.019)
      for (const x of [-CITY_RAIL.centers/2,CITY_RAIL.centers/2]) {
        const u=.5+x/CITY_RAIL.bedWidth
        const half=(CITY_RAIL.headWidth/2+CITY_RAIL.footWidth)/CITY_RAIL.bedWidth
        mountingBox(ctx,c.frame,u-half,end,2*half,1-end)
      }
      rect(ctx,'#a96559',.124,.07,.752,.095)
      break
    }
    case 'city-terminal-stop':
      rect(ctx,'#9b4849')
      for(const x of [.12,.38,.64]) rect(ctx,'#eeece8',x,.29,.13,.42)
      break
    case 'city-terminal-sign':
      rect(ctx,c.frame)
      rect(ctx,c.secondary,.07,.05,.86,.33)
      rect(ctx,c.accent,.16,.08,.68,.11)
      break
    case DISTRICT_STREET.plan:
    case DISTRICT_STREET.bedPlan:
      insetStreetPlan(ctx,c,slot===DISTRICT_STREET.bedPlan)
      break
    case METRO_TRAM.lanes:
    case METRO_TRAM.bed:
      insetStreetPlan(ctx,c,slot===METRO_TRAM.bed,METRO_TRAM.length)
      break
    case METRO_TRAM.junctionLanes:
    case METRO_TRAM.junctionBed:
      insetStreetPlan(ctx,c,slot===METRO_TRAM.junctionBed,2*DISTRICT_STREET.halfWidth,true)
      break
    case 'city-track-riser':
      rect(ctx,c.primary)
      rect(ctx,c.roof,.09,.13,.79,.059)
      rect(ctx,c.accent,.09,.23,.79,.08)
      rect(ctx,c.frame,.09,.79,.79,.052)
      break
    case 'city-track-key':
      rect(ctx,c.frame)
      rect(ctx,DISTRICT_FINISH.amber,.16,.16,.68,.68)
      break
    case 'city-track-support':
      rect(ctx,c.frame)
      break
    case 'city-station-mounts':
      rect(ctx,c.primary)
      plan(ctx,[-transit.platformHalfWidth,transit.platformHalfWidth,-halfLength,halfLength])
        .guide(c,'B',footprint(cityElevatedStation,'city-station-hall'))
      break
    case HARBOR_RAIL_CROSSING.mountSlot: {
      rect(ctx, c.primary)
      const w = transit.trackHalfWidth * CITY_SCALE_FACTOR
      const d = DISTRICT_DECK.length / 2
      const { guide, area } = plan(ctx, [-w, w, -d, d])
      const { roadOffset } = HARBOR_RAIL_CROSSING
      area('#bac7c5', [-w, w, roadOffset - HARBOR_TILE.streetHalfWidth, roadOffset + HARBOR_TILE.streetHalfWidth])
      for (let i = 0; i < 2; i++) guide(c, `P${i + 1}`, footprint(harborRailOverpass, `city-viaduct-pier-${i}`))
      break
    }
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
      if (slot === 'city-hall-entry') mountingBox(ctx,c.window,.269,5.8/34,.462,4.4/34)
      break
    case 'city-marquee': {
      const aspect = STATION_SIGN.width / STATION_SIGN.height
      rect(ctx,c.accent)
      rect(ctx,c.frame,0,.88,1,.12)
      rect(ctx,c.secondary,.069,.67,.062,.055)
      line(ctx,c.secondary,.048,[[.063,.57],[.083,.33],[.096,.29],[.11,.33],[.136,.57]])
      rect(ctx,c.secondary,.156,.246,.002,.50)
      surfaceLabel(ctx,STATION_SIGN.name,{color:c.secondary,x:.318,y:.49,height:.65,width:.245,aspect})
      surfaceLabel(ctx,STATION_SIGN.romanized,{color:c.secondary,x:.696,y:.49,height:.53,width:.36,aspect,weight:650})
      break
    }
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
      road(ctx,c,district)
      break
    case 'city-stop-screen':
      rect(ctx,c.frame)
      rect(ctx,c.accent,0,.044,1,.093)
      rect(ctx,c.window,0,.682,1,.126)
      break
    case 'city-stop-fascia':
      rect(ctx,c.accent)
      rect(ctx,c.secondary,0,.103,1,.058)
      surfaceLabel(ctx,'云桥站前',{color:c.secondary,x:.288,y:.57,height:.64,width:.34,aspect:52/5})
      surfaceLabel(ctx,'YUNQIAO',{color:c.secondary,x:.701,y:.57,height:.49,width:.36,aspect:52/5})
      break
    case 'city-stop-fascia-end':
      rect(ctx,c.accent)
      rect(ctx,c.secondary,0,.103,1,.058)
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

const paint: Painter=(slot,ctx,c)=>paintSurfaces(slot,ctx,c,false)
const districtPaint: Painter=(slot,ctx,c)=>paintSurfaces(slot,ctx,c,true)

const colors: Colors = {
  primary: '#d5e0e6', secondary: '#fcf8ee', accent: '#35649d', roof: '#a8b7c6', window: '#4d7899', frame: '#2d3e53',
}

export const CITY_TRANSIT_ARTWORK = {
  'city-elevated-station-consist': { colors, paint },
  'city-rail-viaduct-consist': { colors, paint },
  'city-bus-stop-consist': { colors, paint },
  'city-footbridge-consist': { colors, paint },
  'city-elevated-station-district-consist': { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  'city-harbor-rail-overpass-consist': { colors: DISTRICT_INFRASTRUCTURE, paint: districtPaint },
  'city-rail-viaduct-district-consist': { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  'city-bus-stop-district-consist': { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  'city-footbridge-district-consist': { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${CITY_TRACK.straightId}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${CITY_TRACK.curveId}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${CITY_TRACK.pierId}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${DISTRICT_STREET.id}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${TRAM_TERMINALS.north}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${TRAM_TERMINALS.south}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${METRO_TRAM.straight}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${METRO_TRAM.north}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${METRO_TRAM.south}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${METRO_TRAM.junction}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${CITY_RAIL_TERMINAL.id}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${CITY_SINGLE_RAIL_BRIDGE.id}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${CITY_SLIM_RISER_ID}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
  [`${CITY_CANTILEVER_RISER_ID}-consist`]: { colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint },
}
