import {ellipse,line,mountingBox,rect,type Colors,type Painter} from './objectPaint'
import { STATION_ARRAY_MOUNTS, STATION_RADIATOR_MOUNT, STATION_TRUSS_HALF } from '../core/schema/models/transport/expanded/orbitalStructures'

type Canvas = CanvasRenderingContext2D
type Artwork = {colors: Colors; paint: Painter}

function letter(ctx: Canvas,label: string,color: string,x: number,y: number,size: number,width=.9) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(.01,.01)
  ctx.fillStyle=color
  ctx.font='700 '+size*100+'px system-ui,sans-serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillText(label,0,0,width*100)
  ctx.restore()
}

function twinMounts(ctx: Canvas,radius: number,top: number,height: number) {
  const width=7.5/(2*radius*Math.tan(Math.PI/8))
  for(const y of [43,82]) mountingBox(ctx,'#667675',(1-width)/2,(top-y-8)/height,width,8/height)
}

function rocket(slot: string,ctx: Canvas,c: Colors) {
  switch(slot) {
    case 'orbital_twin_barrel':
    case 'orbital_twin_lettering':
    case 'orbital_twin_core_mount':
      rect(ctx,c.primary)
      rect(ctx,c.accent,0,.14,1,.056)
      rect(ctx,c.frame,0,.81,1,.018)
      if (slot==='orbital_twin_lettering') {
        letter(ctx,'ORB',c.frame,.5,.375,.218,.9)
        letter(ctx,'09',c.accent,.5,.485,.16,.64)
        rect(ctx,c.secondary,.18,.583,.64,.031)
        for(const x of [.23,.41,.58,.76]) rect(ctx,c.frame,x,.593,.034,.011)
      }
      if (slot==='orbital_twin_core_mount') twinMounts(ctx,18,112,97)
      break
    case 'orbital_twin_shoulder':
      rect(ctx,c.secondary)
      rect(ctx,c.frame,0,.27,1,.052)
      break
    case 'orbital_twin_upper':
      rect(ctx,c.primary)
      rect(ctx,c.frame,0,.50,1,.116)
      rect(ctx,c.accent,0,.62,1,.074)
      break
    case 'orbital_twin_fairing':
    case 'orbital_twin_nose':
      rect(ctx,c.roof)
      if(slot==='orbital_twin_fairing') rect(ctx,c.accent,0,.77,1,.084)
      break
    case 'orbital_twin_booster':
    case 'orbital_twin_booster_mount':
      rect(ctx,c.primary)
      rect(ctx,c.accent,0,.134,1,.085)
      rect(ctx,c.secondary,0,.64,1,.028)
      if(slot==='orbital_twin_booster_mount') twinMounts(ctx,10,95,81)
      break
    case 'orbital_twin_booster_shoulder':
    case 'orbital_twin_booster_nose':
      rect(ctx,c.secondary)
      break
    case 'orbital_twin_skirt':
    case 'orbital_twin_booster_skirt':
      rect(ctx,c.frame)
      rect(ctx,c.accent,0,.25,1,.16)
      rect(ctx,'#86989a',0,.65,1,.075)
      break
    case 'orbital_twin_connector':
      rect(ctx,'#879598')
      rect(ctx,'#bac7c8',0,.29,1,.10)
      break
    case 'orbital_twin_contact':
      rect(ctx,'#c9d0c9')
      mountingBox(ctx,c.frame,.09,.10,.82,.80)
      break
    case 'orbital_twin_floor':
    case 'orbital_twin_booster_floor':
      rect(ctx,'#59686c')
      ellipse(ctx,'#819094',.5,.5,.36)
      ellipse(ctx,c.frame,.5,.5,.27)
      ellipse(ctx,'#566a70',.5,.5,.19)
      break
  }
}

const positions=[-65,-30,0,30,65]
const chordLength=144
function trussGuide(ctx: Canvas,c: Colors,upper: boolean) {
  rect(ctx,'#6b7776')
  const along=(x: number)=>.5+(upper?x:-x)/chordLength
  for (const x of positions) {
    const left=Math.min(along(x-3.2),along(x+3.2))
    mountingBox(ctx,'#e4e5c9',left,.05,6.4/chordLength,.9)
  }
  for (const [i,x] of positions.slice(1).entries()) {
    const left=positions[i]+3.45
    const right=x-3.45
    const start=upper===(i%2===0)?right-6:left
    mountingBox(ctx,'#c3a97d',Math.min(along(start),along(start+6)),.246,6/chordLength,.508)
  }
  line(ctx,c.secondary,.008,[[.016,.18],[.984,.18]])
}

function solarCells(ctx: Canvas,c: Colors,dense: boolean) {
  rect(ctx,c.frame)
  rect(ctx,'#9caaab',.014,.04,.972,.92)
  rect(ctx,'#314858',.036,.062,.928,.876)
  const cols=5,rows=dense?4:2
  const dx=.9/cols,dy=.85/rows
  for (let row=0;row<rows;row++) for(let col=0;col<cols;col++){
    const x=.051+col*dx,y=.08+row*dy
    rect(ctx,(row+col)%3===0?'#3b6694':c.window,x,y,dx-.024,dy-.027)
    rect(ctx,'#759ab25c',x+.008,y+.01,dx-.04,.012)
    for(const f of [.32,.69]) rect(ctx,'#b1cccf58',x+f*dx,y+.023,.004,dy-.07)
  }
  for(const x of [.022,.968]) rect(ctx,c.secondary,x,.44,.01,.12)
}

function port(ctx: Canvas,c: Colors,inner: boolean) {
  rect(ctx,inner?'#26363e':c.roof)
  ellipse(ctx,'#647678',.5,.5,.409)
  ellipse(ctx,c.frame,.5,.5,.346)
  ellipse(ctx,'#172d3b',.5,.5,.285)
  ellipse(ctx,'#3e687b',.485,.482,.211)
  ellipse(ctx,'#779b9c',.424,.423,.055,.028)
}

function pressureHull(ctx: Canvas, c: Colors, body: string, trim: string) {
  rect(ctx,body)
  for (const y of [.06,.87]) {
    rect(ctx,'#a0aeb2',0,y,1,.05)
    rect(ctx,'#e0e7e6',0,y,1,.012)
  }
  rect(ctx,trim,0,.18,1,.072)
  rect(ctx,c.frame,.14,.66,.70,.018)
  for (const x of [.18,.34,.50,.66,.82]) {
    rect(ctx,'#657b83',x,.625,.022,.055)
    rect(ctx,'#e6ebe6',x+.021,.626,.015,.053)
  }
}

function photovoltaicCells(ctx: Canvas, copper: boolean) {
  rect(ctx,'#29343e')
  rect(ctx,copper?'#ae8650':'#7597ad',.035,.019,.93,.962)
  rect(ctx,'#152c43',.068,.035,.864,.93)
  const cells = copper ? ['#453a43','#514347','#393545'] : ['#263e68','#2a527e','#2d466f']
  for (let row = 0; row < 12; row++) for (let column = 0; column < 5; column++) {
    const x = .082 + column*.17
    const y = .048 + row*.077
    rect(ctx,cells[(column+row)%cells.length],x,y,.155,.066)
    rect(ctx,copper?'#bb8d5e':'#7eacc5',x+.065,y+.002,.012,.062)
    rect(ctx,copper?'#ad7953':'#6581ab',x+.098,y+.034,.054,.006)
  }
  for (const x of [.058,.936]) rect(ctx,'#e6d2a9',x,.038,.009,.926)
}

function station(slot: string,ctx: Canvas,c: Colors) {
  switch(slot) {
    case 'station_core_truss_pad':
      rect(ctx,c.primary)
      mountingBox(ctx,c.frame,.028,13/38,.944,12/38)
      break
    case 'station_truss_web':
      rect(ctx,'#50636d')
      rect(ctx,'#9caeb2',0,.048,1,.12)
      rect(ctx,'#788c93',0,.82,1,.12)
      for (let x = .04; x < .98; x += .13) rect(ctx,'#a7b2ad',x,.10,.012,.78)
      break
    case 'station_truss_deck': {
      rect(ctx,'#657982')
      for (const x of STATION_ARRAY_MOUNTS) {
        const y = (STATION_TRUSS_HALF-x-6.5)/(2*STATION_TRUSS_HALF)
        mountingBox(ctx,c.secondary,.035,y,.93,13/(2*STATION_TRUSS_HALF))
      }
      for (const x of [-STATION_RADIATOR_MOUNT,STATION_RADIATOR_MOUNT]) {
        const y = (STATION_TRUSS_HALF-x-7)/(2*STATION_TRUSS_HALF)
        mountingBox(ctx,'#a7c0ce',.035,y,.93,14/(2*STATION_TRUSS_HALF))
      }
      break
    }
    case 'station_lab_barrel':
    case 'station_lab_mark':
      pressureHull(ctx,c,c.primary,'#567b96')
      if (slot === 'station_lab_mark') letter(ctx,'LAB 01',c.frame,.5,.46,.18,.79)
      break
    case 'station_lab_cupola_pad':
      pressureHull(ctx,c,c.primary,'#567b96')
      ellipse(ctx,'#889da3',.5,14/34,.46,.125)
      ellipse(ctx,c.roof,.5,14/34,.38,.098)
      break
    case 'station_port_lab':
      pressureHull(ctx,c,c.roof,'#7f9fae')
      break
    case 'station_service_barrel':
      pressureHull(ctx,c,'#e2e1d2','#a2a47e')
      break
    case 'station_airlock_barrel':
      pressureHull(ctx,c,'#d1dadb','#bc9b6a')
      break
    case 'station_cargo_barrel':
      pressureHull(ctx,c,'#b5c4ca','#516a7e')
      break
    case 'station_cargo_foil':
      rect(ctx,'#c0a575')
      for (const x of [.12,.41,.70]) {
        line(ctx,'#eddbb7',.035,[[x,0],[x+.10,.42],[x,1]])
        line(ctx,'#8c7759',.015,[[x+.08,0],[x+.17,.42],[x+.08,1]])
      }
      break
    case 'station_cupola_windows':
      rect(ctx,'#c3cfd1')
      rect(ctx,'#2b3d4d',.12,.20,.76,.56)
      rect(ctx,'#527787',.21,.28,.58,.40)
      rect(ctx,'#98bdc2',.27,.62,.39,.055)
      break
    case 'station_cupola_crown':
      rect(ctx,'#d8e0df')
      ellipse(ctx,'#88969b',.5,.5,.375)
      ellipse(ctx,'#203648',.5,.5,.313)
      ellipse(ctx,'#5a8291',.46,.515,.224)
      ellipse(ctx,'#a7c5c9',.41,.56,.096,.035)
      break
    case 'station_power_yoke':
    case 'station_array_root':
      rect(ctx,'#a6b3b7')
      rect(ctx,'#dce1db',.10,.30,.80,.18)
      for (const x of [.19,.79]) rect(ctx,c.frame,x,.09,.023,.83)
      break
    case 'station_pv_blue':
    case 'station_pv_copper':
      photovoltaicCells(ctx,slot === 'station_pv_copper')
      break
    case 'station_radiator':
      rect(ctx,'#a0afb4')
      rect(ctx,'#ecece4',.05,.035,.90,.93)
      for (const x of [.16,.33,.50,.67,.84]) {
        rect(ctx,'#abbabf',x,.077,.017,.84)
        rect(ctx,'#d4dddc',x+.022,.077,.015,.84)
      }
      rect(ctx,'#acbcbd',.07,.12,.86,.035)
      rect(ctx,'#acbcbd',.07,.845,.86,.035)
      break
    case 'station_node_bottom':
    case 'station_feet':
      rect(ctx,c.frame)
      break
    case 'station_node_side':
      rect(ctx,c.primary)
      rect(ctx,c.frame,0,.78,1,.22)
      rect(ctx,c.secondary,0,.08,1,.07)
      ellipse(ctx,'#9baca5',.5,.37,.28,.271)
      ellipse(ctx,c.frame,.5,.37,.254,.246)
      ellipse(ctx,'#6f8688',.5,.37,.20,.186)
      break
    case 'station_node_roof':
      rect(ctx,c.primary)
      mountingBox(ctx,c.frame,.025,13.5/38,.95,11/38)
      break
    case 'station_node_dock':
      rect(ctx,c.primary)
      ellipse(ctx,'#6e7f82',.5,.5,.319,.454)
      break
    case 'station_chord':
      rect(ctx,'#627775')
      rect(ctx,'#92aaa6',0,.22,1,.048)
      rect(ctx,'#384e52',0,.79,1,.085)
      break
    case 'station_chord_lattice':
    case 'station_chord_lattice_mirrored':
      trussGuide(ctx,c,slot.endsWith('mirrored'))
      break
    case 'station_chord_node':
      rect(ctx,'#6b7776')
      mountingBox(ctx,c.secondary,(72-14)/144,.035,28/144,.93)
      break
    case 'station_chord_array':
      rect(ctx,'#6b7776')
      for(const x of [12/144,132/144]) mountingBox(ctx,c.secondary,x-8.5/144,.035,17/144,.93)
      break
    case 'station_truss_post':
      rect(ctx,'#94a49f')
      rect(ctx,'#5b6f6e',0,.75,1,.075)
      break
    case 'station_diagonal':
      rect(ctx,'#798d89')
      rect(ctx,'#b9c2ae',.34,0,.038,1)
      break
    case 'station_coupling':
      rect(ctx,'#b3beb5')
      ellipse(ctx,'#81918e',.5,.5,.37)
      break
    case 'station_module_collar':
      rect(ctx,c.roof)
      rect(ctx,c.secondary,0,.11,1,.091)
      break
    case 'station_dock_wall':
    case 'station_lab_wall':
      rect(ctx,c.primary)
      rect(ctx,slot==='station_dock_wall'?c.accent:c.secondary,0,.14,1,.12)
      rect(ctx,'#869892',0,.77,1,.023)
      for(const x of [.20,.43,.66]) rect(ctx,c.frame,x,.5,.093,.028)
      break
    case 'station_port_shell':
      rect(ctx,'#9aa9a6')
      rect(ctx,c.frame,0,.72,1,.12)
      break
    case 'station_port_rim':
      rect(ctx,'#b9c5bf')
      rect(ctx,'#899c9c',0,.63,1,.14)
      break
    case 'station_port_chamber':
      rect(ctx,c.frame)
      line(ctx,'#688388',.016,[[.21,.08],[.21,.92]])
      line(ctx,'#688388',.016,[[.77,.08],[.77,.92]])
      break
    case 'station_port_center':
    case 'station_side_port_face':
      port(ctx,c,slot==='station_port_center')
      break
    case 'station_lab_bulkhead':
      rect(ctx,c.roof)
      ellipse(ctx,c.frame,.5,.5,.237)
      ellipse(ctx,'#588085',.5,.5,.171)
      ellipse(ctx,'#a2b6a9',.45,.452,.047)
      break
    case 'station_array_yoke':
      rect(ctx,'#9daaaa')
      rect(ctx,c.secondary,0,.60,1,.12)
      break
    case 'station_yoke_side':
      rect(ctx,'#9daaaa')
      mountingBox(ctx,c.frame,.035,.025,.93,.65)
      break
    case 'station_cells':
    case 'station_cell_adapter':
      solarCells(ctx,c,slot==='station_cells')
      break
    case 'station_array_contact':
      rect(ctx,'#c0cbbf')
      mountingBox(ctx,c.frame,.06,.10,.88,.80)
      break
  }
}

export const ORBITAL_STRUCTURE_ARTWORK: Record<string,Artwork> = {
  'twin-booster-orbital-rocket-consist': {
    colors:{primary:'#eeece1',secondary:'#c5d2d6',accent:'#ba6949',roof:'#eee9dc',window:'#6e8591',frame:'#354951'},
    paint:rocket,
  },
  'modular-orbital-station-consist': {
    colors:{primary:'#dce3e4',secondary:'#c8b28c',accent:'#739ab2',roof:'#eceee7',window:'#284d77',frame:'#344a55'},
    paint:station,
  },
}
