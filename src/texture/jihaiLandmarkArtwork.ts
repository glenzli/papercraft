import { JIHAI_GROUND_TILES, JIHAI_LANDMARKS, JIHAI_PLOTS, MOONLAKE_SHORE, MOONLAKE_WHEEL } from '../core/schema/models/buildings/jihaiLandmarks'
import { DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'
import { line, rect, surfaceLabel, type Painter } from './objectPaint'

type Point = [number, number]
type Context = CanvasRenderingContext2D

function ellipse(ctx: Context, x: number, y: number, rx: number, ry: number, ink: string) {
  ctx.fillStyle=ink
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  ctx.fill()
}

function smoothLoop(ctx: Context, points: Point[]) {
  const last=points.at(-1)!
  const [x0,z0]=points[0]
  ctx.beginPath()
  ctx.moveTo((last[0]+x0)/2,(last[1]+z0)/2)
  points.forEach(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length]
    ctx.quadraticCurveTo(x,z,(x+u)/2,(z+v)/2)
  })
  ctx.closePath()
}

function slabGrid(ctx: Context, ink: string, width: number, depth: number, brick = 24) {
  rect(ctx,ink,-width/2,-depth/2,width,depth)
  for(let i=-depth/2;i<=depth/2;i+=brick) rect(ctx,'#b7b7bc',-width/2,i,width,.52)
  for(let i=-width/2;i<=width/2;i+=brick) rect(ctx,'#b7b7bc',i,-depth/2,.52,depth)
}

function galleriaGround(ctx: Context) {
  const {width,depth}=JIHAI_PLOTS[JIHAI_LANDMARKS.galleria]
  slabGrid(ctx,'#ded9d8',width,depth,12)
  rect(ctx,'#928aa0',-8,-176,16,352)
  rect(ctx,'#d2c5be',-64,-176,128,57)
  rect(ctx,'#c8bec3',-72,113,144,63)
  rect(ctx,'#929cab',201,-176,width/2-201,352)
  for(const z of [-145,144]) {
    for(const x of [-113,113]) ellipse(ctx,x,z,13,9,'#adb4a9')
  }
  for(const x of [-161,-125,123,162]) {
    rect(ctx,'#bca9a2',x-9,111,18,33)
    rect(ctx,'#dfc6b9',x-8,114,16,3)
  }
}

function skylineGround(ctx: Context) {
  const {width,depth}=JIHAI_PLOTS[JIHAI_LANDMARKS.skyline]
  slabGrid(ctx,'#d5d6de',width,depth,16)
  rect(ctx,'#c1c3cf',-23,-depth/2,46,depth)
  rect(ctx,'#b3b7c5',-230.4,-10,460.8,43)
  for(const z of [-318,-173,37,184,281,335]) {
    rect(ctx,'#c4c5cc',-230.4,z,460.8,9)
    rect(ctx,'#faf2e9',-230.4,z+4,460.8,1)
  }
  for(const z of [-333,-167,48,195,325]) {
    for(const x of [-218,-194,193,217]) ellipse(ctx,x,z,7,5,'#969f97')
  }
  rect(ctx,'#b8adad',-193,-142,80,116)
  rect(ctx,'#a8adbb',-81,-128,88,120)
  rect(ctx,'#c4b8b8',-83,214,166,74)
  rect(ctx,'#8899ac',-16,225,32,52)
  for(const x of [-208,-186,185,207]) {
    rect(ctx,'#a7aeab',x-7,228,14,56)
    ellipse(ctx,x,257,5,20,'#8d9991')
  }
  for(const z of [-386,371]) for(const x of [-54,54]) rect(ctx,'#afb5ae',x-21,z,42,11)
}

function lakeGround(ctx: Context) {
  const {width,depth}=JIHAI_PLOTS[JIHAI_LANDMARKS.park]
  rect(ctx,'#c6d1c8',-width/2,-depth/2,width,depth)
  const path: Point[]=MOONLAKE_SHORE.map(([x,z])=>[x*1.13,z*1.105+2])
  smoothLoop(ctx,path)
  ctx.lineWidth=19
  ctx.strokeStyle='#ddd3c8'
  ctx.stroke()
  ctx.strokeStyle='#a9978c'
  ctx.lineWidth=1.1
  ctx.stroke()

  ctx.strokeStyle='#ded7ca'
  ctx.lineWidth=16
  for(const [[x,z],[u,v]] of [
    [[-width/2,-222],[-220,-222]], [[width/2,57],[238,57]], [[0,depth/2],[0,264]],
    [[-width/2,2],[-136,2]], [[-152,-depth/2],[-152,-253]], [[244,-depth/2],[244,-297]],
  ]) {
    ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(u,v);ctx.stroke()
  }
  smoothLoop(ctx,MOONLAKE_SHORE)
  ctx.fillStyle='#6c8fa7'
  ctx.fill()
  ctx.strokeStyle='#9bb9bc'
  ctx.lineWidth=7
  ctx.stroke()
  ctx.save()
  ctx.clip()
  for(let row=-216;row<242;row+=16) {
    for(let col=-254;col<224;col+=60) {
      const x=col+((row+216)/16%3)*8
      rect(ctx,'#a0b9c6',x,row,18+((col+254)/60%3)*6,.72)
    }
  }
  ctx.restore()
  for(const [x,z,w,d] of [[-154,0,55,39],[154,0,55,39],[214,52,130,92]]) {
    rect(ctx,'#e1d6ca',x-w/2,z-d/2,w,d)
    for(let i=z-d/2;i<z+d/2;i+=8) rect(ctx,'#b9aba2',x-w/2,i,w,.65)
  }
  for(const x of [-143,143]) for(const z of [-14,14]) rect(ctx,'#92837b',x-9,z-6,18,12)
  ellipse(ctx,...MOONLAKE_WHEEL,91,78,'#b5a39c')
  ellipse(ctx,...MOONLAKE_WHEEL,87,74,'#e4d8cf')
  ellipse(ctx,...MOONLAKE_WHEEL,66,63,'#d0c6c5')
  ellipse(ctx,...MOONLAKE_WHEEL,62,60,'#e4d8cf')

  // Groves, meadows and flower beds retain their regional palette across the tiled seams.
  for(const [x,z,rx,rz] of [[-292,105,35,83],[274,-135,42,69],[-95,-281,39,45],
    [237,223,55,91],[-112,284,95,32],[90,-282,52,36]]) {
    ellipse(ctx,x,z,rx,rz,'#969f8d')
    for(let i=0;i<8;i++) {
      const theta=i*Math.PI*2/8
      const cx=x+Math.cos(theta)*rx*.63, cz=z+Math.sin(theta)*rz*.68
      ellipse(ctx,cx,cz,8+i%3,7+i%2,'#778b81')
      ellipse(ctx,cx-2,cz-3,4.5,4,'#a9b3a4')
    }
  }
  for(const [x,z] of [[-283,-301],[-280,225],[292,137],[114,303]]) {
    ellipse(ctx,x,z,30,15,'#afb69d')
    for(let i=-2;i<3;i++) ellipse(ctx,x+i*9,z+(i%2)*4,3.5,3.5,'#b78587')
  }
  rect(ctx,'#e4d9d0',-54,327,108,depth/2-327)
}

const groundPainters = {
  [JIHAI_LANDMARKS.galleria]: galleriaGround,
  [JIHAI_LANDMARKS.skyline]: skylineGround,
  [JIHAI_LANDMARKS.park]: lakeGround,
}

function glass(ctx: Context, body: string, pane: string, rows: number, cols: number, metal: string) {
  rect(ctx,body)
  for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
    const x=(col+.10)/cols,y=(row+.10)/rows
    rect(ctx,(row+2*col)%6===0?'#7895aa':pane,x,y,.80/cols,.73/rows)
    rect(ctx,metal,x,y+.06/rows,.80/cols,.07/rows)
  }
}

const paint: Painter = (slot,ctx,colors) => {
  for(const [id,painter] of Object.entries(groundPainters)) {
    const tile=JIHAI_GROUND_TILES[id as keyof typeof JIHAI_GROUND_TILES].find(item=>item.id===slot)
    if (!tile) continue
    ctx.save()
    ctx.scale(1/tile.width,-1/tile.depth)
    ctx.translate(-tile.x,-tile.z-tile.depth)
    painter(ctx)
    ctx.restore()
    return
  }
  switch (slot) {
    case 'galleria-glass-roof':
      rect(ctx,'#54798f')
      for(let i=0;i<10;i++) rect(ctx,i%3===0?'#a5b8c2':'#7e9ba9',i*.10,0,.014,1)
      for(const y of [.055,.49,.94]) rect(ctx,'#aec3cb',0,y,1,.017)
      break
    case 'galleria-glass-side': glass(ctx,'#7992a5','#334c66',3,9,'#bac3ca');break
    case 'galleria-glass-end': glass(ctx,'#849eac','#35506a',5,8,'#b3c0cf');break
    case 'galleria-main-entry':
      glass(ctx,'#7891a2','#354f65',5,8,'#b6bbc4')
      rect(ctx,'#c1b4bb',.14,.29,.72,.22)
      surfaceLabel(ctx,'长汐汇',{x:.5,y:.40,width:.48,height:.18,aspect:1.26,color:'#35394d'})
      rect(ctx,'#c7b5af',.36,.76,.28,.20)
      for(const x of [.38,.46,.54]) rect(ctx,'#486476',x,.781,.065,.147)
      break
    case 'galleria-retail':
    case 'galleria-food':
      glass(ctx,'#c8bcc0','#526783',3,12,'#c1c5cc')
      for(let i=0;i<6;i++) rect(ctx,i%2?'#9a737a':'#767b96',.041+i*.158,.665,.126,.044)
      if(slot==='galleria-food') {
        rect(ctx,'#72525c',.27,.28,.46,.14)
        surfaceLabel(ctx,'长汐食集',{x:.5,y:.35,width:.36,height:.105,aspect:2.8,color:'#faf2ee'})
      }
      break
    case 'galleria-cinema':
      rect(ctx,'#a18390')
      for(let i=0;i<11;i++) rect(ctx,'#bc9ea5',i/11,0,.009,1)
      rect(ctx,'#493e50',.10,.30,.80,.22)
      surfaceLabel(ctx,'CINEMA',{x:.5,y:.41,width:.65,height:.16,aspect:3.6,color:'#f6eae5'})
      break
    case 'galleria-terrace':
      rect(ctx,'#c9c4c6')
      for(let i=0;i<11;i++) rect(ctx,'#aaa6b1',i/11,0,.004,1)
      rect(ctx,'#b0aea5',.13,.12,.74,.05)
      break
    case 'galleria-roof':
      rect(ctx,'#aba9b6')
      for(let i=1;i<14;i++) rect(ctx,'#828491',0,i/14,1,.004)
      break
    case 'galleria-metal': rect(ctx,'#abb5c7');break
    case 'galleria-stone': rect(ctx,'#c4bfbd');break
    case 'galleria-base': rect(ctx,'#a7a7af');break
    case 'skyline-silver': glass(ctx,'#c0c8d3','#637895',14,7,'#dee1e6');break
    case 'skyline-silver-short': glass(ctx,'#cad0db','#5f728b',10,6,'#e0e2e7');break
    case 'skyline-blue': glass(ctx,'#5e718a','#2a4964',13,7,'#9eafc1');break
    case 'skyline-blue-short': glass(ctx,'#6d7e96','#3a5673',7,6,'#a7bac9');break
    case 'skyline-podium': glass(ctx,'#c9bdbe','#576e89',2,7,'#e2d9d4');break
    case 'skyline-lobby': glass(ctx,'#a7a9bc','#486583',2,7,'#c7c9d3');break
    case 'skyline-gallery':
      glass(ctx,'#a8b4c6','#3b5b78',1,6,'#c5cdd8')
      rect(ctx,'#d9d4d8',0,.06,1,.08);rect(ctx,'#d9d4d8',0,.82,1,.08)
      break
    case 'landmark-planting': rect(ctx,'#929c8e');break
    case 'moonlake-rib':
      rect(ctx,'#f0e3d9')
      rect(ctx,'#c8a7a0',0,.89,1,.10)
      break
    case 'moonlake-edge':
      rect(ctx,'#ab838c')
      rect(ctx,'#ddc6be',0,.23,1,.17)
      break
    case 'moonlake-rail': rect(ctx,'#c4a5ab');break
    case 'moonlake-entrance-sign':
      rect(ctx,'#516272')
      rect(ctx,'#9bb1bc',.07,.12,.86,.027)
      surfaceLabel(ctx,'月门湖',{x:.5,y:.43,width:.82,height:.30,aspect:34/16,color:'#f4eee7'})
      surfaceLabel(ctx,'MOONLAKE PARK',{x:.5,y:.75,width:.80,height:.14,aspect:34/16,color:'#d2dbe0'})
      break
    case 'moonlake-deck':
      rect(ctx,'#bcaba0')
      for(let i=0;i<9;i++) line(ctx,'#9c8d88',.004,[[0,(i+.5)/9],[1,(i+.5)/9]])
      break
    case 'moonlake-glass': glass(ctx,'#b8a8ac','#607c91',2,5,'#d6c4bf');break
    default: rect(ctx,colors.primary)
  }
}

export const JIHAI_LANDMARK_ARTWORK = Object.fromEntries(Object.values(JIHAI_LANDMARKS).map(id=>[
  `${id}-consist`,{colors:DISTRICT_INFRASTRUCTURE,paint},
]))
