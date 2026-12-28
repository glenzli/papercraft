import { GLIDING_MANTA_ID, MANTA_ART_BOUNDS, MANTA_WING_SPAN } from '../core/schema/models/animals/glidingManta'
import { PLEATED_PEACOCK_ID, PEACOCK_EYES, PEACOCK_FAN_ART } from '../core/schema/models/animals/pleatedPeacock'
import { MOONBRANCH_STAG_ID } from '../core/schema/models/animals/moonbranchStag'
import { STARLIGHT_DRIFTER_ID } from '../core/schema/models/animals/starlightDrifter'
import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

type InkContext = CanvasRenderingContext2D

function star(ctx:InkContext,x:number,y:number,span:number,ink:string) {
  line(ctx,ink,span*.16,[[x-span,y],[x+span,y]])
  line(ctx,ink,span*.16,[[x,y-span],[x,y+span]])
}

function ovalOutline(ctx:InkContext,ink:string,x:number,y:number,rx:number,ry:number,width:number) {
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI)
  ctx.strokeStyle=ink
  ctx.lineWidth=width
  ctx.stroke()
}

function mantaSkin(ctx:InkContext,c:Colors,belly:boolean) {
  rect(ctx,belly?c.secondary:c.primary)
  const {rear,front}=MANTA_ART_BOUNDS
  ctx.save()
  ctx.translate(.5,front/(front-rear))
  ctx.scale(1/MANTA_WING_SPAN,-1/(front-rear))
  for(const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    if(belly) {
      ctx.fillStyle=c.roof
      ctx.beginPath()
      ctx.moveTo(34,-19)
      ctx.bezierCurveTo(58,-11,78,-9,80,-3)
      ctx.bezierCurveTo(70,-2,57,-4,34,-15)
      ctx.closePath()
      ctx.fill()
      for(let i=0;i<5;i++) {
        ctx.beginPath()
        const z=13-i*3.1
        ctx.moveTo(5.9,z)
        ctx.quadraticCurveTo(8.1,z-1.5,10.8,z-.55)
        ctx.lineWidth=.7
        ctx.strokeStyle=c.window
        ctx.stroke()
      }
    } else {
      ctx.fillStyle=c.frame
      ctx.beginPath()
      ctx.moveTo(14,-25)
      ctx.bezierCurveTo(42,-8,67,-8,80,-3)
      ctx.lineTo(80,-9)
      ctx.bezierCurveTo(58,-17,37,-23,13,-30)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle=c.roof
      ctx.beginPath()
      ctx.moveTo(7,23)
      ctx.bezierCurveTo(20,27,52,19,70,10)
      ctx.bezierCurveTo(39,21,20,16,9,13)
      ctx.bezierCurveTo(15,17,15,21,7,23)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle=c.secondary
      ctx.beginPath()
      ctx.moveTo(9.5,22.5)
      ctx.bezierCurveTo(14.5,24,23,23.7,33,22)
      ctx.bezierCurveTo(21,21.9,16,20,13,18.7)
      ctx.quadraticCurveTo(13.4,21.3,9.5,22.5)
      ctx.fill()
      for(const [x,z,r] of [[21,12,.7],[25,11,.54],[30,11.6,.55],[33.5,10,.43],[42,9.2,.38]]) {
        ellipse(ctx,c.accent,x,z,r,r*.79)
      }
      ellipse(ctx,c.window,10.45,27.6,1.65,.93)
      ellipse(ctx,c.secondary,10.9,27.75,.36,.27)
      line(ctx,c.roof,.85,[[8.0,35.2],[9.4,38.5],[8.65,41.5],[7.5,42.6]])
    }
    ctx.restore()
  }
  ctx.restore()
  if(belly)mountingBox(ctx,c.roof,.5-5/156,(front-7)/(front-rear),10/156,12/(front-rear))
}

const mantaPaint:Painter=(slot,ctx,c)=>{
  switch(slot) {
    case 'manta-back': mantaSkin(ctx,c,false); break
    case 'manta-belly': mantaSkin(ctx,c,true); break
    case 'manta-pale': rect(ctx,c.secondary); break
    case 'manta-mouth':
      rect(ctx,c.primary)
      ellipse(ctx,c.window,.50,.64,.30,.16)
      ellipse(ctx,c.roof,.50,.50,.28,.044)
      break
    case 'manta-tail':
      rect(ctx,c.frame)
      rect(ctx,c.roof,.12,.035,.13,.928)
      break
    case 'manta-cradle':
      rect(ctx,c.roof)
      for(let i=0;i<3;i++) {
        ctx.beginPath()
        ctx.moveTo(-.12,.92-i*.095)
        ctx.bezierCurveTo(.74,.94-i*.11,.12,.35-i*.07,.98,.18-i*.038)
        ctx.strokeStyle=i===1?c.secondary:c.accent
        ctx.lineWidth=.018
        ctx.stroke()
      }
      break
    case 'manta-base-top':
      rect(ctx,c.secondary)
      for(let i=0;i<4;i++)ovalOutline(ctx,c.roof,.52,.51,.16+i*.091,.16+i*.091,.004)
      mountingBox(ctx,c.frame,.5-5/70,14/57,10/70,30/57)
      break
    case 'manta-base-edge':
      rect(ctx,c.frame)
      rect(ctx,c.roof,0,.23,1,.1)
      break
    default: rect(ctx,c.primary)
  }
}

function fanPaint(ctx:InkContext,c:Colors,reverse:boolean) {
  rect(ctx,reverse?c.frame:c.primary)
  const {halfWidth,low,high}=PEACOCK_FAN_ART
  ctx.save()
  ctx.translate(.5,high/(high-low))
  ctx.scale(1/(2*halfWidth),-1/(high-low))
  for (const {angle,radius} of PEACOCK_EYES) {
    ctx.save()
    ctx.rotate(-angle)
    ctx.beginPath()
    ctx.moveTo(0,15)
    ctx.bezierCurveTo(-1.3,32,-8.5,radius-10,-5.2,radius+10)
    ctx.quadraticCurveTo(0,radius+15,5.2,radius+10)
    ctx.bezierCurveTo(8.5,radius-10,1.3,32,0,15)
    ctx.fillStyle=c.roof
    ctx.globalAlpha=reverse?.54:.81
    ctx.fill()
    ctx.globalAlpha=1
    line(ctx,reverse?c.accent:c.secondary,reverse?.5:.46,[[0,17],[0,radius+10]])
    for (let r=24;r<radius+7;r+=4.1) {
      for(const side of [-1,1]) {
        ctx.beginPath()
        ctx.moveTo(0,r-2)
        ctx.quadraticCurveTo(side*2.5,r+.4,side*(3.6+Math.min(2,.067*(r-24))),r+1.5)
        ctx.strokeStyle=reverse?c.roof:c.primary
        ctx.lineWidth=.57
        ctx.stroke()
      }
    }
    if(!reverse) {
      ellipse(ctx,c.secondary,0,radius,5.42,7.3)
      ellipse(ctx,c.accent,0,radius+.45,4.7,6.18)
      ellipse(ctx,c.frame,0,radius+.65,3.7,4.85)
      ellipse(ctx,c.window,0,radius+.84,2.94,3.77)
      ellipse(ctx,c.roof,-.31,radius+1.35,1.53,2.11)
      ellipse(ctx,c.secondary,-.54,radius+2.47,.55,.53)
    } else {
      ellipse(ctx,c.accent,0,radius+8,.63,1.32)
    }
    ctx.restore()
  }
  ctx.restore()
}

const peacockPaint:Painter=(slot,ctx,c)=>{
  switch(slot) {
    case 'peacock-fan-front': fanPaint(ctx,c,false); break
    case 'peacock-fan-rear': fanPaint(ctx,c,true); break
    case 'peacock-coverts':
      rect(ctx,c.primary)
      ctx.fillStyle=c.frame
      ctx.beginPath()
      ctx.moveTo(.04,.58)
      ctx.bezierCurveTo(.17,.23,.59,.11,.82,.30)
      ctx.quadraticCurveTo(.73,.70,.18,.70)
      ctx.closePath()
      ctx.fill()
      for(let row=0;row<3;row++) for(let i=0;i<6-row;i++) {
        const x=.17+i*.086+row*.044,y=.44+row*.071
        ctx.beginPath()
        ctx.moveTo(x+.075,y-.036)
        ctx.bezierCurveTo(x+.032,y-.021,x+.015,y+.01,x,y+.052)
        ctx.quadraticCurveTo(x+.077,y+.058,x+.075,y-.036)
        ctx.fillStyle=row===1?c.roof:c.primary
        ctx.strokeStyle=row===0?c.accent:c.roof
        ctx.lineWidth=.008
        ctx.fill()
        ctx.stroke()
      }
      break
    case 'peacock-neck-side':
      rect(ctx,c.primary)
      ctx.fillStyle=c.window
      ctx.beginPath()
      ctx.moveTo(.70,0)
      ctx.bezierCurveTo(.67,.12,.49,.25,.36,.45)
      ctx.bezierCurveTo(.31,.61,.24,.83,.1,1)
      ctx.lineTo(.70,1)
      ctx.bezierCurveTo(.62,.73,.63,.48,.86,.30)
      ctx.lineTo(1,.23)
      ctx.lineTo(1,0)
      ctx.closePath()
      ctx.fill()
      for(let i=0;i<12;i++) {
        const y=.31+i*.054,x=.62-y*.42
        line(ctx,c.roof,.009,[[x-.055,y+.019],[x,y],[x+.042,y+.014]])
      }
      ellipse(ctx,c.secondary,.83,.125,.083,.038)
      ellipse(ctx,c.frame,.857,.125,.035,.028)
      ellipse(ctx,c.secondary,.865,.118,.01,.008)
      break
    case 'peacock-chest':
      rect(ctx,c.frame)
      ctx.beginPath()
      ctx.moveTo(.06,.16)
      ctx.bezierCurveTo(.22,.43,.27,.76,.5,.88)
      ctx.bezierCurveTo(.73,.76,.78,.43,.94,.16)
      ctx.quadraticCurveTo(.55,.02,.06,.16)
      ctx.fillStyle=c.primary
      ctx.fill()
      for(const y of [.30,.43,.57,.69])line(ctx,c.roof,.013,[[.39,y],[.50,y+.034],[.61,y]])
      break
    case 'peacock-crest':
      rect(ctx,c.frame)
      ellipse(ctx,c.accent,.5,.21,.48,.19)
      break
    case 'peacock-bill': rect(ctx,'#82756e'); break
    case 'peacock-feet':
      rect(ctx,'#776968')
      for(const y of [.20,.32,.44,.56,.68])rect(ctx,c.secondary,.18,y,.64,.025)
      break
    case 'peacock-base':
      rect(ctx,'#e9e4db')
      for(let i=0;i<3;i++)ovalOutline(ctx,c.accent,.5,.56,.24+i*.055,.21+i*.059,.004)
      for (const x of [(.5-11.5/76),(.5+7.4/76)])mountingBox(ctx,c.roof,x,21/68,4.1/76,5/68)
      break
    case 'peacock-base-edge':
      rect(ctx,c.frame)
      rect(ctx,c.accent,0,.30,1,.08)
      break
    case 'workshop-glue': rect(ctx,'#d1c6b6'); break
    case 'peacock-hardware': case 'peacock-belly': rect(ctx,c.frame); break
    default: rect(ctx,c.primary)
  }
}

const stagPaint:Painter=(slot,ctx,c)=>{
  switch(slot) {
    case 'moon-stag-flank':
      rect(ctx,c.primary)
      ctx.fillStyle=c.frame
      ctx.beginPath()
      ctx.moveTo(0,.81)
      ctx.bezierCurveTo(.24,.57,.58,.73,.76,.25)
      ctx.quadraticCurveTo(.82,.09,.98,.14)
      ctx.lineTo(1,1)
      ctx.lineTo(0,1)
      ctx.closePath()
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(.06,.71)
      ctx.bezierCurveTo(.29,.51,.51,.66,.62,.45)
      ctx.quadraticCurveTo(.69,.3,.76,.25)
      ctx.strokeStyle=c.roof
      ctx.lineWidth=.018
      ctx.stroke()
      line(ctx,c.accent,.005,[[.12,.76],[.22,.66],[.31,.72],[.42,.61],[.49,.65],[.60,.51]])
      for(const [x,y,r] of [[.12,.76,.015],[.22,.66,.019],[.31,.72,.010],[.42,.61,.015],[.49,.65,.010],[.60,.51,.015],[.23,.78,.008]]) {
        star(ctx,x,y,r,c.secondary)
      }
      ellipse(ctx,c.window,.855,.171,.037,.025)
      ellipse(ctx,c.accent,.867,.17,.013,.011)
      ellipse(ctx,c.secondary,.870,.167,.004,.004)
      break
    case 'moon-stag-antler': case 'moon-stag-antler-back':
      rect(ctx,slot==='moon-stag-antler'?c.accent:c.roof)
      ctx.beginPath()
      ctx.moveTo(.05,.97)
      ctx.bezierCurveTo(.17,.63,.41,.70,.69,.27)
      ctx.quadraticCurveTo(.80,.12,.91,.082)
      ctx.strokeStyle=c.secondary
      ctx.lineWidth=.02
      ctx.stroke()
      line(ctx,c.secondary,.012,[[.48,.52],[.69,.40],[.92,.39]])
      for (const [x,y] of [[.24,.53],[.54,.48],[.62,.29],[.80,.25]])ellipse(ctx,c.frame,x,y,.011,.009)
      break
    case 'moon-stag-legs':
      rect(ctx,c.frame)
      line(ctx,c.roof,.034,[[.14,.09],[.18,.56],[.07,.88]])
      line(ctx,c.roof,.034,[[.78,.19],[.68,.52],[.94,.92]])
      rect(ctx,c.accent,0,.91,1,.09)
      break
    case 'moon-stag-deck':
      rect(ctx,c.secondary)
      ovalOutline(ctx,c.roof,.5,.49,.37,.41,.005)
      ovalOutline(ctx,c.roof,.5,.49,.35,.39,.0025)
      for(const x of [.5-11.4/64,.5+7/64])for(const y of [1-14/75,1-56/75])mountingBox(ctx,c.roof,x,y,4.4/64,6/75)
      break
    case 'moon-stag-hoof': rect(ctx,c.accent); break
    case 'moon-stag-nose':
      rect(ctx,c.window)
      ellipse(ctx,c.frame,.5,.73,.36,.16)
      ellipse(ctx,c.roof,.40,.38,.09,.055)
      ellipse(ctx,c.roof,.60,.38,.09,.055)
      break
    case 'moon-stag-ear':
      rect(ctx,c.primary)
      ellipse(ctx,c.roof,.56,.49,.25,.24)
      break
    case 'workshop-glue': case 'moon-stag-glue': rect(ctx,c.primary); break
    default:rect(ctx,c.frame)
  }
}

const drifterPaint:Painter=(slot,ctx,c)=>{
  switch(slot) {
    case 'drifter-bell':
      rect(ctx,c.primary)
      rect(ctx,c.frame,0,0,1,.245)
      rect(ctx,c.roof,0,.70,1,.30)
      for(let i=0;i<12;i++) {
        const x=i/12
        ctx.fillStyle=i%2===0?c.window:c.roof
        ctx.beginPath()
        ctx.moveTo(x,.11)
        ctx.bezierCurveTo(x+.007,.23,x+.043,.39,x+.035,.60)
        ctx.quadraticCurveTo(x+.033,.72,x+.048,.92)
        ctx.quadraticCurveTo(x+.013,.85,x+.014,.62)
        ctx.bezierCurveTo(x+.007,.39,x+.021,.24,x,.11)
        ctx.closePath()
        ctx.fill()
        ellipse(ctx,c.accent,x+.0417,.491,.017,.098)
        ellipse(ctx,c.frame,x+.0417,.491,.010,.062)
        ctx.beginPath()
        ctx.moveTo(x,.80)
        ctx.quadraticCurveTo(x+.042,.943,x+.08333,.80)
        ctx.strokeStyle=c.secondary
        ctx.lineWidth=.006
        ctx.stroke()
      }
      for(const y of [.214,.664,.698])rect(ctx,c.accent,0,y,1,.006)
      for(const [x,y,span] of [[.071,.323,.008],[.134,.60,.006],[.226,.25,.01],[.37,.325,.006],[.488,.62,.007],
        [.612,.287,.008],[.71,.59,.008],[.79,.35,.008],[.91,.25,.007],[.973,.593,.005]])star(ctx,x,y,span,c.secondary)
      break
    case 'drifter-ribbon-bright': case 'drifter-ribbon-dark':
      rect(ctx,slot==='drifter-ribbon-bright'?c.secondary:c.roof)
      line(ctx,c.accent,.073,[[.20,0],[.25,.22],[.43,.45],[.37,.68],[.60,1]])
      for(const y of [.10,.28,.45,.64,.82])ellipse(ctx,c.frame,.69+y*.02,y,.070,.019)
      break
    case 'drifter-carrier':
      rect(ctx,c.frame)
      for(let i=0;i<6;i++) {
        const angle=(i+.5)*Math.PI/3
        const x=.5+Math.sin(angle)*.253,y=.5-Math.cos(angle)*.253
        ovalOutline(ctx,c.accent,x,y,.074,.067,.009)
      }
      break
    case 'drifter-hardware':
      rect(ctx,c.frame)
      rect(ctx,c.accent,0,.23,1,.13)
      break
    default:rect(ctx,c.window)
  }
}

export const PAPER_WILDLIFE_ARTWORK={
  [`${GLIDING_MANTA_ID}-consist`]:{
    colors:{primary:'#3b506d',secondary:'#efede4',accent:'#bcced6',roof:'#7897ac',window:'#192b40',frame:'#2b3d54'},
    paint:mantaPaint,
    pixelSize:(slot:string)=>slot==='manta-back'||slot==='manta-belly'?[1152,640] as const:undefined,
  },
  [`${PLEATED_PEACOCK_ID}-consist`]:{
    colors:{primary:'#244d64',secondary:'#ecdbb6',accent:'#c69869',roof:'#557d93',window:'#1e5877',frame:'#23384e'},
    paint:peacockPaint,
    pixelSize:(slot:string)=>slot.startsWith('peacock-fan-')?[1200,650] as const:undefined,
  },
  [`${MOONBRANCH_STAG_ID}-consist`]:{
    colors:{primary:'#4b4e6e',secondary:'#efe7ce',accent:'#ceaa75',roof:'#af8c70',window:'#232938',frame:'#33364e'},
    paint:stagPaint,
    pixelSize:(slot:string)=>slot==='moon-stag-flank'?[768,512] as const:undefined,
  },
  [`${STARLIGHT_DRIFTER_ID}-consist`]:{
    colors:{primary:'#54486b',secondary:'#f0d9bb',accent:'#d49c85',roof:'#8f769a',window:'#413858',frame:'#29263e'},
    paint:drifterPaint,
    pixelSize:(slot:string)=>slot==='drifter-bell'?[1536,512] as const:undefined,
  },
}
