import { PLAZA_TREES } from '../core/schema/models/buildings/stationDistrict'
import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

function label(ctx: CanvasRenderingContext2D,text: string,x: number,y: number,size: number,color: string,width: number) {
  ctx.fillStyle=color
  ctx.font=`650 ${size}px system-ui, sans-serif`
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillText(text,x,y,width)
}

function paving(ctx: CanvasRenderingContext2D,c: Colors) {
  rect(ctx,c.primary)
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

const paint: Painter = (slot,ctx,c) => {
  switch (slot) {
    case 'district-shop-plan':
      paving(ctx,c)
      mountingBox(ctx,c.frame,6/68,17/58,56/68,36/58)
      mountingBox(ctx,c.frame,6/68,10/58,56/68,6/58)
      break
    case 'district-plaza-plan':
      paving(ctx,c)
      rect(ctx,c.secondary,.04,.203,.92,.563)
      for (const x of [.095,.28,.643,.833]) rect(ctx,c.roof,x,.218,.003,.539)
      mountingBox(ctx,c.frame,13/68,24/72,42/68,29/72)
      for (const x of [-24,6]) mountingBox(ctx,c.frame,(x+34)/68,11/72,18/68,5/72)
      label(ctx,'POCKET PARK',.5,.087,.056,c.frame,.46)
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
      rect(ctx,c.secondary)
      for (let x=0;x<1;x+=.16) rect(ctx,c.accent,x,0,.079,1)
      rect(ctx,c.frame,0,.934,1,.066)
      break
    case 'district-shop-sign':
      rect(ctx,c.accent)
      rect(ctx,c.secondary,0,.749,1,.069)
      label(ctx,'转角书店  /  CORNER BOOKS',.5,.407,.30,c.secondary,.92)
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
      rect(ctx,c.frame)
      for (let i=0;i<28;i++) {
        const x=(i*17%37)/38+.014,y=(i*9%27)/28+.02
        ellipse(ctx,i%2===0?c.primary:c.window,x,y,.018,.022)
      }
      for (const {x,z,size,code} of PLAZA_TREES) {
        const left=(x-3.2*.91*size+21)/42, top=(12-z-3.2*.42*size)/29
        mountingBox(ctx,c.secondary,left,top,3.2*.91*size/42,(7+3.2*.42*size)/29)
        label(ctx,code,left+.054,top-.058,.065,c.secondary,.13)
      }
      break
    case 'district-plaza-tree':
      rect(ctx,c.primary)
      rect(ctx,c.frame,0,.691,1,.309)
      line(ctx,c.frame,.052,[[.041,.825],[.158,.526],[.38,.24]])
      line(ctx,c.accent,.036,[[.18,.633],[.55,.486],[.884,.32]])
      for (const [x,y] of [[.22,.331],[.45,.184],[.63,.366],[.77,.249],[.82,.526]]) ellipse(ctx,c.accent,x,y,.07,.023)
      break
    case 'district-plaza-seat':
      rect(ctx,'#b88562')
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

export const STATION_DISTRICT_ARTWORK = {
  'district-corner-bookshop-consist': {
    colors:{primary:'#e8d6be',secondary:'#fff3df',accent:'#8f4b45',roof:'#ba9d83',window:'#54758d',frame:'#394754'},paint,
  },
  'district-pocket-park-consist': {
    colors:{primary:'#c9d9ca',secondary:'#f6efe4',accent:'#598d83',roof:'#a3b5a9',window:'#839e8b',frame:'#485758'},paint,
  },
}
