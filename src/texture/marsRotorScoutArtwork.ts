import { ellipse, line, mark, mountingBox, rect, type Colors, type Painter } from './objectPaint'

const strutHalfWidth = 3.3
const strutWidth = 2 * strutHalfWidth
const cameraFootprint = Array.from({ length: 6 }, (_, index): [number, number] => {
  const angle = index * Math.PI / 3
  return [.5 + 7.4 * Math.cos(angle) / 32, .5 + 7.4 * Math.sin(angle) / 15]
})

function stencil(ctx: CanvasRenderingContext2D, value: string, color: string, x: number, y: number, pt: number) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(.01,.01)
  ctx.font = `700 ${pt}px system-ui, sans-serif`
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.fillText(value,0,0)
  ctx.restore()
}

function bearingGuide(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, rx: number, ry: number) {
  ctx.save()
  ctx.setLineDash([.022,.016])
  ctx.strokeStyle = color
  ctx.lineWidth = .012
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  ctx.stroke()
  ctx.restore()
}

function cells(ctx: CanvasRenderingContext2D, c: Colors) {
  rect(ctx,c.frame)
  rect(ctx,'#acb9b5',.09,.11,.82,.78)
  rect(ctx,'#162d47',.107,.124,.786,.752)
  for (let col=0;col<5;col++) for (let row=0;row<3;row++) {
    const x=.118+col*.155, y=.142+row*.246
    rect(ctx,(row+col)%3===0 ? '#315e95' : c.window,x,y,.145,.214)
    for (const offset of [.037,.075,.112]) rect(ctx,'#c1d4da86',x+offset,y,.0018,.214)
    rect(ctx,'#9dbad574',x+.006,y+.02,.131,.009)
    rect(ctx,'#10243acc',x+.008,y+.195,.129,.011)
  }
  for (const x of [.055,.945]) for (const y of [.31,.69]) ellipse(ctx,c.accent,x,y,.011,.025)
}

const scout: Painter = (slot,ctx,c) => {
  switch(slot) {
    case 'mars-scout-solar':
      cells(ctx,c)
      break
    case 'mars-scout-blade':
      rect(ctx,c.frame)
      rect(ctx,'#657383',0,.25,1,.024)
      rect(ctx,'#566171',0,.68,1,.015)
      for (const x of [0,.947]) {
        rect(ctx,'#e7dcd0',x,0,.053,1)
        rect(ctx,c.accent,x+.018,0,.015,1)
      }
      bearingGuide(ctx,'#9eb6bd',.5,.5,.036,.38)
      break
    case 'mars-scout-side':
      rect(ctx,c.primary)
      rect(ctx,'#efdeb9',0,.07,1,.047)
      rect(ctx,c.frame,.11,.25,.77,.50)
      rect(ctx,c.roof,.124,.29,.741,.41)
      for (const x of [.158,.197,.236,.275,.314,.353]) rect(ctx,c.frame,x,.366,.017,.241)
      rect(ctx,c.accent,.432,.365,.37,.095)
      stencil(ctx,'AER-06',c.frame,.648,.587,12)
      for (const x of [.06,.94]) for (const y of [.16,.845]) ellipse(ctx,'#635b49',x,y,.013,.027)
      break
    case 'mars-scout-camera-panel':
      rect(ctx,c.roof)
      rect(ctx,c.frame,0,.13,1,.74)
      mark(ctx,'#d8ded7',cameraFootprint)
      for (const x of [.23,.77]) {
        ellipse(ctx,'#b7b5a9',x,.5,.049,.113)
        ellipse(ctx,'#172f44',x,.5,.035,.085)
        ellipse(ctx,'#9fd2d4',x-.01,.48,.011,.027)
      }
      break
    case 'mars-scout-lens':
      rect(ctx,c.frame)
      // The hexagonal cap covers 2r horizontally and √3r vertically.
      ctx.save()
      ctx.translate(.5,.5)
      ctx.scale(Math.cos(Math.PI / 6),1)
      ctx.translate(-.5,-.5)
      ellipse(ctx,'#b8c3c2',.5,.5,.43)
      ellipse(ctx,'#182a3c',.5,.5,.375)
      ellipse(ctx,'#325a78',.5,.5,.268)
      ellipse(ctx,'#27425d',.56,.56,.172)
      ellipse(ctx,'#96d3cc',.397,.393,.061)
      ellipse(ctx,'#dfe9da',.37,.359,.024)
      ctx.restore()
      break
    case 'mars-scout-keel':
      rect(ctx,c.frame)
      rect(ctx,'#66737a',.445,.025,.11,.95)
      for (const x of [-13,13]) for (const z of [-11,11]) {
        mountingBox(ctx,'#f1cda5',(x+17-strutHalfWidth)/34,(17-z-strutHalfWidth)/32,strutWidth/34,strutWidth/32)
      }
      break
    case 'mars-scout-deck':
      rect(ctx,c.primary)
      bearingGuide(ctx,c.frame,.5,18/32,8/34,8/32)
      rect(ctx,'#be8c57',.13,.85,.74,.04)
      break
    case 'mars-scout-leg':
      rect(ctx,c.roof)
      rect(ctx,'#abb0a8',.18,.17,.23,.64)
      rect(ctx,c.accent,0,.82,1,.068)
      rect(ctx,c.frame,0,.09,1,.11)
      break
    case 'mars-scout-pad': {
      rect(ctx,c.frame)
      ellipse(ctx,'#819298',.5,.5,.32,.34)
      // The pad's artwork maps U along Z and V along X.
      const width = strutWidth / 10
      const height = strutWidth / 16
      mountingBox(ctx,'#d1ccc0',(.5-width/2),(.5-height/2),width,height)
      break
    }
    case 'mars-scout-bearing':
    case 'mars-scout-lens-rim':
      rect(ctx,c.frame)
      rect(ctx,c.accent,0,.43,1,.14)
      break
    case 'mars-scout-mast':
    case 'mars-scout-bearing-face':
      rect(ctx,'#647581')
      rect(ctx,'#adb8ba',.16,0,.15,1)
      break
    case 'mars-scout-aft':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.2,.24,.6,.48)
      for (let x=.23;x<.8;x+=.078) rect(ctx,'#74818b',x,.34,.029,.258)
      break
    case 'mars-scout-metal':
    case 'mars-scout-chamfer':
      rect(ctx,c.primary)
      line(ctx,'#70564369',.011,[[.03,.92],[.97,.92]])
      break
    default:
      rect(ctx,c.roof)
  }
}

export const MARS_ROTOR_SCOUT_ARTWORK = {
  'mars-rotor-scout-consist': {
    colors: { primary:'#d3ad73', secondary:'#efe1bd', accent:'#db8757', roof:'#808a8c', frame:'#263747', window:'#244775' },
    paint: scout,
  },
} satisfies Record<string, { colors: Colors; paint: Painter }>
