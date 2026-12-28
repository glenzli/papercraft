import assert from 'node:assert/strict'
import { Triangle, Vector3 } from 'three'
import { CONSIST_REGISTRY, buildTrainConsistCars } from '../src/core/models/consistManager'
import { RAIL_COUPLER_GAP_MM, RAIL_COUPLER_ID } from '../src/core/schema/accessories/couplerAccessories'
import { JET_LAYOUT } from '../src/core/schema/models/transport/jetAirliner'
import { BUS_WHEEL_RELIEF, busWheelLayout } from '../src/core/schema/models/transport/busWheelReliefs'
import { D51_DRIVER_AXLES, D51_DRIVER_RAISE } from '../src/core/schema/models/pro/d51DriverReliefs'
import { trainBogieSlots } from '../src/core/schema/models/pro/detailedTrainBogies'
import { DISTRICT_RAIL_DISPLAY } from '../src/core/schema/models/transport/expanded/cityVehicles'
import { SUSPENDED_MONORAIL } from '../src/core/schema/models/transport/expanded/suspendedMonorail'
import { CITY_RAIL, CITY_TRACK, CURVE_FRAMES, curveFrame, railPoint, straightEnds, type TrackFrame } from '../src/core/schema/models/transport/expanded/cityRail'
import { DISTRICT_DECK, DISTRICT_STREET } from '../src/core/schema/models/buildings/cityDistrictKit'
import { HK_TRAM_AXLES } from '../src/core/schema/models/consistHKTram'
import { packConsistToA4Pages } from '../src/core/unfoldEngine'
import type { SchemaFace } from '../src/core/schema/papercraftSchema'
import type { PaperSurface } from '../src/core/paper/types'
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`)
const v=(p:number[])=>new Vector3(...p as [number,number,number])
const model=(id:string)=>{const c=CONSIST_REGISTRY.find(c=>c.id===id)!,schema=c.carDefinitions.head.schema,paper=buildTrainConsistCars(c)[0].modelData.paperModel!;return {schema,paper,part:(id:string)=>schema.parts.find(p=>p.id===id)!,surface:(id:string)=>paper.surfaces.find(s=>s.id===id)!}}
function onSurface(p:Vector3,s:PaperSurface) {
  return s.triangles.some(t=>{const tri=new Triangle(...t.vertices.map(p=>new Vector3(p.x,p.y,p.z)) as [Vector3,Vector3,Vector3]);return tri.closestPointToPoint(p,new Vector3()).distanceTo(p)<1e-5})
}
let pads=0
function contact(face:SchemaFace,target:PaperSurface) {
  const points=face.vertices3D.map(v),centre=points.reduce((a,p)=>a.add(p),new Vector3()).divideScalar(points.length)
  for(const p of [centre,...points,...points.map((p,i)=>p.clone().lerp(points[(i+1)%points.length],.5))])assert.ok(onSurface(p,target),`${face.id} misses ${target.id} at ${p.toArray()}`)
  pads++
}
const archedCars=[
  {id:'compact-hatchback-consist',bodyId:'hatchback-body',frameId:'hatchback-frame',sill:13,pad:7},
  {id:'utility-pickup-consist',bodyId:'pickup-chassis',frameId:'pickup-frame',sill:13,pad:7},
  {id:'city-box-truck-consist',bodyId:'truck-frame',frameId:'truck-underframe',sill:14,pad:8},
  {id:'pop-top-camper-consist',bodyId:'camper-body',frameId:'camper-frame',sill:14,pad:8},
]
for(const {id,bodyId,frameId,sill,pad} of archedCars) {
  const m=model(id),body=m.part(bodyId),frame=m.part(frameId)
  const profile=body.faces[0].vertices3D.map(([,y,z])=>[z,y]),inside=(z:number,y:number)=>{let yes=false;for(let i=0,j=profile.length-1;i<profile.length;j=i++){const a=profile[i],b=profile[j];if((a[1]>y)!==(b[1]>y)&&z<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
  const wheels=m.schema.parts.filter(p=>p.id.startsWith('wheel-'));assert.equal(wheels.length,4)
  for(const wheel of wheels) {
    const cap=wheel.faces.find(f=>f.id==='inner')!,ring=cap.vertices3D
    near(Math.min(...ring.map(p=>p[1])),0);near(Math.max(...ring.map(p=>p[1])),20)
    assert.ok(m.surface(wheel.id).edges.every(e=>e.faces.length===2),'Wheel is a closed physical cylinder')
    assert.ok(ring.length>=12&&Math.max(...ring.map(p=>p[1]))>sill,`${wheel.id}: the tyre extends into the side opening`)
    const rolledFaces=new Set(m.surface(wheel.id).triangles.filter(t=>t.rollGroup).map(t=>t.id))
    const wheelNets=m.paper.parts.filter(part=>part.sourcePartId===wheel.id&&part.kind==='surface')
    const belt=wheelNets.filter(part=>part.faces.some(face=>rolledFaces.has(face.id)))
    assert.equal(belt.length,1,`${wheel.id}: one continuous tread to roll`)
    assert.ok(belt[0].faces.flatMap(face=>face.creases).every(c=>c.type==='cut'||c.seamId),`${wheel.id}: no score between tread facets`)
    for(let i=0;i<ring.length;i++)for(let t=0;t<=20;t++){const p=v(ring[i]).lerp(v(ring[(i+1)%ring.length]),t/20);assert.ok(!inside(p.z,p.y),`${wheel.id}: tyre enters body at ${p.toArray()}`)}
    const mount=m.schema.parts.filter(part=>part.id===frame.id||part.id.startsWith(`${frame.id}-`))
      .flatMap(part=>part.faces).find(f=>f.slotName===`wheel_mount_${wheel.id.slice(6)}`)!
    assert.ok(mount);near(Math.max(...mount.vertices3D.map(p=>p[1]))-Math.min(...mount.vertices3D.map(p=>p[1])),pad)
    contact(mount,m.surface(wheel.id))
  }
  assert.ok(frame.faces.flatMap(f=>f.vertices3D).every(p=>p[1]>=6),'Underframe has real ground clearance')
  assert.ok(body.faces.flatMap(f=>f.vertices3D).every(p=>p[1]>=sill),'Body is supported above ground')
  if(id==='utility-pickup-consist') {
    const deck=body.faces.find(face=>face.slotName==='pickup_deck')!
    assert.ok(deck.vertices3D.every(p=>p[1]===27))
    contact(m.part('pickup-cab').faces.find(face=>face.slotName==='bottom')!,m.surface('pickup-chassis'))
    for(const rail of ['left','right','tail']) {
      const foot=m.part(`pickup-bed-${rail}`).faces.find(face=>face.slotName==='pickup_deck')!
      contact(foot,m.surface('pickup-chassis'))
    }
  }
}

const shuttle=model('district-shuttle-minibus-consist')
const shuttleBody=shuttle.surface('district-bus-shell')
const shuttleSill=Math.min(...shuttleBody.vertices.map(p=>p.y))
const shuttleWheels=shuttle.schema.parts.filter(part=>part.id.startsWith('district-shuttle-wheel-'))
assert.equal(shuttleWheels.length,4)
for(const wheel of shuttleWheels) {
  const rim=wheel.faces.find(face=>face.id==='wheel')!
  const xyz=rim.vertices3D
  assert.ok(Math.max(...xyz.map(p=>p[1]))-shuttleSill>=3,'Shuttle tyres rise into the side-panel arch')
  assert.ok(xyz.every(p=>Math.abs(p[0])>8),'Shuttle tyre faces are outboard of the shell')
  near(Math.min(...xyz.map(p=>p[1])),0)
  contact(wheel.faces.find(face=>face.id==='mount')!,shuttleBody)
}

const districtRailcar = model('district-commuter-railcar-consist')
const railcarShell = districtRailcar.surface('district-train-shell')
const railcarBogies = districtRailcar.schema.parts.filter(part=>part.id.startsWith('district-train-wheel-'))
assert.equal(railcarBogies.length,2)
for (const part of railcarBogies) {
  const glue = part.faces.find(face=>face.id==='mount')!
  contact(glue,railcarShell)
  const sides = part.faces.filter(face=>face.id==='left'||face.id==='right')
  assert.equal(sides.length,2)
  for (const face of sides) {
    const contactPoints = face.vertices3D.filter(([,y])=>Math.abs(y)<1e-6)
    assert.equal(contactPoints.length,2,`${part.id}: two rounded wheel contacts per side`)
    assert.ok(contactPoints.every(([x])=>Math.abs(Math.abs(x)-4.5)<1e-6),`${part.id}: wheels align with 9 mm printed gauge`)
  }
  const nets = districtRailcar.paper.parts.filter(net=>net.kind==='surface'&&net.sourcePartId===part.id)
  assert.equal(nets.length,1,`${part.id}: one bridge and two wheels faces can be cut together`)
  const folds = nets[0].faces.flatMap(face=>face.creases).filter(crease=>crease.type==='mountain'||crease.type==='valley')
  assert.equal(new Set(folds.map(fold=>fold.edgeId)).size,2,`${part.id}: fold only at the two bridge hinges`)
}

const displayId='district-commuter-railcar-display-consist'
const displayRailcar=model(displayId)
const displayBase=displayRailcar.surface(DISTRICT_RAIL_DISPLAY.trackId)
const displayShell=displayRailcar.surface('district-train-shell')
const {deckHeight,railHeight,railCenters,headWidth,guideClearance,guideDepth}=DISTRICT_RAIL_DISPLAY
const railTop=deckHeight+railHeight
const railGap=railCenters-headWidth
const shellLengths=displayShell.vertices.map(vertex=>vertex.z)
near(Math.max(...shellLengths)-Math.min(...shellLengths),179.2)
near(displayRailcar.schema.dimensions.length,DISTRICT_RAIL_DISPLAY.length)
const rails=[1,2].map(n=>displayRailcar.part(`district-display-rail-${n}`))
for (const rail of rails) {
  for (const foot of rail.faces.filter(face=>face.slotName==='district-rail-foot')) contact(foot,displayBase)
  const head=rail.faces.find(face=>face.slotName==='district-rail-head')!
  near(Math.max(...head.vertices3D.map(([x])=>x))-Math.min(...head.vertices3D.map(([x])=>x)),headWidth)
  assert.ok(head.vertices3D.every(([,y])=>Math.abs(y-railTop)<1e-5),'Rail heads rise above the sleeper bed')
}
for (const n of [1,2]) {
  const part=displayRailcar.part(`district-train-wheel-${n}`)
  contact(part.faces.find(face=>face.id==='mount')!,displayShell)
  const treads=part.faces.flatMap(face=>face.vertices3D)
    .filter(([,y])=>Math.abs(y-railTop)<1e-6)
  assert.equal(treads.length,4)
  for (const point of treads) {
    near(Math.abs(point[0]),railCenters/2)
    const rail=displayRailcar.surface(rails[point[0]<0 ? 0 : 1].id)
    for (const dx of [-guideClearance,0,guideClearance]) {
      assert.ok(onSurface(v([point[0]+dx,point[1],point[2]]),rail),`${part.id}: the wheel stays on its rail through the available lateral play`)
    }
  }
  const guide=displayRailcar.part(`district-rail-guide-${n}`)
  contact(guide.faces.find(face=>face.id==='mount')!,displayRailcar.surface(part.id))
  const guidePoints=guide.faces.flatMap(face=>face.vertices3D)
  near(Math.max(...guidePoints.map(([x])=>Math.abs(x))),railGap/2-guideClearance)
  const bottom=Math.min(...guidePoints.map(([,y])=>y))
  near(bottom,railTop-guideDepth)
  assert.ok(bottom-deckHeight>=1,'Locating cheeks enter the rail gap and clear the sleepers')
}
const displayPages=packConsistToA4Pages(buildTrainConsistCars(CONSIST_REGISTRY.find(c=>c.id===displayId)!,0))
assert.equal(displayPages.length,1,'The car, bogies and display track must fit one A4 cutting sheet')
assert.equal(displayPages[0].placements.length,8,'Both rails and both guides unfold as individual continuous strips')

const modularStraight = model(`${CITY_TRACK.straightId}-consist`)
const modularCurve = model(`${CITY_TRACK.curveId}-consist`)
const modularRiser = model(`${CITY_TRACK.pierId}-consist`)
const stationDistrict = model('city-elevated-station-district-consist')
const viaductDistrict = model('city-rail-viaduct-district-consist')
const hkTram = model('hk-tram-consist')
const lift = CITY_RAIL.deckHeight-CITY_RAIL.bedHeight
near(modularRiser.schema.dimensions.height,lift)

function checkSlots(layout: ReturnType<typeof model>, count: number) {
  const slits = layout.paper.parts.flatMap(part=>part.faces.flatMap(face=>face.creases
    .filter(mark=>mark.type==='cut' && !mark.edgeId)))
  assert.equal(slits.length,count,layout.schema.id+' has printable end slits')
  for (const {p1,p2} of slits) near(Math.hypot(p1.x-p2.x,p1.y-p2.y),CITY_RAIL.slitWidth)
}
checkSlots(modularStraight,2)
checkSlots(modularCurve,2)
checkSlots(displayRailcar,2)
checkSlots(stationDistrict,4)
checkSlots(viaductDistrict,4)

for (const [layout,id] of [[stationDistrict,'city-station-deck'],[viaductDistrict,'city-viaduct-deck']] as const) {
  for (const [index,x] of DISTRICT_DECK.centers.entries()) {
    const deckEnds=straightEnds(DISTRICT_DECK.length,x)
    for (const end of deckEnds) for (const side of [-1,1]) {
      const [px,y,z]=railPoint(end,side*CITY_RAIL.centers/2,CITY_RAIL.deckHeight+CITY_RAIL.railHeight)
      const lane=layout.surface(`city-district-line-${index+1}-rail-${side<0?1:2}`)
      assert.ok(onSurface(v([px,y,z]),lane),'Station and viaduct crowns reach the exact same end profile')
      assert.ok(onSurface(v([px-x,y-lift,z-end.z+Math.sign(end.z)*CITY_RAIL.straightLength/2]),
        modularStraight.surface(`city-rail-straight-rail-${side<0?1:2}`)),'A raised single lane matches either elevated lane')
    }
    const top=layout.part(id).faces.find(face=>face.id==='top')!
    for (const direction of [-1,1]) {
      const z=direction*(DISTRICT_DECK.length/2-CITY_RAIL.keyInset)
      assert.ok(top.cuts3D?.some(([a,b])=>Math.abs(a[2]-z)<1e-5 && Math.abs((a[0]+b[0])/2-x)<1e-5))
    }
  }
}
const key=modularStraight.part('city-rail-straight-key')
const keyTop=key.faces.find(face=>face.id==='top')!.vertices3D
near(Math.max(...keyTop.map(([x])=>x))-Math.min(...keyTop.map(([x])=>x)),CITY_RAIL.keyWidth)
near(Math.max(...keyTop.map(([, ,z])=>z))-Math.min(...keyTop.map(([, ,z])=>z)),2*CITY_RAIL.keyInset)
assert.ok(CITY_RAIL.keyWidth<CITY_RAIL.slitWidth && CITY_RAIL.keyDepth<CITY_RAIL.bedHeight)

function placedRail(surface: PaperSurface, frame: TrackFrame): PaperSurface {
  return {...surface,triangles:surface.triangles.map(triangle=>({...triangle,vertices:triangle.vertices.map(({x,y,z})=>{
    const [a,b,c]=railPoint(frame,x,y,z)
    return {x:a,y:b,z:c}
  }) as typeof triangle.vertices}))}
}
const curveRails = modularCurve.paper.surfaces.filter(s=>s.id.startsWith('city-rail-curve-rail-'))
const straightRails = modularStraight.paper.surfaces.filter(s=>s.id.startsWith('city-rail-straight-rail-'))
const assembledRails=[...curveRails,...[-1,1].flatMap(direction=>{
  const end = direction<0 ? CURVE_FRAMES[0] : CURVE_FRAMES.at(-1)!
  const [x,,z]=railPoint(end,0,0,direction*CITY_RAIL.straightLength/2)
  return straightRails.map(s=>placedRail(s,{x,z,angle:end.angle}))
})]
function pathPoint(s: number): [number,number] {
  const angle=Math.max(-CITY_RAIL.curveAngle/2,Math.min(CITY_RAIL.curveAngle/2,s/CITY_RAIL.curveRadius))
  const [x,,z]=railPoint(curveFrame(angle),0,0,s-angle*CITY_RAIL.curveRadius)
  return [x,z]
}
function checkCurveFit(train: ReturnType<typeof model>, wheelSlot: string, guideId: string, treadHeight: number, pivotHalf: number) {
  const wheels=train.schema.parts.flatMap(part=>part.faces.filter(f=>f.slotName===wheelSlot).flatMap(f=>f.vertices3D))
    .filter(([,y])=>Math.abs(y-treadHeight)<1e-5)
  assert.ok(wheels.length>=4)
  const guideFaces=train.schema.parts.filter(part=>part.id.startsWith(guideId)).flatMap(part=>part.faces)
  assert.ok(guideFaces.length)
  const probes=guideFaces.flatMap(face=>face.vertices3D.flatMap((a,i)=>{
    const b=face.vertices3D[(i+1)%face.vertices3D.length]
    return Array.from({length:21},(_,n)=>v(a).lerp(v(b),n/20)).filter(point=>point.y < treadHeight-1e-5)
  }))
  for (const position of [-150,-112,-91,-71,-45,-18,0,18,45,71,91,112,150]) {
    const [ax,az]=pathPoint(position-pivotHalf),[bx,bz]=pathPoint(position+pivotHalf)
    const frame={x:(ax+bx)/2,z:(az+bz)/2,angle:Math.atan2(bx-ax,bz-az)}
    for (const [x,,z] of wheels) {
      const point=v(railPoint(frame,x,railTop,z))
      assert.ok(assembledRails.some(rail=>onSurface(point,rail)),`${train.schema.id}: tread misses the rail at ${position} mm`)
    }
    for (const probe of probes) {
      const point=v(railPoint(frame,probe.x,railTop,probe.z))
      assert.ok(!assembledRails.some(rail=>onSurface(point,rail)),`${train.schema.id}: guide reaches a rail head at ${position} mm`)
    }
  }
}
checkCurveFit(displayRailcar,'district-train-wheel-side','district-rail-guide-',railTop,34*DISTRICT_RAIL_DISPLAY.factor)
checkCurveFit(hkTram,HK_TRAM_AXLES.wheelSlot,'hk-tram-rail-guide',-HK_TRAM_AXLES.drop,16)
contact(hkTram.part('hk-tram-axle-frame').faces[0],hkTram.surface('hk-tram-main-body'))
contact(hkTram.part('hk-tram-rail-guide').faces[1],hkTram.surface('hk-tram-axle-frame'))

const roadDistrict=model('city-bus-stop-district-consist')
const footbridgeDistrict=model('city-footbridge-district-consist')
const asphalt=Math.max(...roadDistrict.surface('city-road-tile').vertices.map(point=>point.y))
const streetY=Math.max(...roadDistrict.surface('city-stop-curb-east').vertices.map(point=>point.y))
near(asphalt,railTop)
near(streetY,8)
near(roadDistrict.schema.dimensions.width,108.8)
for (const side of ['L1','L2']) assert.ok(footbridgeDistrict.surface(`city-lift-${side}`).vertices.every(p=>Math.abs(p.x)>108.8/2))
for (const [id,pad] of [['district-corner-bookshop-district-consist','district-shop-plot'],['district-pocket-park-district-consist','district-plaza-tile']]) {
  near(Math.max(...model(id).surface(pad).vertices.map(point=>point.y)),streetY)
}

const inset=model(`${DISTRICT_STREET.id}-consist`)
checkSlots(inset,2)
near(DISTRICT_STREET.asphalt,railTop)
near(inset.schema.dimensions.width,roadDistrict.schema.dimensions.width)
for (const id of ['inset-left-lane','inset-right-lane','inset-median']) {
  near(Math.max(...inset.surface(id).vertices.map(point=>point.y)),railTop)
}
const insetRails=[inset.surface('inset-street-rail-1'),inset.surface('inset-street-rail-2')]
const hkWheels=hkTram.schema.parts.flatMap(part=>part.faces.filter(face=>face.slotName===HK_TRAM_AXLES.wheelSlot)
  .flatMap(face=>face.vertices3D)).filter(([,y])=>Math.abs(y+HK_TRAM_AXLES.drop)<1e-5)
assert.equal(hkWheels.length,4)
for (const [x,,z] of hkWheels) assert.ok(onSurface(v([DISTRICT_STREET.tramX+x,railTop,z]),insetRails[x<0?0:1]))
for (const [train,id,tread] of [[displayRailcar,'district-rail-guide-',railTop],[hkTram,'hk-tram-rail-guide',-HK_TRAM_AXLES.drop]] as const) {
  for (const part of train.schema.parts.filter(part=>part.id.startsWith(id))) {
    for (const [x,y] of part.faces.flatMap(face=>face.vertices3D).filter(([,y])=>y<tread)) {
      const gutter=Math.abs(x)
      assert.ok(gutter>DISTRICT_STREET.medianHalfWidth && gutter<railGap/2,'Locating cheeks fit the inset flangeways')
      assert.ok(railTop+(y-tread)>deckHeight,'Guides clear the street foundation')
    }
  }
}
const transition=inset.part('city-inset-transition-key')
const tabs=transition.faces.flatMap(face=>face.vertices3D)
const edge=-DISTRICT_STREET.length/2
for (const [side,entry] of [[-1,deckHeight],[1,railTop]] as const) {
  const lip=tabs.filter(([, ,z])=>Math.abs(z-edge-side*CITY_RAIL.keyInset)<1e-5)
  near(Math.max(...lip.map(([,y])=>y)),entry)
  near(Math.min(...lip.map(([,y])=>y)),entry-CITY_RAIL.keyDepth)
}

const suspended=SUSPENDED_MONORAIL
const suspendedId=`${suspended.id}-consist`
const monorail=model(suspendedId)
const beam=monorail.surface(suspended.beamId)
const beamPart=monorail.part(suspended.beamId)
const ledges=beamPart.faces.filter(face=>face.slotName==='lanwan-beam-ledge')
assert.equal(ledges.length,2)
const slotHalfWidth=Math.min(...ledges.flatMap(face=>face.vertices3D.map(([x])=>Math.abs(x))))
near(slotHalfWidth,2.9)
const opening=beamPart.faces.flatMap(face=>face.vertices3D.map(([, ,z])=>Math.abs(z)))
assert.ok(opening.every(z=>z===suspended.beamLength/2),'The track is open at both ends along its full section')
for (const [index,center] of suspended.hangerCenters.entries()) {
  const hanger=monorail.part(`lanwan-hanger-${index+1}`)
  const mount=hanger.faces.find(face=>face.slotName==='lanwan-hanger-pad')!
  contact(mount,monorail.surface('lanwan-cabin'))
  const neck=hanger.faces.filter(face=>face.slotName==='lanwan-hanger')
  const neckHalfWidth=Math.max(...neck.flatMap(face=>face.vertices3D.map(([x])=>Math.abs(x))))
  near(slotHalfWidth-neckHalfWidth,1.5)
  const points=hanger.faces.flatMap(face=>face.vertices3D)
  const shoeHalfWidth=Math.max(...points.map(([x])=>Math.abs(x)))
  near(shoeHalfWidth-slotHalfWidth,3.6)
  assert.ok(shoeHalfWidth+1.5<suspended.beamHalfWidth,'Shoes clear the walls throughout the slot play')
  for (const side of [-1,1]) for (const z of [center-suspended.shoeLength/2,center,center+suspended.shoeLength/2]) {
    const x=side*(slotHalfWidth+shoeHalfWidth)/2
    assert.ok(onSurface(v([x,suspended.beamBottom,z]),beam),'Both shoes sit on the continuous ledge')
    assert.ok(onSurface(v([x,suspended.beamBottom,z]),monorail.surface(hanger.id)),'The hanger has a real bearing face')
  }
}
for (const [index,z] of suspended.pierCenters.entries()) {
  const n=index+1
  const pillar=monorail.part(`lanwan-pillar-${n}`)
  const arm=monorail.surface(`lanwan-arm-${n}`)
  contact(pillar.faces.find(face=>face.id==='bottom')!,monorail.surface(`lanwan-foot-${n}`))
  contact(pillar.faces.find(face=>face.id==='top')!,arm)
  for (const x of [-suspended.beamHalfWidth,0,suspended.beamHalfWidth]) {
    const p=v([x,suspended.beamTop,z])
    assert.ok(onSurface(p,beam) && onSurface(p,arm),'Each cantilever supports the full beam width')
  }
}
for (const [index,z] of suspended.collarCenters.entries()) {
  const collar=monorail.surface(`lanwan-collar-${index+1}`)
  const x=Math.max(...collar.vertices.map(vertex=>Math.abs(vertex.x)))
  near(x-suspended.beamHalfWidth,suspended.collarLap)
  for (const side of [-1,0,1]) {
    const p=v([side*suspended.beamHalfWidth,suspended.beamTop,z])
    assert.ok(onSurface(p,beam) && onSurface(p,collar),'The sizing collar spans and squares both beam walls')
  }
}
const suspendedPages=packConsistToA4Pages(buildTrainConsistCars(CONSIST_REGISTRY.find(c=>c.id===suspendedId)!,0))
assert.equal(suspendedPages.length,2,'The monorail, beam and two pylons fit two cutting sheets')

function crossSection(surface: PaperSurface, z: number) {
  const points = surface.vertices.filter(vertex => Math.abs(vertex.z - z) < 1e-5)
  assert.ok(points.length >= 4, `${surface.id}: missing section at ${z} mm`)
  return {
    width: Math.max(...points.map(point => point.x)) - Math.min(...points.map(point => point.x)),
    upper: Math.max(...points.map(point => point.y)),
    lower: Math.min(...points.map(point => point.y)),
  }
}
for(const id of ['travel-propeller-plane-consist','twin-float-seaplane-consist']) {
  const m=model(id),hub=m.part('plane-hub'),blade=m.part('plane-propeller').faces[0],all=blade.vertices3D
  assert.ok(m.schema.dimensions.width>1.1*m.schema.dimensions.length,'Propeller aircraft wings extend beyond the fuselage length')
  assert.ok(Math.max(...all.map(p=>p[0]))-Math.min(...all.map(p=>p[0]))>43,'Long blades have real span')
  assert.ok(Math.min(...all.map(p=>p[1]))>8,'Propeller clears ground and floats')
  const fuselage=m.surface('plane-fuselage')
  contact(hub.faces.find(f=>f.id==='rear')!,fuselage)
  contact(hub.faces.find(f=>f.id==='tip')!,m.surface('plane-propeller'))
  contact(m.part('plane-spinner').faces.find(f=>f.id==='rear')!,m.surface('plane-propeller'))
  const brow=crossSection(fuselage,43),sill=crossSection(fuselage,59),cowling=crossSection(fuselage,80)
  assert.ok(brow.upper>sill.upper && sill.upper>cowling.upper && brow.width>sill.width && sill.width>cowling.width,'Cabin blends downward into a narrowing cowling')
  const tail=crossSection(fuselage,-74),tailBase=crossSection(fuselage,-60)
  assert.ok(tail.width<tailBase.width && tailBase.width<brow.width,'The rear body progressively tapers')
  const tailMount=m.part('plane-left-tail').faces.find(f=>f.id==='mount')!
  assert.ok(Math.min(...tailMount.vertices3D.map(([, , z])=>z)) <= -59,'The tailplane is mounted near the rear of the tapered body')
  for(const id of ['plane-left-wing','plane-right-wing','plane-left-tail','plane-right-tail','plane-fin']) {
    contact(m.part(id).faces.find(f=>f.id==='mount')!,m.surface('plane-fuselage'))
  }
  near(all[0][2]-80,6)
}
const jet=model('twin-engine-airliner-consist')
const jetNose=crossSection(jet.surface('jet-fuselage'),JET_LAYOUT.noseTip)
const jetShoulder=crossSection(jet.surface('jet-fuselage'),JET_LAYOUT.barrel.front)
assert.ok(jet.schema.dimensions.length>8.9*jetShoulder.width,'The slim jet barrel gives a recognizably narrow-body proportion')
assert.ok(JET_LAYOUT.barrel.front-JET_LAYOUT.barrel.rear>.68*jet.schema.dimensions.length,'The straight cabin occupies most of the silhouette')
assert.ok(jetNose.width>8&&jetNose.width<jetShoulder.width*.45,'Jet has a small blunt cap rather than a pointed cone')
assert.ok(jetNose.upper<jetShoulder.upper&&jetNose.lower>jetShoulder.lower,'Jet nose profile falls above a rising lower contour')
const jetCap=jet.part('jet-fuselage').faces.find(face=>face.id==='nose-cap')!
assert.equal(jetCap.vertices3D.length,6)
assert.ok(jetCap.vertices3D.every((point,i)=>v(point).distanceTo(v(jetCap.vertices3D[(i+1)%6]))>=5),'Jet cap seams remain long enough to join')
for(const side of ['left','right']) {
  contact(jet.part(`jet-${side}-wing`).faces.find(f=>f.id==='mount')!,jet.surface('jet-fuselage'))
  contact(jet.part(`jet-${side}-tailplane`).faces.find(f=>f.id==='mount')!,jet.surface('jet-fuselage'))
  const pylon=jet.part(`jet-${side}-pylon`)
  contact(pylon.faces.find(f=>f.id==='bottom')!,jet.surface(`jet-${side}-engine`))
  contact(pylon.faces.find(f=>f.id==='top')!,jet.surface(`jet-${side}-wing`))
  assert.ok(jet.surface(`jet-${side}-engine`).vertices.every(p=>p.y>=7-1e-5),'Engine has ground clearance')
  assert.ok(jet.surface(`jet-${side}-engine`).edges.every(e=>e.faces.length===2),'Engine pod is closed')
}
contact(jet.part('jet-fin').faces.find(f=>f.id==='mount')!,jet.surface('jet-fuselage'))
contact(jet.part('jet-stand-post').faces.find(f=>f.id==='top')!,jet.surface('jet-fuselage'))
contact(jet.part('jet-stand-post').faces.find(f=>f.id==='bottom')!,jet.surface('jet-stand-base'))
const heli=model('rescue-helicopter-consist')
const heliNose=crossSection(heli.surface('heli-cabin'),45)
const heliCab=crossSection(heli.surface('heli-cabin'),22)
assert.ok(heliNose.width<.5*heliCab.width&&heliNose.upper<heliCab.upper&&heliNose.lower>heliCab.lower,'The cabin rounds inward and rises at the chin')
contact(heli.part('heli-boom').faces.find(f=>f.id==='root')!,heli.surface('heli-cabin'))
contact(heli.part('heli-mast').faces.find(f=>f.id==='bottom')!,heli.surface('heli-cabin'))
contact(heli.part('heli-mast').faces.find(f=>f.id==='top')!,heli.surface('heli-main-hub'))
contact(heli.part('heli-main-hub').faces.find(f=>f.id==='top')!,heli.surface('heli-main-rotor'))
contact(heli.part('heli-tail-hub').faces.find(f=>f.id==='root')!,heli.surface('heli-boom'))
contact(heli.part('heli-fin').faces.find(f=>f.id==='mount')!,heli.surface('heli-boom'))
assert.ok(heli.surface('heli-tail-rotor').triangles.every(t=>t.normal.x<0),'Tail rotor artwork faces outwards')
assert.ok(heli.surface('heli-main-rotor').vertices.every(p=>p.y>58),'Main rotor clears tail fin')
for(const sign of [-1,1])for(const z of [-18,18]){
  const leg=heli.part(`heli-leg-${sign}-${z}`);contact(leg.faces.find(f=>f.id==='top')!,heli.surface('heli-cabin'));contact(leg.faces.find(f=>f.id==='bottom')!,heli.surface(`heli-crossbar-${z}`))
  const bar=heli.surface(`heli-crossbar-${z}`)
  for(const x of [sign*20-3,sign*20+3])for(const dz of [-3,3])assert.ok(onSurface(new Vector3(x,6,z+dz),bar),'Full skid-width contact under crossbar')
}
const float=model('twin-float-seaplane-consist')
for(const side of ['left','right'])for(const end of ['front','rear']){
  const s=float.part(`float-${side}-strut-${end}`);contact(s.faces.find(f=>f.id==='top')!,float.surface('plane-fuselage'));contact(s.faces.find(f=>f.id==='bottom')!,float.surface(`float-${side}`))
}
// Reported dimensions include accessories, and no part sinks below its support plane.
for(const id of ['compact-hatchback-consist','utility-pickup-consist','travel-propeller-plane-consist','twin-engine-airliner-consist','rescue-helicopter-consist','twin-float-seaplane-consist']) {
  const m=model(id),vertices=m.paper.surfaces.flatMap(s=>s.vertices)
  near(Math.max(...vertices.map(v=>v.z))-Math.min(...vertices.map(v=>v.z)),m.schema.dimensions.length)
  near(Math.max(...vertices.map(v=>v.x))-Math.min(...vertices.map(v=>v.x)),m.schema.dimensions.width)
  near(Math.max(...vertices.map(v=>v.y))-Math.min(...vertices.map(v=>v.y)),m.schema.dimensions.height)
  assert.ok(vertices.every(p=>p.y>=-1e-5),'No support penetrates the ground')
}
console.log(`PASS physical transport: ${pads} sampled attachment pads, closed wheels/pods, arch clearance, support planes, rotor direction, propeller span and full accessory dimensions`)

let busWheelPanels = 0
for (const id of ['city-bus-consist', 'articulated-bus-consist', 'double-decker-bus-consist']) {
  const consist = CONSIST_REGISTRY.find(m => m.id === id)!
  for (const car of buildTrainConsistCars(consist)) {
    const layout = busWheelLayout(id, car.carType === 'tail')!
    const { surfaces, parts } = car.modelData.paperModel!
    const wheels = car.schema.parts.filter(part => part.id.startsWith('bus-relief-'))
    assert.equal(wheels.length, layout.axles.length * 2, id)
    for (const { z, label } of layout.axles) {
      for (const side of ['l', 'r']) {
        const wheel = wheels.find(part => part.id === `bus-relief-${label.toLowerCase()}${side}`)!
        const rim = wheel.faces.find(face => face.id === 'wheel')!.vertices3D
        contact(wheel.faces.find(face => face.id === 'mount')!, surfaces[0])
        const sign = side === 'l' ? -1 : 1
        for (const [x] of rim) near(x, sign * (layout.halfWidth + BUS_WHEEL_RELIEF))
        near(Math.min(...rim.map(p => p[1])), -4.5)
        near(rim.find(p => p[1] === Math.min(...rim.map(v => v[1])))![2], z)
        const face = surfaces.find(surface => surface.id === wheel.id)!
        assert.ok(face.triangles.filter(t => t.sourceFaceId === 'wheel').every(t => t.normal.x * sign > .999))
        const net = parts.filter(part => part.sourcePartId === wheel.id)
        assert.equal(net.length, 1, wheel.id)
        assert.equal(net[0].faces.flatMap(f => f.creases).filter(c => c.type !== 'cut').length, 2, wheel.id)
        busWheelPanels++
      }
    }
  }
}

const d51 = model('d51-consist')
for (const side of ['left', 'right']) {
  const id = `d51-drivers-${side}`
  const panel = d51.part(id)
  contact(panel.faces.find(face => face.id === 'mount')!, d51.paper.surfaces[0])
  const wheels = panel.faces.find(face => face.id === 'drivers')!.vertices3D
  const sign = side === 'left' ? -1 : 1
  for (const [x] of wheels) near(x, sign * (19 + D51_DRIVER_RAISE))
  near(Math.min(...wheels.map(p => p[1])), 0)
  assert.deepEqual(wheels.filter(([, y]) => Math.abs(y) < 1e-5).map(([, , z]) => Math.round(z)).sort((a, b) => a - b), D51_DRIVER_AXLES)
  const net = d51.paper.parts.filter(part => part.sourcePartId === id)
  assert.equal(net.length, 1, id)
  assert.equal(net[0].faces.flatMap(f => f.creases).filter(c => c.type !== 'cut').length, 2, id)
  assert.deepEqual(d51.paper.diagnostics.filter(d => d.partId === id && d.severity !== 'info'), [])
}
console.log(`PASS wheel reliefs: ${busWheelPanels} bus panels and both D51 driver panels fit the body and unfold with two scores`)

let detailedBogiePanels = 0
const detailedTrains = [
  ['cr400-master-consist', 'cr400'], ['romancecar-gse-master-consist', 'gse'],
  ['haruka-281-pro-consist', 'haruka'], ['rapit-50000-pro-consist', 'rapit'],
] as const
for (const [id, style] of detailedTrains) {
  const consist = CONSIST_REGISTRY.find(m => m.id === id)!
  const slots = trainBogieSlots(style)
  let treadY: number | undefined
  for (const car of buildTrainConsistCars(consist)) {
    const { surfaces, parts } = car.modelData.paperModel!
    for (const side of ['left', 'right']) for (const end of ['rear', 'front']) {
      const wheelId = `${style}-bogie-${side}-${end}`
      const panel = car.schema.parts.find(part => part.id === wheelId)!
      const wheel = panel.faces.find(face => face.slotName === slots.face)!
      contact(panel.faces.find(face => face.slotName === slots.mount)!, surfaces[0])
      const floor = Math.min(...wheel.vertices3D.map(([, y]) => y))
      treadY ??= floor
      near(floor, treadY)
      assert.equal(wheel.vertices3D.filter(([, y]) => Math.abs(y - floor) < 1e-5).length, 2, wheelId)
      const sign = side === 'left' ? -1 : 1
      const surface = surfaces.find(surface => surface.id === wheelId)!
      assert.ok(surface.triangles.filter(t => t.textureSlot === slots.face).every(t => t.normal.x * sign > .95), wheelId)
      const nets = parts.filter(part => part.sourcePartId === wheelId)
      assert.equal(nets.length, 1, wheelId)
      assert.equal(nets[0].faces.flatMap(f => f.creases).filter(c => c.type !== 'cut').length, 1, wheelId)
      detailedBogiePanels++
    }
  }
}
console.log(`PASS detailed-train bogies: ${detailedBogiePanels} panels make full flange contact and unfold with one score`)

const railCategories = new Set(['commuter', 'shinkansen', 'steam'])
const checkedMounts = new Set<string>()
let roofMounts = 0
let underfloorMounts = 0
let railLinks = 0
for (const consist of CONSIST_REGISTRY) {
  if ((!railCategories.has(consist.category) && consist.id !== 'city-bus-consist') || consist.id===displayId || consist.id===suspendedId) continue
  const defaultCount = consist.assembly?.defaultMiddleCarCount ?? 1
  const max = consist.carDefinitions.middle ? consist.assembly?.maxMiddleCars ?? 5 : 0
  for (const count of new Set([0, defaultCount, max])) {
    const cars = buildTrainConsistCars(consist, count)
    for (const [index, car] of cars.entries()) {
      const [body, ...accessories] = car.modelData.paperModel!.surfaces
      const floor = Math.min(...body.vertices.map(vertex=>vertex.y))
      for (const accessory of accessories) {
        if (accessory.id === RAIL_COUPLER_ID || checkedMounts.has(accessory.id)) continue
        checkedMounts.add(accessory.id)
        const underfloor = accessory.vertices.every(vertex=>vertex.y <= floor + 1e-6)
        const flanges = accessory.triangles.filter(t => t.sourceFaceId === 'mount')
        const contactFaces = flanges.length ? flanges : accessory.triangles.filter(t => underfloor ? t.normal.y > .99 : t.normal.y < -.99)
        const samples = contactFaces.flatMap(t => {
          const vertices = t.vertices.map(p => new Vector3(p.x, p.y, p.z))
          const center = vertices.reduce((sum, point) => sum.add(point), new Vector3()).divideScalar(3)
          return [...vertices, center]
        })
        if (!samples.length) {
          const lowest = Math.min(...accessory.vertices.map(vertex => vertex.y))
          for (const edge of accessory.edges.filter(edge => edge.faces.length === 1)) {
            const vertices = edge.vertexIds.map(i => accessory.vertices[i])
            if (vertices.every(p => Math.abs(p.y - lowest) < 1e-5)) {
              const [a, b] = vertices.map(p => new Vector3(p.x, p.y, p.z))
              samples.push(a, b, a.clone().lerp(b, .5))
            }
          }
        }
        assert.ok(samples.length >= 3, `${accessory.id}: accessory needs a supporting edge or face`)
        assert.ok(samples.every(p => onSurface(p, body)), `${accessory.id}: attachment must lie on the shell`)
        if (accessory.id === 'tram-pantograph' || accessory.id === 'hk-tram-trolley-pole') {
          assert.equal(flanges.length, 2)
          assert.equal(accessory.edges.filter(edge => Math.abs(edge.foldAngle) > 1e-5).length, 1)
        }
        if (underfloor) underfloorMounts++
        else roofMounts++
      }

      const next = cars[index + 1]
      const links = accessories.filter(surface => surface.id === RAIL_COUPLER_ID)
      assert.equal(links.length, next ? 1 : 0, `${consist.id}/${count}: one physical link per joint`)
      if (!next) continue
      const direction = next.rotationY === Math.PI ? -1 : 1
      const nextFloor = next.modelData.paperModel!.surfaces[0]
      const rear = Math.min(...body.vertices.filter(p => p.y === 0).map(p => p.z))
      const front = Math.max(...nextFloor.vertices.filter(p => p.y === 0).map(p => p.z * direction))
      const offset = (next.spacingOffsetZ - car.spacingOffsetZ) / .01
      near(rear - (front + offset), RAIL_COUPLER_GAP_MM)
      assert.ok(links[0].edges.filter(e => e.faces.length === 1).length >= 4)
      assert.ok(links[0].vertices.every(p => p.y === 0))
      for (const x of [-5, 0, 5]) {
        for (const depth of [0, 5, 10]) {
          const onLead = new Vector3(x, 0, rear + depth)
          const onNext = new Vector3(x, 0, offset + front - depth)
          assert.ok(onSurface(onLead, links[0]) && onSurface(onLead, body), `${consist.id}: full leading pad`)
          assert.ok(onSurface(onNext, links[0]), `${consist.id}: full trailing pad`)
          assert.ok(onSurface(new Vector3(x * direction, 0, (onNext.z - offset) * direction), nextFloor))
        }
      }
      railLinks++
    }
  }
}
console.log(`PASS train attachments: ${roofMounts} roof mounts, ${underfloorMounts} underfloor mounts and ${railLinks} fitted links across min/default/max consists`)
