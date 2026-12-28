import { URBAN_DISTRICT_BUILDINGS } from '../core/schema/models/buildings/urbanDistrict'
import { DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'
import { ellipse, line, mountingBox, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'

function stones(ctx: CanvasRenderingContext2D) {
  rect(ctx,'#e0ddd7')
  for (let row=0;row<16;row++) {
    rect(ctx,'#bcbab8',0,row/16,1,.002)
    for(let col=0;col<13;col++) rect(ctx,'#bcbab8',(col+(row%2)*.5)/13,row/16,.002,1/16)
  }
}

function bays(ctx: CanvasRenderingContext2D, c: Colors, rows: number, cols: number, body: string) {
  rect(ctx,body)
  for (let k=0;k<rows;k++) {
    const y=.046+k*.91/rows
    for (let j=0;j<cols;j++) {
      const x=.055+j*.89/cols,w=.81/cols
      rect(ctx,c.frame,x,y,w,.67/rows)
      rect(ctx,(j+k*2)%5 === 0 ? '#7a88a4' : c.window,x+.055*w,y+.055/rows,.89*w,.55/rows)
      rect(ctx,'#adb9cc',x+.10*w,y+.077/rows,.78*w,.052/rows)
    }
    rect(ctx,c.roof,.039,y+.74/rows,.922,.038/rows)
  }
}

function slats(ctx: CanvasRenderingContext2D, base: string, seam: string) {
  rect(ctx,base)
  for (let i=1;i<18;i++) rect(ctx,seam,i/18,0,.0038,1)
}

const paint: Painter = (slot,ctx,c) => {
  switch(slot) {
    case 'urban-exchange-plan':
      stones(ctx)
      mountingBox(ctx,c.frame,6/122,32/128,110/122,76/128)
      for (const x of [.24,.37,.63,.76]) rect(ctx,'#91809a',x,.097,.041,.086)
      break
    case 'urban-homes-plan':
      stones(ctx)
      rect(ctx,'#e9e3db',.343,.087,.403,.45)
      for (const x of [.441,.619]) {
        rect(ctx,'#b8aa9d',x-.065,.234,.13,.19)
        for(const y of [.26,.314,.363]) ellipse(ctx,'#929b8b',x,y,.043,.03)
      }
      mountingBox(ctx,c.frame,10/124,35/128,33/124,80/128)
      mountingBox(ctx,c.frame,55/124,77/128,59/124,37/128)
      break
    case 'urban-works-plan':
      stones(ctx)
      rect(ctx,'#7e8290',.051,.043,.891,.34)
      for(const x of [.09,.29,.49,.69]) {
        rect(ctx,'#e6dad1',x,.082,.008,.236)
        rect(ctx,'#c89266',x+.019,.279,.12,.018)
      }
      mountingBox(ctx,c.frame,12/130,52/132,106/130,67/132)
      break
    case 'urban-wheel-plan':
      stones(ctx)
      for (const [rx,ink,width] of [[.249,'#a899a9',.006],[.214,'#b9afba',.003]] as const) {
        ctx.strokeStyle=ink; ctx.lineWidth=width
        ctx.beginPath(); ctx.ellipse(.5,.531,rx,rx,0,0,Math.PI*2); ctx.stroke()
      }
      for (let n=0;n<12;n++) {
        const a=n*Math.PI/6
        line(ctx,'#9e8ba0',.006,[[.5+.218*Math.cos(a),.531+.218*Math.sin(a)],[.5+.23*Math.cos(a),.531+.23*Math.sin(a)]])
      }
      rect(ctx,'#c6bdc3',.393,.132,.427,.010)
      rect(ctx,'#c6bdc3',.393,.206,.427,.010)
      for(const x of [.438,.547,.656,.765]) line(ctx,'#a38599',.005,[[x,.18],[x+.019,.17],[x,.16]])
      ctx.strokeStyle='#9c9398'
      ctx.lineWidth=.003
      for(const y of [32,84]) ctx.strokeRect(24/122,y/120,74/122,4/120)
      break
    case 'urban-stage-plan':
      stones(ctx)
      rect(ctx,'#b9a9ac',.20,.09,.60,.27)
      rect(ctx,'#d8c2b8',.219,.105,.562,.24)
      for(const x of [.29,.42,.55,.68]) rect(ctx,'#bcaaa8',x,.112,.005,.224)
      ctx.strokeStyle='#856e7e'
      ctx.lineWidth=.005
      ctx.beginPath();ctx.ellipse(.5,.465,.17,.064,0,0,2*Math.PI);ctx.stroke()
      break
    case 'urban-walk-pavers':
      stones(ctx)
      for(const x of [.15,.835]) rect(ctx,'#a38998',x,0,.016,1)
      break
    case 'urban-steps':
      slats(ctx,'#c3b1b1','#a08b95')
      rect(ctx,'#e4ccc0',0,.07,1,.065)
      break
    case 'urban-lobby':
      rect(ctx,'#c7c3c0')
      rect(ctx,'#394359',.045,.335,.91,.62)
      for(const x of [.052,.21,.365,.521,.676,.831]) {
        rect(ctx,'#596c89',x,.385,.116,.504)
        rect(ctx,'#aebbd1',x,.414,.116,.032)
      }
      surfaceLabel(ctx,'云桥交易中心',{ color:'#4e4052',x:.5,y:.225,height:.13,width:.78,aspect:4.2 })
      break
    case 'urban-tower': bays(ctx,c,16,5,'#75839d'); break
    case 'urban-copper': bays(ctx,c,9,4,'#a97973'); break
    case 'urban-crown': slats(ctx,'#a2a9bd','#75839d'); break
    case 'urban-apartment':
      bays(ctx,c,5,5,'#c5b4a6')
      for(const x of [.16,.39,.62,.85]) rect(ctx,'#a78979',x,.05,.019,.88)
      break
    case 'urban-row':
      bays(ctx,c,2,4,'#d7c4b4')
      rect(ctx,'#715b66',.33,.728,.13,.272)
      rect(ctx,'#774f4c',.66,.728,.13,.272)
      for(const y of [.21,.616]) rect(ctx,'#a99283',.035,y,.93,.016)
      break
    case 'urban-porch':
      rect(ctx,'#c89d8b')
      rect(ctx,'#384962',.116,.318,.768,.622)
      rect(ctx,'#899cb7',.134,.352,.46,.56)
      for(const x of [.35,.62]) rect(ctx,'#ddd3c7',x,.346,.021,.58)
      break
    case 'urban-works-window':
      rect(ctx,'#bec4d0')
      for(const x of [.082,.397,.712]) {
        rect(ctx,'#536686',x,.544,.198,.241)
        for(const u of [.044,.096,.151]) rect(ctx,'#a5b3cc',x+u,.555,.012,.219)
      }
      rect(ctx,'#716579',0,.844,1,.156)
      break
    case 'urban-loading':
      rect(ctx,'#a84741')
      for(let y=.09;y<1;y+=.081) rect(ctx,'#ce8277',0,y,1,.008)
      for(const x of [.042,.355,.668]) {
        rect(ctx,'#443d4c',x,.35,.253,.60)
        for(let y=.39;y<.94;y+=.062) rect(ctx,'#858b9c',x+.022,y,.209,.012)
      }
      surfaceLabel(ctx,'RIVET WORKS',{color:'#f6e6da',x:.5,y:.241,height:.145,width:.73,aspect:4})
      break
    case 'urban-siding': slats(ctx,'#8290ab','#676e85'); break
    case 'urban-roof': slats(ctx,'#bec3d1','#8d96ab'); break
    case 'urban-metal': slats(ctx,'#9da9be','#687994'); break
    case 'urban-skylight':
      slats(ctx,'#4f6789','#9dafcc'); rect(ctx,'#d0d6e3',0,.09,1,.04); break
    case 'urban-tile': slats(ctx,'#a96961','#824d52'); break
    case 'urban-rack': slats(ctx,'#998078','#68585e'); break
    case 'urban-timber': slats(ctx,'#ad8b73','#866d63'); break
    case 'urban-wheel-rim':
      rect(ctx,'#e0d7df')
      for(const [r,ink,w] of [[.482,'#5c5571',.016],[.436,'#917989',.010]] as const) {
        ctx.strokeStyle=ink;ctx.lineWidth=w
        ctx.beginPath();ctx.arc(.5,.5,r,0,Math.PI*2);ctx.stroke()
      }
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4
        line(ctx,'#b0a0af',.006,[[.5+.087*Math.cos(a),.5+.087*Math.sin(a)],[.5+.419*Math.cos(a),.5+.419*Math.sin(a)]])
        ellipse(ctx,'#bb8e83',.5+.474*Math.cos(a),.5+.474*Math.sin(a),.011,.011)
      }
      ellipse(ctx,'#575069',.5,.5,.079,.079)
      ellipse(ctx,'#b7a8b5',.5,.5,.058,.058)
      ellipse(ctx,'#62566b',.5,.5,.035,.035)
      for(let i=0;i<6;i++) {
        const a=i*Math.PI/3
        ellipse(ctx,'#e3cebe',.5+.053*Math.cos(a),.5+.053*Math.sin(a),.0045,.0045)
      }
      break
    case 'urban-wheel-frame':
      rect(ctx,'#555b76')
      line(ctx,'#8490a4',.010,[[.047,.987],[.423,.093],[.577,.093],[.953,.987]])
      line(ctx,'#9097ad',.010,[[.31,.482],[.69,.482]])
      ellipse(ctx,'#b0a3b0',.5,.066,.078,.047)
      ellipse(ctx,'#49465d',.5,.066,.061,.032)
      for(const x of [.442,.558]) ellipse(ctx,'#e4c9ac',x,.066,.008,.008)
      break
    case 'urban-cab-rose':
    case 'urban-cab-indigo':
    case 'urban-cab-rose-side':
    case 'urban-cab-indigo-side': {
      const body=slot.includes('rose')?'#a25260':'#566c94'
      const side=slot.endsWith('-side')
      rect(ctx,body)
      rect(ctx,'#e3d7cf',.075,.173,.85,.495)
      rect(ctx,'#41516b',.108,.202,.784,.422)
      rect(ctx,'#60738f',.108,.202,.784,.089)
      for(const x of side?[.5]:[.345,.655]) rect(ctx,'#c4c1ca',x,.203,.027,.417)
      line(ctx,'#dbbec0',.022,[[.15,.73],[.85,.73]])
      rect(ctx,'#503e50',.15,.832,.70,.07)
      if(!side) {
        rect(ctx,'#e3cec2',.454,.756,.092,.062)
      }
      break
    }
    case 'urban-cab-roof':
      rect(ctx,'#e7e1dc')
      for(const x of [.12,.87]) rect(ctx,'#b6a7b1',x,.115,.012,.77)
      rect(ctx,'#a6a4b6',.395,.415,.21,.17)
      break
    case 'urban-wheel-metal':
      rect(ctx,'#656782')
      rect(ctx,'#9293aa',0,.079,1,.15)
      break
    case 'urban-queue-rail':
      rect(ctx,'#7d6577')
      rect(ctx,'#b38d8e',0,.041,1,.112)
      break
    case 'urban-wheel-tickets':
      rect(ctx,'#c7aa9e')
      rect(ctx,'#4a506a',.14,.179,.72,.186)
      surfaceLabel(ctx,'售票',{color:'#f3e5db',x:.5,y:.27,height:.108,width:.65,aspect:22/19})
      rect(ctx,'#4d5972',.18,.405,.64,.367)
      rect(ctx,'#a6a8be',.207,.428,.586,.06)
      rect(ctx,'#604d62',.15,.774,.70,.039)
      break
    case 'urban-beam':
      rect(ctx,'#775971')
      line(ctx,'#c6aab4',.021,[[0,.25],[1,.25]])
      break
    default:
      rect(ctx,c.primary)
  }
}

export const URBAN_DISTRICT_ARTWORK = Object.fromEntries(
  URBAN_DISTRICT_BUILDINGS.map(({id})=>[`${id}-consist`,{colors:DISTRICT_INFRASTRUCTURE,paint}])
)
