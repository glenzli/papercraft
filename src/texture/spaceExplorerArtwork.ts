import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

type Canvas = CanvasRenderingContext2D
type Point = [number, number]
type Artwork = { colors: Colors; paint: Painter }

function polygon(ctx: Canvas, color: string, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  points.slice(1).forEach(point => ctx.lineTo(...point))
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function text(ctx: Canvas, value: string, color: string, x: number, y: number, size: number, width = .9) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(.01, .01)
  ctx.fillStyle = color
  ctx.font = '700 ' + size * 100 + 'px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(value, 0, 0, width * 100)
  ctx.restore()
}

function foil(ctx: Canvas, base: string) {
  // A foil sheet keeps the same substrate at adjoining folds. Its wrinkles sit inside each panel.
  rect(ctx,base)
  polygon(ctx,'#fff8d333',[[.08,.13],[.29,.14],[.43,.43],[.31,.51],[.12,.27]])
  polygon(ctx,'#432d211a',[[.21,.09],[.38,.12],[.76,.15],[.54,.3],[.43,.32]])
  polygon(ctx,'#fff5c525',[[.24,.79],[.39,.51],[.7,.37],[.53,.59],[.48,.86]])
  polygon(ctx,'#4228241e',[[.61,.91],[.68,.66],[.87,.4],[.93,.41],[.8,.75]])
  polygon(ctx,'#fff7d62d',[[.6,.31],[.77,.10],[.83,.08],[.91,.17],[.83,.28]])
  polygon(ctx,'#39272b1a',[[.08,.57],[.17,.67],[.25,.91],[.17,.87],[.11,.77]])
  line(ctx,'#fff5cc30',.009,[[.09,.39],[.26,.55],[.37,.76],[.53,.85]])
  line(ctx,'#472b2a28',.009,[[.69,.19],[.49,.42],[.37,.49],[.23,.57]])
}

function panelFasteners(ctx: Canvas, c: Colors) {
  for(const x of [.12,.88]) {
    ellipse(ctx,'#5148408f',x,.108,.017)
    ellipse(ctx,c.secondary,x,.104,.009)
    ellipse(ctx,'#5148408f',x,.9,.017)
    ellipse(ctx,c.secondary,x,.897,.009)
  }
}

function cells(ctx: Canvas, c: Colors, cols: number, rows: number) {
  rect(ctx,c.frame)
  rect(ctx,'#8498a0',.01,.025,.98,.95)
  rect(ctx,'#283746',.045,.062,.91,.876)
  const w=.866/cols,h=.826/rows
  for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
    const x=.068+w*col,y=.087+h*row
    const cw=w-.015,ch=h-.019
    const active = (row+col)%3===0 ? '#2b5790' : c.window
    polygon(ctx,active,[[x+.022,y],[x+cw-.022,y],[x+cw,y+.025],[x+cw,y+ch-.025],
      [x+cw-.022,y+ch],[x+.022,y+ch],[x,y+ch-.025],[x,y+.025]])
    line(ctx,'#81afcf74',.008,[[x+.026,y+.017],[x+cw-.027,y+.017]])
    line(ctx,'#a4b6c4a6',.005,[[x+cw*.36,y+.024],[x+cw*.36,y+ch-.025]])
    line(ctx,'#738faf76',.004,[[x+cw*.63,y+.024],[x+cw*.63,y+ch-.025]])
  }
  rect(ctx,'#d9ae7d',.025,.44,.017,.12)
  rect(ctx,'#d9ae7d',.958,.44,.017,.12)
}

function reflector(ctx: Canvas, center: boolean, c: Colors) {
  rect(ctx,'#bccbd0')
  if (center) {
    ellipse(ctx,c.frame,.5,.5,.17)
    ellipse(ctx,c.accent,.5,.5,.103)
    ellipse(ctx,'#f8f1da',.48,.46,.029)
  } else {
    line(ctx,'#eef2eaa0',.025,[[.09,.74],[.72,.17],[.91,.10]])
    line(ctx,'#4e677638',.012,[[.09,.88],[.58,.69],[.91,.39]])
  }
}

function lens(ctx: Canvas, c: Colors) {
  rect(ctx,c.roof)
  ellipse(ctx,'#302d3e',.5,.5,.432)
  ellipse(ctx,'#798799',.5,.5,.361)
  ellipse(ctx,'#35455e',.5,.5,.331)
  ellipse(ctx,'#172537',.5,.5,.267)
  ellipse(ctx,'#2a4c68',.5,.492,.198)
  ellipse(ctx,'#435d91',.53,.51,.123)
  ellipse(ctx,'#69b4b2',.427,.423,.07,.047)
  ellipse(ctx,'#eadbee',.401,.4,.026,.015)
  ellipse(ctx,'#97819e',.62,.62,.043,.018)
}

function satellite(slot: string, ctx: Canvas, c: Colors) {
  switch(slot) {
    case 'satellite_blanket':
    case 'satellite_solar_right':
    case 'satellite_solar_left':
      foil(ctx,c.primary)
      panelFasteners(ctx,c)
      if (slot!== 'satellite_blanket') mountingBox(ctx,'#384650',.095,9/34,.81,7/34)
      break
    case 'satellite_cells':
      cells(ctx,c,3,5)
      break
    case 'satellite_array_mount':
      rect(ctx,'#cfd8db')
      mountingBox(ctx,c.frame,.035,.1,.93,.8)
      break
    case 'satellite_imager_bulkhead':
      foil(ctx,c.primary)
      ellipse(ctx,'#b7b9aa',.5,.5,.32,.462)
      ellipse(ctx,c.frame,.5,.5,.284,.417)
      line(ctx,c.accent,.026,[[.04,.81],[.22,.81]])
      line(ctx,c.accent,.026,[[.78,.81],[.96,.81]])
      break
    case 'satellite_deck':
      rect(ctx,c.roof)
      rect(ctx,c.frame,.028,.035,.944,.09)
      rect(ctx,c.accent,.052,.067,.23,.035)
      mountingBox(ctx,c.frame,7/50,25/42,8/50,8/42)
      rect(ctx,'#98a8a9',.53,.52,.335,.273)
      for(let x=.554;x<.85;x+=.041) rect(ctx,c.frame,x,.568,.014,.17)
      text(ctx,'EO 03',c.frame,.54,.31,.169,.64)
      break
    case 'satellite_service_face':
      foil(ctx,c.primary)
      rect(ctx,c.frame,.18,.19,.64,.66)
      rect(ctx,c.roof,.22,.24,.56,.56)
      rect(ctx,c.accent,.24,.27,.152,.054)
      for(let x=.27;x<.75;x+=.074) rect(ctx,'#748a92',x,.45,.028,.15)
      break
    case 'satellite_bus_floor':
      rect(ctx,c.roof)
      break
    case 'satellite_bus_bottom':
      rect(ctx,c.roof)
      mountingBox(ctx,c.frame,.38,1/3,.24,1/3)
      break
    case 'satellite_optical_mount':
      rect(ctx,c.roof)
      rect(ctx,c.window,0,.23,1,.34)
      break
    case 'satellite_optical_barrel':
      rect(ctx,'#778f9b')
      for(const x of [.21,.5,.79]) line(ctx,'#d4dcdd65',.016,[[x,0],[x,1]])
      break
    case 'satellite_optical_rim':
      rect(ctx,'#425c69')
      rect(ctx,c.accent,0,.11,1,.085)
      break
    case 'satellite_optics':
      lens(ctx,c)
      break
    case 'satellite_dish':
    case 'satellite_dish_center':
      reflector(ctx,slot.endsWith('_center'),c)
      break
    case 'satellite_strut':
      rect(ctx,'#a7b9c0')
      break
    case 'satellite_plinth':
      rect(ctx,c.frame)
      break
    case 'satellite_plinth_top':
      rect(ctx,'#415763')
      ellipse(ctx,'#66888d8c',.5,.5,.4,.26)
      ellipse(ctx,c.frame,.5,.5,.374,.234)
      mountingBox(ctx,c.accent,13/32,23/60,6/32,14/60)
      text(ctx,'EARTH OBSERVATION',c.roof,.5,.84,.064)
      break
  }
}

function scope(slot: string, ctx: Canvas, c: Colors) {
  switch(slot) {
    case 'scope_tube':
    case 'scope_shoulder':
      rect(ctx,c.primary)
      if(slot==='scope_tube') {
        rect(ctx,c.accent,0,.16,1,.08)
        rect(ctx,'#82919760',0,.70,1,.009)
        for(const y of [.317,.355,.393]) rect(ctx,'#69818a9d',.30,y,.40,.011)
      }
      break
    case 'scope_foil':
      foil(ctx,'#b77b3e')
      rect(ctx,c.frame,0,.83,1,.17)
      break
    case 'scope_shroud':
      rect(ctx,'#647c92')
      rect(ctx,c.accent,0,.20,1,.041)
      rect(ctx,'#708895',0,.76,1,.07)
      for (const x of [.23,.5,.77]) line(ctx,'#b2c3ca42',.010,[[x,.25],[x,.72]])
      break
    case 'scope_lip':
      rect(ctx,'#bac6ce')
      rect(ctx,'#bf7650',0,.57,1,.11)
      break
    case 'scope_interior':
      rect(ctx,'#192437')
      for(let x=.12;x<.95;x+=.134) rect(ctx,'#526177',x,0,.019,1)
      rect(ctx,'#69878b',0,.03,1,.035)
      break
    case 'scope_mirror':
      lens(ctx,c)
      ellipse(ctx,'#5c6694',.51,.49,.181)
      ellipse(ctx,'#b5c7dc6f',.443,.391,.089,.042)
      break
    case 'scope_cells':
      cells(ctx,c,3,4)
      break
    case 'scope_array_neck':
    case 'scope_tracker':
    case 'scope_yoke':
      rect(ctx,'#c5d1d6')
      break
    case 'scope_yoke_mount':
      rect(ctx,'#c5d1d6')
      mountingBox(ctx,c.frame,.05,.08,.9,.84)
      break
    case 'scope_tracker_face':
      rect(ctx,c.roof)
      ellipse(ctx,c.frame,.5,.5,.387,.3)
      ellipse(ctx,'#28465e',.5,.5,.292,.234)
      ellipse(ctx,'#8daec3',.455,.435,.092,.069)
      break
    case 'scope_aft_floor':
      rect(ctx,c.roof)
      break
    case 'scope_tube_end':
      rect(ctx,c.roof)
      mountingBox(ctx,c.frame,.294,.294,.412,.412)
      break
    case 'scope_plinth':
      rect(ctx,c.frame)
      break
    case 'scope_plinth_top':
      rect(ctx,'#455a6b')
      mountingBox(ctx,c.secondary,29/72,22/58,14/72,14/58)
      text(ctx,'ORBITAL OPTICS',c.roof,.5,.83,.071)
      break
  }
}

function landerGlazing(ctx: Canvas, c: Colors, corner: boolean) {
  rect(ctx,c.roof)
  const windows: Point[][] = corner
    ? [[[.19,.24],[.70,.28],[.84,.66],[.28,.68]]]
    : [[[.088,.24],[.442,.18],[.458,.72],[.104,.65]],
       [[.558,.18],[.912,.24],[.896,.65],[.542,.72]]]
  for (const outline of windows) {
    polygon(ctx,c.frame,outline)
    const centre = outline.reduce(([x,y],[px,py])=>[x+px/4,y+py/4],[0,0])
    const glass = outline.map(([x,y]): Point => [centre[0]+.84*(x-centre[0]),centre[1]+.85*(y-centre[1])])
    polygon(ctx,c.window,glass)
    const [a,b,d,e] = glass
    polygon(ctx,'#acbcbd66',[a,b,[b[0]*.8+d[0]*.2,b[1]*.8+d[1]*.2],[a[0]*.56+e[0]*.44,a[1]*.56+e[1]*.44]])
  }
  if (!corner) line(ctx,'#9daaab',.016,[[.20,.81],[.8,.81]])
}

function lander(slot: string, ctx: Canvas, c: Colors) {
  if (slot.startsWith('lander_stage_leg_') || slot==='lander_stage_forward') {
    foil(ctx,c.primary)
    const letter=slot==='lander_stage_forward'?'A':slot.slice(-1).toUpperCase()
    const width=7.2/(letter==='B'||letter==='D'?35:38)
    mountingBox(ctx,'#56676a',(1-width)/2,.025,width,.64)
    text(ctx,letter,c.frame,.5,.85,.15,.23)
    if (slot==='lander_stage_forward') {
      mountingBox(ctx,'#5b6668',2/38,1/9,9/38,7/9)
      mountingBox(ctx,'#5b6668',27/38,1/9,9/38,7/9)
    }
    return
  }
  if (slot.startsWith('lander_pad_top_')) {
    rect(ctx,'#d0b88b')
    ellipse(ctx,'#b39a73',.5,.5,.395)
    ellipse(ctx,'#dcc8a2',.5,.5,.35)
    const tag=slot.slice(-1)
    for (const [near,far,width] of [[45.2,50.1,5],[50.8,57.4,7.2]]) {
      const span=(far-near)/17
      const w=width/17
      const from=(near-45)/17, reversed=(62-far)/17
      if(tag==='a'||tag==='c') mountingBox(ctx,c.frame,tag==='a'?from:reversed,(1-w)/2,span,w)
      else mountingBox(ctx,c.frame,(1-w)/2,tag==='b'?reversed:from,w,span)
    }
    text(ctx,tag.toUpperCase(),c.frame,.77,.18,.101,.19)
    return
  }
  switch(slot) {
    case 'lander_stage_foil':
    case 'lander_stage_skirt':
    case 'lander_stage_shoulder':
      foil(ctx,c.primary)
      if(slot==='lander_stage_foil') panelFasteners(ctx,c)
      break
    case 'lander_stage_top':
      foil(ctx,c.primary)
      mountingBox(ctx,'#5e6a68',11/48,11/50,27/48,28/50)
      break
    case 'lander_stage_bottom':
      foil(ctx,c.primary)
      ellipse(ctx,c.frame,.5,.5,7.5/46)
      for (const y of [0,40.3/46]) mountingBox(ctx,'#56676a',20.5/46,y,5/46,5.3/46)
      for (const x of [0,40.3/46]) mountingBox(ctx,'#56676a',x,20.5/46,5.3/46,5/46)
      break
    case 'lander_bay_foil':
      foil(ctx,c.secondary)
      break
    case 'lander_bay_graphite':
      rect(ctx,'#6b777a')
      line(ctx,'#bac5c67c',.02,[[.16,.74],[.86,.74]])
      break
    case 'lander_bay_connector':
      rect(ctx,c.secondary)
      for (const x of [.25,.50,.75]) {
        ellipse(ctx,c.frame,x,.52,.111)
        ellipse(ctx,'#8c999b',x,.52,.063)
      }
      break
    case 'lander_bay_controls':
      rect(ctx,c.frame)
      rect(ctx,'#929e9e',.15,.22,.69,.48)
      for (const x of [.24,.37,.50,.63,.76]) rect(ctx,'#48575c',x,.33,.045,.26)
      break
    case 'lander_cabin_base':
      rect(ctx,'#bac6c7')
      break
    case 'lander_cabin_wall':
      rect(ctx,c.roof)
      rect(ctx,'#a9b4b3',0,.76,1,.046)
      for (const x of [.16,.84]) ellipse(ctx,'#637275',x,.5,.022)
      break
    case 'lander_cabin_shoulder':
    case 'lander_cabin_crown':
      rect(ctx,c.roof)
      line(ctx,'#7b8d903f',.009,[[.22,.65],[.79,.65]])
      break
    case 'lander_cabin_windshield':
    case 'lander_cabin_corner_window':
      landerGlazing(ctx,c,slot==='lander_cabin_corner_window')
      break
    case 'lander_cabin_roof':
      rect(ctx,c.roof)
      mountingBox(ctx,c.frame,9/23,12/22,8/23,8/22)
      break
    case 'lander_cabin_bottom':
    case 'lander_viewport_case':
      rect(ctx,c.roof)
      break
    case 'lander_viewport':
      rect(ctx,c.frame)
      for(const x of [.08,.53]) {
        polygon(ctx,'#526c78',[[x,.24],[x+.37,.21],[x+.37,.74],[x,.77]])
        polygon(ctx,c.window,[[x+.036,.279],[x+.332,.257],[x+.332,.694],[x+.036,.724]])
        polygon(ctx,'#99bec168',[[x+.04,.285],[x+.32,.26],[x+.23,.371],[x+.05,.462]])
      }
      break
    case 'lander_leg_side':
      rect(ctx,'#c4ced0')
      for (const x of [.28,.72]) rect(ctx,'#9babae',x,0,.035,1)
      break
    case 'lander_leg_edge':
      rect(ctx,'#c4ced0')
      rect(ctx,'#aab9bc',.42,0,.14,1)
      break
    case 'lander_brace_shell':
      rect(ctx,'#8c9ca0')
      break
    case 'lander_leg_joint':
      rect(ctx,c.roof)
      mountingBox(ctx,c.frame,.08,.11,.84,.78)
      break
    case 'lander_pad_bevel':
      rect(ctx,'#b9a079')
      rect(ctx,'#6b7673',0,.57,1,.085)
      break
    case 'lander_pad_bottom':
      rect(ctx,'#554238')
      break
    case 'lander_bell_shell':
    case 'lander_bell_mount':
      rect(ctx,'#66787f')
      rect(ctx,'#8d5b41',0,.676,1,.19)
      break
    case 'lander_bell_inside':
      rect(ctx,'#3c3635')
      line(ctx,'#a2795c',.029,[[.36,0],[.36,1]])
      break
    case 'lander_bell_lip':
      rect(ctx,'#778486')
      break
    case 'lander_bell_opening':
      rect(ctx,'#262626')
      ellipse(ctx,'#655247',.5,.5,.24)
      break
    case 'lander_mast':
      rect(ctx,'#aabdbb')
      break
    case 'lander_dish':
    case 'lander_dish_center':
      reflector(ctx,slot.endsWith('_center'),c)
      break
  }
}

export const SPACE_EXPLORER_ARTWORK: Record<string, Artwork> = {
  'earth-observation-satellite-consist': {
    colors: { primary:'#bc823e',secondary:'#e8ca86',accent:'#5bbab6',roof:'#e6eaea',window:'#1e487e',frame:'#263d48' }, paint: satellite,
  },
  'orbital-space-telescope-consist': {
    colors: { primary:'#d6e1e3',secondary:'#d9c5a4',accent:'#bc583f',roof:'#e6ecea',window:'#2b4375',frame:'#273b4b' }, paint: scope,
  },
  'lunar-lander-consist': {
    colors: { primary:'#c6ae83',secondary:'#dfd0b0',accent:'#8e7b61',roof:'#e8edeb',window:'#2a4a59',frame:'#344247' }, paint: lander,
  },
}
