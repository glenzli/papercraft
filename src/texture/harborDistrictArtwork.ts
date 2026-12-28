import { HARBOR_CAMPUS, HARBOR_DISTRICT_BUILDINGS } from '../core/schema/models/buildings/harborDistricts'
import { HARBOR_TILE } from '../core/schema/models/buildings/harborCity'
import { DISTRICT_FINISH as finish, DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'
import { ellipse, line, mountingBox, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'

function pavement(ctx: CanvasRenderingContext2D, rows = 16, columns = 10) {
  rect(ctx, '#e1e3e7')
  for (let row = 0; row < rows; row++) {
    const y = row / rows
    rect(ctx, '#bfc5ce', 0, y, 1, .002)
    for (let column = 0; column < columns; column++) {
      rect(ctx, '#bfc5ce', (column+(row%2)*.5)/columns, y, .0018, 1/rows)
    }
  }
}

function markMm(ctx: CanvasRenderingContext2D, c: Colors, width: number, depth: number,
  x0: number, x1: number, z0: number, z1: number) {
  ctx.save()
  ctx.translate(.5, .5)
  ctx.scale(1 / width, 1 / depth)
  ctx.strokeStyle = c.frame
  ctx.lineWidth = .37
  ctx.setLineDash([2, 1.25])
  ctx.strokeRect(x0, -z1, x1-x0, z1-z0)
  ctx.restore()
}

function leafy(ctx: CanvasRenderingContext2D, field: string, leaves: string[], count: number) {
  rect(ctx, field)
  for (let i = 0; i < count; i++) {
    const x = .10 + (i*23 % 79) / 100
    const y = .08 + (i*41 % 83) / 100
    ellipse(ctx, leaves[i%leaves.length], x,y,.05+i%3*.019,.032+i%4*.012)
    line(ctx, '#c6d1be', .0025, [[x-.019,y+.024],[x+.021,y-.012]])
  }
}

function glazing(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, glass: string) {
  rect(ctx,'#43526d',x,y,w,h)
  rect(ctx,glass,x+.005,y+.009,w-.010,h-.018)
  rect(ctx,'#b0bcd0',x+.01,y+.016,w-.02,.008)
}

function schoolCourt(ctx: CanvasRenderingContext2D) {
  const ink = '#f0f3e9'
  rect(ctx, '#dedfe3')
  ctx.fillStyle = '#a5736c'
  ctx.beginPath()
  ctx.roundRect(.047,.037,.906,.926,.223)
  ctx.fill()
  ctx.fillStyle = '#aec0ae'
  ctx.beginPath()
  ctx.roundRect(.132,.124,.736,.752,.17)
  ctx.fill()
  ctx.strokeStyle = '#dfb2a9'
  ctx.lineWidth = .005
  for (const step of [0,.027,.054]) {
    ctx.beginPath()
    ctx.roundRect(.052+step,.042+step,.896-2*step,.916-2*step,.222-step)
    ctx.stroke()
  }
  ctx.fillStyle = '#8199b1'
  ctx.fillRect(.229,.232,.542,.536)
  ctx.lineWidth=.005
  ctx.strokeStyle=ink
  ctx.strokeRect(.248,.253,.504,.494)
  ctx.strokeRect(.404,.254,.192,.084)
  ctx.strokeRect(.404,.662,.192,.084)
  ctx.beginPath()
  ctx.ellipse(.5,.5,.074,.071,0,0,2*Math.PI)
  ctx.stroke()
  line(ctx,ink,.005,[[.248,.5],[.752,.5]])
  for (const [x,y] of [[.153,.114],[.80,.887]]) {
    rect(ctx,'#e5ebe5',x,y,.050,.088)
    for (let row=0;row<5;row++) rect(ctx,'#a0a8a2',x,y+.012+row*.015,.049,.0027)
  }
}

const districtPaint: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'district-school-plan':
      pavement(ctx)
      rect(ctx,'#edf0f4',.365,0,.27,1)
      rect(ctx,'#aac1b2',.075,.189,.057,.61)
      rect(ctx,'#aac1b2',.868,.167,.057,.57)
      markMm(ctx,c,144,144,-62,16,-50,13)
      markMm(ctx,c,144,144,16,59,-31,31)
      markMm(ctx,c,144,144,-19,14,13,26)
      break
    case 'district-school-classroom':
      rect(ctx,'#e2ded3')
      for(let floor=0;floor<3;floor++) {
        const y=.14+floor*.249
        for(let i=0;i<7;i++) {
          const x=.044+i*.13
          glazing(ctx,x,y,.109,.156,(floor+i)%4 ? '#6586aa' : '#8fa5be')
          rect(ctx,'#c4cddd',x+.049,y+.016,.009,.135)
        }
        rect(ctx,'#a3abbc',.025,y+.173,.95,.018)
      }
      rect(ctx,'#53657e',0,.905,1,.095)
      break
    case 'district-school-studio':
      rect(ctx,'#cabbb0')
      for (const x of [.07,.37,.67]) glazing(ctx,x,.22,.25,.58,'#7494b1')
      rect(ctx,'#eaded3',0,.84,1,.07)
      break
    case 'district-school-stair-glass':
      rect(ctx,'#627996')
      glazing(ctx,.065,.07,.87,.83,'#829ebd')
      for(const y of [.26,.45,.64,.82]) rect(ctx,'#d5e0ee',.07,y,.86,.018)
      rect(ctx,'#d6e2ee',.47,.07,.025,.82)
      rect(ctx,'#476284',.29,.752,.42,.188)
      surfaceLabel(ctx,'绿 廊 小 学',{color:'#f5f7f0',x:.5,y:.741,height:.087,width:.78,aspect:33/49})
      break
    case 'district-school-terrace':
      pavement(ctx,11,10)
      for (const x of [.225,.47,.71]) mountingBox(ctx,c.frame,x,.19,.16,.29)
      break
    case 'district-school-solar':
      rect(ctx,'#3e5877')
      for(const x of [.08,.26,.44,.62,.80]) rect(ctx,'#97abc7',x,.07,.014,.86)
      for(const y of [.20,.40,.60,.80]) rect(ctx,'#97abc7',.08,y,.84,.010)
      break
    case 'district-school-stair-roof':
      rect(ctx,'#acb8c9')
      for(let i=1;i<11;i++) rect(ctx,'#8292a9',i/11,0,.003,1)
      break
    case 'district-school-trim':
      rect(ctx,'#5b6a81')
      rect(ctx,'#a5b3ca',0,.048,1,.064)
      break
    case 'district-school-court': schoolCourt(ctx); break
    case 'district-school-gate-plan':
      pavement(ctx,7,12)
      rect(ctx,'#eef1f5',.26,0,.48,1)
      for(const x of [.18,.38,.58,.78]) rect(ctx,'#a17b71',x,.055,.045,.11)
      markMm(ctx,c,144,HARBOR_CAMPUS.gateDepth,-33,-27,104-97.6,110-97.6)
      markMm(ctx,c,144,HARBOR_CAMPUS.gateDepth,27,33,104-97.6,110-97.6)
      break
    case 'district-school-seat':
    case 'district-urban-wood':
      rect(ctx,'#a38b7f')
      for(let i=1;i<7;i++) rect(ctx,'#806f67',0,i/7,1,.010)
      break
    case 'district-grove-north':
    case 'district-grove-south':
      pavement(ctx)
      rect(ctx,'#b7c8bd',.065,0,.60,1)
      rect(ctx,'#edf2ec',.69,0,.24,1)
      for(let i=0;i<5;i++) rect(ctx,'#a8bdb4',.807,.09+i*.18,.010,.08)
      if(slot.endsWith('north')) for (const z of [-73+54.4,-9+54.4]) markMm(ctx,c,76.8,144,-23,10,z-23,z+23)
      if(slot.endsWith('south')) markMm(ctx,c,76.8,108.8,-23,10,63-72-23,63-72+23)
      break
    case 'district-park-planting':
      leafy(ctx,'#9eb4a8',['#6f9886','#abc2ac','#8ab29e'],19)
      break
    case 'district-grove-bright':
    case 'district-grove-broad':
      leafy(ctx,slot.endsWith('broad') ? '#698d80' : '#8ba48b',['#a4bba3','#7fa091','#83a78c'],13)
      line(ctx,'#b3a18a',.085,[[.035,1],[.037,.61],[.32,.42]])
      line(ctx,'#c5ba9b',.035,[[.036,.64],[.40,.49],[.70,.45]])
      break
    case 'district-plaza-walk':
      pavement(ctx,20,8)
      rect(ctx,'#eef1f6',.31,0,.32,1)
      for(let i=0;i<8;i++) rect(ctx,'#a3b5cc',.481,.056+i*.118,.015,.064)
      break
    case 'district-rain-plan':
      pavement(ctx)
      rect(ctx,'#b8cce4',.414,.06,.245,.88)
      rect(ctx,'#94acd0',.475,.069,.141,.862)
      for(let i=0;i<14;i++) rect(ctx,'#c9dbd3',.479+(i%3)*.025,.085+i*.058,.05,.002)
      markMm(ctx,c,108.8,144,-28,-7,-52,52)
      markMm(ctx,c,108.8,144,16,36,-52,52)
      break
    case 'district-parking-plan': {
      pavement(ctx,10,10)
      rect(ctx,'#a7afbb',.061,.156,.888,.694)
      rect(ctx,'#b7c8e0',.74,.157,.204,.52)
      const width=2*HARBOR_TILE.streetHalfWidth
      for (const x of [-43.5,-20.5,2.5,25.5,48.5]) rect(ctx,'#ecf0e9',.5+x/width,.157,.005,.552)
      rect(ctx,'#ecf0e9',.10,.154,.851,.006)
      for(const x of [-32,-9,14,37]) rect(ctx,'#ddede3',.486+x/width,.192,.035,.009)
      rect(ctx,'#657e9f',.785,.46,.13,.105)
      rect(ctx,'#e3f0e9',.821,.476,.064,.057)
      rect(ctx,'#e3f0e9',.885,.492,.018,.027)
      break
    }
    case 'district-grove-foot':
      rect(ctx,finish.darkerLeaves)
      break
    default:
      rect(ctx,'#b8bfcb')
  }
}

export const HARBOR_DISTRICT_ARTWORK = Object.fromEntries(HARBOR_DISTRICT_BUILDINGS.map(({ id }) => [
  `${id}-consist`, { colors: DISTRICT_INFRASTRUCTURE, paint: districtPaint },
]))
