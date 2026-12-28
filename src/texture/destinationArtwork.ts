import {
  AIRFIELD, BUS_YARD, DESTINATION_PIECES, DESTINATION_TILES, PLAY_GARDENS, SCHOOL_COURT,
} from '../core/schema/models/buildings/destinationPieces'
import { DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'
import { rect, surfaceLabel, type Painter } from './objectPaint'

type Context = CanvasRenderingContext2D

function curve(ctx: Context, color: string, width: number, trace: () => void) {
  ctx.beginPath()
  trace()
  ctx.lineWidth=width
  ctx.strokeStyle=color
  ctx.stroke()
}

function circle(ctx: Context,x:number,z:number,r:number,color:string) {
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.arc(x,z,r,0,Math.PI*2)
  ctx.fill()
}

function boxGuide(ctx: Context,x:number,z:number,w:number,h:number,color='#9aa2b2') {
  ctx.strokeStyle=color
  ctx.lineWidth=.85
  ctx.setLineDash([3,2])
  ctx.strokeRect(x,z,w,h)
  ctx.setLineDash([])
}

function slab(ctx: Context,width:number,depth:number,color:string) {
  rect(ctx,color,-width/2,-depth/2,width,depth)
  for(let x=-width/2;x<width/2;x+=22) rect(ctx,'#b2b4bd',x,-depth/2,.55,depth)
  for(let z=-depth/2;z<depth/2;z+=22) rect(ctx,'#b2b4bd',-width/2,z,width,.55)
}

function runwayPaint(ctx: Context,variant:'end'|'straight'|'turnoff') {
  const edge=AIRFIELD.width/2,half=AIRFIELD.bay/2
  rect(ctx,'#a9b3a7',-edge,-half,2*edge,2*half)
  rect(ctx,'#687281',-78,-half,156,2*half)
  rect(ctx,'#e1e4e8',-74,-half,1.7,2*half)
  if(variant==='turnoff') {
    rect(ctx,'#e1e4e8',72,-half,1.7,56)
    rect(ctx,'#e1e4e8',72,40,1.7,48)
    ctx.fillStyle='#687281'
    ctx.beginPath()
    ctx.moveTo(36,-70)
    ctx.quadraticCurveTo(74,-32,88,-29)
    ctx.lineTo(88,41)
    ctx.quadraticCurveTo(56,45,36,36)
    ctx.closePath()
    ctx.fill()
    curve(ctx,'#d9c2a0',1.7,()=>{ctx.moveTo(0,-63);ctx.bezierCurveTo(22,-62,25,5,88,6)})
  } else rect(ctx,'#e1e4e8',72,-half,1.7,2*half)
  for(const z of [-56,9,63]) rect(ctx,'#e6e7e9',-1,z,2,variant==='end'?15:23)
  if(variant==='end') {
    rect(ctx,'#dfe2e7',-67,-67,134,2)
    for(let i=0;i<8;i++) rect(ctx,'#e7e8ea',-55+i*14,-56,5.8,25)
    for(const x of [-41,38]) for(const z of [-3,9]) rect(ctx,'#dfe2e7',x,z,3,7)
  }
}

function apron(ctx: Context) {
  slab(ctx,AIRFIELD.apronWidth,AIRFIELD.apronDepth,'#b6bbc5')
  rect(ctx,'#727d8d',-216,-29,193,70)
  rect(ctx,'#8993a2',-120,-98,232,193)
  curve(ctx,'#d9c2a0',1.8,()=>{ctx.moveTo(-216,6);ctx.lineTo(-103,6);ctx.quadraticCurveTo(-61,6,-34,0);ctx.lineTo(85,0)})
  for(const z of [-88,86]) {
    curve(ctx,'#dfe3e8',.92,()=>{ctx.moveTo(89,z);ctx.lineTo(-38,z);ctx.quadraticCurveTo(-82,z,-96,z*.65)})
  }
  rect(ctx,'#e4dbcf',81,-16,2,32)
  rect(ctx,'#d7c4ae',-186,90,99,77)
  boxGuide(ctx,-181,91,88,72)
  for(let i=0;i<13;i++) rect(ctx,'#d5dbe3',92,-119+i*19,16,1.2)
  boxGuide(ctx,111,-81,87,139)
  boxGuide(ctx,129,58,69,87)
  boxGuide(ctx,122,-145,76,64)
}

function busCourt(ctx: Context) {
  rect(ctx,'#b8bcc6',BUS_YARD.west,-144,460.8,288)
  rect(ctx,'#777e8e',-133,-120,309,220)
  rect(ctx,'#858e9e',84,-120,92,220)
  rect(ctx,'#c3c4cf',-176,100,352,44)
  rect(ctx,'#ced0d9',-176,-144,352,24)
  rect(ctx,'#c2c3ce',-176,-111,34,254)
  for(const x of BUS_YARD.boarding) {
    rect(ctx,'#b9b9c5',x-10,-73,20,147)
    rect(ctx,'#bec0d0',x-12,-67,1,133)
  }
  for(const x of BUS_YARD.buses) {
    boxGuide(ctx,x-17,-55,34,112,'#dbe0e7')
    for(let i=0;i<4;i++) rect(ctx,'#e5e0dc',x-15+i*8,78,3.5,15)
  }
  curve(ctx,'#cdd1db',1.4,()=>{
    ctx.moveTo(176,95);ctx.lineTo(95,95);ctx.quadraticCurveTo(86,95,86,82)
    ctx.lineTo(86,-76);ctx.quadraticCurveTo(86,-95,107,-95);ctx.lineTo(176,-95)
  })
}

function schoolCourt(ctx: Context) {
  slab(ctx,SCHOOL_COURT.width,SCHOOL_COURT.depth,'#d2d3d8')
  rect(ctx,'#babebd',-69,32,138,97)
  rect(ctx,'#e2dad0',-14,-168,28,337)
  for(const x of [-45,0,45]) {
    rect(ctx,'#a7b5a9',x-13,44,26,71)
    for(let z=51;z<111;z+=12) circle(ctx,x,z,3.3,'#879e91')
  }
  boxGuide(ctx,-58,-139,117,111)
  for(let i=0;i<6;i++) rect(ctx,'#cabec5',38,-18+i*8,21,3)
}

function playGarden(ctx: Context,slide:boolean) {
  slab(ctx,PLAY_GARDENS.width,PLAY_GARDENS.depth,'#d9d3d0')
  rect(ctx,'#d3bfc6',-78,-121,156,225)
  rect(ctx,slide?'#b4c7cc':'#b9bacf',-67,-109,134,195)
  rect(ctx,'#dcd7d4',-88,105,176,25)
  rect(ctx,'#e8d8d1',-16,85,32,46)
  if(slide) {
    boxGuide(ctx,-23,-101,46,56)
    boxGuide(ctx,-14,27,28,36)
    curve(ctx,'#d3dde0',1.15,()=>{ctx.moveTo(-28,15);ctx.quadraticCurveTo(-47,81,0,80);ctx.quadraticCurveTo(47,81,28,15)})
  } else {
    boxGuide(ctx,-44,-75,70,70)
    for(const [x,z] of [[-48,27],[-29,42],[-11,60],[10,74]]) circle(ctx,x,z,9,'#e2cacf')
    boxGuide(ctx,26,31,14,73)
  }
  for(const x of [-70,70]) for(const z of [-97,-63,-27,12,49,78]) circle(ctx,x,z,3.8,'#a6adac')
}

const groundArt:Record<string,(ctx:Context)=>void>={
  [DESTINATION_PIECES.threshold]:ctx=>runwayPaint(ctx,'end'),
  [DESTINATION_PIECES.runway]:ctx=>runwayPaint(ctx,'straight'),
  [DESTINATION_PIECES.turnoff]:ctx=>runwayPaint(ctx,'turnoff'),
  [DESTINATION_PIECES.airport]:apron,
  [DESTINATION_PIECES.bus]:busCourt,
  [DESTINATION_PIECES.campus]:schoolCourt,
  [DESTINATION_PIECES.slide]:ctx=>playGarden(ctx,true),
  [DESTINATION_PIECES.play]:ctx=>playGarden(ctx,false),
}

function glazing(ctx: Context,frame:string,dark:string,rows:number,cols:number) {
  rect(ctx,frame)
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const x=(i+.08)/cols,y=(j+.11)/rows
    rect(ctx,(i+j)%4===0?'#6689a7':dark,x,y,.84/cols,.76/rows)
    rect(ctx,'#aec2d3',x,y+.045/rows,.84/cols,.048/rows)
  }
}

function metalRoof(ctx: Context,base:string,seam:string) {
  rect(ctx,base)
  for(let i=1;i<13;i++) rect(ctx,seam,i/13,0,.0035,1)
}

const paint:Painter=(slot,ctx,colors)=>{
  for(const [id,painter] of Object.entries(groundArt)) {
    const tile=DESTINATION_TILES[id as keyof typeof DESTINATION_TILES].find(item=>item.id===slot)
    if(!tile) continue
    ctx.save()
    ctx.scale(1/tile.width,-1/tile.depth)
    ctx.translate(-tile.x,-tile.z-tile.depth)
    painter(ctx)
    ctx.restore()
    return
  }
  switch(slot) {
    case 'airfield-light':rect(ctx,'#e9d7ad');break
    case 'airfield-terminal-entry':
      glazing(ctx,'#b9c3d0','#486685',2,12)
      rect(ctx,'#3d566f',.18,.17,.64,.22)
      surfaceLabel(ctx,'白屿机场',{color:'#f3edef',x:.5,y:.282,height:.15,width:.49,aspect:3.1})
      break
    case 'airfield-apron-glass':glazing(ctx,'#9fadc0','#416481',3,11);break
    case 'airfield-glass':glazing(ctx,'#aab8ca','#496f8f',3,7);break
    case 'airfield-roof':metalRoof(ctx,'#bcc5d3','#8c9aad');break
    case 'airfield-sky':glazing(ctx,'#929fb5','#537990',2,10);break
    case 'airfield-service':glazing(ctx,'#9ca8b8','#55697e',1,6);break
    case 'bus-office':
      glazing(ctx,'#b8b5c2','#536785',2,7)
      rect(ctx,'#7c6d86',.10,.09,.80,.09)
      break
    case 'bus-terminal-sign':
      rect(ctx,'#596581')
      surfaceLabel(ctx,'云桥公交',{color:'#eee8e1',x:.5,y:.42,height:.30,width:.82,aspect:46/28})
      surfaceLabel(ctx,'BUS TERMINAL',{color:'#c4d2dc',x:.5,y:.72,height:.15,width:.80,aspect:46/28})
      break
    case 'bus-canopy':metalRoof(ctx,'#8c9bb4','#64778d');break
    case 'bus-driveway':rect(ctx,'#818999');break
    case 'bus-street-plan':
      rect(ctx,'#6c7482')
      for(const z of [.12,.43,.74]) rect(ctx,'#d7dae3',.48,z,.022,.18)
      break
    case 'school-hall-front':
      glazing(ctx,'#c6bac9','#58708b',2,7)
      rect(ctx,'#94849a',.12,.26,.76,.12)
      surfaceLabel(ctx,'艺体馆',{color:'#f4efed',x:.5,y:.317,height:.084,width:.52,aspect:117/58})
      break
    case 'school-hall-glass':glazing(ctx,'#a6afbf','#58789b',2,7);break
    case 'school-hall-roof':metalRoof(ctx,'#b4bfcf','#8190a6');break
    case 'school-planting':
      rect(ctx,'#a2b5a4')
      for(let i=0;i<7;i++) circle(ctx,.5,.08+i*.13,.059,'#788e86')
      break
    case 'play-pink':rect(ctx,'#b5899b');break
    case 'play-finish':rect(ctx,'#c8b9cb');break
    case 'play-slide':
      rect(ctx,'#8cb6c7');rect(ctx,'#c5e0e2',.10,0,.036,1);rect(ctx,'#c5e0e2',.86,0,.036,1)
      break
    case 'play-ladder':rect(ctx,'#bd9a9e');break
    case 'play-kite':
      rect(ctx,'#b593b1');rect(ctx,'#d4b7ca',.17,0,.045,1);rect(ctx,'#8e80a3',.76,0,.045,1)
      break
    case 'play-arch':
      rect(ctx,'#a092b2');rect(ctx,'#d3b6cc',0,.52,1,.12)
      break
    case 'play-sign':
      rect(ctx,'#6e6c86')
      surfaceLabel(ctx,'纸鸢坡',{color:'#f2e4e9',x:.5,y:.39,height:.30,width:.82,aspect:46/24})
      surfaceLabel(ctx,'KITEHILL',{color:'#d5cfe4',x:.5,y:.70,height:.16,width:.78,aspect:46/24})
      break
    case 'destination-steel':rect(ctx,'#8e9ab0');break
    case 'destination-stone':rect(ctx,'#b8b9c3');break
    case 'destination-cap':rect(ctx,'#cfd3de');break
    case 'destination-timber':metalRoof(ctx,'#b7a1a4','#957f8b');break
    default:rect(ctx,colors.primary)
  }
}

export const DESTINATION_ARTWORK = Object.fromEntries(Object.values(DESTINATION_PIECES).map(id=>[
  `${id}-consist`,{colors:DISTRICT_INFRASTRUCTURE,paint},
]))
