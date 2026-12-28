import type { CityKit, CityPlacement, CityZone } from './cityKits'
import { at, cornerPlacements, hub, type Arm } from './cityStreetLayout'
import { COLLECTION_CONSISTS } from '../schema/models/collections'
import { DISTRICT_DECK, DISTRICT_STREET, METRO_TRAM } from '../schema/models/buildings/cityDistrictKit'
import { HARBOR_RAIL_CROSSING, HARBOR_TILE, METRO_ROAD } from '../schema/models/buildings/harborCity'
import { HARBOR_CAMPUS } from '../schema/models/buildings/harborDistricts'
import { HARBOR_ROAD_TURN } from '../schema/models/buildings/harborRoadTurn'
import { JIHAI_LANDMARKS, JIHAI_PLOTS, MOONLAKE_WHEEL } from '../schema/models/buildings/jihaiLandmarks'
import { JIHAI_NEIGHBORHOODS } from '../schema/models/buildings/jihaiNeighborhoods'
import { JIHAI_WALK } from '../schema/models/buildings/metropolisDistrict'
import { URBAN_WALK_LINK } from '../schema/models/buildings/urbanDistrict'
import { HK_TRAM_AXLES } from '../schema/models/consistHKTram'
import { CITY_RAIL } from '../schema/models/transport/expanded/cityRail'

const { streetHalfWidth: edge, length: shortRoad, asphalt } = HARBOR_TILE
const pitch = 2 * DISTRICT_DECK.length
const rows = Array.from({ length:6 },(_,i)=>(i-2.5)*pitch)
const smallStreet = { id:'city-harbor-road', length:shortRoad }
const grandStreet = { id:'city-harbor-avenue', length:DISTRICT_DECK.length }
const across = [METRO_ROAD.avenue,smallStreet,METRO_ROAD.avenue,grandStreet,METRO_ROAD.avenue]
const columnPitch = (block:number)=>2*(edge+across[block].length)
const columns = [-pitch/2-columnPitch(1)-columnPitch(0),-pitch/2-columnPitch(1),-pitch/2,
  pitch/2,pitch/2+columnPitch(3),pitch/2+columnPitch(3)+columnPitch(4)]
const last = rows.length-1
const tramColumn = 4
const south = rows[last]
const chamferReach = HARBOR_ROAD_TURN.radius + shortRoad * Math.SQRT1_2

const zones: readonly CityZone[][] = [
  ['campus','campus','station','business','waterfront'],
  ['residential','campus','station','business','waterfront'],
  ['residential','hospital','station','galleria','waterfront'],
  ['lake','lake','station','industry','port'],
  ['lake','lake','station','industry','port'],
]

function zoneAt(row: number, column: number) {
  return zones[Math.min(row,last-1)][Math.min(column,last-1)]
}

const office='city-harbor-office'
const green='city-jihai-water-court'
const hall='city-jihai-forum'
const plaza='city-harbor-canopy-square'
const warehouse='city-rivet-works'
const market='city-harbor-market'
const coffee='city-harbor-cafe'
const garden='city-harbor-terrace-garden'
const works='city-harbor-workshops'
const sports='city-harbor-sports-hall'
const school='city-harbor-primary-school'
const grounds='city-harbor-school-grounds'
const theatre='city-southbank-plaza'
const bookshop='district-corner-bookshop-district'
const pocket='district-pocket-park-district'
const fire='city-harbor-fire-station'
const post='city-harbor-post-office'
const park='city-harbor-rain-garden'
const food='city-harbor-food-court'
const hotel='city-harbor-hotel'
const library='city-harbor-library'
const lot='city-harbor-parking-court'
const oldBlock='city-harbor-apartments'
const conservatory='arched-glasshouse'
const wheel='city-tide-wheel'
const grove='city-harbor-north-grove'
const railWalk='city-harbor-rail-walk'
const hospital='city-jihai-general-hospital'
const crane='city-jihai-gantry-yard'
const kiosk='corner-coffee-kiosk'

type Frontages = readonly [north: readonly string[],south: readonly string[]]
const plots: readonly Frontages[][] = [
  [
    [[],[]],
    [[],[]],
    [[],[]],
    [[],[]],
    [[hall,library],[hotel,park]],
  ],
  [
    [[],[]],
    [[],[]],
    [[],[]],
    [[],[]],
    [[hotel,coffee],[garden,'waterfront-aquarium']],
  ],
  [
    [[],[]],
    [[],[]],
    [[],[]],
    [[],[]],
    [[market,'hilltop-observatory'],[garden,library]],
  ],
  [
    [[],[]],
    [[],[]],
    [[],[]],
    [[warehouse,lot],[works,fire,food]],
    [[],[]],
  ],
  [
    [[],[]],
    [[],[]],
    [[],[]],
    [[warehouse,food],[works,market,lot]],
    [[fire,works,coffee],[warehouse,lot]],
  ],
]

const footprints = new Map(COLLECTION_CONSISTS.map(consist => {
  const part=consist.carDefinitions.head.schema.parts
  const vertices=part.flatMap(piece=>piece.faces.flatMap(face=>face.vertices3D))
  const x=vertices.map(v=>v[0]), z=vertices.map(v=>v[2])
  return [consist.id, {left:Math.min(...x),right:Math.max(...x),rear:Math.min(...z),front:Math.max(...z)}]
}))

function frontage(models: readonly string[], zone: CityZone, x0: number, x1: number, z: number, north: boolean) {
  const parts=models.map(id=>{
    const size=footprints.get(`${id}-consist`)
    if(!size) throw new Error(`Missing metropolitan plot ${id}`)
    return {id,size,width:size.right-size.left}
  })
  const free=x1-x0-parts.reduce((sum,part)=>sum+part.width,0)
  const gap=free/(parts.length+1)
  if (gap<0) throw new Error(`Frontage exceeds its block: ${models.join(', ')}`)
  let x=x0+gap
  return parts.map(({id,size,width})=>{
    const minX=north ? -size.right : size.left
    const front=z+(north ? size.front : -size.front)
    const place=at(id,zone,'plot',x-minX,front,0,north ? Math.PI : 0)
    x+=width+gap
    return place
  })
}

function campus() {
  const x0=columns[0]+edge, x1=columns[2]-edge
  const north=rows[0]+edge, street=rows[1]-edge, south=rows[2]-edge
  const playLength=HARBOR_CAMPUS.playDepth+HARBOR_CAMPUS.gateDepth
  const schoolZ=street-playLength-HARBOR_CAMPUS.teachingDepth/2
  const schoolX=x0+HARBOR_CAMPUS.halfWidth+12
  const playingZ=schoolZ+HARBOR_CAMPUS.teachingDepth/2+HARBOR_CAMPUS.playDepth/2
  const groveX=columns[1]+134, groveZ=rows[1]-34
  const groveSize=footprints.get(`${grove}-consist`)!
  const groveWest=groveX+groveSize.left
  const greenwayZ=groveZ+groveSize.front-footprints.get(`${railWalk}-consist`)!.rear
  const stage=footprints.get(`${theatre}-consist`)!
  return [
    at(school,'campus','plot',schoolX,schoolZ),
    at(grounds,'campus','plot',schoolX,playingZ),
    ...frontage([library,conservatory,green,bookshop],'campus',x0+166,x1,north,true),
    at(theatre,'campus','plot',groveWest-JIHAI_WALK.length-stage.right,street-stage.front),
    at(JIHAI_WALK.id,'campus','plot',groveWest-JIHAI_WALK.length/2,rows[1]-120,0,Math.PI/2),
    at(grove,'campus','plot',groveX,groveZ),
    at(garden,'campus','plot',columns[1]+254,rows[1]-67,0,Math.PI),
    at(pocket,'campus','plot',columns[1]+256,rows[1]+69),
    ...frontage([sports,kiosk],'campus',columns[1]+edge,x1,south,false),
    at(railWalk,'campus','plot',groveX,greenwayZ),
  ]
}

const railStopRows=[1,3]
const stoppedAt = (row: number)=>rows[row]+DISTRICT_DECK.length-HARBOR_RAIL_CROSSING.roadOffset

function plotsAlongRail(row:number,north:number,south:number) {
  const inner=60
  const westPlots = [pocket, oldBlock, market, library, bookshop]
  const eastPlots = [post, market, food, garden, theatre]
  const westNorth=[bookshop,coffee,post,pocket,park]
  const eastNorth=[coffee,fire,food,bookshop,plaza]
  const zone=zoneAt(row,2)
  const low=columns[2]+edge,high=columns[3]-edge
  const out=[
    ...frontage([westNorth[row]],zone,low,-inner,north,true),
    ...frontage([westPlots[row]],zone,low,-inner,south,false),
    ...frontage([eastNorth[row]],zone,inner,high,north,true),
    ...frontage([eastPlots[row]],zone,inner,high,south,false),
  ]
  if (railStopRows.includes(row)) {
    const z=stoppedAt(row)
    out.push(
      at(URBAN_WALK_LINK.id, 'station', 'plot',-52.8-URBAN_WALK_LINK.length/2,z,0,Math.PI/2),
      at(URBAN_WALK_LINK.id, 'station', 'plot',52.8+URBAN_WALK_LINK.length/2,z,0,Math.PI/2),
    )
  }
  return out
}

function financialDistrict() {
  const x=(columns[3]+columns[4])/2
  const z=rows[1]
  return [
    at(JIHAI_LANDMARKS.skyline,'business','plot',x,z),
    at('city-jihai-financial-tower','business','plot',x+103,z-79),
    at('setback-skyscraper','business','plot',x-128,z+113),
    at('city-yunqiao-exchange','business','plot',x+8,z+99),
    at(office,'business','plot',x+148,z+119),
    at(hall,'business','plot',x-118,z-248),
    at(green,'business','plot',x+126,z-262),
    at(plaza,'business','plot',x-125,z+262),
    at('city-harbor-station-plaza','business','plot',x+145,z+257),
  ]
}

function lakeDistrict() {
  const x=(columns[0]+columns[2])/2, z=rows[4]
  const [wheelX,wheelZ]=MOONLAKE_WHEEL
  return [
    at(JIHAI_LANDMARKS.park,'lake','plot',x,z),
    at(wheel,'lake','plot',x+wheelX,z+wheelZ,0,Math.PI/2),
    at('twin-canopy-arena','lake','plot',x+244,z-235),
    at(conservatory,'lake','plot',x-287,z-136,0,Math.PI/2),
    at(kiosk,'lake','plot',x+294,z-20,0,-Math.PI/2),
  ]
}

function westsideHomes() {
  const x=(columns[0]+columns[1])/2
  return [
    at(JIHAI_NEIGHBORHOODS.terraces,'residential','plot',x,(rows[1]+rows[2])/2),
    at(JIHAI_NEIGHBORHOODS.linden,'residential','plot',x,(rows[2]+rows[3])/2),
  ]
}

function hospitalCourts() {
  const left=columns[1]+edge,right=columns[2]-edge
  const north=rows[2]+edge,south=rows[3]-edge
  return [
    at(JIHAI_NEIGHBORHOODS.clinic,'hospital','plot',(left+right)/2,(north+south)/2),
    ...frontage([hospital],'hospital',left,right,north,true),
  ]
}

function cityBlocks() {
  const blocks=plots.flatMap((line,row)=>line.flatMap(([northLots,southLots],column)=>{
    const x0=columns[column]+edge, x1=columns[column+1]-edge
    const north=rows[row]+edge, south=rows[row+1]-edge
    if ((row===0 && column<=1) || (row===1 && column===1) || (row>=3 && column<=1) || (column===3 && row<=2)) return []
    if (column===2) return plotsAlongRail(row,north,south)
    if (row===3 && column===4) {
      const x=(x0+x1)/2,z=(north+south)/2
      return [
        at(JIHAI_NEIGHBORHOODS.freight,'port','plot',x,z),
        at('harbor-city-van','port','vehicle',x+21.5,z+125),
        at('harbor-city-estate','port','vehicle',x+93.5,z+125),
      ]
    }
    const zone=zoneAt(row,column)
    return [
      ...frontage(northLots,zone,x0,x1,north,true),
      ...frontage(southLots,zone,x0,x1,south,false),
      ...(row===4 && column===4 ? [at(food,'port','plot',x0+264,(north+south)/2-6.6,0,-Math.PI/2)] : []),
    ]
  }))
  const mallX=columns[tramColumn]-edge-JIHAI_PLOTS[JIHAI_LANDMARKS.galleria].width/2
  return [...blocks,...campus(),...westsideHomes(),...hospitalCourts(),...financialDistrict(),
    at(JIHAI_LANDMARKS.galleria,'galleria','plot',mallX,(rows[2]+rows[3])/2),...lakeDistrict()]
}

// The campus, finance square and lake replace local links inside their plots.
const eastLink=(row:number,column:number)=>!(row===1 && (column===1 || column===3)) && !(row===4 && column<=1)
const southLink=(row:number,column:number)=>!(column===1 && (row===0 || row>=3))

function streetsAndJunctions() {
  const out:CityPlacement[]=[]
  for (const [row,z] of rows.entries()) {
    for (const [column,x] of columns.entries()) {
      const zone=zoneAt(row,column)
      if (!(row===last && column===0) && !(row===4 && column===1)) {
        const closed:Arm[]=[]
        if (row===0 || !southLink(row-1,column)) closed.push('north')
        if (row===last || !southLink(row,column)) closed.push('south')
        if (column===0 || !eastLink(row,column-1)) closed.push('west')
        if (column===last || !eastLink(row,column)) closed.push('east')
        const tram=column===tramColumn && row>0 && row<last
        out.push(...hub(tram?'tram':zone,x,z,closed,tram?METRO_TRAM.junction:undefined))
      }
      if (column<last && eastLink(row,column)) {
        if (row===last && column===0) {
          out.push(at(METRO_ROAD.approach.id,zone,'road',x+chamferReach+METRO_ROAD.approach.length/2,z,0,Math.PI/2))
        } else for (const n of [0,1]) {
          const section=across[column]
          out.push(at(section.id,zone,'road',x+edge+section.length*(n+.5),z,0,Math.PI/2))
        }
      }
      if (row===last || !southLink(row,column)) continue
      if (column===0 && row===last-1) {
        out.push(at(METRO_ROAD.approach.id,'lake','road',x,z+edge+METRO_ROAD.approach.length/2))
        out.push(...cornerPlacements({x,z:south-chamferReach,angle:0},'lake'))
      } else for (const n of [0,1]) {
        const isTram=column===tramColumn
        const tramModel=row===0 && n===0 ? METRO_TRAM.north : row===last-1&&n===1 ? METRO_TRAM.south : METRO_TRAM.straight
        out.push(at(isTram ? tramModel : METRO_ROAD.avenue.id,isTram?'tram':zone,'road',x,z+edge+METRO_ROAD.avenue.length*(n+.5)))
      }
    }
  }
  return out
}

function railSpine() {
  const span=DISTRICT_DECK.length
  const roadOffset=HARBOR_RAIL_CROSSING.roadOffset
  return rows.flatMap((z,row)=>{
    const crossing=at('city-harbor-rail-overpass','station','rail',0,z-roadOffset)
    if (row===last) return [crossing]
    const stop=railStopRows.includes(row)
    return [crossing,at(stop?'city-elevated-station-district':'city-rail-viaduct-district','station','rail',0,z+span-roadOffset)]
  })
}

function waterfront() {
  const shore=columns[last]+edge
  const landEnd=shore+JIHAI_WALK.length
  const quayX=landEnd+edge
  const tiles=[
    ['harbor-lighthouse',-1080],
    [library,-936],[park,-792],[food,-648],[hotel,-504],[green,-360],
    [plaza,-216],[theatre,-72],[garden,72],[bookshop,216],
  ] as const
  const shorePlots = tiles.map(([id,z]) => {
    const size=footprints.get(`${id}-consist`)!
    return { site:at(id,'waterfront','plot',landEnd+size.rear,z,0,-Math.PI/2), left:z+size.left, right:z+size.right }
  })
  const port=[
    at(works,'port','plot',landEnd-52,360,0,-Math.PI/2),
    at(crane,'port','plot',landEnd-72,504),
    at(crane,'port','plot',landEnd-72,648),
    at(warehouse,'port','plot',landEnd-66,792,0,-Math.PI/2),
    at(lot,'port','plot',landEnd+footprints.get(`${lot}-consist`)!.rear,936,0,-Math.PI/2),
    at(works,'port','plot',landEnd-52,1080,0,-Math.PI/2),
  ]
  return [
    ...shorePlots.map(({site})=>site),
    ...shorePlots.slice(1).flatMap(({left},i)=>{
      const {right}=shorePlots[i]
      return left-right>=JIHAI_WALK.width
        ? [at(JIHAI_WALK.id,'waterfront','plot',shore+JIHAI_WALK.length/2,(left+right)/2,0,Math.PI/2)] : []
    }),
    ...tiles.map(([,z])=>at('city-harbor-quay','waterfront','plot',quayX,z)),
    ...port,
    ...port.map(({z})=>at('city-harbor-quay','port','plot',quayX,z)),
    at('harbor-ferry','waterfront','vehicle',quayX+35,-589,HARBOR_TILE.waterLevel),
    at('feeder-container-ship','port','vehicle',quayX+32,590,HARBOR_TILE.waterLevel,Math.PI),
  ]
}

function traffic() {
  const fleets=['harbor-city-estate','harbor-city-hatch','district-shuttle-minibus-district','harbor-city-taxi','harbor-city-van']
  const out:CityPlacement[]=[]
  for (let row=0;row<last;row++) {
    const z=(rows[row]+rows[row+1])/2
    for (let column=0;column<last;column++) {
      if ((row===last-1 && column===0) || !southLink(row,column)) continue
      const zone=zoneAt(row,column)
      out.push(at(fleets[(row+2*column)%fleets.length],column===tramColumn?'tram':zone,'vehicle',columns[column]+15.5,z+47,asphalt))
    }
    if(row>=3) out.push(at('harbor-city-van','port','vehicle',columns[last]+15.5,z,asphalt))
    out.push(at('hk-tram','tram','vehicle',columns[tramColumn]+DISTRICT_STREET.tramX,z+9,asphalt+HK_TRAM_AXLES.drop,
      row%2 ? Math.PI : 0))
  }
  for (const row of railStopRows) {
    out.push(at('district-commuter-railcar-display','station','vehicle',DISTRICT_DECK.centers[row%2],stoppedAt(row),
      CITY_RAIL.deckHeight-CITY_RAIL.bedHeight,row%2 ? Math.PI : 0))
  }
  return out
}

export const JIHAI_METROPOLIS_ID='jihai-metropolis'
export const jihaiMetropolis:CityKit={
  id:JIHAI_METROPOLIS_ID,name:'霁海大都会',nameEn:'Jihai Metropolis',
  description:'西城有围合公寓小区和低层联排巷。金融塔群、长汐汇、月门湖和港区货栈各自成片，由双线通勤铁路和街面电车串接。',
  descriptionEn:'Courtyard apartments and low-rise terrace homes shape the west side. A finance square, full-block galleria, lake park and port transfer yard join the city’s rail and tram network.',
  districtPlans:true,
  placements:[...streetsAndJunctions(),...railSpine(),...cityBlocks(),...waterfront(),...traffic()],
  liveries:{'harbor-ferry-consist':'ferry-terracotta-quay'},
}
