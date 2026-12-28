import { STATION_SIGN } from '../core/schema/models/buildings/cityTransit'
import { CITY_VEHICLE_MOUNTS, DISTRICT_BOGIE, DISTRICT_RAIL_DISPLAY, SHUTTLE_WHEELS } from '../core/schema/models/transport/expanded/cityVehicles'
import { CITY_SCALE_FACTOR } from '../core/schema/models/transport/expanded/cityScale'
import { HK_TRAM_AXLES } from '../core/schema/models/consistHKTram'
import { DISTRICT_ROLLING_STOCK, DISTRICT_STREET_VEHICLES } from './cityDistrictColors'
import { ellipse, line, mountingBox, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'

function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, height: number, width: number, color: string) {
  ctx.font = `650 ${height}px sans-serif`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(value,x,y,width)
}

type Vehicle = keyof typeof CITY_VEHICLE_MOUNTS

function sideSize(kind: Vehicle): [number,number] {
  const {bodyHalfLength,bodyRoof,bodyFloor} = CITY_VEHICLE_MOUNTS[kind]
  return [2*bodyHalfLength,bodyRoof-bodyFloor]
}

function rounded(ctx: CanvasRenderingContext2D, style: string,
  x: number, y: number, width: number, height: number, radius: number) {
  ctx.fillStyle = style
  ctx.beginPath()
  ctx.roundRect(x,y,width,height,radius)
  ctx.fill()
}

function glass(ctx: CanvasRenderingContext2D, c: Colors, x: number, y: number, width: number, height: number, radius: number) {
  const gasket = .16
  rounded(ctx,c.frame,x,y,width,height,radius)
  rounded(ctx,c.window,x+gasket,y+gasket,width-2*gasket,height-2*gasket,radius-gasket)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x+gasket,y+gasket,width-2*gasket,height-2*gasket,radius-gasket)
  ctx.clip()
  ctx.globalAlpha = .24
  rect(ctx,c.frame,x,y+height*.69,width,height*.31)
  ctx.globalAlpha = .41
  line(ctx,c.roof,.16,[[x+radius+.10,y+.43],[x+width-radius-.10,y+.43]])
  ctx.restore()
}

function passengerSide(ctx: CanvasRenderingContext2D, c: Colors, kind: Vehicle) {
  const [length,height] = sideSize(kind)
  const shuttle = kind === 'bus'
  const doors = shuttle ? [.176,.721] : [.239,.679]
  const windows = shuttle
    ? [[.045,.157],[.27,.399],[.424,.549],[.572,.697],[.825,.95]]
    : [[.056,.132],[.15,.218],[.344,.43],[.456,.544],[.57,.656],[.782,.85],[.868,.944]]
  rect(ctx,c.primary)
  rect(ctx,c.roof,0,0,1,.108)
  rect(ctx,c.secondary,0,.116,1,.524)
  rect(ctx,c.accent,0,.655,1,.095)
  rect(ctx,c.secondary,0,.75,1,.008)
  rect(ctx,c.frame,0,.926,1,.074)
  ctx.save()
  ctx.globalAlpha=.49
  rect(ctx,c.secondary,0,.124,1,.011)
  rect(ctx,c.roof,0,.903,1,.014)
  ctx.restore()

  ctx.save()
  ctx.scale(1/length,1/height)
  const paneY=height*.207
  const paneH=height*.386
  for (const [left,right] of windows) {
    const x=length*left
    const w=length*(right-left)
    glass(ctx,c,x,paneY,w,paneH,.49)
    ctx.save()
    ctx.globalAlpha=.59
    line(ctx,c.frame,.15,[[x+w*.68,paneY+.20],[x+w*.68,paneY+paneH-.22]])
    ctx.restore()
  }
  for (const start of doors) {
    const x=start*length
    const width=.082*length
    const mid=x+width/2
    const y=.137*height
    const h=.748*height
    rounded(ctx,c.frame,x,y,width,h,.32)
    rounded(ctx,c.roof,x+.12,y+.12,width-.24,h-.24,.25)
    for (const offset of [.25,width/2+.08]) {
      const leaf=x+offset
      rounded(ctx,c.primary,leaf,y+.29,width/2-.33,h-.59,.19)
      glass(ctx,c,leaf+.23,paneY,width/2-.79,paneH+.27,.38)
      rounded(ctx,c.frame,leaf+width*.21,height*.686,.34,.54,.07)
      rect(ctx,c.accent,leaf+width*.21+.075,height*.686+.10,.19,.17)
    }
    line(ctx,c.frame,.15,[[mid,y+.31],[mid,y+h-.23]])
    line(ctx,c.secondary,.12,[[x+.32,y+h+.11],[x+width-.32,y+h+.11]])
    rect(ctx,c.frame,x+width*.19,y+h+.29,width*.62,.20)
  }
  if (!shuttle) {
    for (const x of [3.1,length-7.1]) {
      rounded(ctx,c.roof,x,height*.795,4,.99,.17)
      for (let i=0;i<4;i++) rect(ctx,c.frame,x+.43+i*.93,height*.795+.31,.53,.13)
    }
  }
  ctx.restore()
}

function rasterFor(kind: Vehicle, slot: string, scale = 1): readonly [number,number] {
  const [length,height] = sideSize(kind)
  const width = 2*CITY_VEHICLE_MOUNTS[kind].bodyHalfWidth
  if (slot===DISTRICT_RAIL_DISPLAY.trackSlot) return [384,2352]
  if (slot==='district-display-track-edge') return [768,64]
  if (slot==='district-rail-head' || slot==='district-rail-web' || slot==='district-rail-foot') return [2352,64]
  if (slot.startsWith('district-train-wheel-pad-')) return [Math.round(162*scale),Math.round(360*scale)]
  if (slot.includes('wheel') || slot.endsWith('-base')) return slot==='district-train-wheel-side' ? [360,108] : [192,192]
  if (slot.endsWith('-roof') || slot.endsWith('-floor')) return [Math.round(width*15*scale),Math.round(length*15*scale)]
  if (slot.endsWith('-side') || slot.startsWith('district-shuttle-side-')) {
    return [Math.ceil(length*18*scale),Math.ceil(height*18*scale)]
  }
  return [Math.round(width*18),216]
}

function floorGuides(ctx: CanvasRenderingContext2D,c: Colors,kind: Vehicle) {
  const {bodyHalfWidth,bodyHalfLength,wheelHalfWidth,wheelHalfLength,wheelCenters}=CITY_VEHICLE_MOUNTS[kind]
  const width=2*bodyHalfWidth,length=2*bodyHalfLength
  const padHalfLength=kind==='bus' ? 2.4 : wheelHalfLength
  rect(ctx,c.frame)
  for (const [index,center] of wheelCenters.entries()) {
    const x=bodyHalfWidth-wheelHalfWidth
    const y=bodyHalfLength-center
    const padWidth=2*wheelHalfWidth,padLength=2*padHalfLength
    ctx.save()
    ctx.scale(1/width,1/length)
    rect(ctx,c.secondary,x,y-padHalfLength,padWidth,padLength)
    ctx.lineWidth=.19
    ctx.strokeStyle=c.window
    ctx.setLineDash([.9,.54])
    const inset=.31
    ctx.strokeRect(x+inset,y-padHalfLength+inset,padWidth-2*inset,padLength-2*inset)
    ctx.restore()
    surfaceLabel(ctx,`W${index+1}`,{color:c.frame,x:.5,y:y/length,aspect:width/length,height:3.05/length,width:(padWidth-1.35)/width})
  }
}

function paintDisplayTrack(ctx: CanvasRenderingContext2D,c: Colors) {
  const {length,width,railCenters,headWidth,footWidth}=DISTRICT_RAIL_DISPLAY
  rect(ctx,'#b3bab9')
  ctx.save()
  ctx.scale(1/width,1/length)
  rect(ctx,'#919b9e',3.1,0,width-6.2,length)
  for (let y=2;y<length-1;y+=6) {
    rect(ctx,'#55595b',3.8,y,width-7.6,1.9)
    rect(ctx,'#75746f',4.1,y+.2,width-8.2,.4)
  }
  const widthToGlue = headWidth / 2 + footWidth
  ctx.strokeStyle='#ecede5'
  ctx.lineWidth=.19
  ctx.setLineDash([1.65,1])
  for (const center of [width/2-railCenters/2,width/2+railCenters/2]) {
    ctx.strokeRect(center-widthToGlue+.15,.24,2*widthToGlue-.3,length-.48)
  }
  rect(ctx,c.accent,1.4,7,.54,length-14)
  rect(ctx,c.accent,width-1.94,7,.54,length-14)
  ctx.restore()
  for (const [index, x] of [width/2-railCenters/2,width/2+railCenters/2].entries()) {
    rect(ctx,'#eeeee7',(x-2.4)/width,3.5/length,4.8/width,4.2/length)
    surfaceLabel(ctx,`R${index+1}`,{color:c.frame,x:x/width,y:5.6/length,height:2.5/length,width:4.5/width,aspect:width/length,flipY:true})
  }
}

function bogie(ctx: CanvasRenderingContext2D,c: Colors) {
  const length = 2*CITY_VEHICLE_MOUNTS.train.wheelHalfLength
  const {height,axleOffset,radius} = DISTRICT_BOGIE
  ctx.save()
  ctx.scale(1/length,1/height)
  rect(ctx,'#272e38',0,0,length,height)
  rect(ctx,c.frame,1,.15,18,1.35)
  rect(ctx,'#586474',6.5,1.7,7,.36)
  for (const center of [length/2-axleOffset,length/2+axleOffset]) {
    const y=height-radius
    ellipse(ctx,'#181e27',center,y,radius-.04)
    ellipse(ctx,'#647282',center,y,1.89)
    ellipse(ctx,'#3b4854',center,y,1.58)
    ellipse(ctx,'#aeb7b9',center,y,.78)
    ellipse(ctx,'#47535d',center,y,.43)
    for (const delta of [-1.04,1.04]) ellipse(ctx,'#9ba7ae',center+delta,y,.15)
  }
  rect(ctx,'#798691',8.8,2.35,2.4,.37)
  ctx.restore()
}

export function paintRailFinish(slot: string,ctx: CanvasRenderingContext2D,c: Colors): boolean {
  if (slot==='district-rail-head') {
    rect(ctx,'#778991')
    rect(ctx,'#c0cacb',0,.16,1,.13)
    rect(ctx,'#9daaad',0,.43,1,.45)
  } else if (slot==='district-rail-web') {
    rect(ctx,'#455763')
    rect(ctx,'#75858b',0,.78,1,.13)
  } else if (slot==='district-rail-foot') {
    rect(ctx,'#6c7679')
    for (let x=.018;x<1;x+=6/DISTRICT_RAIL_DISPLAY.length) rect(ctx,'#40484d',x,.39,.007,.35)
  } else if (slot==='district-display-track-edge') {
    rect(ctx,c.frame)
    rect(ctx,c.accent,0,.13,1,.15)
    rect(ctx,c.roof,0,.32,1,.065)
  } else return false
  return true
}

const paint: Painter = (slot,ctx,c) => {
  const shuttleSide=slot.startsWith('district-shuttle-side-')
  const bus = slot.startsWith('district-bus') || shuttleSide
  if (paintRailFinish(slot,ctx,c)) return
  if (slot===DISTRICT_RAIL_DISPLAY.trackSlot) {
    paintDisplayTrack(ctx,c)
  } else if (slot==='district-rail-guide') {
    rect(ctx,'#2b3742')
  } else if (slot.startsWith('district-train-wheel-pad-')) {
    const {wheelHalfWidth,wheelHalfLength} = CITY_VEHICLE_MOUNTS.train
    rect(ctx,c.frame)
    rect(ctx,c.secondary,.195,.23,.61,.54)
    surfaceLabel(ctx,slot.slice(-2),{color:c.frame,x:.5,y:.5,height:.151,width:.49,aspect:wheelHalfWidth/wheelHalfLength})
  } else if (slot==='district-shuttle-wheel-face') {
    rect(ctx,c.frame)
    ellipse(ctx,'#212831',.5,.5,.468)
    ellipse(ctx,'#434d57',.5,.5,.398)
    ellipse(ctx,'#bec8ce',.5,.5,.276)
    ellipse(ctx,'#64717d',.5,.5,.205)
    for (let n=0;n<6;n++) {
      const angle=n*Math.PI/3
      ellipse(ctx,'#dce2e4',.5+.161*Math.cos(angle),.5+.161*Math.sin(angle),.022)
    }
    ellipse(ctx,'#c5cdd0',.5,.5,.083)
  } else if (slot==='district-train-wheel-side') {
    bogie(ctx,c)
  } else if(slot==='district-shuttle-wheel-pad'||slot==='district-shuttle-base') {
    rect(ctx,c.frame)
  } else if (slot.endsWith('-wheel-rim')) {
    rect(ctx,c.frame)
  } else if (slot.endsWith('-wheel-side')) {
    rect(ctx,c.frame)
    for (const x of bus ? [.5] : [.229,.771]) {
      ellipse(ctx,'#222a33',x,.588,bus ? .397 : .194,.407)
      ellipse(ctx,c.roof,x,.588,bus ? .239 : .113,.208)
      ellipse(ctx,c.frame,x,.588,bus ? .071 : .036,.079)
    }
  } else if (slot.endsWith('-floor')) {
    floorGuides(ctx,c,bus?'bus':'train')
  } else if (slot.endsWith('-roof')) {
    rect(ctx,c.roof)
    rect(ctx,c.primary,.12,0,.76,1)
    for (const x of [.105,.883]) {
      rect(ctx,c.frame,x,0,.012,1)
      rect(ctx,c.secondary,x+.012,0,.017,1)
    }
    for (const y of [.12,.51,.88]) rect(ctx,c.roof,.16,y,.68,.004)
    const vents = bus ? [.42] : [.3,.7]
    for (const y of vents) {
      rect(ctx,c.frame,.219,y-.068,.562,.136)
      rect(ctx,c.secondary,.234,y-.064,.532,.128)
      rect(ctx,c.roof,.277,y-.05,.446,.10)
      rect(ctx,c.frame,.476,y-.05,.048,.10)
      for (const x of [.303,.55]) {
        for (let i=0;i<6;i++) rect(ctx,c.frame,x,y-.039+i*.015,.145,.0044)
      }
      for (const x of [.255,.741]) for (const z of [-.055,.052]) ellipse(ctx,c.frame,x,y+z,.009,.0016)
    }
  } else if (slot.endsWith('-windshield-upper')) {
    rect(ctx,c.secondary)
    rect(ctx,c.frame,.11,.104,.78,.73)
    surfaceLabel(ctx,`06  ${STATION_SIGN.romanized}`,{color:c.secondary,x:.5,y:.48,height:.49,width:.67,aspect:16/3.6})
  } else if (slot.endsWith('-windshield') || slot.endsWith('-back-window')) {
    rect(ctx,c.secondary)
    const width = bus ? 16 : 18
    const depth = bus ? (slot.endsWith('-back-window') ? Math.hypot(4,4) : Math.hypot(2,7)) : Math.hypot(5,7)
    ctx.save()
    ctx.scale(1/width,1/depth)
    glass(ctx,c,width*.097,depth*.09,width*.806,depth*.745,.48)
    rect(ctx,c.frame,width*.49,depth*.091,.36,depth*.744)
    for (const x of [width*.19,width*.60]) {
      line(ctx,c.frame,.12,[[x,depth*.763],[x+width*.21,depth*.63]])
      line(ctx,c.roof,.11,[[x+width*.13,depth*.672],[x+width*.25,depth*.597]])
    }
    ctx.restore()
    rect(ctx,c.accent,0,.912,1,.06)
  } else if (slot.endsWith('-end') || slot.endsWith('-back')) {
    rect(ctx,c.primary)
    rect(ctx,c.frame,0,0,1,.29)
    rect(ctx,c.accent,0,.591,1,.14)
    surfaceLabel(ctx,bus?'06':STATION_SIGN.romanized,{
      color:c.secondary,x:.5,y:.148,height:.205,width:.57,aspect:bus?16/8.2:18/9,weight:650,
    })
    for (const x of [.145,.735]) {
      rect(ctx,c.frame,x,.427,.12,.207)
      rect(ctx,slot.endsWith('-back')?'#e97862':'#fff3c8',x+.018,.462,.084,.131)
    }
    rect(ctx,c.frame,.42,.888,.16,.112)
  } else if (slot.endsWith('-side')||shuttleSide) {
    const kind = bus ? 'bus' : 'train'
    const [length,height] = sideSize(kind)
    passengerSide(ctx,c,kind)
    if(shuttleSide) {
      const {radius,axleY,hingeHalfWidth,bridgeDrop,padBottom}=SHUTTLE_WHEELS
      const roof=CITY_VEHICLE_MOUNTS.bus.bodyRoof
      const reverse=slot.endsWith('-left')
      const padTop=axleY+Math.sqrt(radius**2-hingeHalfWidth**2)-bridgeDrop
      for(const [i,z] of CITY_VEHICLE_MOUNTS.bus.wheelCenters.entries()) {
        const x=.5+(reverse?-z:z)/length
        ellipse(ctx,c.frame,x,(roof-axleY)/height,(radius+.42)/length,(radius+.42)/height)
        mountingBox(ctx,c.secondary,x-hingeHalfWidth/length,(roof-padTop)/height,2*hingeHalfWidth/length,(padTop-padBottom)/height)
        text(ctx,i===0?'R':'F',x,(roof-(padTop+padBottom)/2)/height,.092,.055,c.secondary)
      }
    }
    const aspect=length/height
    const centre = bus ? .49 : .463
    rect(ctx,c.frame,centre-.112,.776,.031,.116)
    surfaceLabel(ctx,bus?'06':'01',{color:c.secondary,x:centre-.0965,y:.837,height:.081,width:.024,aspect})
    surfaceLabel(ctx,STATION_SIGN.romanized,{
      color:c.frame,x:centre+.025,y:.837,height:.148,width:.205,aspect,weight:690,
    })
  }
}

const colors: Colors = {
  primary:'#e3eaf0',secondary:'#fcfaf2',accent:'#3c699e',roof:'#a1b6cb',window:'#3d6486',frame:'#2b3d54',
}

export const CITY_VEHICLE_ARTWORK = {
  'district-commuter-railcar-consist': {colors,paint,pixelSize:(slot: string)=>rasterFor('train',slot)},
  'district-commuter-railcar-display-consist': {
    colors:DISTRICT_ROLLING_STOCK,paint,pixelSize:(slot: string)=>rasterFor('train',slot,DISTRICT_RAIL_DISPLAY.factor*8/9),
  },
  'district-shuttle-minibus-consist': {colors,paint,pixelSize:(slot: string)=>rasterFor('bus',slot)},
  'district-shuttle-minibus-district-consist': {colors:DISTRICT_STREET_VEHICLES,paint,pixelSize:(slot: string)=>rasterFor('bus',slot,CITY_SCALE_FACTOR)},
}

export function bakeCityTramRunningGear() {
  const {halfLength,drop,radius,positions,wheelSlot,frameSlot}=HK_TRAM_AXLES
  const wheels = document.createElement('canvas')
  wheels.width=736; wheels.height=132
  const ctx=wheels.getContext('2d')!
  ctx.scale(wheels.width/(2*halfLength),wheels.height/drop)
  rect(ctx,'#28313c',0,0,2*halfLength,drop)
  rect(ctx,'#444f5b',4,.4,2*halfLength-8,1.5)
  for (const axle of positions) {
    const x=halfLength+axle
    ellipse(ctx,'#151b22',x,radius,radius-.06)
    ellipse(ctx,'#586672',x,radius,radius*.73)
    ellipse(ctx,'#343e4a',x,radius,radius*.58)
    ellipse(ctx,'#9daaa8',x,radius,radius*.26)
  }
  const frame = document.createElement('canvas')
  frame.width=96; frame.height=96
  rect(frame.getContext('2d')!,'#28313c',0,0,96,96)
  return new Map([[wheelSlot,wheels],[frameSlot,frame]])
}
