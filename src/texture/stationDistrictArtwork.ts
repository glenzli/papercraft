import { PLAZA_TREES, plazaTreeFootprint } from '../core/schema/models/buildings/stationDistrict'
import { ellipse, line, mountingBox, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'
import { DISTRICT_FINISH,DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'

function label(ctx: CanvasRenderingContext2D,text: string,x: number,y: number,size: number,color: string,width: number) {
  ctx.fillStyle=color
  ctx.font=`650 ${size}px system-ui, sans-serif`
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillText(text,x,y,width)
}

function paving(ctx: CanvasRenderingContext2D,c: Colors,district: boolean) {
  rect(ctx,district ? DISTRICT_FINISH.paving : c.primary)
  for (let i=1;i<12;i++) rect(ctx,c.roof,0,i/12,1,.0037)
  for (const x of [.054,.22,.58,.858,.94]) rect(ctx,c.roof,x,0,.004,1)
  rect(ctx,c.secondary,0,.905,1,.044)
}

function casework(ctx: CanvasRenderingContext2D,c: Colors) {
  rect(ctx,c.frame)
  const spines=[c.accent,c.secondary,'#a77d69',c.roof,'#929ea8']
  for (const start of [.055,.388,.718]) {
    rect(ctx,'#b69a82',start,.165,.227,.71)
    for (let row=0;row<3;row++) {
      const y=.17+row*.227
      rect(ctx,'#465165',start+.014,y,.195,.193)
      for (let col=0;col<8;col++) {
        const height=.079+((col+row)%4)*.023
        rect(ctx,spines[(col+row)%spines.length],start+.022+col*.023,y+.177-height,.015,height)
      }
      rect(ctx,'#d0b499',start+.01,y+.193,.208,.016)
    }
  }
}

function masonry(ctx: CanvasRenderingContext2D,c: Colors) {
  rect(ctx,c.primary)
  for (let y=.08;y<.95;y+=.083) rect(ctx,c.roof,0,y,1,.003)
  rect(ctx,c.roof,0,.922,1,.078)
  rect(ctx,c.secondary,0,.045,1,.067)
}

function coveredGuide(ctx: CanvasRenderingContext2D, points: [number,number][], code: string, color: string, aspect: number) {
  const x = points.reduce((sum,p)=>sum+p[0],0)/points.length
  const y = points.reduce((sum,p)=>sum+p[1],0)/points.length
  const inner = points.map(([u,v]): [number,number] => [x+(u-x)*.77,y+(v-y)*.77])
  const span = Math.max(...inner.map(p=>p[0]))-Math.min(...inner.map(p=>p[0]))
  ctx.save()
  ctx.setLineDash([.008,.007])
  line(ctx,color,.0035,[...inner,inner[0]])
  ctx.restore()
  surfaceLabel(ctx,code,{color,x,y,height:.058,width:span*.78,aspect,flipY:true})
}

function plazaGuide(ctx: CanvasRenderingContext2D, code: string, left: number, right: number, rear: number, front: number, color: string) {
  const points: [number,number][] = [[left,rear],[right,rear],[right,front],[left,front]]
  coveredGuide(ctx,points.map(([x,z])=>[(x+34)/68,(36-z)/72]),code,color,68/72)
}

function paintSurfaces(slot:string,ctx:CanvasRenderingContext2D,c:Colors,district:boolean) {
  switch (slot) {
    case 'district-shop-plan':
      paving(ctx,c,district)
      mountingBox(ctx,c.frame,6/68,17/58,56/68,36/58)
      mountingBox(ctx,c.frame,6/68,10/58,56/68,6/58)
      break
    case 'district-plaza-plan':
      paving(ctx,c,district)
      rect(ctx,c.secondary,.037,.182,.926,.622)
      for (const x of [.10,.245,.5,.755,.90]) rect(ctx,c.roof,x,.184,.0028,.618)
      plazaGuide(ctx,'B',-21,21,-17,12,c.frame)
      plazaGuide(ctx,'P1',-24,-6,20,25,c.frame)
      plazaGuide(ctx,'P2',6,24,20,25,c.frame)
      break
    case 'district-shop-underfloor':
      rect(ctx,c.secondary)
      mountingBox(ctx,c.frame,1/58,10/46,56/58,36/46)
      mountingBox(ctx,c.frame,1/58,3/46,56/58,6/46)
      break
    case 'district-shop-shelves':
      casework(ctx,c)
      break
    case 'district-shop-display-frame':
      rect(ctx,c.frame)
      rect(ctx,c.accent,0,.028,1,.089)
      rect(ctx,c.roof,0,.898,1,.073)
      break
    case 'district-shop-front':
    case 'district-shop-wall':
    case 'district-shop-brick':
      masonry(ctx,c)
      if (slot !== 'district-shop-brick') {
        for (const x of [.12,.395,.67]) {
          rect(ctx,c.frame,x,.225,.211,.54)
          rect(ctx,c.window,x+.013,.248,.185,.453)
          rect(ctx,c.secondary,x+.095,.238,.018,.488)
          rect(ctx,c.roof,x+.012,.777,.187,.055)
        }
      }
      if (slot === 'district-shop-front') {
        mountingBox(ctx,c.frame,4/58,27.5/32,50/58,4/32)
        label(ctx,'E',.5,29.5/32,.046,c.frame,.08)
        for (const [i,left] of [5,37].entries()) {
          mountingBox(ctx,c.frame,(left+.55)/58,6.5/32,14.9/58,16/32)
          label(ctx,`G${i+1}`,(left+8)/58,.492,.062,c.secondary,.12)
        }
      }
      break
    case 'district-shop-awning':
      if (district) {
        rect(ctx,c.accent)
        for (const x of [.25,.5,.75]) rect(ctx,c.frame,x,0,.003,1)
        rect(ctx,c.secondary,0,.876,1,.026)
      } else {
        rect(ctx,c.secondary)
        for (let x=0;x<1;x+=.16) rect(ctx,c.accent,x,0,.079,1)
      }
      rect(ctx,c.frame,0,.934,1,.066)
      break
    case 'district-shop-sign':
      rect(ctx,c.accent)
      rect(ctx,c.secondary,0,.749,1,.069)
      surfaceLabel(ctx,'转角书店',{color:c.secondary,x:.26,y:.405,height:.61,width:.35,aspect:52/5})
      surfaceLabel(ctx,'CORNER BOOKS',{color:c.secondary,x:.688,y:.406,height:.44,width:.43,aspect:52/5,weight:650})
      break
    case 'district-shop-roof':
      rect(ctx,c.roof)
      rect(ctx,c.frame,.062,.07,.876,.86)
      rect(ctx,c.primary,.078,.098,.844,.805)
      for (let x=.126;x<.89;x+=.111) rect(ctx,c.roof,x,.11,.006,.783)
      break
    case 'district-shop-bay':
      rect(ctx,c.secondary)
      rect(ctx,c.frame,.06,.097,.88,.798)
      rect(ctx,c.window,.112,.153,.776,.582)
      rect(ctx,c.roof,.123,.191,.754,.054)
      rect(ctx,c.secondary,.484,.143,.034,.621)
      rect(ctx,c.accent,.09,.794,.82,.062)
      break
    case 'district-plaza-planter':
      rect(ctx,c.roof)
      rect(ctx,c.frame,.052,.067,.896,.866)
      ctx.save()
      ctx.globalAlpha = .61
      for (const [x,y] of [[.17,.21],[.18,.74],[.40,.55],[.48,.19],[.64,.29],[.67,.75],[.83,.63],[.81,.22]]) {
        ellipse(ctx,district ? DISTRICT_FINISH.leaves : c.window,x-.029,y+.027,.032,.021)
        ellipse(ctx,district ? DISTRICT_FINISH.leaves : c.window,x+.026,y+.029,.034,.023)
        ellipse(ctx,district ? DISTRICT_FINISH.darkerLeaves : c.accent,x,y-.009,.026,.038)
        ellipse(ctx,c.primary,x-.013,y+.038,.012,.012)
      }
      ctx.restore()
      for (const tree of PLAZA_TREES) {
        coveredGuide(ctx,plazaTreeFootprint(tree).map(([x,z])=>[(x+21)/42,(12-z)/29]),tree.code,c.secondary,42/29)
      }
      break
    case 'district-plaza-planter-side':
      rect(ctx,c.frame)
      rect(ctx,c.roof,0,0,1,.227)
      rect(ctx,c.primary,0,.227,1,.052)
      break
    case 'district-plaza-tree':
      rect(ctx,district ? '#bfc9bf' : c.primary)
      rect(ctx,c.frame,0,.691,1,.309)
      line(ctx,c.frame,.052,[[.041,.825],[.158,.526],[.38,.24]])
      line(ctx,district ? DISTRICT_FINISH.darkerLeaves : c.accent,.036,[[.18,.633],[.55,.486],[.884,.32]])
      for (const [x,y] of [[.22,.331],[.45,.184],[.63,.366],[.77,.249],[.82,.526]]) ellipse(ctx,district ? DISTRICT_FINISH.leaves : c.accent,x,y,.07,.023)
      break
    case 'district-plaza-seat':
      rect(ctx,district ? DISTRICT_FINISH.timber : '#b88562')
      rect(ctx,'#e1b899',0,.25,1,.14)
      rect(ctx,'#e1b899',0,.63,1,.13)
      break
    case 'district-shop-trim':
      rect(ctx,c.accent)
      break
    default:
      rect(ctx,c.roof)
  }
}

const paint: Painter=(slot,ctx,c)=>paintSurfaces(slot,ctx,c,false)
const districtPaint: Painter=(slot,ctx,c)=>paintSurfaces(slot,ctx,c,true)

const stationDistrictArtwork = {
  'district-corner-bookshop-consist': {
    colors:{primary:'#e8d6be',secondary:'#fff3df',accent:'#8f4b45',roof:'#ba9d83',window:'#54758d',frame:'#394754'},paint,
  },
  'district-pocket-park-consist': {
    colors:{primary:'#d5ddd4',secondary:'#f3eee1',accent:'#507e6e',roof:'#a6b0a6',window:'#98ae81',frame:'#3f5959'},paint,
  },
}

export const STATION_DISTRICT_ARTWORK = {
  ...stationDistrictArtwork,
  'district-corner-bookshop-district-consist':{
    colors:{...DISTRICT_INFRASTRUCTURE,primary:DISTRICT_FINISH.stone,roof:'#aab2c3'},paint:districtPaint,
  },
  'district-pocket-park-district-consist':{colors:DISTRICT_INFRASTRUCTURE,paint:districtPaint},
}
