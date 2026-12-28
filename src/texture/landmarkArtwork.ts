import { PRECISION_WORKS, PRECISION_TILES } from '../core/schema/models/buildings/precisionWorks'
import { QUAY_WORKS, SITE_TILES } from '../core/schema/models/buildings/constructionWorks'
import { METRO_ROAD } from '../core/schema/models/buildings/harborCity'
import { STRINGBAY, STRINGBAY_TILES } from '../core/schema/models/buildings/stringbayMonorail'
import { TINGWAN, TINGWAN_TILES } from '../core/schema/models/buildings/tingwanAirport'
import { CONSTRUCTION_VEHICLES } from '../core/schema/models/transport/expanded/constructionVehicles'
import { SUSPENDED_MONORAIL } from '../core/schema/models/transport/expanded/suspendedMonorail'
import { ellipse, line, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'
import { HARBOR_CITY_ARTWORK } from './harborCityArtwork'
import { SUSPENDED_MONORAIL_ARTWORK } from './suspendedMonorailArtwork'

type Context = CanvasRenderingContext2D
const works: Colors={primary:'#d8d8dc',secondary:'#eee5da',accent:'#b88072',roof:'#acafbd',window:'#446279',frame:'#3c4858'}
const air: Colors={primary:'#e0e3e8',secondary:'#ede8df',accent:'#bb826e',roof:'#c2c8d4',window:'#526e90',frame:'#37495f'}
const rail: Colors={primary:'#e5e2df',secondary:'#eeebe4',accent:'#b16e5e',roof:'#b6bdc6',window:'#546986',frame:'#3d465e'}
const site: Colors={primary:'#dfa447',secondary:'#f2ddaf',accent:'#e7b653',roof:'#d7bc82',window:'#44627c',frame:'#3c4552'}
const tiles={...PRECISION_TILES,...TINGWAN_TILES,...STRINGBAY_TILES,...SITE_TILES}

function stripe(ctx:Context,color:string,points:[number,number][],width=1.4) {
  ctx.lineJoin='round'
  line(ctx,color,width,points)
}

function groundPaving(ctx:Context,x:number,z:number,w:number,h:number,base:string,grout:string,step=24) {
  rect(ctx,base,x,z,w,h)
  for(let n=step;n<w;n+=step) rect(ctx,grout,x+n,z,.58,h)
  for(let n=step;n<h;n+=step) rect(ctx,grout,x,z+n,w,.58)
}

function outline(ctx:Context,color:string,x:number,z:number,w:number,h:number,dashed=false) {
  ctx.strokeStyle=color
  ctx.lineWidth=.95
  if(dashed) ctx.setLineDash([3,2])
  ctx.strokeRect(x,z,w,h)
  if(dashed) ctx.setLineDash([])
}

function factoryGround(ctx:Context,id:string) {
  const {hall,lab,hallWidth,depth,docks}=PRECISION_WORKS
  if(id===hall) {
    groundPaving(ctx,-hallWidth/2,-depth/2,hallWidth,depth,'#bfc3cc','#afb4bf')
    rect(ctx,'#939cab',-148,43,296,101)
    rect(ctx,'#d3c6c4',-176,92,28,52)
    rect(ctx,'#d5c9cb',145,96,31,24)
    for(const x of docks) {
      outline(ctx,'#d9dce3',x-22,53,44,89)
      rect(ctx,'#b7b9c6',x-26,47,3,95)
      rect(ctx,'#b7b9c6',x+23,47,3,95)
    }
    rect(ctx,'#b18c84',123,114,47,2)
    for (const z of [-102,-72,-42]) outline(ctx,'#8591a1',145,z-12,23,24,true)
  } else if (id===lab) {
    groundPaving(ctx,-104,-144,208,288,'#d4cac5','#bdb5b4')
    rect(ctx,'#bac3be',-98,-121,23,221)
    rect(ctx,'#bbc0c5',69,-119,28,230)
    rect(ctx,'#e2d3cc',-104,96,208,24)
    stripe(ctx,'#ad8f8a',[[-104,105],[6,105],[6,38],[92,38]],2.2)
    for(let z=-103;z<78;z+=20) ellipse(ctx,'#949f9c',-86,z,4.3,2.7)
  } else {
    rect(ctx,'#8d96a5',-176,-72,352,144)
    rect(ctx,'#aeb4c2',-176,-72,51,144)
    rect(ctx,'#c5c5ce',128,-72,48,144)
    for(const x of docks) {
      outline(ctx,'#dbdfe5',x-22,-72,44,85)
      for(let z=30;z<=52;z+=11) rect(ctx,'#c6cbd3',x-2,z,4,5)
    }
    for(const [x,z] of [[-155,-33],[-151,-5],[-156,22],[-22,47]]) outline(ctx,'#e0d2bc',x-9,z-9,18,18,true)
  }
}

function taxiwayGround(ctx:Context,id:string) {
  rect(ctx,'#a8aaa7',-88,-88,176,176)
  rect(ctx,'#778291',-39,-88,78,176)
  if(id===TINGWAN.junction) {
    rect(ctx,'#778291',-88,-35,176,82)
    ctx.beginPath()
    ctx.moveTo(-88,6)
    ctx.lineTo(-29,6)
    ctx.quadraticCurveTo(0,6,0,35)
    ctx.moveTo(88,6)
    ctx.lineTo(29,6)
    ctx.quadraticCurveTo(0,6,0,-26)
    ctx.lineWidth=1.8
    ctx.strokeStyle='#e2c48d'
    ctx.stroke()
  }
  stripe(ctx,'#dec18a',[[0,-88],[0,88]],1.8)
  for(const z of [-65,-36,61]) for(const x of [-41,41]) ellipse(ctx,'#b9c5d5',x,z,1.8)
}

function terminalGround(ctx:Context,id:string) {
  const main=id===TINGWAN.terminal
  const half=main?TINGWAN.hallDepth/2:TINGWAN.span/2
  groundPaving(ctx,-264,-half,528,2*half,'#aeb6c5','#9fa9b6',44)
  rect(ctx,'#8e9aaa',-264,-half,354,2*half)
  rect(ctx,'#d1c9c6',226,-half,38,2*half)
  stripe(ctx,'#d9c28e',[[-222,-half],[-222,half]],1.6)
  if(main) {
    for(const z of [-TINGWAN.span+6,TINGWAN.span+6]) {
      ctx.beginPath()
      ctx.moveTo(-264,z)
      ctx.lineTo(-244,z)
      ctx.quadraticCurveTo(-222,z,-222,z+(z<0 ? 19 : -19))
      ctx.strokeStyle='#d9c28e'
      ctx.lineWidth=1.6
      ctx.stroke()
    }
    outline(ctx,'#d3c1b1',-151,-136,74,73,true)
    outline(ctx,'#cad6df',-117,48,116,85)
    stripe(ctx,'#d9c28e',[[-222,88],[-170,88],[-135,92],[-27,92]],1.7)
    for(let z=-154;z<157;z+=15) rect(ctx,'#e0d7d2',240,z,14,1.5)
  } else {
    ctx.beginPath()
    ctx.moveTo(-222,-55)
    ctx.bezierCurveTo(-222,-25,-178,-12,-150,-12)
    ctx.lineTo(27,-12)
    ctx.strokeStyle='#e1c48e'
    ctx.lineWidth=1.7
    ctx.stroke()
    for(const [x,z,w,h] of [[-158,-43,159,58],[-152,53,103,21],[1,-34,67,26]]) outline(ctx,'#c9d2dc',x,z,w,h,true)
    for(let x=-62;x<58;x+=10) rect(ctx,'#bac4d1',x,75,3,7)
  }
}

function railGround(ctx:Context,id:string) {
  groundPaving(ctx,-72,-92,144,184,'#cfccd2','#b9bcc7',18)
  rect(ctx,'#b0b6c2',-53,-92,76,184)
  rect(ctx,'#d7cdcd',27,-92,45,184)
  rect(ctx,'#b38379',30,-92,2.3,184)
  for(const z of [-63,63]) outline(ctx,'#e3e5e8',-44,z-13,64,26,true)
  if(id===STRINGBAY.station) for(let i=0;i<5;i++) rect(ctx,'#f0e8e4',34+i*6,71,2.5,17)
  if(id!==STRINGBAY.station) for(const z of [-79,-34,35,79]) ellipse(ctx,'#9ca9a5',-65,z,4.5)
}

function siteGround(ctx:Context) {
  const {width,depth,yardWidth,yardCenter,haulPad:[,haulZ],gate:[gateLeft,gateRight]}=QUAY_WORKS
  const west=-width/2-yardWidth
  rect(ctx,'#b9b5b4',west,-depth/2,width+yardWidth,depth)
  rect(ctx,'#c3c6c8',west,-depth/2,yardWidth,depth)
  groundPaving(ctx,west,haulZ-55,yardWidth-7,110,'#a5abb4','#979fa9',38)
  for (const z of [haulZ-49,haulZ+49]) {
    rect(ctx,'#eee8df',west,z,yardWidth-14,1.05)
    for (let x=west+8;x<west+44;x+=8) stripe(ctx,'#dfb778',[[x,z],[x+4,z+3.5]],1)
  }
  rect(ctx,'#a5a6ac',west,27,yardWidth+255,45)
  for(let x=west+9;x < -111;x+=15) rect(ctx,'#e4dbca',x,50,7,.8)
  rect(ctx,'#b2b9c4',yardCenter-74,75,138,42)
  outline(ctx,'#e7e3da',yardCenter-74,75,138,42,true)
  rect(ctx,'#c9c0b6',-174,78,34,42)
  outline(ctx,'#eee3d4',-173,79,32,40)

  rect(ctx,'#cdcbd0',-131,-93,68,66)
  outline(ctx,'#929ba6',-126,-89,58,58,true)
  rect(ctx,'#916f62',-42,-35,55,83)
  for(let i=0;i<6;i++) stripe(ctx,'#ae8c78',[[-39,-33+i*13],[-12,-22+i*13],[12,-30+i*13]],1)
  groundPaving(ctx,30,-120,134,144,'#c6c6cb','#acadb5',22)
  rect(ctx,'#a2a6ae',gateLeft,66,gateRight-gateLeft,78)
  outline(ctx,'#e7dec9',18,61,37,65,true)
  rect(ctx,'#a2a6ae',64,66,94,52)
  outline(ctx,'#e7dec9',104,32,41,86)
  for (let x=105;x < 142;x+=7) stripe(ctx,'#dfb778',[[x,32],[x+4,39]],1)
  stripe(ctx,'#ede3d3',[[5,120],[5,86],[-22,72],[-60,72]],1.2)
  for(let i=0;i<11;i++) {
    const x=-165+i*10,z=-13+i%3*10
    ellipse(ctx,i%2?'#a8a3a2':'#d1c9bd',x,z,1.4+i%3,1.1)
  }
}

function windowGrid(ctx:Context,c:Colors,cols:number,rows:number,style='glass') {
  rect(ctx,c.primary)
  const pad=style==='dark'?.09:.075
  for(let row=0;row<rows;row++) for(let i=0;i<cols;i++) {
    const x=(i+pad)/cols,y=(row+.15)/rows
    rect(ctx,i%5===0?'#617f97':c.window,x,y,(1-2*pad)/cols,.69/rows)
    rect(ctx,c.frame,x,y+.53/rows,(1-2*pad)/cols,.12/rows)
    rect(ctx,'#9daebf',x+.06/cols,y+.055/rows,.71/cols,.047/rows)
  }
}

function roof(ctx:Context,c:Colors) {
  rect(ctx,c.roof)
  for(let i=1;i<17;i++) rect(ctx,'#8d97a7',i/17,0,.0045,1)
  rect(ctx,c.secondary,0,.98,1,.02)
}

const paint: Painter=(slot,ctx,c)=>{
  const tileGroup=Object.entries(tiles).find(([,group])=>group.some(tile=>tile.id===slot))
  if(tileGroup) {
    const [id,group]=tileGroup, tile=group.find(entry=>entry.id===slot)!
    ctx.save()
    ctx.scale(1/tile.width,-1/tile.depth)
    ctx.translate(-tile.x,-tile.z-tile.depth)
    if(id.startsWith('lingguang-')) factoryGround(ctx,id)
    else if(id.startsWith('stringbay-')) railGround(ctx,id)
    else if(id===TINGWAN.straight || id===TINGWAN.junction) taxiwayGround(ctx,id)
    else if(id.startsWith('tingwan-')) terminalGround(ctx,id)
    else siteGround(ctx)
    ctx.restore()
    return
  }
  if(slot.startsWith('lanwan-')) {
    SUSPENDED_MONORAIL_ARTWORK[`${SUSPENDED_MONORAIL.id}-consist`].paint(slot,ctx,c)
    return
  }
  switch(slot) {
    case 'works-seam-roof': case 'tingwan-seamed-roof': case 'stringbay-zinc': roof(ctx,c); break
    case 'works-saw-glass': case 'tingwan-skylight': case 'stringbay-skylight':
      windowGrid(ctx,{...c,primary:c.secondary,window:'#647d94'},13,1)
      break
    case 'works-office-glass': windowGrid(ctx,c,10,5); break
    case 'works-office-annex': windowGrid(ctx,{...c,primary:'#c1b7ba'},9,2); break
    case 'works-corridor-glass': windowGrid(ctx,c,7,1); break
    case 'tingwan-terminal-glass': windowGrid(ctx,c,12,3); break
    case 'tingwan-gate-glass': windowGrid(ctx,{...c,primary:'#cdd3e1'},11,2); break
    case 'tingwan-pier-glass': windowGrid(ctx,c,8,2); break
    case 'tingwan-jetbridge': windowGrid(ctx,c,7,1); break
    case 'works-dock-facade':
      rect(ctx,c.primary)
      for(const x of [.17,.68]) {
        rect(ctx,c.frame,x,.23,.24,.61)
        rect(ctx,'#858e9b',x+.025,.265,.19,.50)
        for(let n=0;n<8;n++) rect(ctx,'#aeb6c0',x+.026,.30+n*.056,.185,.012)
      }
      rect(ctx,c.accent,0,.077,1,.069)
      break
    case 'works-saw-end': rect(ctx,c.roof); rect(ctx,c.secondary,0,.81,1,.15); break
    case 'works-screen': rect(ctx,c.accent); break
    case 'works-roof': case 'tingwan-zinc': rect(ctx,c.roof); break
    case 'works-cladding':
      rect(ctx,c.primary)
      for(let i=0;i<18;i++) rect(ctx,'#b5bac3',i/18,0,.004,1)
      rect(ctx,c.frame,.035,.13,.93,.12)
      break
    case 'works-louvers':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.08,.16,.84,.62)
      for(let i=0;i<7;i++) rect(ctx,c.roof,.105,.20+i*.077,.788,.026)
      break
    case 'works-fan-panel':
      rect(ctx,c.primary)
      for(const x of [.26,.74]) {
        ellipse(ctx,c.frame,x,.5,.195,.32)
        for(let i=0;i<8;i++) rect(ctx,c.roof,x-.14,.25+i*.059,.28,.019)
      }
      break
    case 'works-planting': case 'stringbay-planting': rect(ctx,'#9aada6'); break
    case 'works-amber': case 'site-amber': rect(ctx,c.accent); break
    case 'works-cargo': case 'tingwan-cargo':
      rect(ctx,'#b59c91')
      for(let i=0;i<7;i++) rect(ctx,'#887c81',i/7,0,.025,1)
      break
    case 'works-nameplate': case 'tingwan-terminal-sign': case 'stringbay-name':
      rect(ctx,c.frame)
      surfaceLabel(ctx,slot==='works-nameplate'?'棱光精密':slot==='tingwan-terminal-sign'?'汀湾国际机场':'弦湾 · 空轨站',
        {color:'#f5e9df',x:.5,y:.49,height:slot==='tingwan-terminal-sign'?.49:.41,width:.83,aspect:slot==='tingwan-terminal-sign'?68/7:3.1})
      break
    case 'stringbay-platform-stripe':
      rect(ctx,'#d5ced5')
      rect(ctx,'#ba836c',.042,0,.043,1)
      rect(ctx,'#f2e7dc',.091,0,.013,1)
      for(let i=0;i<12;i++) rect(ctx,'#b0aebc',.13,i/12,.82,.008)
      break
    case 'stringbay-timber': rect(ctx,'#c29783'); break
    case 'stringbay-screen': rect(ctx,'#786678'); break
    case 'tingwan-hub': case 'site-truck-hub':
      rect(ctx,'#30343b')
      ellipse(ctx,'#202832',.5,.5,.43)
      ellipse(ctx,'#89929d',.5,.5,.29)
      ellipse(ctx,c.frame,.5,.5,.17)
      for(const [x,y] of [[.36,.5],[.64,.5],[.5,.36],[.5,.64]]) ellipse(ctx,'#bcc1c6',x,y,.028)
      break
    case 'tingwan-rubber': case 'site-truck-tread': case 'site-track-tread':
      rect(ctx,'#30353d')
      for(let i=0;i<8;i++) rect(ctx,'#545a60',0,i/8,.97,.035)
      break
    case 'tingwan-taxi-light': rect(ctx,'#d1e3e7'); break
    case 'site-track-side':
      rect(ctx,'#343942')
      rect(ctx,'#525864',.065,.24,.87,.53)
      for(let i=0;i<6;i++) {
        const x=.128+i*.146
        ellipse(ctx,'#343841',x,.52,.063,.29)
        ellipse(ctx,'#8c939e',x,.52,.046,.207)
        ellipse(ctx,'#545b65',x,.52,.026,.13)
        ellipse(ctx,'#b7b8b5',x,.52,.013,.064)
      }
      break
    case 'site-fence':
      rect(ctx,'#63717d')
      for(let i=0;i<15;i++) rect(ctx,'#86949b',i/15,.05,.009,.90)
      rect(ctx,'#b3946d',0,.14,1,.084)
      break
    case 'site-approach-asphalt':
      ctx.save()
      ctx.transform(0,-1,1,0,0,1)
      HARBOR_CITY_ARTWORK[`${METRO_ROAD.avenue.id}-consist`].paint(METRO_ROAD.avenue.slot,ctx,c)
      ctx.restore()
      break
    case 'site-road-paving':
      HARBOR_CITY_ARTWORK[`${METRO_ROAD.avenue.id}-consist`].paint('harbor-pavers',ctx,c)
      break
    case 'site-crossing-pad':
      rect(ctx,'#9da4af')
      for(const x of [.07,.91])rect(ctx,'#e7bd76',x,.07,.022,.86)
      break
    case 'site-formwork-stack':
      rect(ctx,'#817366')
      for(let y=.22;y < .83;y+=.17)rect(ctx,'#d2bb9f',0,y,1,.08)
      for(const x of [.22,.73])rect(ctx,'#4a505b',x,0,.076,1)
      break
    case 'site-formwork-top':
      rect(ctx,'#c2ab8e')
      for(let x=.20;x < .89;x+=.15)rect(ctx,'#9c8470',x,0,.021,1)
      for(const y of [.24,.70])rect(ctx,'#4a505b',0,y,1,.076)
      break
    case 'site-upright-board':
      rect(ctx,'#424b55')
      surfaceLabel(ctx,'川麓工地',{color:'#f2e0be',x:.5,y:.47,height:.37,width:.83,aspect:56/17})
      break
    case 'site-high-vis':
      rect(ctx,'#e5b458')
      for(let i=-1;i<11;i++) stripe(ctx,'#7a6252',[[i/9,0],[(i+1)/9,1]],.025)
      break
    case 'site-core-stair':
      rect(ctx,'#aca39b')
      rect(ctx,'#585761',.19,.08,.62,.84)
      stripe(ctx,'#c3b8ad',[[.23,.26],[.76,.75]],.067)
      break
    case 'site-machine-amber': rect(ctx,c.primary); break
    case 'site-cab-door': case 'site-truck-door':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.11,.14,.80,.46)
      rect(ctx,c.window,.16,.18,.69,.36)
      rect(ctx,'#b5c1cd',.22,.24,.56,.036)
      rect(ctx,c.frame,.68,.67,.13,.046)
      break
    case 'site-cab-glass': case 'site-truck-glass':
      rect(ctx,c.frame)
      rect(ctx,c.window,.08,.10,.84,.76)
      rect(ctx,'#94aabd',.13,.18,.72,.049)
      break
    case 'site-truck-grille':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.17,.32,.66,.49)
      for(let i=0;i<4;i++) rect(ctx,'#8e9197',.20,.39+i*.09,.60,.028)
      for(const x of [.07,.84]) rect(ctx,'#eee0ae',x,.69,.09,.15)
      break
    case 'site-engine-hatches':
      rect(ctx,c.primary)
      rect(ctx,c.accent,.065,.23,.87,.51)
      rect(ctx,'#736650',.103,.31,.53,.37)
      for(let i=0;i<8;i++) rect(ctx,'#a59373',.133+i*.060,.39,.019,.20)
      rect(ctx,c.secondary,.743,.38,.15,.23)
      rect(ctx,c.frame,.773,.473,.086,.048)
      break
    case 'site-boom-panel': case 'site-stick-panel':
      rect(ctx,c.primary)
      if(slot==='site-boom-panel') {
        stripe(ctx,'#a87848',[[.15,.75],[.51,.49],[.79,.30]],.106)
        stripe(ctx,c.secondary,[[.25,.69],[.49,.52],[.74,.35]],.014)
        ellipse(ctx,c.accent,.22,.81,.085,.070)
        ellipse(ctx,c.frame,.22,.81,.038,.037)
      } else {
        stripe(ctx,'#a57948',[[.2,.19],[.50,.48],[.79,.79]],.104)
        ellipse(ctx,c.frame,.86,.90,.038,.030)
      }
      break
    case 'site-tipper-side':
      rect(ctx,c.roof)
      rect(ctx,c.frame,0,.80,1,.10)
      for(let i=0;i<8;i++) {
        rect(ctx,c.secondary,.04+i*.12,.15,.025,.64)
        rect(ctx,c.frame,.066+i*.12,.17,.010,.61)
      }
      for(const x of [.04,.27,.50,.73,.91])rect(ctx,c.accent,x,.84,.05,.034)
      break
    case 'site-tipper-inner': rect(ctx,c.frame); break
    case 'site-hydraulic':
      rect(ctx,'#73757e')
      rect(ctx,'#a9adb7',.67,0,.33,1)
      rect(ctx,'#c2c2be',.07,.19,.84,.15)
      rect(ctx,'#555762',.62,0,.05,1)
      break
    case 'workshop-glue': rect(ctx,'#c7b998'); break
    case 'site-earth-tool': rect(ctx,'#68616a'); break
    case 'site-bucket':
      rect(ctx,'#615e68')
      rect(ctx,'#787480',0,.71,1,.20)
      line(ctx,'#a3a0a7',.018,[[.16,.66],[.75,.66],[.93,.54]])
      ellipse(ctx,'#434955',.31,.27,.098,.093)
      ellipse(ctx,'#9b9ca6',.31,.27,.045,.049)
      break
    case 'site-earth-cut': rect(ctx,'#998276'); break
    case 'works-concrete': case 'works-plinth': case 'tingwan-concrete': case 'tingwan-paving':
    case 'stringbay-stone': case 'stringbay-deck': case 'site-concrete-deck': case 'site-concrete-wall': rect(ctx,'#b6b5ba'); break
    default: rect(ctx,c.frame)
  }
}

const paletteGroups = [
  [[PRECISION_WORKS.hall,PRECISION_WORKS.lab,PRECISION_WORKS.yard],works],
  [[TINGWAN.straight,TINGWAN.junction,TINGWAN.terminal,TINGWAN.pier],air],
  [[STRINGBAY.track,STRINGBAY.station,STRINGBAY.promenade],rail],
  [[QUAY_WORKS.site,QUAY_WORKS.crane,QUAY_WORKS.approach,CONSTRUCTION_VEHICLES.excavator,CONSTRUCTION_VEHICLES.tipper],site],
] as const
export const LANDMARK_ARTWORK = Object.fromEntries(paletteGroups.flatMap(([ids,colors])=>
  ids.map(id=>[`${id}-consist`,{colors,paint}])))
