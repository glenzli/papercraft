import { ParametricTrainMeshFactory } from '../src/core/unfolder/parametricTrainMesh'
import assert from 'node:assert/strict'
import { BoxGeometry, BufferGeometry, Float32BufferAttribute } from 'three'
import { ThreeMeshUnfolder } from '../src/core/unfolder/ThreeMeshUnfolder'
import { CONSIST_REGISTRY, buildTrainConsistCars } from '../src/core/models/consistManager'
import { PRINT_AREA, packConsistToA4Pages, rotateUnfoldedPart, packPartsToA4 } from '../src/core/unfoldEngine'
import { dist2, isIsometric, overlaps } from '../src/core/paper/geometry'
import { AffineTextureProjector } from '../src/core/unfolder/AffineTextureProjector'
import { buildSurface, type TriangleInput } from '../src/core/paper/topology'
import { compilePaperModel } from '../src/core/schema/compilePaperModel'
import { cr400HeadMasterSchema } from '../src/core/schema/models/consistCR400Master'
import { clipSegment } from '../src/core/paper/interiorMarks'
import { getPrintMarks, partCaptionPolygon, PRINT_SCALE_BOX } from '../src/core/paper/printMarks'
import { drawPageVectors } from '../src/export/pdfExporter'
import { jsPDF } from 'jspdf'
import type { PaperModel, Triple } from '../src/core/paper/types'
import type { Point2D, Point3D, UnfoldedPart } from '../src/core/types'

const near=(a:number,b:number,eps=1e-5)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`)
function floorCutLength(model: PaperModel): number {
  return model.parts.filter(part => part.sourcePartId === model.surfaces[0].id)
    .flatMap(part => part.faces)
    .filter(face => face.textureSlot === 'bottom')
    .flatMap(face => face.creases.filter(crease => crease.type === 'cut' && !crease.edgeId))
    .reduce((length, crease) => length + dist2(crease.p1, crease.p2), 0)
}

function checkSingleCutOutline(part: UnfoldedPart) {
  const pointKey = ({ x, y }: Point2D) => `${Math.round(x * 1e5)},${Math.round(y * 1e5)}`
  const edges = new Map<string, string[]>()
  for (const { p1, p2, type } of getPrintMarks(part).lines) {
    if (type !== 'cut') continue
    const a = pointKey(p1), b = pointKey(p2)
    edges.set(a, [...(edges.get(a) ?? []), b])
    edges.set(b, [...(edges.get(b) ?? []), a])
  }
  assert.ok(edges.size > 2 && [...edges.values()].every(neighbors => neighbors.length === 2), `${part.id}: cut lines must form a closed outline`)
  const outline = new Set([edges.keys().next().value!])
  for (const point of outline) {
    for (const neighbor of edges.get(point)!) outline.add(neighbor)
  }
  assert.equal(outline.size, edges.size, `${part.id}: every cut should be accessible from the outer edge`)
}

function checkModel(model:PaperModel) {
  const triangles=model.surfaces.flatMap(s=>s.triangles)
  const printed=model.parts.filter(p=>p.kind==='surface').flatMap(p=>p.faces)
  assert.deepEqual(printed.map(f=>f.id).sort(),triangles.map(t=>t.id).sort(),'Every physical triangle appears exactly once')
  for(const part of model.parts) {
    const polygons=part.faces.flatMap(f=>[f.polygon2D,...f.glueTabs.map(t=>t.polygon2D!)])
    for(let i=0;i<polygons.length;i++)for(let j=0;j<i;j++)assert.ok(!overlaps(polygons[i],polygons[j]),`${part.id}: paper/tab overlap`)
    for(const face of part.faces) {
      if(!face.vertices3D)continue
      assert.ok(isIsometric(face.vertices3D as Triple<Point3D>,face.polygon2D as Triple<Point2D>),face.id)
      for(const rotated of [face,rotateUnfoldedPart(part,90).faces.find(f=>f.id===face.id)!]) {
        const [a,b,c]=rotated.polygon2D,[u,v,w]=rotated.uvCoords
        const m=AffineTextureProjector.computeAffineMatrix(a,b,c,u,v,w,1024,512)!
        assert.ok(m,`Invertible UV: ${face.id}`)
        rotated.uvCoords.forEach((uv,i)=>{
          near(m.a*uv.x*1024+m.c*(1-uv.y)*512+m.e,rotated.polygon2D[i].x)
          near(m.b*uv.x*1024+m.d*(1-uv.y)*512+m.f,rotated.polygon2D[i].y)
        })
      }
    }
  }
  for(const seam of model.seams) {
    const sides=seam.sides.map(side=>{
      const part=model.parts.find(p=>p.id===side.partId)!,face=part.faces.find(f=>f.id===side.faceId)!
      assert.ok(face)
      near(dist2(face.polygon2D[side.edgeIndex],face.polygon2D[(side.edgeIndex+1)%3]),seam.length)
      return face
    })
    const tabs=sides.flatMap(f=>f.glueTabs.filter(t=>t.seamId===seam.id))
    if(seam.attachment==='tab') {
      assert.equal(tabs.length,1)
      const target=seam.sides.find(s=>s.faceId===tabs[0].targetFaceId)!
      assert.equal(target.partId,tabs[0].targetPartId);assert.equal(target.edgeIndex,tabs[0].targetEdgeIndex)
    } else {assert.equal(tabs.length,0);assert.equal(model.parts.filter(p=>p.id===`${seam.id}/strip`).length,1)}
    assert.ok(sides.some(f=>f.creases.some(c=>c.label===seam.label&&c.seamId===seam.id)))
  }
}

assert.equal(ParametricTrainMeshFactory.createBoxCar().unfold().flatMap(i=>i.faces).filter(f=>f.face3DId>=0).length,12,'Polygon factory shares the same engine')
assert.ok(ParametricTrainMeshFactory.createHarukaHead().unfold().length>0)
const cube=new ThreeMeshUnfolder().loadFromBufferGeometry(new BoxGeometry(20,20,20)).unfold()
assert.equal(cube.flatMap(i=>i.faces).filter(f=>f.face3DId>=0).length,12,'UV seams must not lose box faces')
assert.equal(cube.length,1,'A simple cube remains one piece')
const unindexed=new ThreeMeshUnfolder().loadFromBufferGeometry(new BoxGeometry(20,20,20).toNonIndexed()).unfold()
assert.equal(unindexed.flatMap(i=>i.faces).filter(f=>f.face3DId>=0).length,12)
const disconnected=new BufferGeometry().setAttribute('position',new Float32BufferAttribute([0,0,0,10,0,0,0,10,0,30,0,0,40,0,0,30,10,0],3))
assert.equal(new ThreeMeshUnfolder().loadFromBufferGeometry(disconnected).unfold().length,2)
const t=(id:string,points:number[][]):TriangleInput=>({id,sourceFaceId:id,name:id,textureSlot:'test',vertices:points.map(([x,y,z])=>({x,y,z})) as Triple<Point3D>,uvs:[{x:0,y:0},{x:1,y:0},{x:0,y:1}]})
assert.throws(()=>buildSurface({id:'bad',name:'bad',isAccessory:false,triangles:[t('a',[[0,0,0],[10,0,0],[0,10,0]]),t('b',[[0,0,0],[10,0,0],[0,0,10]]),t('c',[[0,0,0],[10,0,0],[0,-10,0]])]},[]),/non-manifold/)
const tee=buildSurface({id:'tee',name:'tee',isAccessory:false,triangles:[t('long',[[0,0,0],[10,0,0],[0,10,0]]),t('short',[[0,0,0],[5,0,0],[0,-10,0]])],cutEdges:[[{x:0,y:0,z:0},{x:10,y:0,z:0}]]},[])
assert.ok(tee.triangles.length>2,'T junction is subdivided')
assert.equal(tee.edges.filter(e=>e.forceCut).length,2,'Explicit cut survives subdivision')
const clipped=clipSegment({x:-1,y:2},{x:9,y:2},[{x:0,y:0},{x:10,y:0},{x:0,y:10}])!
near(clipped[0].x,0);near(clipped[1].x,8)

let totalTriangles=0,totalParts=0,totalPages=0
for(const consist of CONSIST_REGISTRY) {
  const cars=buildTrainConsistCars(consist,1),pages=packConsistToA4Pages(cars)
  for(const car of cars) {checkModel(car.modelData.paperModel!);totalTriangles+=car.modelData.paperModel!.surfaces.reduce((n,s)=>n+s.triangles.length,0);totalParts+=car.modelData.partsCount}
  const expected=cars.flatMap(c=>c.modelData.generateUnfoldedParts().map(p=>`${c.carIndex}:${p.id}`)).sort()
  assert.deepEqual(pages.flatMap(p=>p.placements.map(p=>`${p.carIndex}:${p.part.id}`)).sort(),expected)
  for(const page of pages) {
    const carIds=new Set(page.placements.map(p=>p.carIndex))
    if(carIds.size>1) {
      assert.equal(page.car,undefined,'Mixed sheets must not use a single-car PDF heading')
      assert.ok(page.pageTitle.includes('Shared parts'))
    }
    const occupied:Point2D[][]=[]
    for(const placement of page.placements) {
      const polys=placement.part.faces.flatMap(f=>[f.polygon2D,...f.glueTabs.map(t=>t.polygon2D!)]).map(p=>p.map(v=>({x:v.x+placement.x,y:v.y+placement.y})))
      for(const poly of polys) {
        for(const v of poly)assert.ok(v.x>=PRINT_AREA.minX-1e-5&&v.x<=PRINT_AREA.maxX+1e-5&&v.y>=PRINT_AREA.minY-1e-5&&v.y<=PRINT_AREA.maxY+1e-5,`${consist.id}: outside A4`)
        assert.ok(occupied.every(other=>!overlaps(poly,other)),`${consist.id}: placement collision`)
      }
      const caption=partCaptionPolygon(placement.part,placement.carIndex).map(p=>({x:p.x+placement.x,y:p.y+placement.y}))
      assert.ok(occupied.every(other=>!overlaps(caption,other)),`${consist.id}: caption collision`)
      occupied.push(...polys,caption)
    }
  }
  if(consist.id==='cr400-master-consist') {
    assert.equal(pages.length,4,'Spare nose panels share sheets across the consist')
    assert.ok(pages.some(p=>new Set(p.placements.filter(p=>!p.part.isAccessory).map(p=>p.carIndex)).size>1),'Construction panels from different cars can share a sheet')
    const paper=cars[0].modelData.paperModel!,body=paper.surfaces[0]
    assert.equal(body.edges.filter(e=>e.faces.length!==2).length,0,'CR400 body is closed')
    const bodyParts=paper.parts.filter(p=>p.sourcePartId===body.id)
    assert.equal(bodyParts.length,6,'Six construction panels without extra backing strips')
    for(const region of cr400HeadMasterSchema.parts[0].unfoldRegions!) {
      const members=body.triangles.filter(t=>t.unfoldRegion?.id===region.id)
      const island=bodyParts.find(p=>p.faces.some(f=>f.id===members[0]?.id))!
      assert.ok(island,region.id)
      assert.deepEqual(island.faces.map(f=>f.id).sort(),members.map(t=>t.id).sort(),`${region.id} stays complete`)
      assert.ok(island.faces.length>=4,'No isolated windshield fragment')
    }
    const left=bodyParts.find(p=>p.faces.some(f=>f.sourceFaceId==='side_left'&&f.id.endsWith('/8')))!
    const right=bodyParts.find(p=>p.faces.some(f=>f.sourceFaceId==='side_right'&&f.id.endsWith('/8')))!
    const pairs=left.faces.flatMap(f=>f.vertices3D!.map((v,i)=>{
      const mirror=right.faces.flatMap(g=>g.vertices3D!.map((w,j)=>({w,p:g.polygon2D[j]}))).find(({w})=>Math.abs(w.x+v.x)<1e-5&&Math.abs(w.y-v.y)<1e-5&&Math.abs(w.z-v.z)<1e-5)!
      assert.ok(mirror,'Both cheeks have corresponding physical corners')
      return [f.polygon2D[i],mirror.p]
    }))
    for(const a of pairs)for(const b of pairs)near(dist2(a[0],b[0]),dist2(a[1],b[1]))
    const noRegions=structuredClone(cr400HeadMasterSchema)
    delete noRegions.parts[0].unfoldRegions
    const original=compilePaperModel(noRegions).surfaces[0]
    assert.deepEqual(body.triangles.map(({unfoldRegion,...t})=>t),original.triangles,'Construction cuts preserve all 3D and UV data')
    const doc=new jsPDF({unit:'mm',format:'a4'})
    drawPageVectors(doc,pages[0]);const output=doc.output()
    assert.ok(output.includes(' m\n')&&output.includes(' l\n'),'PDF contains vector paths')
    const scaleBox = output.match(/([\d.]+) ([\d.]+) ([\d.]+) (-[\d.]+) re\nS/)
    assert.ok(scaleBox, 'The scale box is a PDF vector')
    near(Number(scaleBox[3]) * 25.4 / 72, PRINT_SCALE_BOX.width)
    near(-Number(scaleBox[4]) * 25.4 / 72, PRINT_SCALE_BOX.height)
    const labels = pages[0].placements.flatMap(({part,x,y}) => getPrintMarks(part).labels.map(label => ({
      ...label, x: x + label.point.x, y: y + label.point.y,
    })))
    const rotatedIndex = labels.findIndex(label => Math.abs(label.angle) > 45)
    assert.ok(rotatedIndex >= 0, 'Include a steeply rotated tab number in the PDF regression')
    const textBlocks = output.match(/BT\n[\s\S]*?\nET/g) ?? []
    assert.equal(textBlocks.length, labels.length * 2)
    const matrix = textBlocks[rotatedIndex * 2].match(/^([^\n]+) Tm$/m)
    assert.ok(matrix, 'A rotated number uses a PDF text matrix')
    const [a,b,c,d,tx,ty] = matrix[1].split(' ').map(Number)
    const rotatedLabel = labels[rotatedIndex]
    const pointsPerMm = 72 / 25.4
    doc.setFont('helvetica','bold').setFontSize(rotatedLabel.size * pointsPerMm)
    const halfWidth = doc.getTextWidth(rotatedLabel.text) * pointsPerMm / 2
    const baseline = rotatedLabel.size * pointsPerMm * .35
    near((tx + a * halfWidth + c * baseline) / pointsPerMm, rotatedLabel.x)
    near(doc.internal.pageSize.getHeight() - (ty + b * halfWidth + d * baseline) / pointsPerMm, rotatedLabel.y)
    const reference = new jsPDF({ unit: 'mm', format: 'a4' })
    drawPageVectors(reference, pages[0], true)
    assert.ok(reference.output().includes('(1.1)'), 'Reference PDF contains seam number text')
  }
  if(consist.id==='haruka-281-pro-consist'||consist.id==='rapit-50000-pro-consist') {
    const haruka=consist.id==='haruka-281-pro-consist'
    assert.equal(pages.length,3,'A default professional consist fits on three complete sheets')
    if(!haruka) {
      const nose=cars[0].modelData.paperModel!.surfaces[0].vertices.filter(v=>Math.abs(v.y-17)<1e-5)
      const centre=nose.find(v=>Math.abs(v.x)<1e-5)!,side=nose.find(v=>Math.abs(v.x-13)<1e-5)!
      assert.ok(centre.z-side.z>=5,'Rapi:t nose has a physical central projection')
    }
    for(const car of cars) {
      const paper=car.modelData.paperModel!,body=paper.surfaces[0]
      assert.ok(body.edges.every(e=>e.faces.length===2),'Professional body is physically closed')
      assert.ok(!paper.diagnostics.some(d=>d.severity!=='info'),'No small-join or topology warnings')
      const panels=paper.parts.filter(p=>p.sourcePartId===body.id&&p.kind==='surface')
      for(const region of car.schema.parts[0].unfoldRegions!) {
        const expected=body.triangles.filter(t=>t.unfoldRegion?.id===region.id).map(t=>t.id).sort()
        const panel=panels.find(p=>p.faces.some(f=>expected.includes(f.id)))!
        assert.deepEqual(panel.faces.map(f=>f.id).sort(),expected,`${region.id}: complete construction panel`)
        assert.ok(panel.faces.length>=4,'No isolated triangles in the professional body')
      }
      assert.ok(paper.parts.filter(p=>p.kind==='join-strip').length<=(haruka?0:2),'Bounded, usable joining strips')
      const {length}=car.schema.dimensions,maxZ=car.carType==='middle'?90:94
      const bodyHeight=Math.max(...body.vertices.map(v=>v.y))
      for(const triangle of body.triangles.filter(t=>t.textureSlot.startsWith('side_'))) {
        for(const weights of [[1,0,0],[0,1,0],[0,0,1],[.2,.3,.5]]) {
          const z=triangle.vertices.reduce((s,v,i)=>s+weights[i]*v.z,0)
          const y=triangle.vertices.reduce((s,v,i)=>s+weights[i]*v.y,0)
          near(triangle.uvs.reduce((s,v,i)=>s+weights[i]*v.x,0),(maxZ-z)/length)
          near(triangle.uvs.reduce((s,v,i)=>s+weights[i]*v.y,0),y/bodyHeight)
        }
      }
      // Sloped shoulders participate in the side projection: the high cab windows must not disappear.
      assert.ok(body.triangles.some(t=>t.textureSlot.startsWith('side_')&&t.vertices.some(v=>v.y>30)))
      const roundTrip=compilePaperModel(JSON.parse(JSON.stringify(car.schema)))
      assert.deepEqual(roundTrip.surfaces,paper.surfaces,'Serializable schema preserves physical surfaces and UVs')
      assert.deepEqual(roundTrip.parts,paper.parts,'Serializable construction regions preserve print panels')
    }
  }
  if(consist.id==='romancecar-gse-master-consist') {
    for(const car of [cars[0],cars[cars.length-1]]) {
      const sides=car.modelData.paperModel!.surfaces[0].triangles.filter(t=>t.sourceFaceId==='side_left'||t.sourceFaceId==='side_right')
      for(const triangle of sides) {
        // Every triangle and its interpolated interior must share one affine side projection.
        // This catches sheared windows despite otherwise valid UV-to-net correspondence.
        for(const weights of [[1,0,0],[0,1,0],[0,0,1],[.2,.3,.5]]) {
          const z=triangle.vertices.reduce((s,v,i)=>s+weights[i]*v.z,0)
          const y=triangle.vertices.reduce((s,v,i)=>s+weights[i]*v.y,0)
          near(triangle.uvs.reduce((s,v,i)=>s+weights[i]*v.x,0),(84-z)/164)
          near(triangle.uvs.reduce((s,v,i)=>s+weights[i]*v.y,0),y/46)
        }
      }
    }
  }
  if (consist.id === 'modern-handheld-console-consist') {
    const controls = cars[0].modelData.paperModel!.parts.filter(part => /^handheld-(stick|key)-/.test(part.sourcePartId))
    assert.equal(controls.length, 18, 'Each of the six controls has a base, a cap and a wrap')
    for (const control of controls) {
      assert.equal(control.kind, 'surface', 'No small loose backing strips on the controls')
      checkSingleCutOutline(control)
    }
  }
  totalPages+=pages.length
  console.log(`PASS ${consist.id}: ${cars.reduce((n,c)=>n+c.modelData.partsCount,0)} pieces / ${pages.length} A4 pages`)
}
for (const id of ['cr400-master-consist', 'haruka-281-pro-consist', 'rapit-50000-pro-consist']) {
  const consist = CONSIST_REGISTRY.find(model => model.id === id)!
  for (const car of buildTrainConsistCars(consist, 1)) {
    const original = consist.carDefinitions[car.carType]!.schema
    const rawSlotLength = id === 'cr400-master-consist' || car.carType === 'middle' ? 18 : 9
    near(floorCutLength(compilePaperModel(original)), rawSlotLength)
    near(floorCutLength(car.modelData.paperModel!), 0)
  }
}
const withAdditionalSlits = structuredClone(CONSIST_REGISTRY.find(model => model.id === 'cr400-master-consist')!)
const headFloor = withAdditionalSlits.carDefinitions.head.schema.parts[0].faces.find(face => face.id === 'bottom')!
const middleFloor = withAdditionalSlits.carDefinitions.middle!.schema.parts[0].faces.find(face => face.id === 'bottom')!
headFloor.cuts3D!.push([[-4.5,0,0], [4.5,0,0]])
middleFloor.creases!.push({ type: 'cut', p1: { x: 28.5, y: 148 }, p2: { x: 37.5, y: 148 } })
for (const car of buildTrainConsistCars(withAdditionalSlits, 1)) near(floorCutLength(car.modelData.paperModel!), 9)
const imported = {...withAdditionalSlits, id: 'custom-slotted-train'}
for (const car of buildTrainConsistCars(imported, 1)) near(floorCutLength(car.modelData.paperModel!), 27)
console.log('PASS rail cut marks: built-in links retire only the drawbar slits; raw and custom cuts remain intact')

const schema=structuredClone(CONSIST_REGISTRY.find(c=>c.id==='e235-consist')?.carDefinitions.head.schema || CONSIST_REGISTRY[11].carDefinitions.head.schema)
const invalidRegion=structuredClone(cr400HeadMasterSchema)
invalidRegion.parts[0].unfoldRegions![1].faces[0].triangles=[999]
assert.throws(()=>compilePaperModel(invalidRegion),/unknown unfold triangle/)
invalidRegion.parts[0].unfoldRegions![1].faces[0].triangles=[0]
assert.throws(()=>compilePaperModel(invalidRegion),/overlapping unfold regions/)
const simple=compilePaperModel(schema)
assert.equal(simple.parts.filter(p=>!p.isAccessory).length,1,'Simple train body stays one island')
assert.equal(packPartsToA4(simple.parts).pages.flatMap(p=>p.parts).length,simple.parts.length)

function layoutRectangle(id: string, width: number, height: number, isAccessory = false): UnfoldedPart {
  const polygon2D = [{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }, { x: 0, y: height }]
  return {
    id, name: id, kind: 'surface', isAccessory,
    faces: [{ id, name: id, polygon2D, uvCoords: [], creases: [], glueTabs: [], textureSlot: '' }],
    bounds: { minX: 0, minY: 0, maxX: width, maxY: height, width, height },
  }
}

const mergeable = packPartsToA4([layoutRectangle('body', 174, 138), layoutRectangle('panel', 110, 86, true)])
assert.equal(mergeable.totalPages, 1, 'Moving a centered body can eliminate a singleton without scaling')
assert.deepEqual(mergeable.pages[0].parts.map(part => part.partId), ['body', 'panel'])

const balanced = packPartsToA4([
  layoutRectangle('body', 179, 190), layoutRectangle('overflow', 96, 96, true),
  layoutRectangle('spare one', 22, 16, true), layoutRectangle('spare two', 21, 15, true),
])
assert.deepEqual(balanced.pages.map(page => page.parts.length), [2, 2], 'An unavoidable tail can take a compatible part from its neighbor')
assert.equal(balanced.pages[0].parts[0].partId, 'body')
assert.equal(balanced.pages[1].parts[0].partId, 'overflow')

const fullSheets = packPartsToA4([layoutRectangle('body', 181, 248), layoutRectangle('fitted panel', 178, 245, true)])
assert.deepEqual(fullSheets.pages.map(page => page.parts.length), [1, 1], 'Both large full-size panels need their own sheets')

const markedPart = layoutRectangle('printed face', 40, 20)
const markedFace = markedPart.faces[0]
markedFace.creases.push({ type: 'cut', label: '1.2', p1: { x: 0, y: 20 }, p2: { x: 40, y: 20 } })
for (const [x, width, label] of [[0, 14, '1.3'], [20, 2, '1.4']] as const) {
  const p1 = { x, y: 0 }, p2 = { x: x + width, y: 0 }
  markedFace.glueTabs.push({ id: label, label, p1, p2, edgeIndex: 0, tabWidth: 4, angle: 45, targetPartId: 'target', targetEdgeIndex: 0,
    polygon2D: [p1, { x, y: -4 }, { x: x + width, y: -4 }, p2] })
}
const cleanMarks = getPrintMarks(markedPart)
const referenceMarks = getPrintMarks(markedPart, true, true, true)
assert.deepEqual(cleanMarks.lines, referenceMarks.lines, 'Hiding numbers must not change cut or score paths')
assert.deepEqual(cleanMarks.labels.map(label => label.text), ['1.3'], 'Only hidden labels with room to print are kept')
assert.deepEqual(referenceMarks.labels.map(label => label.text), ['1.3', '1.4', '1.2'], 'The reference still identifies the fine tab and opposite seam')
const joiningStrip = { ...layoutRectangle('strip', 15, 8), kind: 'join-strip' } as const
joiningStrip.faces[0].creases.push({ type: 'mountain', label: '1.5', p1: { x: 0, y: 4 }, p2: { x: 15, y: 4 } })
assert.deepEqual(getPrintMarks(joiningStrip).labels.map(label => label.text), ['1.5'], 'Backside join strips keep usable numbers')

const firstTab=simple.parts.flatMap(p=>p.faces).flatMap(f=>f.glueTabs)[0]
assert.ok(firstTab)
const owningPart=simple.parts.find(p=>p.faces.some(f=>f.glueTabs.includes(firstTab)))!
assert.ok(!getPrintMarks(owningPart).lines.some(l=>l.type==='cut'&&dist2(l.p1,firstTab.p1)<1e-5&&dist2(l.p2,firstTab.p2)<1e-5),'Do not cut the tab base')
const printHeadPaper=buildTrainConsistCars(CONSIST_REGISTRY.find(model=>model.id==='desktop-3d-printer-consist')!)[0].modelData.paperModel!
const headPart=printHeadPaper.parts.find(part=>part.id==='printer-printhead:island:1')!
const headTab=headPart.faces.flatMap(face=>face.glueTabs).find(tab=>{
  const seam=printHeadPaper.seams.find(entry=>entry.id===tab.seamId)
  return seam && dist2(tab.p1,tab.p2)<seam.length-1e-5
})!
assert.ok(headTab,'The occupied printer corner accepts a shorter integral wing')
const headFace=headPart.faces.find(face=>face.glueTabs.includes(headTab))!
const headFold=headFace.creases.find(crease=>crease.seamId===headTab.seamId)!
assert.ok(headFold.type!=='cut'&&headFold.edgeId)
const outlineRemainder=headFace.creases.filter(crease=>crease.type==='cut'&&crease.edgeId===headFold.edgeId)
assert.ok(outlineRemainder.length>0,'The exposed ends of the same edge remain external cuts')
near(dist2(headFold.p1,headFold.p2)+outlineRemainder.reduce((total,crease)=>total+dist2(crease.p1,crease.p2),0),
  printHeadPaper.seams.find(seam=>seam.id===headTab.seamId)!.length)
schema.parts[0].faces[0].indices[0]=99999
assert.throws(()=>compilePaperModel(schema),/outside/)
console.log(`PASS contracts: ${CONSIST_REGISTRY.length} families, ${totalTriangles} triangles, ${totalParts} pieces, ${totalPages} pages`)
