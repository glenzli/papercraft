import { METROPOLIS_BUILDINGS } from '../core/schema/models/buildings/metropolisDistrict'
import { DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'
import { ellipse, line, mountingBox, rect, surfaceLabel, type Painter } from './objectPaint'

function paving(ctx: CanvasRenderingContext2D) {
  rect(ctx,'#dedbd6')
  for(let row=0;row<17;row++) {
    rect(ctx,'#b9b7b6',0,row/17,1,.0021)
    for(let col=0;col<15;col++) rect(ctx,'#b9b7b6',(col+(row%2)*.5)/15,row/17,.0017,1/17)
  }
}

function guide(ctx: CanvasRenderingContext2D, p: [number,number,number,number], width: number, depth: number) {
  const [x0,x1,z0,z1]=p
  mountingBox(ctx,'#827f88',.5+x0/width,.5-z1/depth,(x1-x0)/width,(z1-z0)/depth)
}

function facade(ctx:CanvasRenderingContext2D,rows:number,columns:number,body:string,glass:string,rail:string) {
  rect(ctx,body)
  for(let row=0;row<rows;row++) {
    const y=.04+row*.93/rows
    for(let col=0;col<columns;col++) {
      const x=.042+col*.92/columns,w=.826/columns
      rect(ctx,'#394456',x,y,w,.778/rows)
      rect(ctx,(row+col*3)%7===0?'#8496ae':glass,x+w*.045,y+.057/rows,w*.91,.642/rows)
      rect(ctx,'#a5afc1',x+w*.07,y+.091/rows,w*.85,.071/rows)
    }
    rect(ctx,rail,.03,y+.83/rows,.94,.071/rows)
  }
}

function seams(ctx:CanvasRenderingContext2D,base:string,seam:string) {
  rect(ctx,base)
  for(let i=1;i<=13;i++) rect(ctx,seam,i/14,0,.004,1)
}

const paint:Painter=(slot,ctx,c)=>{
  switch(slot) {
    case 'jihai-finance-plan':
      paving(ctx);guide(ctx,[-67,67,-47,39],154,134)
      for(const x of [.13,.29,.68,.84]) rect(ctx,'#a78383',x,.082,.041,.068)
      break
    case 'jihai-finance-lobby':
      rect(ctx,'#bfc2ca')
      guide(ctx,[-59,9,-43,17],134,86)
      guide(ctx,[27,61,-20,30],134,86)
      break
    case 'jihai-flat-joint':
      rect(ctx,'#acacb5')
      for(const [x,y] of [[.14,.2],[.86,.2],[.14,.8],[.86,.8]]) ellipse(ctx,'#6c6d7d',x,y,.013,.017)
      break
    case 'jihai-upper-guide':
      paving(ctx)
      mountingBox(ctx,'#777b90',.14,.129,.764,.774)
      break
    case 'jihai-podium':
    case 'jihai-podium-entry':
      facade(ctx,1,7,'#dbd2cc','#657a98','#775968')
      if(slot==='jihai-podium-entry') {
        rect(ctx,'#675362',.28,.13,.44,.20)
        surfaceLabel(ctx,'霁海金融塔',{color:'#f5e7df',x:.5,y:.237,width:.40,height:.126,aspect:5.15})
      }
      break
    case 'jihai-glass-tall':
      facade(ctx,13,5,'#556882','#596f91','#8b96ae');break
    case 'jihai-glass-short':
      facade(ctx,8,4,'#677790','#4e6383','#a2aac0');break
    case 'jihai-copper-tall':
      facade(ctx,16,4,'#af7a6c','#536784','#8f645d');break
    case 'jihai-homes-plan':
      paving(ctx)
      guide(ctx,[-62,62,22,46],144,132);guide(ctx,[-59,-17,-51,13],144,132)
      guide(ctx,[4,55,-45,13],144,132)
      rect(ctx,'#c1a6a1',.442,.413,.115,.118)
      break
    case 'jihai-homes-shop':
      facade(ctx,1,8,'#b99f94','#5d6888','#6d5269')
      break
    case 'jihai-homes-tall':
      facade(ctx,13,4,'#ddd5ca','#647b96','#d5c4b9')
      for(const x of [.047,.948]) rect(ctx,'#b58f85',x,0,.014,1)
      break
    case 'jihai-homes-short': facade(ctx,5,4,'#cac6cc','#687892','#96848e');break
    case 'jihai-homes-brick':
      facade(ctx,6,5,'#c58f82','#526785','#a26762');break
    case 'jihai-roof-clay': seams(ctx,'#a96761','#794e57');break
    case 'jihai-forum-plan':
      paving(ctx)
      guide(ctx,[-64,64,-54,24],152,138);guide(ctx,[-45,45,24,48],152,138)
      rect(ctx,'#ad93a1',.30,.073,.40,.012)
      break
    case 'jihai-forum-front':
    case 'jihai-forum-glass':
      facade(ctx,2,8,'#a9b7cb','#526b8b','#d4dce6')
      break
    case 'jihai-forum-entry':
      rect(ctx,'#d2c6c5')
      rect(ctx,'#6d6077',.032,.07,.936,.245)
      surfaceLabel(ctx,'霁海会展馆',{color:'#f7efed',x:.5,y:.206,width:.65,height:.166,aspect:4.5})
      for(let i=0;i<6;i++) rect(ctx,'#5f7696',.051+i*.151,.42,.132,.53)
      break
    case 'jihai-court-plan':
      paving(ctx)
      guide(ctx,[-33,33,-39,19],136,138)
      ellipse(ctx,'#ded1cc',.5,.61,.40,.058)
      break
    case 'jihai-water':
      rect(ctx,'#738caf')
      for(let i=0;i<11;i++) line(ctx,'#a3b6cf',.003,[[.09+i%3*.08,.10+.077*i],[.48+i%4*.102,.10+.077*i]])
      break
    case 'jihai-walk-plan':
      paving(ctx)
      rect(ctx,'#9c9398',.07,0,.03,1);rect(ctx,'#9c9398',.90,0,.03,1)
      break
    case 'jihai-hospital-site':
      paving(ctx)
      guide(ctx,[-91,-12,-48,15],206,146);guide(ctx,[15,91,-48,22],206,146)
      guide(ctx,[-12,15,-26,26],206,146);guide(ctx,[-90,-21,15,40],206,146)
      rect(ctx,'#78818e',.038,.02,.605,.131)
      rect(ctx,'#ece5df',.052,.083,.566,.006)
      rect(ctx,'#c5a6a3',.74,.024,.14,.139)
      break
    case 'jihai-hospital-ward': facade(ctx,11,7,'#ddd9d7','#527082','#cac9ce');break
    case 'jihai-hospital-clinic': facade(ctx,4,7,'#c0bec8','#536d90','#a4a5b6');break
    case 'jihai-hospital-atrium': facade(ctx,2,4,'#a6a8b5','#415e7b','#8b92a8');break
    case 'jihai-hospital-emergency':
      facade(ctx,1,4,'#cdc5c9','#526884','#c6b5ba')
      rect(ctx,'#a75359',.08,.07,.84,.21)
      surfaceLabel(ctx,'急诊  EMERGENCY',{color:'#fff8f1',x:.5,y:.218,width:.77,height:.15,aspect:4.35})
      break
    case 'jihai-hospital-red': rect(ctx,'#a75359');break
    case 'jihai-hospital-helipad':
      rect(ctx,'#6d7687')
      ellipse(ctx,'#e3ddd7',.5,.5,.405,.405);ellipse(ctx,'#6d7687',.5,.5,.38,.38)
      rect(ctx,'#ede7e0',.383,.366,.042,.268);rect(ctx,'#ede7e0',.575,.366,.042,.268)
      rect(ctx,'#ede7e0',.406,.477,.188,.046)
      break
    case 'jihai-gantry-yard':
      rect(ctx,'#a6a5ac')
      for(const x of [-10,59]) for(const z of [-28,28]) guide(ctx,[x-6,x+6,z-6,z+6],144,144)
      for(const z of [-43,40]) guide(ctx,[-63,-45,z-20,z+20],144,144)
      rect(ctx,'#d2c8b4',.78,0,.010,1)
      rect(ctx,'#d2c8b4',.56,0,.010,1)
      for(let i=0;i<8;i++) rect(ctx,'#e6ddd0',.835,.04+i*.125,.104,.007)
      break
    case 'jihai-crane-boom':
      rect(ctx,'#a95a5d')
      for(let i=0;i<9;i++) line(ctx,'#744651',.021,[[i/9,.20],[(i+1)/9,.9]])
      rect(ctx,'#dab3a7',0,.18,1,.052)
      break
    case 'jihai-crane-red':
      rect(ctx,'#a75960')
      rect(ctx,'#d08c83',.14,0,.055,1);rect(ctx,'#80414d',.84,0,.028,1)
      break
    case 'jihai-crane-top': seams(ctx,'#7d6c79','#5b5264');break
    case 'jihai-crane-dark': rect(ctx,'#434959');break
    case 'jihai-cargo-indigo': seams(ctx,'#60738e','#475773');break
    case 'jihai-cargo-clay': seams(ctx,'#ac7466','#885f59');break
    case 'jihai-metal': seams(ctx,'#a6adc1','#737d95');break
    case 'jihai-sail': seams(ctx,'#dddde8','#abaec2');break
    case 'jihai-skylight': seams(ctx,'#5c749a','#b6c2d9');break
    case 'jihai-roof': seams(ctx,'#b8bbc7','#a0a5b3');break
    case 'jihai-timber': seams(ctx,'#b08c77','#85685f');break
    default: rect(ctx,c.primary)
  }
}
export const METROPOLIS_ARTWORK = Object.fromEntries(METROPOLIS_BUILDINGS.map(({id})=>[
  `${id}-consist`,{colors:DISTRICT_INFRASTRUCTURE,paint},
]))
