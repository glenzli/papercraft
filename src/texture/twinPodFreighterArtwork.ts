import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

function label(ctx: CanvasRenderingContext2D, text: string, color: string, x: number, y: number, px: number) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(.01,.01)
  ctx.fillStyle=color
  ctx.font=`700 ${px}px system-ui, sans-serif`
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.fillText(text,0,0)
  ctx.restore()
}

function hazard(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, color: string) {
  for (let i=0;i<4;i++) line(ctx,color,.017,[[x+i*width/4,y+.055],[x+(i+.8)*width/4,y]])
}

function cargo(slot: string, ctx: CanvasRenderingContext2D, c: Colors) {
  const match = /^freighter-pod-([AB])-(.+)$/.exec(slot)
  if (!match) return
  const [,key,plate] = match
  const port = key==='A'
  const finish = port ? c.accent : '#548d92'
  const dense = port ? '#9e573c' : '#345963'
  rect(ctx,c.primary)
  switch(plate) {
    case 'outer':
      rect(ctx,'#5c6463',0,.035,1,.06)
      rect(ctx,finish,.04,.13,.92,.72)
      rect(ctx,dense,.04,.812,.92,.038)
      rect(ctx,'#f5e7c6b0',.047,.138,.906,.017)
      rect(ctx,'#273847',.15,.245,.69,.43)
      rect(ctx,dense,.158,.273,.674,.373)
      for (let x=.201;x<=.79;x+=.071) {
        rect(ctx,finish,x,.284,.039,.347)
        rect(ctx,'#f4e1af5a',x,.285,.004,.344)
      }
      rect(ctx,c.secondary,.38,.39,.244,.163)
      label(ctx,port ? 'A · SUPPLY' : 'B · FIELD LAB',c.frame,.502,.47,3.4)
      rect(ctx,c.frame,.091,.685,.085,.075)
      rect(ctx,c.frame,.824,.685,.085,.075)
      for (const x of [.109,.845]) hazard(ctx,x,.693,.046,'#f3ceb1')
      break
    case 'inner':
      rect(ctx,finish,0,.13,1,.73)
      rect(ctx,dense,0,.155,1,.08)
      for (const [a,b] of [[-32,-21],[17,28]]) {
        const left = port ? (33-b)/67 : (a+34)/67
        mountingBox(ctx,'#f5ddac',left,(24-20.5)/19,(b-a)/67,5.5/19)
      }
      break
    case 'top':
      rect(ctx,dense,.08,0,.84,1)
      rect(ctx,finish,.128,0,.744,1)
      rect(ctx,'#e2d8bd88',.16,.025,.68,.021)
      rect(ctx,'#e2d8bd88',.16,.956,.68,.021)
      rect(ctx,c.frame,.284,.166,.432,.665)
      rect(ctx,finish,.322,.197,.356,.603)
      for (let y=.22;y<.8;y+=.061) rect(ctx,'#f2e2c161',.326,y,.347,.011)
      rect(ctx,c.secondary,.321,.41,.357,.182)
      label(ctx,key,c.frame,.5,.5,12)
      break
    case 'bulkhead':
      rect(ctx,c.roof)
      rect(ctx,finish,.15,.15,.70,.72)
      rect(ctx,dense,.25,.23,.50,.55)
      rect(ctx,c.frame,.28,.45,.44,.113)
      label(ctx,key,'#e7e0c8',.5,.51,8)
      for (const x of [.191,.798]) ellipse(ctx,c.secondary,x,.72,.016,.038)
      break
    default:
      rect(ctx,finish)
      line(ctx,'#f4e9c853',.012,[[.1,.12],[.9,.12]])
      line(ctx,'#36414963',.011,[[.1,.88],[.9,.88]])
  }
}

const freighter: Painter = (slot,ctx,c) => {
  if (slot.startsWith('freighter-pod-')) {
    cargo(slot,ctx,c)
    return
  }
  switch(slot) {
    case 'freighter-web':
      rect(ctx,c.frame)
      rect(ctx,'#758988',0,.045,1,.053)
      rect(ctx,'#627974',0,.911,1,.039)
      for (const z of [-37,12]) {
        const start=(z+50)/98
        mountingBox(ctx,c.secondary,start,.024,20/98,.24)
        mountingBox(ctx,c.secondary,start,.779,20/98,.19)
      }
      break
    case 'freighter-spine-deck':
      rect(ctx,c.frame)
      rect(ctx,'#618081',.19,.019,.62,.962)
      rect(ctx,'#354958',.24,0,.52,1)
      for (const x of [.27,.73]) rect(ctx,c.accent,x,.08,.022,.84)
      for (const y of [.15,.29,.43,.57,.71,.85]) rect(ctx,'#6f888b',.40,y,.2,.021)
      break
    case 'freighter-saddle':
      rect(ctx,c.frame)
      rect(ctx,'#768786',.07,.16,.86,.29)
      rect(ctx,c.accent,.09,.48,.82,.17)
      hazard(ctx,.24,.53,.5,'#241d2b')
      break
    case 'freighter-bridge-visor':
    case 'freighter-fore-visor':
      rect(ctx,'#153039')
      rect(ctx,c.window,.045,.09,.91,.75)
      line(ctx,'#b2ceba9e',.04,[[.061,.22],[.82,.114],[.94,.13]])
      line(ctx,'#363e49',.024,[[.19,.12],[.11,.83]])
      line(ctx,'#363e49',.022,[[.64,.11],[.72,.9]])
      rect(ctx,c.accent,.12,.9,.76,.06)
      break
    case 'freighter-bridge-shell':
      rect(ctx,c.primary)
      rect(ctx,'#d7aa87',.11,.085,.77,.053)
      rect(ctx,'#57696c',.632,.56,.15,.052)
      break
    case 'freighter-engine-plate':
      rect(ctx,c.roof)
      rect(ctx,c.frame,0,.1,1,.784)
      for (const x of [.25,.75]) {
        ellipse(ctx,'#648b8a',x,.52,.174,.38)
        ellipse(ctx,'#273944',x,.52,.16,.36)
      }
      break
    case 'freighter-engine-shell':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.11,.22,.78,.095)
      rect(ctx,c.accent,.17,.392,.227,.069)
      rect(ctx,'#84796e',.11,.714,.78,.04)
      break
    case 'freighter-vent':
      rect(ctx,c.frame)
      rect(ctx,'#526871',.09,.13,.82,.74)
      for (let x=.13;x<.84;x+=.1) rect(ctx,'#283846',x,.24,.062,.49)
      rect(ctx,c.accent,.091,.153,.818,.047)
      break
    case 'freighter-nozzle':
      rect(ctx,'#51646b')
      rect(ctx,'#af9d89',.16,0,.087,1)
      rect(ctx,'#334852',.63,0,.16,1)
      rect(ctx,'#bc9b76',0,.78,1,.105)
      break
    case 'freighter-exhaust-lip':
      rect(ctx,'#293941')
      rect(ctx,'#cda378',0,.34,1,.18)
      break
    case 'freighter-exhaust-inner':
      rect(ctx,'#192a32')
      rect(ctx,'#678988',.334,.09,.068,.77)
      break
    case 'freighter-exhaust-core':
      rect(ctx,'#263843')
      ellipse(ctx,'#82a9a3',.5,.5,.41)
      ellipse(ctx,'#334c51',.5,.5,.36)
      for (let i=0;i<8;i++) {
        const a=i*Math.PI/4
        line(ctx,'#95bcb9',.021,[[.5+.17*Math.cos(a),.5+.17*Math.sin(a)],[.5+.32*Math.cos(a+.2),.5+.32*Math.sin(a+.2)]])
      }
      ellipse(ctx,'#435f65',.5,.5,.125)
      break
    case 'freighter-keel':
      rect(ctx,c.frame)
      rect(ctx,'#86958b',.08,.24,.84,.1)
      rect(ctx,c.accent,.66,.63,.18,.09)
      break
    default:
      rect(ctx,c.roof)
  }
}

export const TWIN_POD_FREIGHTER_ARTWORK = {
  'twin-pod-deep-space-freighter-consist': {
    colors: { primary:'#e4d5ba', secondary:'#f4e9d2', accent:'#ce8056', roof:'#7b8c90', frame:'#334752', window:'#3b646b' },
    paint: freighter,
  },
} satisfies Record<string, { colors: Colors; paint: Painter }>
