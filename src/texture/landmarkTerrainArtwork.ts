import { INKSTONE, INKSTONE_TILES } from '../core/schema/models/buildings/inkstonePark'
import { ellipse, line, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'

type Context = CanvasRenderingContext2D
const colors: Colors={primary:'#b1a4a2',secondary:'#dcd0bf',accent:'#bf885e',roof:'#aeb4bf',window:'#547884',frame:'#45505d'}
const rock=['#8a858d','#958991','#aaa09c','#777d8b','#8d8894','#a79b9f','#8c7d87','#817f8e']
const water='#86a8ba'
const promenade='#e1d2bc'

function trail(ctx: Context, points:[number,number][], width:number) {
  ctx.lineCap='round'
  ctx.lineJoin='round'
  line(ctx,'#bba89b',width+2,points)
  line(ctx,promenade,width,points)
}

function moss(ctx:Context,x0:number,z0:number,x1:number,z1:number) {
  for (let i=0;i<18;i++) {
    const u=(i*61%101)/101, v=(i*37%97)/97
    ellipse(ctx,i%3===0 ? '#aab8ac' : '#9fa7a0',x0+u*(x1-x0),z0+v*(z1-z0),2.4+i%3*1.6,1.4+i%5*.65)
  }
}

function ground(ctx:Context,id:string) {
  if (id===INKSTONE.ridge) {
    rect(ctx,'#b7adb2',-176,-176,352,352)
    ctx.fillStyle='#9991a0'
    ctx.beginPath()
    ctx.moveTo(-155,-97)
    for(const [x,z] of [[-68,-142],[49,-148],[149,-77],[155,35],[83,112],[-67,112],[-151,49]]) ctx.lineTo(x,z)
    ctx.closePath()
    ctx.fill()
    trail(ctx,[[0,176],[0,159],[31,145],[90,147],[131,117],[148,72],[176,58]],13)
    moss(ctx,-160,69,-27,155)
    moss(ctx,-152,-152,-89,-109)
    moss(ctx,110,-156,167,-72)
  } else if (id===INKSTONE.falls) {
    rect(ctx,'#beb2ad',-88,-176,176,352)
    ctx.fillStyle=water
    ctx.beginPath()
    ctx.moveTo(-30,29)
    ctx.bezierCurveTo(-52,76,-37,127,-24,176)
    ctx.lineTo(30,176)
    ctx.bezierCurveTo(18,132,39,112,34,39)
    ctx.closePath()
    ctx.fill()
    trail(ctx,[[-88,58],[-49,66],[-40,87],[-55,107],[-71,148],[-48,174]],11)
    trail(ctx,[[53,41],[61,52],[66,85],[59,136],[62,176]],11)
    moss(ctx,-79,-152,-50,37)
    moss(ctx,51,-144,78,-31)
    for(let i=0;i<9;i++) line(ctx,'#b3cbd4',1.2,[[-21+(i%3)*8,87+i*9],[-8+(i%3)*8,91+i*9],[12+(i%3)*3,90+i*9]])
  } else {
    rect(ctx,'#c7b9ae',-264,-144,528,288)
    ctx.fillStyle=water
    ctx.beginPath()
    ctx.moveTo(152,-144)
    ctx.lineTo(206,-144)
    ctx.bezierCurveTo(201,-99,243,-72,214,-30)
    ctx.bezierCurveTo(183,14,180,52,75,65)
    ctx.bezierCurveTo(-30,83,-78,51,-128,31)
    ctx.bezierCurveTo(-197,5,-231,-6,-264,10)
    ctx.lineTo(-264,-42)
    ctx.bezierCurveTo(-212,-47,-169,-33,-122,-22)
    ctx.bezierCurveTo(-56,1,25,20,95,-21)
    ctx.bezierCurveTo(147,-52,159,-96,152,-144)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle='#a5b9c2'
    ctx.lineWidth=4
    ctx.stroke()
    for(let i=0;i<15;i++) line(ctx,i%3===0?'#acbfcb':'#96b1c1',1.1,
      [[-160+i*20,-15+i%4*10],[-145+i*20,-18+i%4*10],[-132+i*20,-16+i%4*10]])
    trail(ctx,[[-88,-144],[-89,-70]],14)
    trail(ctx,[[-88,77],[-91,105],[-88,144]],14)
    trail(ctx,[[-88,102],[-32,118],[25,113],[62,110]],12)
    trail(ctx,[[238,-144],[232,-48],[217,33],[179,76],[155,99]],12)
    trail(ctx,[[-134,-104],[-190,-78],[-239,-68],[-264,-72]],11)
    moss(ctx,-238,40,-128,133)
    moss(ctx,166,68,240,129)
    moss(ctx,-37,-126,133,-57)
  }
}

const paint: Painter=(slot,ctx)=>{
  for (const [id,tiles] of Object.entries(INKSTONE_TILES)) {
    const tile=tiles.find(entry=>entry.id===slot)
    if (!tile) continue
    ctx.save()
    ctx.scale(1/tile.width,-1/tile.depth)
    ctx.translate(-tile.x,-tile.z-tile.depth)
    ground(ctx,id)
    ctx.restore()
    return
  }
  if (/^inkstone-(scree|bluff|crest)-/.test(slot)) {
    const n=Number(slot.at(-1))
    rect(ctx,rock[n])
    if (slot.includes('scree')) {
      for(let i=0;i<9;i++) {
        const x=(i*17%89)/89, y=(i*29%94)/94
        ellipse(ctx,i%3===0?'#a5aaa2':'#b6acaa',x,y,.055,.017)
      }
    }
    for(let i=0;i<4;i++) {
      const y=.13+i*.21
      line(ctx,i%2===0?'#b6a8a9':'#746f7e',.012,[[0,y],[.27,y+.051],[.63,y+.018],[1,y+.078]])
    }
    if(slot.includes('crest')) {
      rect(ctx,'#b7acac',0,.02,1,.10)
      line(ctx,'#c8bebb',.012,[[.22,.18],[.52,.32],[.74,.29],[1,.45]])
    }
    return
  }
  switch(slot) {
    case 'inkstone-terrace': rect(ctx,'#d2bdab'); break
    case 'inkstone-cut-rock':
      rect(ctx,'#928790')
      for(let i=0;i<5;i++) line(ctx,i%2===0?'#b3a4ab':'#766d7c',.018,[[0,.13*i],[.35,.13*i+.09],[.65,.13*i+.05],[1,.13*i+.105]])
      break
    case 'inkstone-pool':
    case 'inkstone-falling-water':
      rect(ctx,'#8f8792')
      rect(ctx,slot==='inkstone-pool'?'#8ba9bb':'#b4cfdb',.19,0,.62,1)
      for(let i=0;i<8;i++) rect(ctx,i%2?'#c9dce0':'#9fbdcb',.23+i*.069,.057+i%3*.016,.017,.82)
      break
    case 'inkstone-rail': rect(ctx,'#596274'); break
    case 'inkstone-deck':
      rect(ctx,'#be9d83')
      for(let i=1;i<13;i++) rect(ctx,'#9a7b68',0,i/13,1,.009)
      break
    case 'inkstone-riser': rect(ctx,'#a08778'); break
    case 'inkstone-tree-slate': case 'inkstone-tree-ochre':
      rect(ctx,slot==='inkstone-tree-slate'?'#82958e':'#b39179')
      rect(ctx,'#8c746f',0,.68,1,.32)
      for(let i=0;i<4;i++) line(ctx,slot==='inkstone-tree-slate'?'#a5b5a8':'#d0b49b',.018,[[.04,.18+i*.15],[.71,.04+i*.15]])
      break
    case 'inkstone-zinc':
      rect(ctx,'#a8abb8')
      for(let i=1;i<10;i++) rect(ctx,'#87909e',i/10,0,.006,1)
      break
    case 'inkstone-name':
      rect(ctx,'#495366')
      surfaceLabel(ctx,'砚峰山地公园',{color:'#f4e9db',x:.5,y:.5,height:.36,width:.84,aspect:49/21})
      break
    case 'inkstone-anchor': rect(ctx,'#d1c2b8'); break
    default: rect(ctx,'#a39b9f')
  }
}

export const LANDMARK_TERRAIN_ARTWORK = Object.fromEntries([INKSTONE.ridge,INKSTONE.falls,INKSTONE.valley]
  .map(id=>[`${id}-consist`,{colors,paint}]))
