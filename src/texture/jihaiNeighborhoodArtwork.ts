import { JIHAI_NEIGHBORHOODS, JIHAI_NEIGHBORHOOD_TILES } from '../core/schema/models/buildings/jihaiNeighborhoods'
import { DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'
import { line, rect, surfaceLabel, type Painter } from './objectPaint'

type Context = CanvasRenderingContext2D

function paving(ctx: Context, ink: string) {
  rect(ctx,ink,-176,-176,352,352)
  for(let x=-168;x<176;x+=21) rect(ctx,'#b8b6bb',x,-176,.48,352)
  for(let z=-168;z<176;z+=21) rect(ctx,'#b8b6bb',-176,z,352,.48)
}

function disc(ctx: Context, x: number, z: number, r: number, ink: string) {
  ctx.fillStyle=ink
  ctx.beginPath()
  ctx.arc(x,z,r,0,Math.PI*2)
  ctx.fill()
}

function planting(ctx: Context, x: number, z: number, width: number, height: number) {
  rect(ctx,'#b2b9aa',x,z,width,height)
  rect(ctx,'#a5ab9d',x+2,z+2,width-4,height-4)
  const long=width>height
  const span=long?width:height
  for(let pos=9;pos<span-5;pos+=14) {
    const px=long?x+pos:x+width/2,pz=long?z+height/2:z+pos
    disc(ctx,px,pz,4.4,'#7e9087')
    disc(ctx,px-1.4,pz-1.5,2.6,'#a4b0a1')
  }
}

function groundMark(ctx: Context, x:number,z:number,width:number,depth:number,ink = '#a9a1aa') {
  ctx.lineWidth=.85
  ctx.strokeStyle=ink
  ctx.setLineDash([3,2])
  ctx.strokeRect(x,z,width,depth)
  ctx.setLineDash([])
}

function lindenCourt(ctx: Context) {
  paving(ctx,'#d6d2d3')
  rect(ctx,'#c0c3c1',-71,-70,148,132)
  rect(ctx,'#dcd8d5',-9,-176,20,352)
  rect(ctx,'#dcd8d5',-176,38,352,20)
  rect(ctx,'#d7c2b8',-28,-29,55,52)
  rect(ctx,'#b8a3ae',-23,-22,43,39)
  for(let i=0;i<3;i++) disc(ctx,-14+i*14,-8+(i%2)*13,4,'#dad1c8')
  rect(ctx,'#bdafb3',-51,143,103,33)
  planting(ctx,-64,-65,15,101)
  planting(ctx,50,-68,17,97)
  planting(ctx,-154,38,76,13)
  planting(ctx,91,30,63,13)
  planting(ctx,-68,90,24,67)
  planting(ctx,43,94,23,61)
  for(const [x,z,w,d] of [
    [-160,-150,83,114],[-77,-151,101,66],[24,-151,129,81],[79,40,78,113],
    [107,-70,50,28],[-159,63,87,87],[-157,-36,70,70],
  ]) groundMark(ctx,x,z,w,d)
}

function tingyunLane(ctx: Context) {
  paving(ctx,'#d9d2cd')
  ctx.strokeStyle='#b1a69f'
  ctx.lineWidth=30
  ctx.beginPath()
  ctx.moveTo(-176,14)
  ctx.lineTo(-74,14)
  ctx.quadraticCurveTo(-44,14,-22,-7)
  ctx.lineTo(21,-38)
  ctx.quadraticCurveTo(41,-51,67,-51)
  ctx.lineTo(176,-51)
  ctx.stroke()
  ctx.strokeStyle='#ded6cc'
  ctx.lineWidth=24
  ctx.stroke()
  rect(ctx,'#ded6cc',-13,2,21,174)
  rect(ctx,'#c7b7a7',-35,-139,44,84)
  rect(ctx,'#b1b8ae',68,-28,76,77)
  ctx.strokeStyle='#e8e2da'
  ctx.lineWidth=1.3
  ctx.strokeRect(75,-21,62,61)
  line(ctx,'#e8e2da',1,[[75,8],[137,8]])
  planting(ctx,-160,-71,109,15)
  planting(ctx,21,-92,115,16)
  planting(ctx,-144,32,105,15)
  planting(ctx,19,62,30,29)
  planting(ctx,-156,133,121,17)
  planting(ctx,63,150,84,14)
  planting(ctx,-33,-137,38,18)
  for(const [x,z,w,d] of [
    [-159,-147,117,63],[14,-157,132,57],[-151,49,112,73],[55,71,98,76],[-25,103,63,54],
  ]) groundMark(ctx,x,z,w,d)
}

function freightCourt(ctx: Context) {
  rect(ctx,'#a9a9b0',-176,-176,352,352)
  rect(ctx,'#737985',-176,13,352,51)
  rect(ctx,'#838695',41,-72,135,147)
  const lane='#dcd6c9'
  for(let x=-167;x<170;x+=18) rect(ctx,lane,x,38,10,1.25)
  for(const x of [51,53,159,161]) rect(ctx,'#d1c7b1',x,-61,1.1,72)
  for(const x of [-161,-130,-98,-66,-34]) {
    ctx.lineWidth=1
    ctx.strokeStyle=lane
    ctx.strokeRect(x,-14,28,24)
  }
  for(let i=0;i<6;i++) {
    ctx.lineWidth=1.15
    ctx.strokeStyle=lane
    ctx.strokeRect(11+i*24,99,21,53)
  }
  for(let i=0;i<7;i++) {
    line(ctx,'#cfbda3',1.9,[[151+i*4,12],[172+i*4,32]])
  }
  for(const [x,z] of [[-127,94],[-93,94],[-59,94],[-127,139],[-93,139]]) {
    groundMark(ctx,x-13,z-17,26,34,'#706a78')
  }
  for(const [x,z,w,d] of [[-154,-151,162,115],[58,-146,90,73],[-150,-36,153,21]]) {
    groundMark(ctx,x,z,w,d,'#666879')
  }
}

function recoveryGarden(ctx: Context) {
  paving(ctx,'#d7d8d5')
  groundMark(ctx,-103,-176,206,146,'#86899b')
  rect(ctx,'#969aa5',28,-27,116,136)
  rect(ctx,'#adb1ba',16,93,108,83)
  rect(ctx,'#d8d3cf',34,-21,106,34)
  for(let i=0;i<4;i++) {
    ctx.strokeStyle='#e7e0dc'
    ctx.lineWidth=1.2
    ctx.strokeRect(31+i*24,110,22,48)
  }
  for(let i=0;i<6;i++) rect(ctx,'#e7e0dc',133,33+i*10,9,5)
  rect(ctx,'#b0b9ae',-126,14,110,144)
  ctx.strokeStyle='#e5d9d5'
  ctx.lineWidth=12
  ctx.beginPath()
  ctx.ellipse(-70,85,42,59,0,0,Math.PI*2)
  ctx.stroke()
  rect(ctx,'#e5d9d5',-76,-30,12,72)
  rect(ctx,'#e5d9d5',-76,139,12,37)
  planting(ctx,-101,77,64,18)
  planting(ctx,-135,-130,19,133)
  planting(ctx,117,-149,13,107)
}

const groundArt = [
  [JIHAI_NEIGHBORHOODS.linden,lindenCourt],
  [JIHAI_NEIGHBORHOODS.terraces,tingyunLane],
  [JIHAI_NEIGHBORHOODS.freight,freightCourt],
  [JIHAI_NEIGHBORHOODS.clinic,recoveryGarden],
] as const

function apartments(ctx: Context, body: string, pane: string, rows: number, columns: number) {
  rect(ctx,body)
  for(let col=1;col<columns;col++) rect(ctx,'#c0b9c0',col/columns,0,.007,1)
  for(let row=0;row<rows;row++) {
    for(let col=0;col<columns;col++) {
      const x=(col+.13)/columns,y=(row+.12)/rows
      rect(ctx,(row+col*2)%5===0?'#8396a6':pane,x,y,.70/columns,.68/rows)
      rect(ctx,'#d7d2d4',x,y+.56/rows,.70/columns,.07/rows)
      rect(ctx,body,x+.35/columns,y,.026/columns,.49/rows)
    }
    rect(ctx,'#a9a6b0',0,(row+.93)/rows,1,.024/rows)
  }
}

function rowhouses(ctx: Context, front: string, trim: string) {
  rect(ctx,front)
  for(let i=0;i<3;i++) {
    const x=i/3
    if(i>0) rect(ctx,trim,x,0,.011,1)
    rect(ctx,'#4d6076',x+.065,.401,.178,.157)
    rect(ctx,'#bcc6ce',x+.148,.403,.010,.145)
    rect(ctx,'#75696e',x+.057,.831,.066,.151)
    rect(ctx,'#526c82',x+.144,.811,.096,.112)
    rect(ctx,'#c9b9b6',x+.054,.963,.183,.022)
  }
}

function roof(ctx: Context, tone: string, seam: string) {
  rect(ctx,tone)
  for(let i=1;i<14;i++) rect(ctx,seam,i/14,0,.006,1)
}

const paint: Painter=(slot,ctx,colors)=>{
  for(const [id,painter] of groundArt) {
    const tile=JIHAI_NEIGHBORHOOD_TILES[id].find(candidate=>candidate.id===slot)
    if(!tile) continue
    ctx.save()
    ctx.scale(1/tile.width,-1/tile.depth)
    ctx.translate(-tile.x,-tile.z-tile.depth)
    painter(ctx)
    ctx.restore()
    return
  }
  switch(slot) {
    case 'quarter-silver-high': apartments(ctx,'#d4cbd2','#516b85',10,6);break
    case 'quarter-silver-low': apartments(ctx,'#c9c6d0','#5e7590',2,5);break
    case 'quarter-brick-mid': apartments(ctx,'#bb8d86','#495f78',6,8);break
    case 'quarter-brick-terrace': apartments(ctx,'#bb8d86','#495f78',2,6);break
    case 'quarter-brick-low': apartments(ctx,'#be9189','#526783',3,5);break
    case 'quarter-blue-mid': apartments(ctx,'#b8b9cb','#4d647c',7,5);break
    case 'quarter-shop':
      apartments(ctx,'#bfb0b9','#4b6178',1,6)
      for(let i=0;i<6;i++) rect(ctx,i%2?'#aa7379':'#746e88',.032+i/6,.08,.11,.085)
      break
    case 'quarter-lounge': apartments(ctx,'#b4adb9','#60768f',2,4);break
    case 'quarter-balcony':
      rect(ctx,'#b3abb9')
      for(let i=0;i<12;i++) rect(ctx,'#e1d8da',i/12,.13,.018,.56)
      rect(ctx,'#ddd4d7',0,.70,1,.065)
      break
    case 'quarter-roof': roof(ctx,'#a7a6b2','#838591');break
    case 'quarter-cap': rect(ctx,'#d1cbcf');break
    case 'quarter-stone': rect(ctx,'#c4bcbf');break
    case 'quarter-plant': rect(ctx,'#96a491');break
    case 'terrace-clay': rowhouses(ctx,'#bf8d84','#8d646a');break
    case 'terrace-cream': rowhouses(ctx,'#d4c1b9','#b39694');break
    case 'terrace-ash': rowhouses(ctx,'#bacecc','#8d9ca5');break
    case 'terrace-clay-roof': roof(ctx,'#996c73','#78525c');break
    case 'terrace-ash-roof': roof(ctx,'#777e96','#5f637d');break
    case 'yard-doors':
      rect(ctx,'#9ca2b2')
      for(let i=0;i<3;i++) {
        rect(ctx,'#59657a',.065+i*.32,.43,.221,.48)
        for(let j=0;j<7;j++) rect(ctx,'#a4a5b0',.069+i*.32,.45+j*.069,.213,.009)
      }
      surfaceLabel(ctx,'霁海货栈',{x:.52,y:.29,width:.53,height:.115,aspect:2.7,color:'#344259'})
      break
    case 'yard-sheet': roof(ctx,'#959eae','#737f93');break
    case 'yard-top': roof(ctx,'#a4acbd','#7e899f');break
    case 'yard-glass': apartments(ctx,'#acb8cb','#5a6e83',1,9);break
    case 'yard-office': apartments(ctx,'#b0a4ad','#586a83',2,5);break
    case 'yard-check':
      rect(ctx,'#918491')
      for(let i=0;i<10;i++) rect(ctx,'#d4beb1',i*.10,0,.043,1)
      break
    case 'yard-floor': rect(ctx,'#aaa5b0');break
    case 'yard-crate-blue': roof(ctx,'#6d809a','#4b5c75');break
    case 'yard-crate-red': roof(ctx,'#a87572','#845659');break
    default: rect(ctx,colors.primary)
  }
}

export const JIHAI_NEIGHBORHOOD_ARTWORK = Object.fromEntries(Object.values(JIHAI_NEIGHBORHOODS).map(id=>[
  `${id}-consist`,{colors:DISTRICT_INFRASTRUCTURE,paint},
]))
