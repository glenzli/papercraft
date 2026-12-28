import { CITY_KITS, cityPartInPlace, type CityKit, type CityPlacement } from '../src/core/models/cityKits'
import { DESTINATION_KITS } from '../src/core/models/destinationKits'
import { LANDMARK_KITS } from '../src/core/models/landmarkKits'
import { cityPlanBounds, cityPlanSites, cityPrintModels } from '../src/components/city/cityKitModels'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { createPaperModelMotion } from '../src/components/viewport3d/paperModelMotion'
import { buildTrainConsistCars, CONSIST_REGISTRY } from '../src/core/models/consistManager'
import { cross3, dot3, intersectionArea, LENGTH_EPS, norm3, sub3 } from '../src/core/paper/geometry'
import { getPrintMarks } from '../src/core/paper/printMarks'
import type { PaperSurface, PaperTriangle } from '../src/core/paper/types'
import { AIRPORT_TOWER_ID } from '../src/core/schema/models/buildings/airportTower'
import { ARCHED_GLASSHOUSE_ID } from '../src/core/schema/models/buildings/archedGlasshouse'
import { CITY_TRANSIT, cityElevatedStation, cityRailViaduct } from '../src/core/schema/models/buildings/cityTransit'
import { AIRFIELD, DESTINATION_PIECES } from '../src/core/schema/models/buildings/destinationPieces'
import { CONSTRUCTION_BUILDINGS, QUAY_WORKS } from '../src/core/schema/models/buildings/constructionWorks'
import { INKSTONE_BUILDINGS } from '../src/core/schema/models/buildings/inkstonePark'
import { PRECISION_BUILDINGS } from '../src/core/schema/models/buildings/precisionWorks'
import { STRINGBAY, STRINGBAY_BUILDINGS } from '../src/core/schema/models/buildings/stringbayMonorail'
import { TINGWAN, TINGWAN_BUILDINGS } from '../src/core/schema/models/buildings/tingwanAirport'
import { CONSTRUCTION_VEHICLES, CONSTRUCTION_VEHICLE_SCHEMAS } from '../src/core/schema/models/transport/expanded/constructionVehicles'
import { WORKSHOP_VEHICLES, WORKSHOP_VEHICLE_SCHEMAS } from '../src/core/schema/models/transport/expanded/workshopVehicles'
import { GLIDING_MANTA_ID } from '../src/core/schema/models/animals/glidingManta'
import { PLEATED_PEACOCK_ID } from '../src/core/schema/models/animals/pleatedPeacock'
import { MOONBRANCH_STAG_ID } from '../src/core/schema/models/animals/moonbranchStag'
import { STARLIGHT_DRIFTER_ID } from '../src/core/schema/models/animals/starlightDrifter'
import { JIHAI_LANDMARKS } from '../src/core/schema/models/buildings/jihaiLandmarks'
import { JIHAI_NEIGHBORHOODS } from '../src/core/schema/models/buildings/jihaiNeighborhoods'
import { FAN_STAY_FOOTBRIDGE_ID } from '../src/core/schema/models/buildings/fanStayFootbridge'
import { SETBACK_SKYSCRAPER_ID } from '../src/core/schema/models/buildings/setbackSkyscraper'
import { TWIN_CANOPY_ARENA_ID } from '../src/core/schema/models/buildings/twinCanopyArena'
import { COLLECTION_CONSISTS } from '../src/core/schema/models/collections'
import { CRANK_WHALE_ID, WHALE_AXLE, WHALE_GUIDE, WHALE_SHOE_Y, crankWhaleLift, crankWhaleMotionPart } from '../src/core/schema/models/objects/crankWhale'
import { HK_TRAM_AXLES } from '../src/core/schema/models/consistHKTram'
import { LILY_OF_THE_VALLEY_ID } from '../src/core/schema/models/objects/lilyOfTheValley'
import { DETAILED_RESCUE_LAUNCH_ID } from '../src/core/schema/models/watercraft/rescueLaunchDetail'
import { BUTTERFLY_ANGLE, BUTTERFLY_GUIDE, FOLDWING_BUTTERFLY_ID } from '../src/core/schema/models/objects/foldwingButterfly'
import { SPIRAL_NAUTILUS_ID } from '../src/core/schema/models/objects/spiralNautilus'
import { DISTRICT_RAIL_DISPLAY } from '../src/core/schema/models/transport/expanded/cityVehicles'
import { CITY_RAIL_TERMINAL, CITY_TRACK } from '../src/core/schema/models/transport/expanded/cityRail'
import { CITY_SCALE_FACTOR } from '../src/core/schema/models/transport/expanded/cityScale'
import { HARBOR_RAIL_CROSSING, HARBOR_TILE, harborRailOverpass } from '../src/core/schema/models/buildings/harborCity'
import { HARBOR_CURVE_ROAD, harborBendEdge, harborCurveRoad } from '../src/core/schema/models/buildings/harborCurveRoad'
import { HARBOR_ROAD_TURN, roadTurnPoint } from '../src/core/schema/models/buildings/harborRoadTurn'
import { DISTRICT_DECK, DISTRICT_STREET, METRO_TRAM, TRAM_TERMINALS } from '../src/core/schema/models/buildings/cityDistrictKit'
import { SUSPENDED_MONORAIL } from '../src/core/schema/models/transport/expanded/suspendedMonorail'
import type { PapercraftModelSchema } from '../src/core/schema/papercraftSchema'
import { buildPapercraftZipPackage, parsePapercraftZipPackage } from '../src/core/schema/papercraftFormat'
import type { Point2D, Point3D, UnfoldedPart } from '../src/core/types'
import { packConsistToA4Pages } from '../src/core/unfoldEngine'
import { COLLECTION_THEMES } from '../src/texture/collectionLivery'
import { TextureBaker } from '../src/texture/textureBaker'

const structureJoints: Record<string, [string,string][]> = {
  [SETBACK_SKYSCRAPER_ID]: [
    ['skyscraper-crown','skyscraper-upper'], ['skyscraper-crown','skyscraper-roof'],
    ['skyscraper-lantern','skyscraper-roof'],
  ],
  [FAN_STAY_FOOTBRIDGE_ID]: [
    ['footbridge-fan-1','footbridge-deck'], ['footbridge-fan-1','footbridge-crossbeam'],
    ['footbridge-fan-2','footbridge-deck'], ['footbridge-fan-2','footbridge-crossbeam'],
  ],
  [ARCHED_GLASSHOUSE_ID]: [
    ['glasshouse-vault','glasshouse-base'], ['glasshouse-vault','glasshouse-portal-front'],
    ['glasshouse-vault','glasshouse-portal-middle'], ['glasshouse-vault','glasshouse-portal-rear'],
  ],
}

const structureCutLoops = new Map([
  ['skyscraper-crown',9],
  ['footbridge-fan-1',7], ['footbridge-fan-2',7],
  ['glasshouse-vault',17], ['glasshouse-portal-front',3], ['glasshouse-portal-rear',4],
  ['city-stop-screen',4], ['city-footbridge-rail-R1',7], ['city-footbridge-rail-R2',7],
  ['district-shop-cutfacade',4], ['district-plaza-tree-T1',3], ['district-plaza-tree-T2',3],
  ['harbor-pleated-canopy',7], ['block-market-arcade', 4], ['block-post-arcade', 5], ['block-works-doors', 3], ['block-fire-bays', 4],
  ['tide-wheel-rim-0',17], ['tide-wheel-rim-1',17], ['tide-wheel-frame-0',3], ['tide-wheel-frame-1',3],
  ['tide-wheel-queue-0',6], ['tide-wheel-queue-1',6],
  ['moonlake-rail-0-0',6], ['moonlake-rail-0-1',6], ['moonlake-rail-1-0',6], ['moonlake-rail-1-1',6],
  ['cutwork-swallow-wing-C1',4], ['cutwork-swallow-wing-C2',4],
  ['kitehill-ladder',5], ['kitehill-crawl-rib-0',2], ['kitehill-crawl-rib-1',2], ['kitehill-crawl-rib-2',2],
  ['lingguang-lab-brise-soleil',6], ['inkstone-lookout-screen-0',4], ['inkstone-lookout-screen-1',4],
  ['inkstone-valley-arch-0',6], ['inkstone-valley-arch-1',6], ['stringbay-station-cut-screen',7],
  ['chuanlu-crane-mast-0',10], ['chuanlu-crane-mast-1',10], ['chuanlu-crane-mast-2',10], ['chuanlu-crane-mast-3',10],
  ['chuanlu-crane-jib-0',12], ['chuanlu-crane-jib-1',12], ['chuanlu-upper-edge-guard',9],
  ['moon-stag-antler-L1',2],['moon-stag-antler-L2',2],['moon-stag-antler-R1',2],['moon-stag-antler-R2',2],
  ['drifter-band-1',7],['drifter-eye',2],
])

const wildlifeSheets = new Map([[GLIDING_MANTA_ID,2],[PLEATED_PEACOCK_ID,2],[MOONBRANCH_STAG_ID,1],[STARLIGHT_DRIFTER_ID,2]])
const openPaperShells=new Set([
  `${CITY_TRACK.straightId}-bed`,`${CITY_TRACK.curveId}-bed`,'inset-street-bed',
  'manta-dorsal-skin','peacock-tail-front','drifter-band-1',
])

const landmarkSchemaIds = new Set([
  ...PRECISION_BUILDINGS,...INKSTONE_BUILDINGS,...TINGWAN_BUILDINGS,...STRINGBAY_BUILDINGS,...CONSTRUCTION_BUILDINGS,...CONSTRUCTION_VEHICLE_SCHEMAS,...WORKSHOP_VEHICLE_SCHEMAS,
].map(({id})=>id))

function hasContact(a: PaperTriangle, b: PaperTriangle): boolean {
  if (Math.abs(dot3(a.normal, b.normal)) < 1 - 1e-6) return false
  if (b.vertices.some(vertex => Math.abs(dot3(a.normal, sub3(vertex, a.vertices[0]))) > 1e-5)) return false
  const [u, v] = (['x', 'y', 'z'] as const).sort((x, y) => Math.abs(a.normal[x]) - Math.abs(a.normal[y]))
  const project = (vertex: Point3D) => ({ x: vertex[u], y: vertex[v] })
  return intersectionArea(a.vertices.map(project), b.vertices.map(project)) > 1e-3
}

function checkAttachmentGraph(surfaces: PaperSurface[], id: string) {
  const connected = new Set([surfaces[0]])
  for (const attached of connected) {
    for (const part of surfaces) {
      if (!connected.has(part) && attached.triangles.some(a => part.triangles.some(b => hasContact(a, b)))) {
        connected.add(part)
      }
    }
  }
  assert.deepEqual(surfaces.filter(part => !connected.has(part)).map(part => part.id), [], `${id}: detached component or zero-area glue contact`)
}

function interiorSlice(triangle: PaperTriangle, plane: PaperTriangle, axis: Point3D): number[] {
  const distances = triangle.vertices.map(vertex => dot3(plane.normal, sub3(vertex, plane.vertices[0])))
  if (Math.min(...distances) >= -LENGTH_EPS || Math.max(...distances) <= LENGTH_EPS) return []

  const projected = triangle.vertices.map(vertex => dot3(vertex, axis))
  const crossings: number[] = []
  for (const [index, start] of distances.entries()) {
    const next = (index + 1) % 3
    const end = distances[next]
    if (Math.abs(start) <= LENGTH_EPS) crossings.push(projected[index])
    else if (Math.abs(end) > LENGTH_EPS && start * end < 0) {
      crossings.push(projected[index] + (projected[next] - projected[index]) * start / (start - end))
    }
  }
  return crossings
}

function checkAssemblyClearance(surfaces: PaperSurface[]) {
  // A proper crossing passes through both face interiors. Glue overlaps and edge joins are allowed.
  for (const [index, first] of surfaces.entries()) {
    for (const second of surfaces.slice(index + 1)) {
      for (const a of first.triangles) for (const b of second.triangles) {
        const axis = cross3(a.normal, b.normal)
        const length = norm3(axis)
        if (length <= LENGTH_EPS) continue
        const sliceA = interiorSlice(a, b, axis)
        const sliceB = interiorSlice(b, a, axis)
        if (sliceA.length < 2 || sliceB.length < 2) continue
        const start = Math.max(Math.min(...sliceA), Math.min(...sliceB))
        const end = Math.min(Math.max(...sliceA), Math.max(...sliceB))
        assert.ok(end - start <= LENGTH_EPS * length,
          `${first.id}/${a.sourceFaceId} crosses ${second.id}/${b.sourceFaceId}`)
      }
    }
  }
}

function citySurfaces(id: string, x: number, z: number, y = 0, rotation = 0, assembled = false): PaperSurface[] {
  const consist = CONSIST_REGISTRY.find(model => model.id === `${id}-consist`)!
  const cos = Math.cos(rotation), sin = Math.sin(rotation)
  return buildTrainConsistCars(consist, 0)[0].modelData.paperModel!.surfaces
    .filter(surface => !assembled || cityPartInPlace(surface.id, consist.id))
    .map(surface => ({
      ...surface,
      triangles: surface.triangles.map(triangle => {
        const { x: nx, y: ny, z: nz } = triangle.normal
        return {
          ...triangle,
          normal: { x: nx * cos + nz * sin, y: ny, z: nz * cos - nx * sin },
          vertices: triangle.vertices.map(vertex => ({
            x: x + vertex.x * cos + vertex.z * sin, y: vertex.y + y, z: z + vertex.z * cos - vertex.x * sin,
          })) as PaperTriangle['vertices'],
        }
      }),
    }))
}

const stationDeck = cityElevatedStation.parts[0].faces.find(face => face.id === 'top')!
const viaductDeck = cityRailViaduct.parts[0].faces.find(face => face.id === 'top')!
for (const deck of [stationDeck,viaductDeck]) {
  assert.deepEqual([...new Set(deck.vertices3D.map(([,y])=>y))],[CITY_TRANSIT.railDeckY])
  assert.deepEqual([...new Set(deck.vertices3D.map(([, ,z])=>z))].sort((a,b)=>a-b),[-CITY_TRANSIT.moduleLength/2,CITY_TRANSIT.moduleLength/2])
}
assert.ok(CITY_TRANSIT.liftInnerX > CITY_TRANSIT.streetHalfWidth)
assert.ok(CITY_TRANSIT.footbridgeUndersideY-CITY_TRANSIT.roadSurfaceY >= 30)
checkAssemblyClearance([
  ...citySurfaces('city-elevated-station',0,0),
  ...citySurfaces('city-rail-viaduct',0,-CITY_TRANSIT.moduleLength),
  ...citySurfaces('city-rail-viaduct',0,CITY_TRANSIT.moduleLength),
  ...citySurfaces('city-bus-stop',108,0),
  ...citySurfaces('city-footbridge',108,44),
  ...citySurfaces('district-commuter-railcar',-11,0,CITY_TRANSIT.railDeckY),
  ...citySurfaces('district-shuttle-minibus',118.5,-9,CITY_TRANSIT.roadSurfaceY),
  ...citySurfaces('district-corner-bookshop',183,-31),
  ...citySurfaces('district-pocket-park',177,98),
])

const cityScale = CITY_SCALE_FACTOR
const streetX=108*cityScale
const insetZ=(DISTRICT_DECK.length+DISTRICT_STREET.length)/2
checkAssemblyClearance([
  ...citySurfaces('city-elevated-station-district',0,0),
  ...citySurfaces('city-rail-viaduct-district',0,-DISTRICT_DECK.length),
  ...citySurfaces('city-bus-stop-district',108*cityScale,0),
  ...citySurfaces('city-footbridge-district',108*cityScale,44*cityScale),
  ...citySurfaces('district-shuttle-minibus-district',streetX+15.2,-9*cityScale,DISTRICT_STREET.asphalt),
  ...citySurfaces(DISTRICT_STREET.id,streetX,insetZ),
  ...citySurfaces('district-shuttle-minibus-district',streetX+15.2,insetZ-10,DISTRICT_STREET.asphalt),
  ...citySurfaces('hk-tram',streetX+DISTRICT_STREET.tramX,insetZ+10,DISTRICT_STREET.asphalt+HK_TRAM_AXLES.drop),
  ...citySurfaces('district-corner-bookshop-district',176*cityScale,-31*cityScale),
  ...citySurfaces('district-pocket-park-district',176*cityScale,93*cityScale),
])

type PlanPoint = [number, number]
function streetPoint(placement: CityPlacement, [x, z]: PlanPoint): PlanPoint {
  const cos = Math.cos(placement.rotation), sin = Math.sin(placement.rotation)
  return [placement.x + x * cos + z * sin, placement.z + z * cos - x * sin]
}

function roadPorts(placement: CityPlacement): PlanPoint[][] {
  const { streetHalfWidth: w, roadLeft: l, roadRight: r } = HARBOR_TILE
  if (placement.modelId === `${HARBOR_ROAD_TURN.id}-consist`) {
    return [0,HARBOR_ROAD_TURN.angle].map(angle=>[l,r].map(offset=>streetPoint(placement,roadTurnPoint(angle,offset))))
  }
  if (placement.modelId === 'city-harbor-junction-consist' || placement.modelId === `${METRO_TRAM.junction}-consist`) {
    const ports: PlanPoint[][] = [[[l,-w],[r,-w]], [[l,w],[r,w]], [[-w,-r],[-w,-l]], [[w,-r],[w,-l]]]
    return ports.map(port => port.map(point => streetPoint(placement, point)))
  }
  const model = CONSIST_REGISTRY.find(model => model.id === placement.modelId)!
  const streetZ = model.carDefinitions.head.schema.parts.filter(part => cityPartInPlace(part.id, model.id))
    .flatMap(part => part.faces.flatMap(face => face.vertices3D.map(([, , z]) => z)))
  const near = Math.min(...streetZ), far = Math.max(...streetZ)
  const ports: PlanPoint[][] = [[[l,near],[r,near]], [[l,far],[r,far]]]
  return ports.map(port => port.map(point => streetPoint(placement, point)))
}

function checkRoadNetwork(placements: readonly CityPlacement[], loops: number) {
  const roads = placements.filter(({ layer }) => layer === 'road')
  const covers = placements.filter(({ layer }) => layer === 'curb')
  const ports = new Map<string, { road: CityPlacement; edge: PlanPoint[] }[]>()
  for (const road of roads) {
    for (const edge of roadPorts(road)) {
      const key = edge.map(point => point.map(mm => String(Math.round(mm * 1000))).join(',')).sort().join('/')
      const peers = ports.get(key) ?? []
      peers.push({ road, edge })
      ports.set(key, peers)
    }
  }
  const connections = new Map(roads.map(road => [road, new Set<CityPlacement>()]))
  const matchedCovers = new Set<CityPlacement>()
  let joins = 0
  for (const neighbors of ports.values()) {
    assert.ok(neighbors.length === 1 || neighbors.length === 2, 'street port has too many neighbors')
    const [{ road, edge: [[x0, z0], [x1, z1]] }, next] = neighbors
    if (next) {
      connections.get(road)!.add(next.road)
      connections.get(next.road)!.add(road)
      joins++
      continue
    }
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2
    const depth = HARBOR_TILE.closureDepth
    const corners: PlanPoint[] = [[-depth/2, -(HARBOR_TILE.roadRight-HARBOR_TILE.roadLeft)/2],
      [depth/2, (HARBOR_TILE.roadRight-HARBOR_TILE.roadLeft)/2]]
    const cover = covers.find(placement => {
      const ends = corners.flatMap(([u, v]) => [streetPoint(placement, [u, v]), streetPoint(placement, [u, -v])])
      return [[x0, z0], [x1, z1]].every(([x, z]) => ends.some(([a, b]) => Math.hypot(x - a, z - b) < 1e-5))
    })
    assert.ok(cover, `Open road at (${x}, ${z})`)
    assert.ok(!matchedCovers.has(cover), 'Curb covers only one arm')
    matchedCovers.add(cover)
  }
  const reached = new Set([roads[0]])
  for (const road of reached) connections.get(road)!.forEach(next => reached.add(next))
  assert.equal(reached.size, roads.length, 'All road sections form one connected network')
  assert.equal(matchedCovers.size, covers.length)
  assert.equal(joins - roads.length + 1, loops, 'Complete road loops')
}

const fullCity = CITY_KITS[0].placements
checkRoadNetwork(fullCity,7)
checkRoadNetwork(CITY_KITS.find(kit=>kit.id==='haijiao-fair-town')!.placements,1)
checkRoadNetwork(CITY_KITS.find(kit=>kit.id==='rivet-bay-works')!.placements,2)
const metropolis = CITY_KITS.find(kit=>kit.id==='jihai-metropolis')!
checkRoadNetwork(metropolis.placements,19)
const metropolitanSites=cityPlanSites(metropolis,cityPrintModels(metropolis))
const residentialSites=[JIHAI_NEIGHBORHOODS.linden,JIHAI_NEIGHBORHOODS.terraces].map(id=>
  metropolitanSites.find(site=>site.position.modelId===`${id}-consist`)!)
const areaOf = (points: [number,number][]) => Math.abs(points.reduce((sum,[x,z],index)=>{
  const [nextX,nextZ]=points[(index+1)%points.length]
  return sum+x*nextZ-z*nextX
},0))/2
const [courtCoverage,terraceCoverage]=residentialSites.map(({outline,buildings})=>
  buildings!.reduce((area,footprint)=>area+areaOf(footprint),0)/areaOf(outline))
assert.ok(courtCoverage-terraceCoverage>.10 && terraceCoverage>.20, 'Westside blocks keep different site coverages')
checkAssemblyClearance(metropolis.placements
  .filter(({modelId})=>modelId==='city-jihai-gantry-yard-consist' || modelId==='feeder-container-ship-consist')
  .flatMap(({modelId,x,y,z,rotation})=>citySurfaces(modelId.slice(0,-8),x,z,y,rotation,true)))

function checkRailEnds(kit: CityKit) {
  const bounds = cityPlanBounds(cityPlanSites(kit,cityPrintModels(kit)))
  const ports = new Map<string, { termination: boolean; model: string; z: number }[]>()
  for (const placement of kit.placements.filter(site=>site.layer==='rail' || site.layer==='road')) {
    const schema=CONSIST_REGISTRY.find(item=>item.id===placement.modelId)!.carDefinitions.head.schema
    for (const rail of schema.parts.flatMap(part=>part.faces).filter(face=>face.slotName==='district-rail-head')) {
      for (const [a,b] of [[0,3],[1,2]]) {
        const [x0,y0,z0]=rail.vertices3D[a], [x1,,z1]=rail.vertices3D[b]
        const localZ=(z0+z1)/2
        const [x,z]=streetPoint(placement,[(x0+x1)/2,localZ])
        const key=[x,y0+placement.y,z].map(n=>Math.round(n*1000)).join(',')
        const cutoff=schema.id===CITY_RAIL_TERMINAL.id ? CITY_RAIL_TERMINAL.stopZ
          : schema.id===TRAM_TERMINALS.north ? TRAM_TERMINALS.apron-DISTRICT_STREET.length/2
          : schema.id===TRAM_TERMINALS.south ? DISTRICT_STREET.length/2-TRAM_TERMINALS.apron
          : schema.id===METRO_TRAM.north ? TRAM_TERMINALS.apron-METRO_TRAM.length/2
          : schema.id===METRO_TRAM.south ? METRO_TRAM.length/2-TRAM_TERMINALS.apron : Infinity
        const ends=ports.get(key)??[]
        ends.push({termination:Math.abs(localZ-cutoff)<1e-5,model:schema.id,z})
        ports.set(key,ends)
      }
    }
  }
  assert.ok(ports.size>0, kit.id)
  for (const ends of ports.values()) {
    if (ends.length===2) {
      assert.ok(ends.every(end=>!end.termination), `${kit.id}: a joined rail cannot have a buffer`)
    } else {
      const [end]=ends
      assert.equal(ends.length,1, `${kit.id}: multiple rail heads meet at one port`)
      assert.ok(end.termination || Math.min(Math.abs(end.z-bounds.rear),Math.abs(end.z-bounds.front))<.05,
        `${kit.id}: bare rail end on ${end.model} at ${end.z}`)
    }
  }
}
for (const kit of CITY_KITS.filter(item=>item.placements.some(site=>site.layer==='rail'))) checkRailEnds(kit)

const [airfield,railInterchange,,schoolCampus]=DESTINATION_KITS
const airfieldSites=cityPlanSites(airfield,cityPrintModels(airfield))
const runwayBays=airfieldSites.filter(site=>site.position.zone==='runway').sort((a,b)=>a.position.z-b.position.z)
assert.equal(runwayBays.length,5)
for (const [index,site] of runwayBays.entries()) {
  const bay=cityPlanBounds([site])
  assert.ok(Math.abs(bay.width-AIRFIELD.width)<LENGTH_EPS && Math.abs(bay.depth-AIRFIELD.bay)<LENGTH_EPS)
  if (index>0) {
    const previous=cityPlanBounds([runwayBays[index-1]])
    assert.ok(Math.abs(previous.front-bay.rear)<LENGTH_EPS, 'Runway bays must butt end to end')
    assert.ok(Math.abs(previous.left-bay.left)<LENGTH_EPS, 'Runway bays must share a centerline')
  }
}
const turnoff=airfieldSites.find(({position})=>position.modelId===`${DESTINATION_PIECES.turnoff}-consist`)!
const apron=airfieldSites.find(({position})=>position.modelId===`${DESTINATION_PIECES.airport}-consist`)!
assert.ok(Math.abs(cityPlanBounds([turnoff]).right-cityPlanBounds([apron]).left)<LENGTH_EPS, 'Taxiway meets apron')
const railSites=cityPlanSites(railInterchange,cityPrintModels(railInterchange))
const forecourt=railSites.find(({position})=>position.modelId==='city-harbor-station-plaza-consist')!
const transferBus=railSites.find(({position})=>position.modelId===`${DESTINATION_PIECES.bus}-consist`)!
const ramp=CONSIST_REGISTRY.find(model=>model.id===transferBus.position.modelId)!.carDefinitions.head.schema.parts
  .find(part=>part.id==='bus-forecourt-ramp')!
const rampHighEdge=ramp.faces.flatMap(face=>face.vertices3D).filter(([,y])=>y===HARBOR_TILE.curbHeight)
const plazaBounds=cityPlanBounds([forecourt])
assert.ok(rampHighEdge.length>0 && rampHighEdge.every(([x,,z])=>{
  const [worldX,worldZ]=streetPoint(transferBus.position,[x,z])
  return Math.abs(worldX-plazaBounds.right)<LENGTH_EPS && worldZ>=plazaBounds.rear && worldZ<=plazaBounds.front
}), 'The high edge of the pedestrian ramp meets the paved forecourt')

const campusSites=cityPlanSites(schoolCampus,cityPrintModels(schoolCampus))
const schoolField=campusSites.find(({position})=>position.modelId==='city-harbor-school-grounds-consist')!
const schoolCrossing=campusSites.find(({position})=>position.modelId==='city-harbor-road-link-consist')!
assert.equal(schoolField.position.x,schoolCrossing.position.x,'Crossing centers on the school gate')
assert.ok(Math.abs(cityPlanBounds([schoolField]).front-cityPlanBounds([schoolCrossing]).rear)<LENGTH_EPS, 'School gate meets the crossing sidewalk')

const [,,internationalAirport,suspendedCity,constructionQuarter]=LANDMARK_KITS
const taxiSites=cityPlanSites(internationalAirport,cityPrintModels(internationalAirport)).filter(site=>site.position.zone==='taxiway')
assert.equal(taxiSites.length,7)
for (const [index,site] of taxiSites.entries()) {
  assert.equal(site.position.x,TINGWAN.span,'Taxiway connects to the runway edge')
  if (index>0) assert.equal(site.position.z-taxiSites[index-1].position.z,TINGWAN.span,'Parallel taxiway has no gaps')
}
assert.ok(!cityPartInPlace('jet-stand-base',TINGWAN.jetId) && cityPartInPlace('jet-fuselage',TINGWAN.jetId))
const suspendedSegments=suspendedCity.placements
  .filter(({modelId})=>[STRINGBAY.track,STRINGBAY.station,SUSPENDED_MONORAIL.id].some(id=>modelId===`${id}-consist`))
  .sort((a,b)=>a.z-b.z)
assert.equal(suspendedSegments.length,5)
const slotProfile=(position:CityPlacement)=>{
  const beam=CONSIST_REGISTRY.find(model=>model.id===position.modelId)!.carDefinitions.head.schema.parts.find(part=>part.id.endsWith('-beam'))!
  return beam.faces.flatMap(face=>face.vertices3D).filter(([, ,z])=>z===STRINGBAY.span/2)
    .map(([x,y])=>[x+position.x,y+position.y].join(',')).sort()
}
const referenceProfile=slotProfile(suspendedSegments[0])
assert.ok(referenceProfile.includes(`${SUSPENDED_MONORAIL.slotHalfWidth},${SUSPENDED_MONORAIL.beamBottom}`))
for (const [index,segment] of suspendedSegments.entries()) {
  assert.deepEqual(slotProfile(segment),referenceProfile,'All guideways share the hanging-car slot')
  if (index>0) assert.equal(segment.z-suspendedSegments[index-1].z,STRINGBAY.span,'Overhead beams butt end to end')
}
const constructionStocks=cityPrintModels(constructionQuarter)
const sitePlans=cityPlanSites(constructionQuarter,constructionStocks)
const sitePad=cityPlanBounds(sitePlans.filter(site=>site.position.modelId===`${QUAY_WORKS.site}-consist`))
const streetPad=cityPlanBounds(sitePlans.filter(site=>site.position.modelId===`${QUAY_WORKS.approach}-consist`))
assert.ok(Math.abs(sitePad.front-streetPad.rear)<LENGTH_EPS,'Site ramp meets the lowered curb')
assert.equal(sitePad.left,-QUAY_WORKS.width/2-QUAY_WORKS.yardWidth,'The plan includes the west ground tiles')
const frontage=sitePlans.filter(site=>site.position.layer==='road')
  .map(site=>cityPlanBounds([site])).sort((a,b)=>a.left-b.left)
for (let index=1;index<frontage.length;index++) {
  assert.ok(Math.abs(frontage[index-1].right-frontage[index].left)<LENGTH_EPS,'Site street sections butt end to end')
  assert.ok(Math.abs(frontage[index-1].rear-frontage[index].rear)<LENGTH_EPS,'Site street sections share a curb line')
}
const siteVehicles=[...Object.values(CONSTRUCTION_VEHICLES),...Object.values(WORKSHOP_VEHICLES)]
const laneWidth=Math.min(-HARBOR_TILE.roadLeft,HARBOR_TILE.roadRight)
const vehicleWidth=(id:string)=>constructionStocks.find(({model})=>model.id===`${id}-consist`)!.model.carDefinitions.head.schema.dimensions.width
assert.ok(vehicleWidth(WORKSHOP_VEHICLES.mixer)<laneWidth,'The mixer fits in one street lane')
assert.ok(vehicleWidth(WORKSHOP_VEHICLES.forklift)<vehicleWidth(WORKSHOP_VEHICLES.mixer),'The yard forklift is narrower than the truck')
assert.ok(vehicleWidth(WORKSHOP_VEHICLES.haul)>HARBOR_TILE.roadRight-HARBOR_TILE.roadLeft,'The hauler needs its dedicated entrance')
for (const id of siteVehicles) {
  const vehicles=sitePlans.filter(site=>site.position.modelId===`${id}-consist`)
  assert.equal(vehicles.length,1,`${id} appears in the worksite and its print list`)
  const {left,right,rear,front}=cityPlanBounds(vehicles)
  assert.ok(left>=sitePad.left && right<=sitePad.right && rear>=sitePad.rear && front<=sitePad.front,`${id} fits on the site tiles`)
  if (id===WORKSHOP_VEHICLES.haul || id===WORKSHOP_VEHICLES.tow) {
    assert.ok(right<=sitePad.left+QUAY_WORKS.yardWidth,`${id} fits entirely on the equipment yard tiles`)
  }
}
for (const entry of constructionStocks.filter(stock=>stock.liveryId)) {
  assert.ok(COLLECTION_THEMES.some(theme=>theme.id===entry.liveryId && theme.targetConsistIds?.includes(entry.model.id)),
    `${entry.model.id} has a printable construction livery`)
}
const assembledWorksite=constructionQuarter.placements
  .flatMap(({modelId,x,y,z,rotation})=>citySurfaces(modelId.slice(0,-8),x,z,y,rotation,true))
checkAssemblyClearance(assembledWorksite)
for (const [side,sign] of [[0,-1],[1,1]] as const) {
  const web=assembledWorksite.find(({id})=>id===`chuanlu-crane-jib-${side}`)!.triangles.filter(triangle=>triangle.sourceFaceId==='web')
  assert.ok(web.length && web.every(triangle=>triangle.normal.z*sign>.99),'The jib artwork faces outward')
}
const loadingRamp=assembledWorksite.find(({id})=>id==='tow-loading-ramp')!.triangles.filter(triangle=>triangle.sourceFaceId==='ramp')
assert.ok(loadingRamp.length && loadingRamp.every(triangle=>triangle.normal.y>0),'The ramp tread faces upward')

for (const kit of CITY_KITS.filter(item=>['haijiao-fair-town','rivet-bay-works'].includes(item.id))) {
  checkAssemblyClearance(kit.placements
    .filter(placement=>placement.layer !== 'vehicle' &&
      (placement.layer !== 'rail' || placement.modelId==='city-elevated-station-district-consist'))
    .flatMap(({modelId,x,y,z,rotation})=>citySurfaces(modelId.slice(0,-8),x,z,y,rotation,true)))
}
const bend = fullCity.find(placement => placement.modelId === `${HARBOR_CURVE_ROAD.id}-consist`)!
const { roadLeft, roadRight, streetHalfWidth } = HARBOR_TILE
for (const [prefix, z0, z1] of [['N', -HARBOR_CURVE_ROAD.halfLength, 0], ['S', HARBOR_CURVE_ROAD.halfLength, 0]] as const) {
  const deck = harborCurveRoad.parts.find(({ id }) => id === `bend-${prefix}-lanes`)!
  const top = deck.faces.find(({ id }) => id === 'top')!
  for (const x of [-streetHalfWidth, streetHalfWidth]) {
    assert.ok(top.vertices3D.some(([px, y, z]) => px === x && y === HARBOR_TILE.asphalt && z === z0),
      'The end of the curved deck uses the same curb-to-curb cross-section as the straight tile')
  }
  assert.ok(top.vertices3D.some(([x, , z]) => x === -streetHalfWidth - HARBOR_CURVE_ROAD.shift && z === z1),
    'Both halves meet at the offset end of the bend')
}
const bendLeft = harborBendEdge(roadLeft)
const bendRight = harborBendEdge(roadRight)
for (const [[x0, z0], [x1, z1]] of bendLeft.map((point, index) => [point, bendRight[index]])) {
  assert.ok(Math.abs(Math.hypot(x1 - x0, z1 - z0) - (roadRight - roadLeft)) < 1e-7, 'The curved lanes keep the standard width')
}
const sportsHall = fullCity.find(placement => placement.modelId === 'city-harbor-sports-hall-consist')!
assert.ok(Math.abs(sportsHall.x - streetHalfWidth - (bend.x + streetHalfWidth)) < 1e-6, 'The wide sidewalk reaches the sports hall entrance')
const overpass = fullCity.find(placement => placement.modelId === 'city-harbor-rail-overpass-consist')!
const { roadOffset, supportHalfDepth, supports } = HARBOR_RAIL_CROSSING
assert.ok(supports[1] - supportHalfDepth > roadOffset + HARBOR_TILE.streetHalfWidth)
assert.ok(supports[0] + supportHalfDepth < roadOffset - HARBOR_TILE.streetHalfWidth)
const overpassDeck = harborRailOverpass.parts[0].faces.find(face => face.id === 'top')!
assert.equal(Math.max(...overpassDeck.vertices3D.map(([, , z]) => z)) - Math.min(...overpassDeck.vertices3D.map(([, , z]) => z)), DISTRICT_DECK.length)
assert.equal(overpass.z + DISTRICT_DECK.length / 2, -1.5 * DISTRICT_DECK.length)
checkAssemblyClearance(fullCity
  // Flangeways and wheels are covered by the physical transport tests.
  .filter(({ layer, modelId }) => (layer !== 'rail' && layer !== 'vehicle') || modelId === overpass.modelId ||
    (layer === 'vehicle' && modelId.startsWith('harbor-city-')))
  .flatMap(({ modelId, x, y, z, rotation }) => citySurfaces(modelId.slice(0, -8), x, z, y, rotation, true))
)

function checkCanopyMounts(surfaces: PaperSurface[]) {
  for (let number=1;number<=2;number++) {
    const roof = surfaces.find(surface=>surface.id===`arena-canopy-${number}`)!
    const stand = surfaces.find(surface=>surface.id===`arena-stand-B${number}`)!
    for (const end of ['a','b']) {
      const rib = surfaces.find(surface=>surface.id===`arena-rib-E${number}${end}`)!
      assert.ok(rib.triangles.some(face=>face.sourceFaceId==='roof-foot' && roof.triangles.some(panel=>hasContact(face,panel))),
        `${rib.id}: upper flange must meet the sloping roof`)
      assert.ok(rib.triangles.some(face=>face.sourceFaceId==='seat-foot' && stand.triangles.some(panel=>hasContact(face,panel))),
        `${rib.id}: lower foot must meet the highest tread`)
    }
  }
}

const extendedWatercraft: Record<string, { minRatio: number; bulkheads: [string, string][] }> = {
  'harbor-ferry': { minRatio: 4.2, bulkheads: [] },
  'feeder-container-ship': { minRatio: 6.3, bulkheads: [['cargo-hull-fore', 'cargo-hull-aft']] },
  'ocean-research-vessel': { minRatio: 5, bulkheads: [['research-hull-fore', 'research-hull-aft']] },
  'ocean-cruise-liner': {
    minRatio: 6.1,
    bulkheads: [['liner-hull-fore', 'liner-hull-aft'], ['liner-promenade-fore', 'liner-promenade-aft']],
  },
}

function checkExtendedWatercraft(schema: PapercraftModelSchema, design: typeof extendedWatercraft[string]) {
  assert.ok(schema.dimensions.length / schema.dimensions.width >= design.minRatio, `${schema.id}: hull proportions`)
  for (const [forward, aft] of design.bulkheads) {
    const profile = (id: string) => {
      const part = schema.parts.find(candidate => candidate.id === id)
      assert.ok(part, id)
      const face = part.faces.find(candidate => candidate.id === 'joint')
      assert.ok(face, `${id}: joining face`)
      assert.equal(face.slotName, 'ship-section-joint', `${id}: labelled joining face`)
      return face.vertices3D.map(point => JSON.stringify(point)).sort()
    }
    assert.deepEqual(profile(forward), profile(aft), `${schema.id}: fore and aft bulkheads must match across the full face`)
  }
}

function checkCrankWhale(schema: PapercraftModelSchema, surfaces: PaperSurface[]) {
  const fixed = surfaces.filter(surface => !crankWhaleMotionPart(surface.id))
  const follower = surfaces.filter(surface => crankWhaleMotionPart(surface.id) === 'follower')
  const shaftAndHandle = surfaces.filter(surface => [
    'whale-rotor-shaft', 'whale-rotor-arm', 'whale-rotor-grip',
  ].includes(surface.id))
  checkAttachmentGraph(fixed, schema.id + '/frame')
  checkAttachmentGraph(follower, schema.id + '/follower')
  checkAttachmentGraph(shaftAndHandle, schema.id + '/shaft')

  const cam = schema.parts.find(part => part.id === 'whale-rotor-cam')!
  const shoe = surfaces.find(surface => surface.id === 'whale-follower-shoe')!
  const shoeZ = shoe.vertices.map(vertex => vertex.z)
  const camOutline = cam.faces.filter(face => face.id.startsWith('band-')).flatMap(face => face.vertices3D)
  const lift: number[] = []
  for (let degrees = 0; degrees <= 360; degrees += 5) {
    const angle = degrees * Math.PI / 180
    const points = camOutline.map(([, y, z]) => {
      const dy = y-WHALE_AXLE.y, dz = z-WHALE_AXLE.z
      return {
        y: WHALE_AXLE.y + dy*Math.cos(angle) - dz*Math.sin(angle),
        z: WHALE_AXLE.z + dy*Math.sin(angle) + dz*Math.cos(angle),
      }
    })
    const top = Math.max(...points.map(point => point.y))
    const contact = points.filter(point => Math.abs(point.y-top) < 1e-6)
    assert.ok(Math.abs(top - WHALE_SHOE_Y - crankWhaleLift(angle)) < 1e-6)
    assert.ok(top < WHALE_GUIDE.bottom && Math.min(...points.map(point => point.y)) > 8)
    assert.ok(contact.every(point => point.z > Math.min(...shoeZ) && point.z < Math.max(...shoeZ)))
    lift.push(top)
  }
  const stroke = Math.max(...lift) - Math.min(...lift)
  assert.ok(stroke >= 13 && stroke <= 13.5, 'The faceted cam provides about 13 mm of travel')
  assert.ok(WHALE_AXLE.bearingRadius * Math.cos(Math.PI / 12) > Math.SQRT2 * WHALE_AXLE.halfShaft)
  assert.ok(WHALE_GUIDE.bore - WHALE_GUIDE.stem >= .8)
  for (const face of [...cam.faces.filter(face => face.id === 'start' || face.id === 'end'),
    ...schema.parts.filter(part => part.id.endsWith('collar')).flatMap(part => part.faces)]) {
    assert.ok(face.vertices3D.slice(-4).every(([,y,z]) => (
      Math.abs(Math.abs(y-WHALE_AXLE.y)-WHALE_AXLE.halfShaft) < 1e-6
      && Math.abs(Math.abs(z-WHALE_AXLE.z)-WHALE_AXLE.halfShaft) < 1e-6
    )), 'Cam and collars are keyed to the square shaft')
  }
}

function checkButterflyMotion(schema: PapercraftModelSchema) {
  const parent = new Group()
  const motion = createPaperModelMotion(schema.id,parent,1)!
  const post = schema.parts.find(part => part.id === 'butterfly-slider')!
  const postVertices = post.faces.flatMap(face => face.vertices3D)
  const moved = (id: string, face: string, point: [number,number,number]) => {
    const vector = new Vector3(...point)
    return motion.groupFor(id,face)?.localToWorld(vector) ?? vector
  }
  for (let angle=BUTTERFLY_ANGLE.min; angle<=BUTTERFLY_ANGLE.max; angle++) {
    motion.setValue(angle)
    const postY = postVertices.map(point => moved(post.id,'top',point).y)
    assert.ok(Math.min(...postY)>8, 'The post stays above the deck')
    const overlap = Math.min(BUTTERFLY_GUIDE.top,Math.max(...postY))
      - Math.max(BUTTERFLY_GUIDE.bottom,Math.min(...postY))
    assert.ok(overlap>1, 'The paper sleeve guides the post throughout the travel')
    for (const side of ['L','R']) {
      const id = 'butterfly-link-' + side
      const source = schema.parts.find(part => part.id===id)!.faces.find(face => face.id==='link')!
      for (const [i,point] of source.vertices3D.entries()) {
        const hinge = i<2 ? 'wing-tab' : 'slider-tab'
        const beamPoint = moved(id,'link',point)
        assert.ok(beamPoint.distanceTo(moved(id,hinge,point))<1e-6, 'Each folded hinge stays closed during actuation')
        if (i<2) {
          assert.ok(beamPoint.distanceTo(moved('butterfly-wing-' + side,'inner-wing',point))<1e-6)
        } else {
          assert.ok(beamPoint.distanceTo(moved(post.id,'top',point))<1e-6)
          assert.ok(beamPoint.y-4.2>BUTTERFLY_GUIDE.top, 'Link feet clear the guide')
        }
      }
    }
  }
}

const cornerKey = (point: Point2D) => `${Math.round(point.x * 1e5)},${Math.round(point.y * 1e5)}`
const cutKey = (p1: Point2D, p2: Point2D) => [cornerKey(p1), cornerKey(p2)].sort().join('/')

function checkCutOutline(part: UnfoldedPart, modelId: string, expectedLoops?: number) {
  const slots = new Set(part.faces.flatMap(face => face.creases
    .filter(crease => part.kind === 'surface' && crease.type === 'cut' && !crease.edgeId)
    .map(crease => cutKey(crease.p1, crease.p2))))
  const endpoints = new Map<string, number>()
  const neighbors = expectedLoops ? new Map<string,string[]>() : undefined
  for (const line of getPrintMarks(part).lines) {
    if (line.type !== 'cut' || slots.has(cutKey(line.p1, line.p2))) continue
    const a = cornerKey(line.p1), b = cornerKey(line.p2)
    for (const [key,neighbor] of [[a,b],[b,a]]) {
      endpoints.set(key, (endpoints.get(key) || 0) + 1)
      if (neighbors) {
        const links = neighbors.get(key)
        if (links) links.push(neighbor)
        else neighbors.set(key,[neighbor])
      }
    }
  }
  assert.ok(endpoints.size >= 3, `${modelId}/${part.id}: missing cut outline`)
  assert.ok([...endpoints.values()].every(degree => degree === 2), `${modelId}/${part.id}: outline has a gap or branch`)
  if (neighbors) {
    let loops = 0
    while (neighbors.size) {
      const pending = [neighbors.keys().next().value!]
      for (const vertex of pending) {
        pending.push(...(neighbors.get(vertex) ?? []))
        neighbors.delete(vertex)
      }
      loops++
    }
    assert.equal(loops,expectedLoops,`${modelId}/${part.id}: number of physical cut loops`)
  }
}

// Exercise every authored canvas slot through the same bake entry point as preview and PDF.
const previousDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
const paintCounts = new WeakMap<HTMLCanvasElement, { fills: number; base: string; labels: string[] }>()
Object.defineProperty(globalThis, 'document', {
  configurable: true,
  value: {
    createElement: () => {
      const stats = { fills: 0, base: '', labels: [] as string[] }
      const context = {
        fillStyle: '',
        fillRect() {
          if (stats.fills++ === 0) stats.base = this.fillStyle
        },
        fill: () => { stats.fills++ },
        stroke: () => { stats.fills++ },
        fillText: (text:string) => { stats.labels.push(text) },
        createLinearGradient: () => ({ addColorStop() {} }),
        measureText: (value: string) => ({ width: value.length }),
      }
      const target = new Proxy(context, { get: (object, key) => Reflect.get(object, key) ?? (() => {}) })
      const canvas = { getContext: () => target } as HTMLCanvasElement
      paintCounts.set(canvas, stats)
      return canvas
    },
  },
})

try {
  let sheetCount = 0
  for (const consist of COLLECTION_CONSISTS) {
    const cars = buildTrainConsistCars(consist, 0)
    assert.equal(cars.length, 1, consist.id)
    const { modelData, schema } = cars[0]
    const paper = modelData.paperModel!
    const targetWildlifeSheets=wildlifeSheets.get(schema.id)
    const theme = COLLECTION_THEMES.find(item => item.targetConsistIds?.includes(consist.id))!
    assert.equal(theme.id, consist.defaultThemeId)
    assert.ok(schema.assemblySteps?.length && schema.assemblySteps.every(step => step.text && step.textEn), consist.id)
    assert.ok(paper.diagnostics.every(item => item.severity === 'info'), `${consist.id}: unexpected geometry diagnostics`)
    if(schema.id==='chuanlu-crawler-excavator'||WORKSHOP_VEHICLE_SCHEMAS.some(item=>item.id===schema.id)) {
      assert.ok(paper.parts.every(part=>part.kind==='surface'),`${schema.id}: no loose seam strips`)
    }
    if(targetWildlifeSheets) {
      assert.equal(consist.category,'animal')
      assert.equal(COLLECTION_THEMES.filter(item=>item.targetConsistIds?.includes(consist.id)).length,2)
      assert.ok(paper.parts.every(part=>part.kind==='surface'),`${schema.id}: mounting flaps stay attached`)
    }
    if(schema.id==='chuanlu-crawler-excavator') {
      const cylinder=paper.surfaces.find(surface=>surface.id==='chuanlu-boom-cylinder')!
      const outward=cylinder.triangles.filter(triangle=>triangle.sourceFaceId==='fold-2')
      assert.ok(outward.length>0&&outward.every(triangle=>triangle.normal.x>.9&&triangle.vertices.every(v=>v.x>8)),
        'The painted cylinder cap faces away from the boom, clear of the glued foot')
    }
    for(const surface of paper.surfaces.filter(surface=>/-wheel-|^haul-tyre-|^tow-[lr]\d|^mixer-[lr]\d|^forklift-[lr]\d|^chuanlu-tipper-[lr]/.test(surface.id))) {
      const disc=surface.triangles.filter(triangle=>triangle.sourceFaceId==='disc')
      if(!disc.length)continue
      const sign=surface.id.endsWith('-inner')?-1:1
      const axis=schema.id==='tingwan-contact-pier'?'z':'x'
      assert.ok(disc.every(triangle=>triangle.normal[axis]*sign*(axis==='z'?-1:1)>.9),`${surface.id}: tyre face prints outside`)
    }
    for (const surface of paper.surfaces.filter(surface => !surface.isAccessory)) {
      if (openPaperShells.has(surface.id)) continue
      assert.ok(surface.edges.every(edge => edge.faces.length === 2), `${consist.id}/${surface.id}: open shell`)
    }
    if (schema.id.startsWith('harbor-city-')) {
      assert.equal(paper.surfaces.filter(surface => surface.id.startsWith('harbor-car-axle-')).length, 2)
      const wheels = schema.parts.filter(part => part.id.startsWith('harbor-car-axle-'))
      for (const axle of wheels) {
        const treads = axle.faces.filter(face => face.id.endsWith('-tread'))
        assert.equal(treads.length, 2)
        assert.ok(treads.every(face => face.vertices3D.every(([, y]) => y === 0)), `${schema.id}: all four treads sit flat`)
      }
      assert.ok(schema.dimensions.width < 20 && schema.dimensions.length < 50, `${schema.id}: fits the city lanes and parking bays`)
      checkAssemblyClearance(paper.surfaces)
    }
    const displayStand = paper.surfaces.filter(surface=>surface.id===DISTRICT_RAIL_DISPLAY.trackId || surface.id.startsWith('district-display-rail-'))
    const suspended = schema.id === SUSPENDED_MONORAIL.id
    if (schema.id === CRANK_WHALE_ID) checkCrankWhale(schema, paper.surfaces)
    else if (displayStand.length) {
      checkAttachmentGraph(paper.surfaces.filter(surface=>!displayStand.includes(surface)), consist.id)
      checkAttachmentGraph(displayStand, 'Folded rail and sleeper bed')
    } else if (suspended) {
      const cabin = paper.surfaces.filter(surface=>surface.id==='lanwan-cabin' || surface.id.startsWith('lanwan-hanger-'))
      const trestle = paper.surfaces.filter(surface=>!cabin.includes(surface))
      checkAttachmentGraph(cabin,'Suspended car and hangers')
      checkAttachmentGraph(trestle,'Overhead beam and pylons')
      // Check withdrawal and insertion along the open beam in both directions.
      for (const offset of [-164,-109,-51,51,109,164]) {
        const moving = cabin.map(surface=>({...surface,triangles:surface.triangles.map(triangle=>({
          ...triangle,vertices:triangle.vertices.map(({x,y,z})=>({x,y,z:z+offset})) as PaperTriangle['vertices'],
        }))}))
        checkAssemblyClearance([...trestle,...moving])
      }
    } else checkAttachmentGraph(paper.surfaces, consist.id)
    const joints = structureJoints[schema.id]
    const ship = extendedWatercraft[schema.id]
    if (ship) checkExtendedWatercraft(schema, ship)
    if (displayStand.length || suspended || joints || ship || targetWildlifeSheets || landmarkSchemaIds.has(schema.id) || [LILY_OF_THE_VALLEY_ID,AIRPORT_TOWER_ID,TWIN_CANOPY_ARENA_ID,DETAILED_RESCUE_LAUNCH_ID,
      'cutwork-paper-swallow','eight-panel-paper-parasol',...Object.values(JIHAI_LANDMARKS),...Object.values(JIHAI_NEIGHBORHOODS),
      ...Object.values(DESTINATION_PIECES)].includes(schema.id)) {
      checkAssemblyClearance(paper.surfaces)
    }
    if (joints) for (const [attached,support] of joints) {
      const feet = paper.surfaces.find(surface=>surface.id===attached)!
      const base = paper.surfaces.find(surface=>surface.id===support)!
      assert.ok(feet.triangles.some(a=>base.triangles.some(b=>hasContact(a,b))), `${attached} must meet ${support}`)
    }
    if (schema.id === TWIN_CANOPY_ARENA_ID) checkCanopyMounts(paper.surfaces)
    if (['swiftwing-test-aircraft','orbital-shuttle-display'].includes(schema.id)) {
      assert.ok(schema.dimensions.length >= 1.4 * schema.dimensions.width, `${schema.id}: fuselage profile`)
    }
    if (schema.id === FOLDWING_BUTTERFLY_ID) checkButterflyMotion(schema)
    const vertices = paper.surfaces.flatMap(surface => surface.vertices)
    for (const [axis, dimension] of [['x', 'width'], ['y', 'height'], ['z', 'length']] as const) {
      const coordinates = vertices.map(vertex => vertex[axis])
      const extent = Math.max(...coordinates) - Math.min(...coordinates)
      assert.ok(Math.abs(extent - schema.dimensions[dimension]) < .15, `${consist.id}: ${dimension} is ${extent} mm`)
    }
    const pages = packConsistToA4Pages(cars)
    if(targetWildlifeSheets) assert.equal(pages.length,targetWildlifeSheets,`${schema.id}: A4 cutting sheets`)
    if (schema.id === HARBOR_CURVE_ROAD.id) {
      assert.equal(pages.length, 3, 'Both halves and their raised sidewalks fit on three A4 cutting sheets')
      assert.equal(paper.parts.length, 6, 'The bend unfolds into six connected pieces')
    }
    if (schema.id === 'coast-rescue-launch') {
      assert.equal(schema.parts.length,3,'The beginner launch should keep its three assemblies')
      assert.equal(pages.length,2,'The beginner launch should still use two cut sheets')
    }
    if (schema.id === LILY_OF_THE_VALLEY_ID || schema.id.startsWith('harbor-city-')) assert.equal(pages.length, 1, `${schema.id}: one A4 cut sheet`)
    if (joints) assert.equal(pages.length,2,consist.id + ': two A4 cutting sheets')
    if (schema.id === FOLDWING_BUTTERFLY_ID || schema.id === SPIRAL_NAUTILUS_ID) {
      assert.equal(pages.length,2,consist.id + ': two A4 cutting sheets')
    }
    if (schema.id === AIRPORT_TOWER_ID || schema.id === TWIN_CANOPY_ARENA_ID) {
      assert.equal(pages.length,2,consist.id + ': two A4 cutting sheets')
      if (schema.id === AIRPORT_TOWER_ID) {
        assert.equal(paper.parts.filter(part=>part.faces.some(face=>face.textureSlot==='tower-glazing')).length,1,
          'The control cab glazing should fold from one continuous belt')
      } else {
        assert.equal(paper.parts.filter(part=>part.kind==='surface' && part.sourcePartId?.startsWith('arena-stand-')).length,4,
          'Each arena stand should have one continuous accordion strip')
      }
    }
    sheetCount += pages.length
    for (const page of pages) for (const { part } of page.placements) {
      const oneOpening = part.kind === 'surface' &&
        (part.sourcePartId === 'tower-antenna' || part.sourcePartId?.startsWith('arena-rib-'))
      const loops = oneOpening ? 2 : part.sourcePartId?.startsWith('butterfly-wing-') ? 7
        : part.sourcePartId === 'nautilus-front' ? 12 : undefined
      const openings = part.kind==='surface' && part.sourcePartId ? structureCutLoops.get(part.sourcePartId) : undefined
      const rescueRail = part.kind === 'surface' && part.sourcePartId?.startsWith('rescue-detail-rail-')
      checkCutOutline(part,consist.id,rescueRail ? 4 : openings ?? loops)
    }

    const surfaceSlots = new Set(paper.surfaces.flatMap(surface => surface.triangles.map(triangle => triangle.textureSlot)))
    const baker = new TextureBaker()
    const customColors = { ...theme.colors, primary: '#13579b' }
    baker.bake({
      theme, consistId: consist.id, surfaceSlots, useCustomColors: true, customColors,
      customText: { enabled: false, kidName: '', destination: '', trainNumber: '' },
    })
    let detailedSlots = 0
    for (const slot of surfaceSlots) {
      const canvas = baker.getSurfaceCanvas(slot, 'head', 0)
      assert.ok(canvas, `${consist.id}: missing texture ${slot}`)
      if (slot==='district-train-side' || slot.startsWith('district-shuttle-side-')) {
        const vertices = paper.surfaces.flatMap(surface=>surface.triangles
          .filter(triangle=>triangle.textureSlot===slot).flatMap(triangle=>triangle.vertices))
        const span = (axis: 'y' | 'z') => {
          const values = vertices.map(vertex=>vertex[axis])
          return Math.max(...values)-Math.min(...values)
        }
        const along=canvas.width/span('z'), up=canvas.height/span('y')
        assert.ok(along>=16 && Math.abs(along-up)<.1, `${consist.id}: vehicle side samples equally in both directions`)
      }
      const stats = paintCounts.get(canvas)!
      assert.equal(stats.base, customColors.primary, `${consist.id}: palette did not reach ${slot}`)
      if (slot.startsWith('city-jihai-') && /-tile-\d+-\d+$/.test(slot)) assert.deepEqual(stats.labels, [], `${slot}: paving uses graphics`)
      if (slot==='moonlake-entrance-sign') assert.ok(stats.labels.includes('月门湖'))
      if (stats.fills > 1) detailedSlots++
    }
    assert.ok(detailedSlots > 0, `${consist.id}: no model artwork was painted`)

    const zipped = await buildPapercraftZipPackage(consist, [theme])
    const roundTrip = await parsePapercraftZipPackage(await zipped.arrayBuffer())
    assert.ok(roundTrip.success, roundTrip.error)
    assert.equal(roundTrip.consist?.defaultThemeId, theme.id)
    assert.deepEqual(roundTrip.consist?.carDefinitions.head.schema, JSON.parse(JSON.stringify(schema)))
    assert.equal(roundTrip.bundledThemes?.[0].nameEn, theme.nameEn)
  }
  console.log(`PASS collection: ${COLLECTION_CONSISTS.length} illustrated models on ${sheetCount} A4 cut sheets, closed outlines, fitted components and package round trips`)
} finally {
  if (previousDocument) Object.defineProperty(globalThis, 'document', previousDocument)
  else Reflect.deleteProperty(globalThis, 'document')
}
