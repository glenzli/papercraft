import { jihaiMetropolis } from './jihaiMetropolis'
import { DESTINATION_KITS } from './destinationKits'
import { LANDMARK_KITS } from './landmarkKits'
import { at, cornerPlacements, hub, sections, turned, type Arm } from './cityStreetLayout'
import { DISTRICT_DECK, DISTRICT_STREET, TRAM_TERMINALS } from '../schema/models/buildings/cityDistrictKit'
import { HARBOR_CAMPUS } from '../schema/models/buildings/harborDistricts'
import { HARBOR_RAIL_CROSSING, HARBOR_TILE } from '../schema/models/buildings/harborCity'
import { HARBOR_CURVE_ROAD, harborBendPoint } from '../schema/models/buildings/harborCurveRoad'
import { HARBOR_ROAD_TURN } from '../schema/models/buildings/harborRoadTurn'
import { URBAN_WALK_LINK } from '../schema/models/buildings/urbanDistrict'
import { HK_TRAM_AXLES } from '../schema/models/consistHKTram'
import { CITY_CANTILEVER_RISER_ID, CITY_RAIL, CITY_RAIL_TERMINAL, CITY_SINGLE_RAIL_BRIDGE, CITY_SLIM_RISER_ID, CURVE_FRAMES, curveFrame, railPoint, type TrackFrame } from '../schema/models/transport/expanded/cityRail'
import { CITY_VEHICLE_MOUNTS, DISTRICT_RAIL_DISPLAY } from '../schema/models/transport/expanded/cityVehicles'
import { TINGWAN } from '../schema/models/buildings/tingwanAirport'

export const CITY_ZONES = {
  station: { zh: '站前枢纽', en: 'Station quarter' },
  tram: { zh: '电车街区', en: 'Tram street' },
  blocks: { zh: '老街商业区', en: 'Commercial streets' },
  west: { zh: '西城生活区', en: 'Westside neighborhood' },
  campus: { zh: '绿廊学区', en: 'Greenway school district' },
  waterfront: { zh: '滨水文化区', en: 'Waterfront quarter' },
  business: { zh: '中央商务区', en: 'Central business district' },
  galleria: { zh: '长汐商圈', en: 'Longtide shopping district' },
  lake: { zh: '月门湖休闲区', en: 'Moonlake park district' },
  residential: { zh: '西城住宅区', en: 'Westside homes' },
  homes: { zh: '南岸居住区', en: 'Southbank homes' },
  industry: { zh: '制造与装卸区', en: 'Works and loading yards' },
  fair: { zh: '游园广场', en: 'Fairground and esplanade' },
  hospital: { zh: '医疗街区', en: 'Hospital quarter' },
  port: { zh: '港口装卸区', en: 'Working harbor' },
  runway: { zh: '跑道与滑行道', en: 'Runway and turnoff' },
  airport: { zh: '航站楼与机坪', en: 'Terminal and apron' },
  bus: { zh: '公交站坪', en: 'Bus platforms' },
  playground: { zh: '儿童乐园', en: 'Play park' },
  assembly: { zh: '精密装配厂', en: 'Assembly hall' },
  research: { zh: '计量研发区', en: 'Metrology campus' },
  summit: { zh: '双脊山道', en: 'Twin Ridge Trail' },
  cascade: { zh: '叠瀑与听水台', en: 'Cascade and lookout' },
  valley: { zh: '峡谷游园', en: 'Ravine garden' },
  taxiway: { zh: '平行滑行道', en: 'Parallel taxiways' },
  concourse: { zh: '登机指廊', en: 'Contact piers' },
  monorail: { zh: '悬挂空轨', en: 'Suspended monorail' },
  construction: { zh: '塔吊、基坑与作业坪', en: 'Crane, excavation and equipment yard' },
  siteAccess: { zh: '工地出入口与道路', en: 'Site access and street' },
}

export type CityZone = keyof typeof CITY_ZONES
export type CityLayer = 'road' | 'plot' | 'curb' | 'structure' | 'rail' | 'vehicle'

export interface CityPlacement {
  modelId: string
  zone: CityZone
  layer: CityLayer
  x: number
  y: number
  z: number
  rotation: number
}

export interface CityKit {
  id: string
  name: string
  nameEn: string
  description: string
  descriptionEn: string
  placements: readonly CityPlacement[]
  liveries?: Readonly<Record<string, string>>
  districtPlans?: boolean
  placementNotes?: readonly { zh: string; en: string }[]
}


const { length: span, centers } = DISTRICT_DECK
const { streetHalfWidth: half, length: streetLength, asphalt } = HARBOR_TILE
const streetX = 172.8
const eastX = streetX + 2 * half + streetLength
const innerPlot = streetX + 2 * half
const outerPlot = eastX + 2 * half
const shoreX = outerPlot + 2 * half
const northZ = -span / 2 - half
const tramZ = (span + streetLength) / 2
const laneX = streetX + 15.2

const first = CURVE_FRAMES[0]
const last = CURVE_FRAMES.at(-1)!
const curveRotation = -first.angle
const [dx, , dz] = railPoint({ x: 0, z: 0, angle: curveRotation }, first.x, 0, first.z)
const curve = { x: centers[1] - dx, z: span / 2 - dz, angle: curveRotation }
const [exitX, , exitZ] = railPoint(curve, last.x, 0, last.z)
const exit = { x: exitX, z: exitZ, angle: curve.angle + last.angle }
const [straightX, , straightZ] = railPoint(exit, 0, 0, CITY_RAIL.straightLength / 2)
const lift = CITY_RAIL.deckHeight - CITY_RAIL.bedHeight
const bogie = curveFrame(CITY_VEHICLE_MOUNTS.train.wheelCenters[1] * DISTRICT_RAIL_DISPLAY.factor / CITY_RAIL.curveRadius)
const [trainX, , trainZ] = railPoint(curve, bogie.x, 0)
const curvePiers = [-.083, 0, .083].map(turn => {
  const point = curveFrame(turn)
  const [x, , z] = railPoint(curve, point.x, 0, point.z)
  return at('city-rail-riser', 'station', 'structure', x, z, 0, curve.angle + turn)
})
const straightPiers = [32, 110].map(distance => {
  const [x, , z] = railPoint(exit, 0, 0, distance)
  return at('city-rail-riser', 'station', 'structure', x, z, 0, exit.angle)
})

const district = [
  at('city-elevated-station-district', 'station', 'rail', 0, 0),
  at('city-rail-viaduct-district', 'station', 'rail', 0, -span),
  ...curvePiers, ...straightPiers,
  at('city-rail-curve', 'station', 'rail', curve.x, curve.z, lift, curve.angle),
  at('city-rail-straight', 'station', 'rail', straightX, straightZ, lift, exit.angle),
  at('district-commuter-railcar-display', 'station', 'vehicle', trainX, trainZ, lift, curve.angle),
  at('city-bus-stop-district', 'station', 'road', streetX, 0),
  at('city-footbridge-district', 'station', 'structure', streetX, 70.4),
  at('district-shuttle-minibus-district', 'station', 'vehicle', laneX, -14.4, asphalt),
  at('district-corner-bookshop-district', 'station', 'plot', innerPlot, -49.6),
  at(TRAM_TERMINALS.north, 'tram', 'road', streetX, tramZ),
  at('hk-tram', 'tram', 'vehicle', streetX + DISTRICT_STREET.tramX, tramZ + 10, asphalt + HK_TRAM_AXLES.drop),
  at('district-shuttle-minibus-district', 'tram', 'vehicle', laneX, tramZ - 10, asphalt),
  at('district-pocket-park-district', 'tram', 'plot', innerPlot, 148.8),
]

// All junctions use the same square footprint and asymmetric curbs. Closed arms
// get a physical cap; open arms meet the next street at the full tile boundary.
const westX = streetX - (2 * streetLength + 4 * half)
const overpassZ = -2 * span
const northBelt = overpassZ + HARBOR_RAIL_CROSSING.roadOffset
const southBelt = tramZ + 1.5 * streetLength + streetLength + half
const easternStreet = northZ + half + streetLength / 2
const greenwayEnd = northBelt + half + 4 * streetLength
const schoolX = -97.6
const teachingZ = greenwayEnd + HARBOR_CAMPUS.teachingDepth / 2
const fieldZ = greenwayEnd + HARBOR_CAMPUS.teachingDepth + HARBOR_CAMPUS.playDepth / 2
const parkingZ = easternStreet + 3.5 * streetLength + HARBOR_CAMPUS.parkingDepth / 2
const groveZ = northBelt + half + HARBOR_CAMPUS.groveLength / 2
const forecourtZ = groveZ + HARBOR_CAMPUS.groveLength / 2 + HARBOR_CAMPUS.plazaDepth / 2
const bendZ = southBelt - half - HARBOR_CURVE_ROAD.halfLength
const [bendLaneX] = harborBendPoint(0, -15.6)

function raisedRun(start: TrackFrame, straights: number, clearRoads: readonly number[] = [], pierModel = 'city-rail-riser',
  terminalPier = 'city-rail-riser') {
  function piece(id: string, distance: number, layer: 'rail' | 'structure') {
    const [x, , z] = railPoint(start, 0, 0, distance)
    return at(id, 'station', layer, x, z, layer === 'rail' ? lift : 0, start.angle)
  }
  const length = CITY_RAIL.straightLength
  const out: CityPlacement[] = []
  for(const z of clearRoads) {
    const distance=(z-start.z)/Math.cos(start.angle)
    const [x] = railPoint(start,0,0,distance)
    out.push(at(CITY_SINGLE_RAIL_BRIDGE.id,'station','structure',x,z,0,start.angle))
  }
  for (let i = 0; i < straights; i++) {
    const base = i * length
    out.push(piece('city-rail-straight', base+length/2, 'rail'))
    const offsets = pierModel===CITY_SLIM_RISER_ID ? [60,115] : [25,75,119]
    for (const offset of offsets) {
      const pier = piece(pierModel, base+offset, 'structure')
      if (out.some(other => other.layer === 'structure' && Math.hypot(other.x-pier.x,other.z-pier.z) < 39)) continue
      if (clearRoads.every(z => Math.abs(pier.z-z) > CITY_SINGLE_RAIL_BRIDGE.length/2+16)) out.push(pier)
    }
  }
  const last = straights * length
  out.push(piece(CITY_RAIL_TERMINAL.id,last+CITY_RAIL_TERMINAL.length/2,'rail'))
  for (const offset of [18,54]) out.push(piece(terminalPier,last+offset,'structure'))
  return out
}

const westLine = { x: centers[0], z: span/2, angle: 0 }
const eastLine = { x: exitX + CITY_RAIL.straightLength*Math.sin(exit.angle), z: exitZ + CITY_RAIL.straightLength*Math.cos(exit.angle), angle: exit.angle }
const southernBelt = southBelt + 2*half + streetLength
const farBelt = southernBelt + 2*half + streetLength


function belt(z: number, side: 'north' | 'south') {
  return [
    ...hub('west', westX, z, side === 'north' ? ['north','west'] : ['west']),
    ...hub('blocks', streetX, z, side === 'north' ? ['north'] : []),
    ...hub('waterfront', eastX, z, side === 'north' ? ['north','east'] : ['east']),
    ...sections('west', westX + half, z, true, 'street', 'link', 'street'),
    ...sections('blocks', streetX + half, z, true, 'street'),
  ]
}

function southernExtension() {
  const corner = cornerPlacements({x:westX,z:southernBelt+half,angle:0}, 'homes')
  return [
    ...[westX,streetX,eastX].flatMap((x,i) => {
      const zone = (['homes','business','industry'] as const)[i]
      const closed: Arm[] = i===0 ? ['west'] : i===2 ? ['east'] : []
      return [
        ...sections(zone,x,southBelt+half,false,'street'),
        ...hub(zone,x,southernBelt,closed),
        ...(i===0 ? corner : [
          ...sections(zone,x,southernBelt+half,false,'street'),
          ...hub(zone,x,farBelt,[...closed,'south']),
        ]),
      ]
    }),
    ...sections('homes',westX+half,southernBelt,true,'street','link','street'),
    ...sections('homes',westX+half+streetLength,farBelt,true,'link','street'),
    ...[southernBelt,farBelt].flatMap(z=>sections('business',streetX+half,z,true,'street')),
    at('city-yunqiao-exchange','business','plot',-203,(southBelt+southernBelt)/2),
    at('setback-skyscraper','business','plot',-83,(southBelt+southernBelt)/2-14),
    at('city-tide-wheel','fair','plot',299.2,(southBelt+southernBelt)/2),
    at('city-sunset-courtyard','homes','plot',-96,(southernBelt+farBelt)/2-4.4),
    at('city-southbank-plaza','homes','plot',55.2,(southernBelt+farBelt)/2),
    at('city-rivet-works','industry','plot',299.2,(southernBelt+farBelt)/2,0,Math.PI/2),
    at('harbor-city-estate','homes','vehicle',-113,farBelt-16,asphalt,Math.PI/2),
    at('harbor-city-taxi','business','vehicle',-100,southernBelt+15.2,asphalt,Math.PI/2),
    at('harbor-city-van','industry','vehicle',eastX-17.6,(southernBelt+farBelt)/2,asphalt,Math.PI),
    at('harbor-city-hatch','fair','vehicle',eastX-17.6,(southBelt+southernBelt)/2,asphalt,Math.PI),
  ]
}

const harbor = [
  ...district,
  ...belt(northBelt, 'north'),
  ...belt(southBelt, 'south'),
  at('city-harbor-rail-overpass', 'station', 'rail', 0, overpassZ),
  ...raisedRun(westLine,4,[southBelt],CITY_SLIM_RISER_ID),
  ...raisedRun(eastLine,2,[southBelt],'city-rail-riser',CITY_CANTILEVER_RISER_ID),
  ...sections('west', westX, northBelt + half, false, 'street', 'link', 'street', 'avenue'),
  at(HARBOR_CURVE_ROAD.id, 'west', 'road', westX, bendZ),
  ...sections('blocks', streetX, northBelt + half, false, 'street'),
  ...sections('waterfront', eastX, northBelt + half, false, 'street'),
  ...hub('blocks', streetX, northZ, ['west']),
  ...hub('waterfront', eastX, northZ, ['east']),
  ...sections('blocks', streetX + half, northZ, true, 'street'),
  at('city-inset-track-street', 'tram', 'road', streetX, tramZ + streetLength),
  at(TRAM_TERMINALS.south, 'tram', 'road', streetX, tramZ + 2*streetLength),
  ...sections('waterfront', eastX, northZ + half, false, 'street', 'street', 'street', 'avenue'),
  at('district-shuttle-minibus-district', 'blocks', 'vehicle', eastX + 15.2, easternStreet + 27, asphalt, Math.PI),
  at('district-shuttle-minibus-district', 'west', 'vehicle', westX + 15.2, -218, asphalt),
  at('city-harbor-office', 'tram', 'plot', innerPlot, 276.8),
  at('city-harbor-food-court', 'tram', 'plot', innerPlot, 445.6),
  at('city-harbor-workshops', 'blocks', 'plot', innerPlot, -280.8),
  at('city-harbor-cafe', 'blocks', 'plot', eastX - 2 * half, 43.2),
  at('city-harbor-market', 'west', 'plot', westX - 2 * half, -274.4),
  at('city-harbor-post-office', 'west', 'plot', westX + 2 * half, -69.6),
  at('city-harbor-apartments', 'west', 'plot', westX + 2 * half, 145.2),
  at('city-harbor-fire-station', 'west', 'plot', westX + 2 * half, -229.6),
  ...[0, 1, 2, 3].map(i => at('city-harbor-rail-walk', 'west', 'plot', -104, northBelt + half + (i + .5) * streetLength)),
  at('city-harbor-rowhouses', 'west', 'plot', westX - half - 46, 19.2, 0, Math.PI / 2),
  at('arched-glasshouse', 'west', 'plot', westX - 2 * half, 175.2),
  at('city-harbor-canopy-square','west','plot',westX-2*half,-142),
  at('city-harbor-sports-hall', 'west', 'plot', westX + 2 * half, 418.4),
  at('city-harbor-library', 'waterfront', 'plot', outerPlot, easternStreet),
  at('city-harbor-hotel', 'waterfront', 'plot', outerPlot, easternStreet + streetLength, 0, Math.PI),
  at('city-harbor-terrace-garden', 'waterfront', 'plot', outerPlot, easternStreet + streetLength * 2),
  at('city-harbor-primary-school', 'campus', 'plot', schoolX, teachingZ),
  at('city-harbor-school-grounds', 'campus', 'plot', schoolX, fieldZ),
  at('city-harbor-north-grove', 'station', 'plot', streetX - half - HARBOR_CAMPUS.groveHalfWidth, groveZ),
  at('city-harbor-station-plaza', 'station', 'plot', streetX - half - HARBOR_CAMPUS.plazaWidth / 2, forecourtZ),
  at('city-harbor-rain-garden', 'waterfront', 'plot', outerPlot, easternStreet + 3 * streetLength),
  at('city-harbor-parking-court', 'waterfront', 'plot', outerPlot, parkingZ),
  at('harbor-city-hatch', 'waterfront', 'vehicle', outerPlot - 32, parkingZ - 4, HARBOR_TILE.curbHeight, Math.PI),
  at('harbor-city-van', 'waterfront', 'vehicle', outerPlot + 37, parkingZ - 4, HARBOR_TILE.curbHeight),
  at('harbor-city-estate', 'campus', 'vehicle', schoolX, southBelt + 15.2, asphalt, Math.PI / 2),
  at('harbor-city-taxi', 'tram', 'vehicle', laneX, 463, asphalt),
  at('harbor-city-hatch', 'west', 'vehicle', westX + bendLaneX, bendZ, asphalt, Math.PI),
  at('harbor-city-van', 'blocks', 'vehicle', eastX - 17.6, 112, asphalt, Math.PI),
  ...[0, 1, 2, 3].map(i => at('city-harbor-quay', 'waterfront', 'plot', shoreX, easternStreet + i * streetLength)),
  at('harbor-ferry', 'waterfront', 'vehicle', shoreX + 35, easternStreet + streetLength, HARBOR_TILE.waterLevel),
  ...southernExtension(),
]


function fairRoads() {
  const { radius } = HARBOR_ROAD_TURN
  const reach = radius + streetLength*Math.SQRT1_2
  let cursor: TrackFrame = { x:-streetLength-reach,z:-streetLength,angle:0 }
  const placements: CityPlacement[] = []
  function march(distance: number) {
    const [x, , z] = railPoint(cursor,0,0,distance)
    cursor={...cursor,x,z}
  }
  function straight(model: string) {
    const [x, , z] = railPoint(cursor,0,0,streetLength/2)
    placements.push(at(model,'fair','road',x,z,0,cursor.angle))
    march(streetLength)
  }
  for(let side=0;side<4;side++) {
    straight(side===0 ? TRAM_TERMINALS.north : 'city-harbor-road')
    straight(side===0 ? TRAM_TERMINALS.south : 'city-harbor-road')
    placements.push(...cornerPlacements(cursor,'fair'))
    const diagonal = turned(cursor)
    const [x, , z] = railPoint(diagonal,0,0,streetLength)
    cursor = turned({...diagonal,x,z})
  }
  return placements
}

const fairReach=streetLength+HARBOR_ROAD_TURN.radius+streetLength*Math.SQRT1_2
const coastZ=fairReach-half-72
const wheelPlotZ=fairReach-half-60
const theatreZ=wheelPlotZ-60-URBAN_WALK_LINK.length-60
const fairTown: CityPlacement[] = [
  ...fairRoads(),
  at('hk-tram','tram','vehicle',-fairReach+DISTRICT_STREET.tramX,12,asphalt+HK_TRAM_AXLES.drop),
  at('city-tide-wheel','fair','plot',-29,wheelPlotZ),
  at(URBAN_WALK_LINK.id,'fair','plot',-29,wheelPlotZ-60-URBAN_WALK_LINK.length/2),
  at('city-harbor-parking-court','fair','plot',-fairReach+2*half,82),
  at('city-harbor-market','blocks','plot',fairReach-2*half,82,0,-Math.PI/2),
  at('city-harbor-library','waterfront','plot',88.8,coastZ),
  at('city-harbor-rain-garden','fair','plot',-122,95),
  at('city-harbor-terrace-garden','fair','plot',-26,-fairReach+half+HARBOR_TILE.parkDepth/2),
  at('city-harbor-canopy-square','fair','plot',86.4,-fairReach+half+HARBOR_TILE.parkDepth/2),
  at('city-sunset-courtyard','homes','plot',-126.4,-48),
  at('city-harbor-cafe','blocks','plot',98.8,9),
  at('city-southbank-plaza','fair','plot',-10,theatreZ),
  at('harbor-city-hatch','fair','vehicle',-fairReach+15.2,-37,asphalt),
  at('harbor-city-taxi','fair','vehicle',fairReach-15.2,86,asphalt,Math.PI),
  at('harbor-city-van','fair','vehicle',54,fairReach-17.6,asphalt,Math.PI/2),
  ...[-72,72].map(x=>at('city-harbor-quay','waterfront','plot',x,fairReach+2*half,0,-Math.PI/2)),
  at('harbor-ferry','waterfront','vehicle',-18,fairReach+2*half+35,HARBOR_TILE.waterLevel,-Math.PI/2),
]

const worksSpace=2*half+streetLength
const worksX=worksSpace
const worksRailX=-216
const worksTown: CityPlacement[] = [
  ...[-worksSpace,0,worksSpace].flatMap((z,i)=>[
    ...hub('industry',0,z,['west',...(i===0?['north' as const]:i===2?['south' as const]:[])]),
    ...hub('industry',worksX,z,['east',...(i===0?['north' as const]:i===2?['south' as const]:[])]),
    ...sections('industry',half,z,true,'street'),
  ]),
  ...[0,worksX].flatMap(x=>[-worksSpace,0].flatMap(z=>sections('industry',x,z+half,false,'street'))),
  at('city-rail-viaduct-district','station','rail',worksRailX,-span),
  at('city-elevated-station-district','station','rail',worksRailX,0),
  at('city-rail-viaduct-district','station','rail',worksRailX,span),
  at('district-commuter-railcar-display','station','vehicle',worksRailX+centers[1],20,lift),
  at(URBAN_WALK_LINK.id,'station','plot',-half-URBAN_WALK_LINK.length/2,0,0,Math.PI/2),
  at('city-rivet-works','industry','plot',worksX/2,-worksSpace/2,0,Math.PI/2),
  at('city-harbor-workshops','industry','plot',worksX+2*half,-worksSpace/2,0,Math.PI/2),
  at('city-sunset-courtyard','homes','plot',worksX/2,worksSpace/2,0,Math.PI/2),
  at('city-harbor-post-office','blocks','plot',worksX+2*half+1.6,worksSpace/2,0,Math.PI/2),
  at('city-harbor-parking-court','industry','plot',-2*half,-worksSpace/2),
  at('city-harbor-rail-walk','station','plot',-2*half,worksSpace/2,0,Math.PI),
  at('district-corner-bookshop-district','blocks','plot',worksX+2*half,0),
  at('harbor-city-van','industry','vehicle',worksX-15.2,-worksSpace/2+18,asphalt,Math.PI),
  at('harbor-city-estate','homes','vehicle',16.5,worksSpace/2,asphalt),
  at('district-shuttle-minibus-district','station','vehicle',-17.6,-68,asphalt),
]

export const CITY_KITS: readonly CityKit[] = [
  {
    id: 'yunqiao-harbor-city', name: '云桥港城', nameEn: 'Yunqiao Harbor City',
    description: '约 1:100 的沿水城市，北站、中央商务区、南岸居住区、滨水摩天轮与工场连成街网。',
    descriptionEn: 'A 1:100 waterfront city with a through station, a business district, Southbank homes, a waterfront wheel and engineering works.',
    placements: harbor,
    liveries: { 'harbor-ferry-consist': 'ferry-terracotta-quay' },
  },
  {
    id: 'yunqiao-station-quarter', name: '云桥站前街区', nameEn: 'Yunqiao Station Quarter',
    description: '从云桥站和弯轨出发，拼到电车街、转角书店和口袋公园。',
    descriptionEn: 'Start with Yunqiao station and its curved railway, then add a tram street, corner bookshop and pocket park.',
    placements: [...district,...raisedRun(westLine,2,[],CITY_SLIM_RISER_ID),...raisedRun(eastLine,0),
      at(TRAM_TERMINALS.south,'tram','road',streetX,tramZ+streetLength)],
  },
  {
    id:'haijiao-fair-town',name:'海岬游园镇',nameEn:'Cape Esplanade',
    description:'八段 45° 弯道串起斜向环街，混行电车沿西街到站折返。游园、摩天轮和码头连成海岬周末路线。',
    descriptionEn:'An eight-bend diagonal ring, a mixed-traffic tram and a waterfront walk linking an observation wheel with the pier.',
    placements:fairTown,liveries:{'harbor-ferry-consist':'ferry-terracotta-quay'},
  },
  {
    id:'rivet-bay-works',name:'铆湾制造镇',nameEn:'Rivet Bay Works',
    description:'机电工场、临街作坊、工人住宅和高架通勤线围着两组街环。双线铁路贯穿镇区，两端留出续接口。',
    descriptionEn:'Two street loops connect the works, workshops, homes and a through commuter line with twin-track exits at both edges.',
    placements:worksTown,
  },
  jihaiMetropolis,
  ...DESTINATION_KITS,
  ...LANDMARK_KITS,
]

export function cityKitCounts(kit: CityKit) {
  const counts = new Map<string, number>()
  for (const { modelId } of kit.placements) counts.set(modelId, (counts.get(modelId) ?? 0) + 1)
  return counts
}

/** Preview omits loose connectors and the optional stand that comes with the individual car. */
export function cityPartInPlace(partId: string, modelId: string) {
  if (/key(?:-\d+)?$/.test(partId)) return false
  if (modelId === 'district-commuter-railcar-display-consist') {
    return partId !== DISTRICT_RAIL_DISPLAY.trackId && !partId.startsWith('district-display-rail-')
  }
  if (modelId === TINGWAN.jetId) return !partId.startsWith('jet-stand-')
  return true
}

export function cityKitFromSearch(search: string) {
  return CITY_KITS.find(kit => kit.id === new URLSearchParams(search).get('kit'))
}

export function cityKitPreviewUrl(id: string) {
  return `${import.meta.env.BASE_URL}city-kits/${id}.webp`
}
