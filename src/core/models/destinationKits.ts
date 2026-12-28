import type { CityKit, CityPlacement } from './cityKits'
import { at, sections } from './cityStreetLayout'
import { DISTRICT_DECK } from '../schema/models/buildings/cityDistrictKit'
import { HARBOR_CAMPUS } from '../schema/models/buildings/harborDistricts'
import { HARBOR_TILE, METRO_ROAD } from '../schema/models/buildings/harborCity'
import { AIRFIELD, BUS_YARD, DESTINATION_PIECES, PLAY_GARDENS, SCHOOL_COURT } from '../schema/models/buildings/destinationPieces'
import { CITY_RAIL } from '../schema/models/transport/expanded/cityRail'

const { streetHalfWidth:half, asphalt }=HARBOR_TILE
const shuttle='district-shuttle-minibus-district'
const rightAngle=Math.PI/2

const apronX=AIRFIELD.runwayEdge+AIRFIELD.apronWidth/2
const airportRoad=apronX+AIRFIELD.apronWidth/2+half
const airport:CityKit={
  id:'baiyu-regional-airfield',name:'白屿机场',nameEn:'Baiyu Regional Airfield',
  description:'两端有入口标线的可续拼跑道，滑行道弧线接停机位，塔台、三段航站楼与陆侧接驳路各有位置。',
  descriptionEn:'A repeatable runway with matching thresholds and a curved turnoff, a marked apron, a control tower and a three-part terminal with a landside road.',
  districtPlans:true,
  placementNotes:[
    {zh:'五段跑道端对端摆放，两端入口相向。中间滑行道口的黄色弧线与机坪西缘齐接。',en:'Butt the five runway bays end to end, facing the two thresholds inward. Align the curved yellow taxi line with the west apron edge.'},
    {zh:'把飞机朝向候机楼摆在停机线上。新增直段可延长跑道，陆侧道路也可接拼城标准路板。',en:'Set the plane facing the terminal on the stand line. Repeat the straight bays to extend the runway and use city road tiles on the landside.'},
  ],
  placements:[
    at(DESTINATION_PIECES.threshold,'runway','plot',0,-2*AIRFIELD.bay),
    at(DESTINATION_PIECES.runway,'runway','plot',0,-AIRFIELD.bay),
    at(DESTINATION_PIECES.turnoff,'runway','plot',0,0),
    at(DESTINATION_PIECES.runway,'runway','plot',0,AIRFIELD.bay),
    at(DESTINATION_PIECES.threshold,'runway','plot',0,2*AIRFIELD.bay,0,Math.PI),
    at(DESTINATION_PIECES.airport,'airport','plot',apronX,0),
    at('airport-control-tower','airport','structure',apronX-137,127),
    at('travel-propeller-plane','airport','vehicle',apronX-2,0,-3,rightAngle),
    ...[-88,88].map(z=>at(METRO_ROAD.avenue.id,'airport','road',airportRoad,z)),
    at(shuttle,'airport','vehicle',airportRoad+15.2,20,asphalt),
  ],
}

function busPlatforms(x: number):CityPlacement[] {
  return [
    at(DESTINATION_PIECES.bus,'bus','plot',x,0),
    ...BUS_YARD.buses.map((lane,i)=>at(shuttle,'bus','vehicle',x+lane,[-22,7,27][i],0,i===1?Math.PI:0)),
    ...[-216,216].map(z=>at('city-harbor-road','bus','road',x+BUS_YARD.streetX,z)),
  ]
}

const railBusX=52.8+65.6-BUS_YARD.west
const station:CityKit={
  id:'yunqiao-rail-interchange',name:'云桥铁路换乘站',nameEn:'Yunqiao Rail Interchange',
  description:'双线高架从两端穿过云桥站。站厅外的慢行广场直通三个公交站台，另一侧接书店与树荫步道。',
  descriptionEn:'A through railway with two physical rail lines and a direct walk from the station concourse to three bus platforms. The west edge joins a bookshop and shaded walk.',
  districtPlans:true,
  placementNotes:[
    {zh:'站厅东墙贴慢行广场，广场另一边与公交总站西侧 K 坡道齐平。',en:'Butt the forecourt against the east concourse wall. The opposite edge meets the bus terminal’s west ramp K at the same height.'},
    {zh:'先对齐四根轨头，再入插扣。列车搭配附来的展示道床可留作单独摆件。',en:'Align all four railheads before inserting the keys. The railcar’s display track can be used as a separate stand.'},
  ],
  placements:[
    at('city-elevated-station-district','station','rail',0,0),
    ...[-DISTRICT_DECK.length,DISTRICT_DECK.length].map(z=>at('city-rail-viaduct-district','station','rail',0,z)),
    at('district-commuter-railcar-display','station','vehicle',DISTRICT_DECK.centers[1],-12,CITY_RAIL.deckHeight-CITY_RAIL.bedHeight),
    at('city-harbor-station-plaza','station','plot',85.6,0),
    at('city-harbor-north-grove','station','plot',-107.2,0),
    at('district-corner-bookshop-district','station','plot',-123.2,-178),
    at('city-harbor-parking-court','station','plot',-123.2,183),
    ...busPlatforms(railBusX),
  ],
}

const busTerminal:CityKit={
  id:'yunqiao-bus-exchange',name:'云桥公交总站街坊',nameEn:'Yunqiao Bus Terminal Quarter',
  description:'公交车经两处缓坡进出站坪。三站台与调度室挨着乘客步道，街坊一侧有口袋公园、遮荫广场和书店。',
  descriptionEn:'Buses reach three boarding islands through two physical driveway ramps. Passenger walks link the dispatch hall to a pocket park, shaded square and bookshop.',
  districtPlans:true,
  placementNotes:[
    {zh:'两处车口用缓坡接到道路沥青面。公交车停留在雨棚旁，保留站台尽头的过街通道。',en:'Seat both driveway ramps against the road surface. Park buses beside the canopies and keep the crossing at the ends of the islands open.'},
    {zh:'接驳路的北、南端可接其他标准路板。书店、广场和小园贴总站西侧。',en:'Extend either street end with standard city road modules. Butt the bookshop, square and garden against the west side.'},
  ],
  placements:[
    ...busPlatforms(0),
    at('city-harbor-canopy-square','blocks','plot',-230.4,0),
    at('district-corner-bookshop-district','blocks','plot',-230.4,-104),
    at('district-pocket-park-district','blocks','plot',-230.4,115.2),
    at('harbor-city-estate','bus','vehicle',BUS_YARD.streetX+15.5,-196,asphalt),
  ],
}

const baseZ=-SCHOOL_COURT.depth/2
const schoolFront=baseZ+HARBOR_CAMPUS.teachingDepth
const schoolStreet=SCHOOL_COURT.depth/2+half
const schoolGateX=-HARBOR_CAMPUS.halfWidth
const schoolRoadOffset=(HARBOR_TILE.connectorLength+HARBOR_TILE.avenueLength)/2
const campus:CityKit={
  id:'greenway-school-campus',name:'绿廊小学校园',nameEn:'Greenway Primary Campus',
  description:'教学楼、操场、艺体馆和班级花园拼成完整校地，校门接过街线，外侧小巴站可接城市道路。',
  descriptionEn:'Classrooms, a playing field, an activity hall and class gardens form one campus. A gate crossing and bus stop connect it to the city road.',
  districtPlans:true,
  placementNotes:[
    {zh:'教学地台前端贴操场北端，东侧整条边贴艺体庭院。校门广场贴临街人行道。',en:'Butt the field against the front of the teaching plot and the activity court against their full east edge. Set the gate apron flush with the sidewalk.'},
    {zh:'校门外先放带斑马线的接驳板，再向两端接候车站和路板。',en:'Lay the crossing outside the gate, then join the bus stop and road tiles to either side.'},
  ],
  placements:[
    at('city-harbor-primary-school','campus','plot',schoolGateX,(baseZ+schoolFront)/2),
    at('city-harbor-school-grounds','campus','plot',schoolGateX,schoolFront+HARBOR_CAMPUS.playDepth/2),
    at(DESTINATION_PIECES.campus,'campus','plot',SCHOOL_COURT.width/2,0),
    at('city-harbor-north-grove','campus','plot',-182.4,baseZ+126.4),
    at('city-bus-stop-district','bus','road',schoolGateX-schoolRoadOffset,schoolStreet,0,-rightAngle),
    at('city-harbor-road-link','bus','road',schoolGateX,schoolStreet,0,-rightAngle),
    at('city-harbor-avenue','bus','road',schoolGateX+schoolRoadOffset,schoolStreet,0,-rightAngle),
    at(shuttle,'bus','vehicle',schoolGateX-schoolRoadOffset+13.6,schoolStreet-16,asphalt,rightAngle),
  ],
}

const parkStreet=PLAY_GARDENS.depth/2+half
const playground:CityKit={
  id:'kitehill-playground',name:'纸鸢坡儿童乐园',nameEn:'Kitehill Play Park',
  description:'曲面滑梯塔、镂空攀爬拱、平衡木和照看休息区沿一条步道相接，南门立牌贴近斑马线。',
  descriptionEn:'A curved slide, cut-through climbing arches, a balance beam and shaded seating share one walk. A freestanding entrance sign faces the crossing.',
  placementNotes:[
    {zh:'把攀爬花园摆在西侧，滑梯塔摆在东侧。两块地台的浅色步道对齐，南面的园牌朝斑马线。',en:'Place the climbing garden to the west and the slide tower to the east. Align the pale walks, with the upright sign facing the south crossing.'},
    {zh:'滑道底座和拱脚定位后再立栏片；环道可接小区现有步道。',en:'Set the chute foot and tunnel pads before assembling the rail and access pieces. The walk can meet a neighborhood path.'},
  ],
  placements:[
    at(DESTINATION_PIECES.play,'playground','plot',-PLAY_GARDENS.width/2,0),
    at(DESTINATION_PIECES.slide,'playground','plot',PLAY_GARDENS.width/2,0),
    at('city-harbor-north-grove','playground','plot',-214.4,-17.6),
    at('corner-coffee-kiosk','playground','plot',211.8,76,0,-rightAngle),
    ...sections('playground',-286.4,parkStreet,true,'street','link','street','street'),
    at('harbor-city-hatch','playground','vehicle',27,parkStreet-15.2,asphalt,rightAngle),
  ],
}

export const DESTINATION_KITS=[airport,station,busTerminal,campus,playground] as const
