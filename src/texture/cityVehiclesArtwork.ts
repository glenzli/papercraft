import { CITY_VEHICLE_MOUNTS, SHUTTLE_WHEELS } from '../core/schema/models/transport/expanded/cityVehicles'
import { ellipse, mountingBox, rect, type Colors, type Painter } from './objectPaint'

function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, height: number, width: number, color: string) {
  ctx.font = `650 ${height}px sans-serif`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(value,x,y,width)
}

function glass(ctx: CanvasRenderingContext2D, c: Colors, x: number, y: number, width: number, height: number) {
  const reflection = ctx.createLinearGradient(x,y,x+width,y+height)
  reflection.addColorStop(0,c.roof)
  reflection.addColorStop(.22,c.window)
  reflection.addColorStop(1,c.frame)
  ctx.fillStyle = reflection
  ctx.fillRect(x,y,width,height)
  rect(ctx,c.secondary,x+.01,y+.07,width-.02,.019)
}

const paint: Painter = (slot,ctx,c) => {
  const shuttleSide=slot.startsWith('district-shuttle-side-')
  const bus = slot.startsWith('district-bus') || shuttleSide
  if (slot==='district-shuttle-wheel-face') {
    rect(ctx,c.frame)
    ellipse(ctx,'#222a33',.5,.5,.468)
    ellipse(ctx,c.roof,.5,.5,.302)
    ellipse(ctx,c.frame,.5,.5,.112)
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
    const mounts = CITY_VEHICLE_MOUNTS[bus ? 'bus' : 'train']
    rect(ctx,c.frame)
    const u = mounts.wheelHalfWidth/(2*mounts.bodyHalfWidth)
    const v = (bus ? 2.4 : mounts.wheelHalfLength)/(2*mounts.bodyHalfLength)
    for (const [index,center] of mounts.wheelCenters.entries()) {
      const y=.5-center/(2*mounts.bodyHalfLength)
      rect(ctx,c.secondary,.5-u,y-v,2*u,2*v)
      mountingBox(ctx,c.frame,.5-u,y-v,2*u,2*v)
      text(ctx,`W${index+1}`,.5,y,.073,2*u-.02,c.frame)
    }
  } else if (slot.endsWith('-roof')) {
    rect(ctx,c.roof)
    for (const x of [.11,.81]) rect(ctx,c.secondary,x,0,.08,1)
    const vents = bus ? [.42] : [.3,.7]
    for (const y of vents) {
      rect(ctx,c.frame,.19,y-.083,.62,.166)
      rect(ctx,c.secondary,.203,y-.076,.594,.152)
      for (let i=0;i<6;i++) rect(ctx,c.frame,.24,y-.041+i*.018,.51,.0038)
    }
  } else if (slot.endsWith('-windshield-upper')) {
    rect(ctx,c.secondary)
    rect(ctx,c.frame,.11,.104,.78,.73)
    text(ctx,'06  STATION SQ.',.5,.478,.315,.69,c.secondary)
  } else if (slot.endsWith('-windshield') || slot.endsWith('-back-window')) {
    rect(ctx,c.secondary)
    glass(ctx,c,.11,.102,.78,.708)
    rect(ctx,c.frame,.49,.10,.023,.705)
    rect(ctx,c.accent,0,.912,1,.06)
  } else if (slot.endsWith('-end') || slot.endsWith('-back')) {
    rect(ctx,c.primary)
    rect(ctx,c.frame,0,0,1,.24)
    rect(ctx,c.accent,0,.591,1,.14)
    text(ctx,bus?'06':'JUNCTION',.5,.128,.20,.55,c.secondary)
    for (const x of [.145,.735]) {
      rect(ctx,c.frame,x,.427,.12,.207)
      rect(ctx,slot.endsWith('-back')?'#e97862':'#fff3c8',x+.018,.462,.084,.131)
    }
    rect(ctx,c.frame,.42,.888,.16,.112)
  } else if (slot.endsWith('-side')||shuttleSide) {
    rect(ctx,c.primary)
    rect(ctx,c.secondary,0,.107,1,.53)
    rect(ctx,c.accent,0,.676,1,.096)
    rect(ctx,c.frame,0,.926,1,.074)
    const cabins = bus ? [.055,.232,.409,.586,.763] : [.045,.159,.273,.387,.501,.615,.729,.843]
    for (const x of cabins) glass(ctx,c,x,.219,bus ? .147 : .091,bus ? .435 : .392)
    for (const x of (bus ? [.18,.73] : [.235,.62])) {
      rect(ctx,c.primary,x,.144,.071,.731)
      glass(ctx,c,x+.009,.199,.053,.385)
      rect(ctx,c.frame,x+.033,.156,.006,.716)
    }
    if(shuttleSide) {
      const {radius,axleY,hingeHalfWidth,bridgeDrop,padBottom}=SHUTTLE_WHEELS
      const bodyHeight=23-4.8
      const reverse=slot.endsWith('-left')
      const padTop=axleY+Math.sqrt(radius**2-hingeHalfWidth**2)-bridgeDrop
      for(const [i,z] of CITY_VEHICLE_MOUNTS.bus.wheelCenters.entries()) {
        const x=.5+(reverse?-z:z)/58
        ellipse(ctx,c.frame,x,(23-axleY)/bodyHeight,(radius+.42)/58,(radius+.42)/bodyHeight)
        mountingBox(ctx,c.secondary,x-hingeHalfWidth/58,(23-padTop)/bodyHeight,2*hingeHalfWidth/58,(padTop-padBottom)/bodyHeight)
        text(ctx,i===0?'R':'F',x,(23-(padTop+padBottom)/2)/bodyHeight,.092,.055,c.secondary)
      }
    }
    text(ctx,bus?'STATION SQ. 06':'JUNCTION LOCAL',.502,.814,.103,bus ? .33 : .43,c.frame)
  }
}

const colors: Colors = {
  primary:'#e3eaf0',secondary:'#fcfaf2',accent:'#3c699e',roof:'#a1b6cb',window:'#3d6486',frame:'#2b3d54',
}

export const CITY_VEHICLE_ARTWORK = {
  'district-commuter-railcar-consist': {colors,paint},
  'district-shuttle-minibus-consist': {colors,paint},
}
