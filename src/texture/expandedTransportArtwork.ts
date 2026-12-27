import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']
type Artwork = { colors: Colors; paint: (slot: string, ctx: CanvasRenderingContext2D, colors: Colors) => void }
type Point = [x: number, y: number]

function fill(ctx: CanvasRenderingContext2D, color: string, x = 0, y = 0, width = 1, height = 1) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, width, height)
}

function shape(ctx: CanvasRenderingContext2D, color: string, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function rounded(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number, radius = .035) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
  ctx.fillStyle = color
  ctx.fill()
}

function disc(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2*Math.PI)
  ctx.fillStyle = color
  ctx.fill()
}

function text(ctx: CanvasRenderingContext2D, value: string, color: string, x: number, y: number, size: number, width = .9) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(.01, .01)
  ctx.font = `700 ${size*100}px Arial, sans-serif`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(value, 0, 0, width*100)
  ctx.restore()
}

function pad(ctx: CanvasRenderingContext2D, c: Colors, x: number, y: number, w: number, h: number, label = '', textSize = .14) {
  fill(ctx, c.secondary, x, y, w, h)
  ctx.strokeStyle = c.frame
  ctx.lineWidth = .012
  ctx.setLineDash([.023,.014])
  ctx.strokeRect(x, y, w, h)
  ctx.setLineDash([])
  if (label) text(ctx, label, c.frame, x+w/2, y+h/2, textSize, w*.86)
}

function windowGlass(ctx: CanvasRenderingContext2D, c: Colors, x: number, y: number, w: number, h: number) {
  rounded(ctx,c.frame,x,y,w,h)
  rounded(ctx,c.window,x+.017,y+.021,w-.034,h-.042,.022)
  shape(ctx,'#ffffff38',[[x+.028,y+.05],[x+w-.045,y+.05],[x+w*.5,y+h*.43],[x+.028,y+h*.43]])
}

function frontLights(ctx: CanvasRenderingContext2D, c: Colors, y: number) {
  rounded(ctx,c.frame,.04,y-.03,.21,.3)
  rounded(ctx,c.frame,.75,y-.03,.21,.3)
  rounded(ctx,'#fff3c8',.064,y,.16,.19)
  rounded(ctx,'#fff3c8',.776,y,.16,.19)
}

function grille(ctx: CanvasRenderingContext2D, c: Colors, x: number, y: number, w: number, h: number, ribs: number) {
  rounded(ctx,c.frame,x,y,w,h)
  for (let rib=1; rib<=ribs; rib++) fill(ctx,c.window,x+w*.07,y+h*rib/(ribs+1)-.012,w*.86,.024)
}

function wheelArtwork(slot: string, ctx: CanvasRenderingContext2D, c: Colors, diameter = 20, height = 8): boolean {
  if (slot === 'wheel_tread' || slot === 'wheel_tread_axial') {
    fill(ctx,c.frame)
    for (const shift of [-.3,0,.3]) {
      shape(ctx,c.window,[[0,shift+.17],[.5,shift+.3],[1,shift+.17],[1,shift+.31],[.5,shift+.44],[0,shift+.31]])
    }
  } else if (slot === 'wheel_hub') {
    fill(ctx,c.frame)
    disc(ctx,c.window,.5,.5,.34)
    disc(ctx,c.secondary,.5,.5,.24)
    for (let i=0;i<5;i++) {
      const a=2*Math.PI*i/5
      disc(ctx,c.frame,.5+.17*Math.cos(a),.5+.17*Math.sin(a),.027)
    }
    disc(ctx,c.accent,.5,.5,.1)
  } else if (slot.startsWith('wheel_inner_')) {
    fill(ctx,c.frame)
    disc(ctx,c.window,.5,.5,.36)
    const w=8/diameter, h=height/diameter
    pad(ctx,c,(1-w)/2,(1-h)/2,w,h,slot.slice(-2).toUpperCase())
  } else if (slot.startsWith('axle_end_') || slot.startsWith('axle_top_') || slot.startsWith('wheel_mount_')) {
    pad(ctx,c,.04,.04,.92,.92,slot.slice(slot.lastIndexOf('_')+1).toUpperCase(),.23)
  } else if (slot === 'expanded_axle' || slot === 'frame') {
    fill(ctx,c.frame)
  } else {
    return false
  }
  return true
}

/** Longitudinal root pad. The quantized outline is a location mark, not a cut. */
function axlePad(ctx: CanvasRenderingContext2D, c: Colors, centre: number, span: number, tag: string) {
  pad(ctx,c,.02,centre-span/2,.96,span,tag,span*.7)
}

function truck(slot: string, ctx: CanvasRenderingContext2D, c: Colors) {
  if (wheelArtwork(slot,ctx,c)) return
  switch (slot) {
    case 'side_left':
    case 'side_right': {
      const left=slot==='side_left'
      windowGlass(ctx,c,left ? .37 : .09,.23,.54,.35)
      fill(ctx,c.accent,0,.72,1,.07)
      rounded(ctx,c.frame,left ? .4 : .51,.63,.1,.026,.012)
      fill(ctx,c.frame,0,.91,1,.09)
      break
    }
    case 'truck_front':
      fill(ctx,c.frame,0,.8,1,.2)
      grille(ctx,c,.27,.23,.46,.53,4)
      frontLights(ctx,c,.45)
      break
    case 'truck_windshield':
      windowGlass(ctx,c,.055,.06,.42,.86)
      windowGlass(ctx,c,.525,.06,.42,.86)
      break
    case 'truck_cab_roof':
    case 'truck_visor':
      fill(ctx,c.roof)
      break
    case 'truck_box_side':
      fill(ctx,c.secondary)
      fill(ctx,c.roof,.02,.07,.96,.86)
      fill(ctx,c.accent,0,.69,1,.1)
      for (const x of [.13,.19,.25]) {
        shape(ctx,c.primary,[[x,.3],[x+.035,.3],[x+.13,.59],[x+.095,.59]])
      }
      text(ctx,'CITY PARCEL',c.frame,.61,.43,.16,.61)
      break
    case 'truck_box_doors':
      fill(ctx,c.secondary)
      fill(ctx,c.roof,.055,.05,.89,.85)
      for (let y=.13;y<.87;y+=.064) fill(ctx,'#00000027',.064,y,.872,.012)
      fill(ctx,c.frame,.43,.71,.14,.026)
      fill(ctx,c.frame,0,.91,1,.09)
      fill(ctx,'#df482e',.065,.92,.12,.045)
      fill(ctx,'#df482e',.815,.92,.12,.045)
      break
    case 'truck_box_top':
      fill(ctx,c.roof)
      for (const x of [.07,.15,.83,.91]) fill(ctx,'#00000018',x,0,.018,1)
      break
    case 'truck_frame_top':
      fill(ctx,c.frame)
      pad(ctx,c,.03,.016,.94,43/138-.03,'CAB')
      pad(ctx,c,.03,47/138+.014,.94,91/138-.03,'BOX')
      break
    case 'truck_frame_bottom':
      fill(ctx,c.frame)
      axlePad(ctx,c,20/138,8/138,'F')
      axlePad(ctx,c,112/138,8/138,'R')
      break
    case 'truck_frame':
    case 'truck_box_base':
    case 'truck_cab_base':
      fill(ctx,c.frame)
      break
    case 'truck_box':
      fill(ctx,c.secondary)
      break
  }
}

function camper(slot: string, ctx: CanvasRenderingContext2D, c: Colors) {
  if (wheelArtwork(slot,ctx,c)) return
  switch (slot) {
    case 'side_left':
    case 'side_right': {
      const left = slot==='side_left'
      fill(ctx,c.secondary,0,0,1,.68)
      shape(ctx,c.accent,[[0,.72],[.57,.64],[1,.73],[1,.81],[.55,.72],[0,.8]])
      windowGlass(ctx,c,left ? .62 : .12,.29,.24,.31)
      windowGlass(ctx,c,left ? .13 : .48,.28,.39,.29)
      fill(ctx,c.frame,left ? .65 : .28,.68,.066,.027)
      fill(ctx,c.window,left ? .36 : .38,.48,.006,.13)
      break
    }
    case 'camper_windshield':
      fill(ctx,c.secondary)
      windowGlass(ctx,c,.045,.07,.91,.86)
      break
    case 'camper_header':
      fill(ctx,c.secondary)
      break
    case 'camper_front':
      grille(ctx,c,.3,.33,.4,.44,3)
      frontLights(ctx,c,.44)
      fill(ctx,c.frame,0,.83,1,.17)
      break
    case 'camper_rear':
      fill(ctx,c.frame,0,0,1,.2)
      rounded(ctx,'#c74e42',.07,.22,.12,.34)
      rounded(ctx,'#c74e42',.81,.22,.12,.34)
      break
    case 'camper_rear_window':
      fill(ctx,c.secondary)
      windowGlass(ctx,c,.105,.1,.79,.75)
      break
    case 'camper_roof':
      fill(ctx,c.roof)
      pad(ctx,c,4/42,8/71,34/42,54/71,'POP-TOP')
      break
    case 'pop_side':
      fill(ctx,c.accent)
      for (const x of [.1,.91]) fill(ctx,'#00000024',x,0,.017,1)
      rounded(ctx,c.frame,.28,.34,.43,.44)
      rounded(ctx,c.window,.299,.37,.392,.38)
      for (const x of [.39,.47,.55,.63]) fill(ctx,'#ffffff24',x,.39,.016,.34)
      break
    case 'pop_canvas':
      fill(ctx,c.accent)
      fill(ctx,'#00000017',0,.58,1,.07)
      break
    case 'pop_roof':
      fill(ctx,c.roof)
      fill(ctx,'#0000001a',.12,.04,.76,.06)
      break
    case 'camper_frame_bottom':
      fill(ctx,c.frame)
      axlePad(ctx,c,17/116,8/116,'F')
      axlePad(ctx,c,98/116,8/116,'R')
      break
    case 'camper_frame':
    case 'camper_floor':
    case 'pop_base':
      fill(ctx,c.frame)
      break
  }
}

function tractor(slot: string, ctx: CanvasRenderingContext2D, c: Colors) {
  const large = slot.startsWith('wheel_inner_r')
  if (wheelArtwork(slot,ctx,c,large ? 34 : 20,large ? 10 : 8)) return
  switch (slot) {
    case 'side_left':
    case 'side_right':
      fill(ctx,c.primary)
      windowGlass(ctx,c,.095,.29,.81,.48)
      fill(ctx,c.roof,0,0,1,.16)
      fill(ctx,c.accent,.06,.83,.88,.045)
      break
    case 'tractor_cab_front':
    case 'tractor_cab_windshield':
    case 'tractor_cab_back':
      windowGlass(ctx,c,.065,.12,.87,.69)
      break
    case 'tractor_cab_roof':
    case 'tractor_cab_chamfer':
      fill(ctx,c.roof)
      break
    case 'tractor_grille':
      grille(ctx,c,.12,.09,.76,.8,7)
      rounded(ctx,c.accent,.035,.1,.14,.26)
      rounded(ctx,c.accent,.825,.1,.14,.26)
      break
    case 'tractor_hood_left':
    case 'tractor_hood_right': {
      const left=slot==='tractor_hood_left'
      fill(ctx,c.accent,0,.25,1,.12)
      text(ctx,'FIELD 24',c.secondary,left ? .37 : .63,.6,.15,.43)
      for (const i of [.08,.16,.24,.32]) fill(ctx,c.frame,left ? 1-i : i,.49,.02,.26)
      break
    }
    case 'tractor_hood_top':
      pad(ctx,c,8/22,16/44,6/22,8/44)
      break
    case 'tractor_frame_top':
      fill(ctx,c.frame)
      pad(ctx,c,.04,.1,.92,.34,'CAB')
      pad(ctx,c,.04,.44,.92,.52,'HOOD')
      break
    case 'tractor_belly_f':
      fill(ctx,c.frame)
      axlePad(ctx,c,16/59,8/59,'F')
      break
    case 'tractor_belly_r':
      fill(ctx,c.frame)
      axlePad(ctx,c,21/41,8/41,'R')
      break
    case 'tractor_frame':
    case 'tractor_exhaust':
    case 'tractor_cab_floor':
    case 'tractor_hood_floor':
      fill(ctx,c.frame)
      break
    case 'tractor_exhaust_top':
      fill(ctx,c.window)
      disc(ctx,c.frame,.5,.5,.39)
      disc(ctx,c.window,.5,.5,.25)
      break
  }
}

function rover(slot: string, ctx: CanvasRenderingContext2D, c: Colors) {
  if (wheelArtwork(slot,ctx,c,16)) return
  switch (slot) {
    case 'rover_array':
      fill(ctx,c.frame)
      for (let row=0;row<4;row++) for (let col=0;col<5;col++) {
        const x=.085+col*.168,y=.075+row*.218
        fill(ctx,c.window,x,y,.155,.202)
        fill(ctx,'#95cfff56',x+.018,y+.014,.107,.017)
        fill(ctx,'#cadcff93',x+.072,y+.014,.009,.171)
      }
      break
    case 'rover_array_flange':
      fill(ctx,c.secondary)
      break
    case 'rover_deck_top':
      fill(ctx,c.roof)
      pad(ctx,c,13/34,27/94,8/34,8/94,'MAST',.056)
      shape(ctx,c.accent,[[.36,.175],[.5,.075],[.64,.175],[.64,.222],[.36,.222]])
      rounded(ctx,c.secondary,.18,.54,.64,.31)
      text(ctx,'LUNA',c.frame,.5,.702,.13)
      break
    case 'rover_deck_left':
    case 'rover_deck_right':
      pad(ctx,c,slot==='rover_deck_left'?15/94:33/94,.004,46/94,.746,'SOLAR',.3)
      fill(ctx,c.accent,0,.81,1,.1)
      break
    case 'rover_deck_front':
    case 'rover_frame_front':
      fill(ctx,c.secondary)
      shape(ctx,c.accent,[[.12,.12],[.88,.12],[.78,.85],[.22,.85]])
      fill(ctx,c.frame,.32,.35,.36,.26)
      break
    case 'rover_frame_bottom':
      fill(ctx,c.frame)
      axlePad(ctx,c,13/108,8/108,'F')
      axlePad(ctx,c,.5,8/108,'M')
      axlePad(ctx,c,95/108,8/108,'R')
      break
    case 'rover_frame':
    case 'rover_frame_rear':
    case 'rover_mast_joint':
      fill(ctx,c.frame)
      break
    case 'rover_mast':
      fill(ctx,c.frame)
      fill(ctx,c.accent,0,.16,1,.11)
      fill(ctx,c.secondary,0,.78,1,.16)
      break
    case 'rover_camera_lenses':
      fill(ctx,c.secondary)
      for (const x of [.26,.74]) {
        rounded(ctx,c.frame,x-.18,.16,.36,.68)
        rounded(ctx,c.window,x-.13,.22,.26,.54)
        rounded(ctx,'#b5d6e9',x-.094,.26,.086,.1)
      }
      break
    case 'rover_camera_base':
      pad(ctx,c,9/26,3/14,8/26,8/14)
      break
  }
}

function rocket(slot: string, ctx: CanvasRenderingContext2D, c: Colors) {
  switch(slot) {
    case 'rocket_stage_marked':
    case 'rocket_stage_mount':
    case 'rocket_stage':
      fill(ctx,c.primary)
      fill(ctx,c.accent,0,.025,1,.094)
      fill(ctx,c.frame,0,.94,1,.06)
      if (slot!=='rocket_stage') pad(ctx,c,.5-6/(40*Math.tan(Math.PI/8)),54/104,6/(40*Math.tan(Math.PI/8)),42/104)
      if (slot==='rocket_stage_marked') {
        text(ctx,'ORB',c.frame,.5,.242,.107)
        text(ctx,'07',c.accent,.5,.352,.078)
      }
      break
    case 'rocket_upper_stage':
      fill(ctx,c.primary)
      fill(ctx,c.accent,0,.19,1,.18)
      fill(ctx,c.frame,0,.91,1,.09)
      break
    case 'rocket_transition':
      fill(ctx,c.roof)
      fill(ctx,c.accent,0,.74,1,.16)
      break
    case 'rocket_nose':
      fill(ctx,c.primary)
      break
    case 'rocket_fin':
      fill(ctx,c.accent)
      fill(ctx,c.frame,0,.86,1,.14)
      break
    case 'rocket_fin_flange':
      fill(ctx,c.secondary)
      break
    case 'rocket_pad':
    case 'rocket_pad_top':
    case 'rocket_underside':
      fill(ctx,c.frame)
      if (slot==='rocket_pad_top') {
        const radius=20/(68*Math.cos(Math.PI/8))
        shape(ctx,c.secondary,Array.from({length:8},(_,i):Point=>{
          const a=Math.PI/8+i*Math.PI/4
          return [.5+radius*Math.cos(a),.5+radius*Math.sin(a)]
        }))
        ctx.strokeStyle=c.accent
        ctx.lineWidth=.014
        ctx.strokeRect(.04,.04,.92,.92)
      }
      break
  }
}

export const EXPANDED_TRANSPORT_ARTWORK: Record<string, Artwork> = {
  'city-box-truck-consist': {
    colors: { primary:'#b3482b',secondary:'#fdf2d9',accent:'#eeac48',roof:'#e9e5d8',window:'#1b303d',frame:'#263032' }, paint: truck
  },
  'farm-tractor-consist': {
    colors: { primary:'#4a783f',secondary:'#e9e5c6',accent:'#edbf47',roof:'#efeade',window:'#253f43',frame:'#292e2d' }, paint: tractor
  },
  'pop-top-camper-consist': {
    colors: { primary:'#b76c7c',secondary:'#fff2e1',accent:'#eeae7f',roof:'#f6ebdc',window:'#475773',frame:'#564856' }, paint: camper
  },
  'lunar-survey-rover-consist': {
    colors: { primary:'#e3d9c4',secondary:'#f4eee2',accent:'#dc8734',roof:'#c5cbd0',window:'#254784',frame:'#292d3b' }, paint: rover
  },
  'orbital-display-rocket-consist': {
    colors: { primary:'#f9f1df',secondary:'#c9c9bd',accent:'#c74734',roof:'#b7c5cb',window:'#3c6375',frame:'#273843' }, paint: rocket
  }
}
