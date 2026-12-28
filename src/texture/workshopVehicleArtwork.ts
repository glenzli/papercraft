import { WORKSHOP_VEHICLES } from '../core/schema/models/transport/expanded/workshopVehicles'
import { ellipse, line, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'

const palettes: Record<string,Colors> = {
  [WORKSHOP_VEHICLES.mixer]:{primary:'#eae5de',secondary:'#f7eee2',accent:'#cb685d',roof:'#d8d9db',window:'#344860',frame:'#394255'},
  [WORKSHOP_VEHICLES.tow]:{primary:'#486eaa',secondary:'#dde3eb',accent:'#e1ad57',roof:'#c0cddd',window:'#263f60',frame:'#2e3b50'},
  [WORKSHOP_VEHICLES.forklift]:{primary:'#c7683c',secondary:'#fae1c7',accent:'#eed086',roof:'#666673',window:'#434d65',frame:'#383c49'},
  [WORKSHOP_VEHICLES.haul]:{primary:'#c79742',secondary:'#ead9ab',accent:'#e8e0c3',roof:'#a1937d',window:'#3f4e69',frame:'#3a3d48'},
}

function polygon(ctx:CanvasRenderingContext2D,color:string,points:[number,number][]) {
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for(const point of points.slice(1))ctx.lineTo(...point)
  ctx.closePath()
  ctx.fill()
}

function cabSide(ctx:CanvasRenderingContext2D,c:Colors,kind:string,right:boolean) {
  rect(ctx,c.primary)
  ctx.save()
  if(right) {
    ctx.translate(1,0)
    ctx.scale(-1,1)
  }
  polygon(ctx,c.frame,[[.16,.16],[.65,.16],[.81,.39],[.76,.56],[.16,.56]])
  polygon(ctx,c.window,[[.19,.19],[.63,.19],[.77,.395],[.73,.515],[.19,.515]])
  polygon(ctx,'#59738e',[[.195,.21],[.62,.21],[.67,.28],[.195,.28]])
  rect(ctx,c.frame,.58,.19,.018,.34)
  line(ctx,c.frame,.008,[[.14,.15],[.14,.76],[.68,.76],[.74,.57]])
  rect(ctx,c.frame,.20,.618,.115,.036)
  rect(ctx,c.secondary,.225,.620,.060,.013)
  polygon(ctx,kind==='mixer'?'#7a8797':c.frame,[[0,.79],[.61,.79],[.76,.88],[1,.88],[1,1],[0,1]])
  rect(ctx,c.accent,.02,.702,.61,.053)
  rect(ctx,'#e9b070',.78,.766,.09,.046)
  for(let i=0;i<3;i++)rect(ctx,c.secondary,.21,.83+i*.044,.28,.012)
  ctx.restore()
  const name=kind==='mixer'?'M 06':kind==='tow'?'救援':'H 96'
  const x=right?.55:.45
  if(kind!=='mixer')rect(ctx,c.frame,x-.10,.619,.20,.087)
  surfaceLabel(ctx,name,{color:kind==='mixer'?c.frame:c.secondary,x,y:.664,height:.060,width:.168,aspect:.98})
}

const paint: Painter = (slot,ctx,c) => {
  const cab=slot.match(/^workshop-(mixer|tow|haul)-cab-(left|right)$/)
  if(cab) { cabSide(ctx,c,cab[1],cab[2]==='right'); return }
  if(slot==='workshop-mixer-drum') {
    rect(ctx,c.primary)
    for (const u of [-.54,-.04,.46,.96]) {
      polygon(ctx,c.accent,[[u,0],[u+.084,0],[u+.41,1],[u+.326,1]])
      polygon(ctx,c.frame,[[u+.11,0],[u+.135,0],[u+.461,1],[u+.436,1]])
    }
    for(const y of [.168,.673]) {
      rect(ctx,'#a0a3a9',0,y,1,.008)
      rect(ctx,'#eee8e1',0,y+.01,1,.005)
    }
    rect(ctx,'#737d89',0,0,1,.039)
    rect(ctx,'#a2a6ad',0,.953,1,.047)
    return
  }
  switch(slot) {
    case 'workshop-windscreen':
      rect(ctx,c.frame)
      rect(ctx,c.window,.07,.10,.86,.79)
      rect(ctx,'#9eafbf',.13,.18,.74,.068)
      rect(ctx,c.frame,.482,.11,.035,.77)
      line(ctx,'#77899d',.023,[[.18,.76],[.45,.61]])
      line(ctx,'#77899d',.023,[[.57,.76],[.83,.61]])
      break
    case 'workshop-grille': case 'workshop-haul-grille':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.10,.18,.80,.66)
      for(let i=0;i<7;i++) rect(ctx,'#84858a',.14,.23+i*.079,.72,.018)
      for(const u of [.025,.84]) {
        rect(ctx,c.frame,u,.50,.137,.28)
        rect(ctx,'#f4e9c6',u+.019,.53,.098,.18)
      }
      break
    case 'workshop-roof':
      rect(ctx,c.roof)
      rect(ctx,c.secondary,.10,.012,.8,.20)
      for(let i=0;i<5;i++) rect(ctx,c.frame,.30+i*.10,.72,.05,.19)
      break
    case 'workshop-tow-deck':
      rect(ctx,'#646d78')
      for(let i=1;i<18;i++) rect(ctx,'#87939f',.06,i/18,.88,.012)
      for(const x of [.035,.916]) {
        rect(ctx,c.accent,x,0,.042,1)
        for(let i=0;i<7;i++)rect(ctx,'#47525f',x-.009,.095+i*.13,.062,.023)
      }
      break
    case 'workshop-tow-side':
      rect(ctx,c.primary)
      rect(ctx,c.secondary,0,.09,1,.19)
      rect(ctx,c.frame,0,.79,1,.21)
      for(let i=0;i<8;i++) {
        rect(ctx,c.accent,.035+i*.134,.49,.060,.13)
        ellipse(ctx,c.secondary,.064+i*.134,.72,.010,.029)
      }
      break
    case 'workshop-winch':
      rect(ctx,'#454e5c')
      rect(ctx,'#969b9f',.15,.24,.70,.52)
      for(let i=0;i<9;i++) rect(ctx,c.frame,.16+i*.074,.25,.036,.50)
      break
    case 'workshop-forklift-side':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.12,.57,.76,.27)
      for(let i=0;i<7;i++) rect(ctx,'#857c80',.15+i*.11,.60,.044,.064)
      rect(ctx,c.accent,0,.867,1,.068)
      rect(ctx,'#f4d6ab',.09,.15,.12,.18)
      surfaceLabel(ctx,'F 24',{color:c.secondary,x:.55,y:.29,height:.21,width:.36,aspect:1.35})
      break
    case 'workshop-forklift-roof':
      rect(ctx,'#555b66')
      for(let i=0;i<7;i++) rect(ctx,'#818592',.05,.10+i*.12,.90,.027)
      break
    case 'workshop-mast':
      rect(ctx,'#48515f')
      for(const x of [.14,.84])rect(ctx,'#8993a0',x,.055,.035,.87)
      rect(ctx,'#b4a48b',.05,.86,.90,.055)
      break
    case 'workshop-haul-vents':
      rect(ctx,'#b2874e')
      rect(ctx,c.frame,.085,.12,.84,.62)
      for(let i=0;i<11;i++)rect(ctx,'#8a929d',.11+i*.074,.16,.024,.54)
      rect(ctx,'#e5d4a4',.03,.79,.94,.065)
      break
    case 'workshop-haul-side':
      rect(ctx,c.primary)
      rect(ctx,'#a78345',0,.12,1,.14)
      for(let i=0;i<7;i++) {
        const u=.055+i*.134
        line(ctx,'#91703c',.028,[[u,.25],[u+.029,.83]])
        line(ctx,c.secondary,.011,[[u+.03,.26],[u+.061,.82]])
        ellipse(ctx,'#756647',u+.04,.89,.009,.028)
      }
      rect(ctx,'#54534e',.018,.82,.964,.075)
      break
    case 'workshop-haul-bed':
      rect(ctx,'#847d73')
      for(let i=0;i<10;i++) rect(ctx,'#a09785',.035,.05+i*.1,.93,.009)
      break
    case 'workshop-haul-stripe':
      rect(ctx,c.frame)
      for(let i=-1;i<12;i++) line(ctx,c.primary,.055,[[i/10,.1],[(i+1)/10,.90]])
      break
    case 'workshop-haul-ladder':
      rect(ctx,c.frame)
      for(let i=0;i<7;i++) rect(ctx,'#a4a197',.12,.094+i*.123,.76,.044)
      break
    case 'workshop-hub': case 'workshop-haul-hub':
      rect(ctx,'#2b3038')
      ellipse(ctx,'#414954',.5,.5,.455)
      ellipse(ctx,'#252c34',.5,.5,.392)
      const heavy=slot==='workshop-haul-hub'
      ellipse(ctx,heavy?'#ae935f':'#a0a9b4',.5,.5,.305)
      ellipse(ctx,heavy?'#8b734e':'#667280',.5,.5,.192)
      ellipse(ctx,'#374252',.5,.5,.109)
      const count=heavy?16:6
      for(let i=0;i<count;i++) {
        const a=(2*Math.PI*i)/count
        ellipse(ctx,'#d4d5ce',.5+.245*Math.cos(a),.5+.245*Math.sin(a),.021)
      }
      break
    case 'workshop-tread':
      rect(ctx,'#282d35')
      for(const v of [.21,.68]){
        line(ctx,'#454e59',.044,[[0,v+.13],[.31,v],[.64,v+.13],[1,v]])
        line(ctx,'#181f27',.031,[[0,v+.16],[.31,v+.03],[.64,v+.16],[1,v+.03]])
      }
      break
    case 'workshop-glue': rect(ctx,'#c7b998'); break
    case 'workshop-metal': case 'workshop-deck': rect(ctx,'#788392'); break
    case 'workshop-body': case 'workshop-hood': rect(ctx,c.primary); break
    default: rect(ctx,c.frame)
  }
}

export const WORKSHOP_VEHICLE_ARTWORK = Object.fromEntries(Object.entries(palettes).map(([id,colors])=>[`${id}-consist`,{colors,paint}]))
