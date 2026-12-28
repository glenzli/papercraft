import type { CityKit } from './cityKits'
import { at, hub, sections } from './cityStreetLayout'
import { DESTINATION_PIECES } from '../schema/models/buildings/destinationPieces'
import { HARBOR_TILE, METRO_ROAD } from '../schema/models/buildings/harborCity'
import { INKSTONE } from '../schema/models/buildings/inkstonePark'
import { PRECISION_WORKS } from '../schema/models/buildings/precisionWorks'
import { QUAY_WORKS } from '../schema/models/buildings/constructionWorks'
import { STRINGBAY } from '../schema/models/buildings/stringbayMonorail'
import { TINGWAN } from '../schema/models/buildings/tingwanAirport'
import { CONSTRUCTION_VEHICLES } from '../schema/models/transport/expanded/constructionVehicles'
import { SUSPENDED_MONORAIL } from '../schema/models/transport/expanded/suspendedMonorail'
import { WORKSHOP_VEHICLES } from '../schema/models/transport/expanded/workshopVehicles'

const {streetHalfWidth:half, asphalt}=HARBOR_TILE
const rightAngle=Math.PI/2
const boulevard=METRO_ROAD.avenue.id
const minibus='district-shuttle-minibus-district'

const worksYard=(PRECISION_WORKS.depth+PRECISION_WORKS.yardDepth)/2
const worksRoad=worksYard+PRECISION_WORKS.yardDepth/2+half
const works:CityKit={
  id:'lingguang-precision-campus',name:'棱光精密制造园',nameEn:'Prism Works Campus',
  description:'四道锯齿采光顶、铜色镂空研发楼与三条倒车装卸线，构成一座可分阶段搭建的现代精密制造园。',
  descriptionEn:'Four sawtooth clerestories, a copper-screened lab and three reversing lanes form a modern precision-manufacturing campus.',
  districtPlans:true,
  placementNotes:[
    {zh:'四块装配厂地台先接南侧周转院，三条装卸线对准厂房门。',en:'Join the four hall pads to the south freight court and align the three loading lanes with the doors.'},
    {zh:'研发楼贴厂区东侧，门廊朝周转院。标准道路可从周转院南边继续接长。',en:'Set the lab on the east edge, facing the court. Standard road modules can extend either end of the south street.'},
  ],
  placements:[
    at(PRECISION_WORKS.hall,'assembly','plot',0,0),
    at(PRECISION_WORKS.lab,'research','plot',(PRECISION_WORKS.hallWidth+PRECISION_WORKS.labWidth)/2,0),
    at(PRECISION_WORKS.yard,'industry','plot',0,worksYard),
    ...[-88,88,264].map(x=>at(boulevard,'industry','road',x,worksRoad,0,rightAngle)),
    at('harbor-city-van','industry','vehicle',-94,worksYard-25),
    at('harbor-city-van','industry','vehicle',94,worksYard-2,0,Math.PI),
    at('harbor-city-estate','research','vehicle',265,worksRoad+14,asphalt,rightAngle),
  ],
}

const valleyX=INKSTONE.fallsWidth/2
const valleyZ=(INKSTONE.mountainDepth+INKSTONE.valleyDepth)/2
const valleyRoad=valleyZ+INKSTONE.valleyDepth/2+half
const inkstone:CityKit={
  id:'inkstone-mountain-park',name:'砚峰山地公园',nameEn:'Inkstone Mountain Park',
  description:'双峰、十七级山道、三级叠瀑与峡谷纸桥连成一座有高差的山地公园。溪谷有观瀑台和湖边长亭。',
  descriptionEn:'Twin peaks, a 17-step trail, a three-stage cascade and a cutwork bridge make a park with real changes in elevation.',
  districtPlans:true,
  placementNotes:[
    {zh:'先铺双脊、瀑布和南边峡谷游园。让双脊前的台阶对准峡谷桥北面的步道。',en:'Lay the ridge, cascade and south ravine pads first. Align the ridge stair with the path north of the bridge.'},
    {zh:'叠瀑南端对准峡谷东侧水口。先干拼环山坡面，合拢胶缝后再立栏杆和石桥。',en:'Match the southern cascade outlet to the east inlet. Dry-fit the folded slopes before adding the rails and bridge.'},
  ],
  placements:[
    at(INKSTONE.ridge,'summit','plot',0,0),
    at(INKSTONE.falls,'cascade','plot',(INKSTONE.ridgeWidth+INKSTONE.fallsWidth)/2,0),
    at(INKSTONE.valley,'valley','plot',valleyX,valleyZ),
    ...sections('valley',-198.4,valleyRoad,true,'street','link','avenue','street'),
    at(minibus,'valley','vehicle',145,valleyRoad+14,asphalt,rightAngle),
  ],
}

const apronX=TINGWAN.span*1.5+TINGWAN.apronWidth/2
const pierZ=(TINGWAN.span+TINGWAN.hallDepth)/2
const airportRoad=apronX+TINGWAN.apronWidth/2+half
const runwayStations=[-3,-2,-1,0,1,2,3]
const airport:CityKit={
  id:'tingwan-international-airport',name:'汀湾国际机场',nameEn:'Tingwan International Airport',
  description:'七段跑道、连续平行滑行道与两处联络口，双指廊跨出登机桥，主航站楼贯通到陆侧落客路。',
  descriptionEn:'A seven-bay runway, a continuous parallel taxiway and two cross-links serve contact piers, a central terminal and a landside drop-off street.',
  districtPlans:true,
  liveries:{[TINGWAN.jetId]:'jet-ocean'},
  placementNotes:[
    {zh:'跑道两端入口转向相对。两段弯滑口、两段联络板和机坪的黄线一一对齐。',en:'Turn the threshold ends to face each other. Align the two runway turnoffs, taxiway links and apron lines.'},
    {zh:'两节指廊连主航站长廊。客机改用各指廊套件内的纸起落架，独立展台另留。',en:'Butt both piers to the check-in spine. Park the jets on the pier kits’ paper landing gear and keep the original stands for solo display.'},
  ],
  placements:[
    ...runwayStations.map(index=>at(Math.abs(index)===3 ? DESTINATION_PIECES.threshold : Math.abs(index)===1 ? DESTINATION_PIECES.turnoff : DESTINATION_PIECES.runway,
      'runway','plot',0,index*TINGWAN.span,0,index===3 ? Math.PI : 0)),
    ...runwayStations.map(index=>at(Math.abs(index)===1 ? TINGWAN.junction : TINGWAN.straight,'taxiway','plot',TINGWAN.span,index*TINGWAN.span)),
    at(TINGWAN.terminal,'airport','plot',apronX,0),
    ...[-pierZ,pierZ].flatMap(z=>[
      at(TINGWAN.pier,'concourse','plot',apronX,z),
      at(TINGWAN.jetId.slice(0,-8),'concourse','vehicle',apronX+TINGWAN.standX,z+TINGWAN.standZ,0,rightAngle),
    ]),
    at('airport-control-tower','airport','structure',apronX-114,-103),
    at('travel-propeller-plane','airport','vehicle',apronX-60,88,-3,rightAngle),
    ...[-264,-88,88,264].map(z=>at(boulevard,'airport','road',airportRoad,z)),
    at(minibus,'airport','vehicle',airportRoad+15.2,33,asphalt),
  ],
}

const span=STRINGBAY.span
const airStreetX=STRINGBAY.width/2+half
const edge=airStreetX+half
const stringbay:CityKit={
  id:'stringbay-suspended-city',name:'弦湾空轨城',nameEn:'Stringbay Suspended Transit City',
  description:'近一米长的开缝架空纸梁穿过街心站、步行廊和生活街区。岚湾车厢从梁端悬入，梁段可继续接长。',
  descriptionEn:'Nearly one meter of slotted overhead beam runs through an elevated station, public promenades and a mixed-use neighborhood. The Lanwan car hangs from the shared beam.',
  districtPlans:true,
  liveries:{[`${SUSPENDED_MONORAIL.id}-consist`]:'lanwan-night-blue'},
  placementNotes:[
    {zh:'先定两端梁段和站梁，最后拼上原岚湾套件。两侧箱梁壁端面要齐，底槽保证贯通。',en:'Set the station and outer spans, then insert the original Lanwan segment. Match both beam sidewalls and keep the slot continuous.'},
    {zh:'外箍套在接缝上方。站台贴东侧但不进入车身范围，车从开口端沿梁装入。',en:'Place the splice collars outside the beam seams. Keep the east platform clear of the car and insert the car from an open end.'},
  ],
  placements:[
    ...[-2,1,2].map(i=>at(STRINGBAY.track,'monorail','structure',0,i*span)),
    at(STRINGBAY.station,'monorail','structure',0,-span),
    at(STRINGBAY.promenade,'monorail','plot',0,0),
    at(SUSPENDED_MONORAIL.id,'monorail','vehicle',0,0),
    ...[-318.4,-142.4,142.4,318.4].map(z=>at(boulevard,'blocks','road',airStreetX,z)),
    ...hub('blocks',airStreetX,0,['west']),
    at(boulevard,'blocks','road',edge+88,0,0,rightAngle),
    at('city-harbor-hotel','blocks','plot',edge+57.6,-252,0,Math.PI),
    at('city-harbor-canopy-square','blocks','plot',edge+54.4,-112),
    at('city-harbor-library','blocks','plot',edge+57.6,126.4),
    at('city-harbor-apartments','homes','plot',edge+54.4,270.4,0,Math.PI),
    at('city-harbor-north-grove','homes','plot',-110.4,-263),
    at('city-harbor-market','homes','plot',-126.4,-62),
    at('city-harbor-rain-garden','homes','plot',-126.4,87),
    at('city-harbor-rowhouses','homes','plot',-120,227),
    at('arched-glasshouse','homes','plot',-131,358),
    at('harbor-city-hatch','blocks','vehicle',airStreetX+15.2,221,asphalt),
    at('harbor-city-taxi','blocks','vehicle',airStreetX-15.2,-96,asphalt,Math.PI),
  ],
}

const worksiteRoad=QUAY_WORKS.depth/2+half
const crossingX=QUAY_WORKS.approachLength/2+HARBOR_TILE.connectorLength/2
const yardStreetX=-crossingX-HARBOR_TILE.connectorLength/2-METRO_ROAD.avenue.length/2
const construction:CityKit={
  id:'chuanlu-construction-quarter',name:'川麓建筑工地',nameEn:'Chuanlu Construction Quarter',
  description:'镂空平头塔吊跨过基坑。挖掘机、搅拌车和自卸车围绕三层框架楼作业，叉车、拖车和矿车各有摆位，南侧接连续的双向纸路。',
  descriptionEn:'A cutwork tower crane spans the pit. An excavator, mixer and tipper work around the three-level frame, while the forklift, recovery truck and mining hauler have dedicated positions beside a continuous two-way street.',
  districtPlans:true,
  liveries:{
    [`${CONSTRUCTION_VEHICLES.tipper}-consist`]:'chuanlu-tipper',
    [`${WORKSHOP_VEHICLES.mixer}-consist`]:'chuanlu-mixer',
    [`${WORKSHOP_VEHICLES.tow}-consist`]:'chuanlu-recovery',
    [`${WORKSHOP_VEHICLES.forklift}-consist`]:'chuanlu-forklift',
    [`${WORKSHOP_VEHICLES.haul}-consist`]:'chuanlu-hauler',
  },
  placementNotes:[
    {zh:'西侧两块地台接重车坪。南侧四段道路端面靠齐，降低的车口对准工地便道。',en:'Fit the two western yard tiles first. Butt the four street sections and match the lowered curb to the site ramp.'},
    {zh:'塔吊长臂和挖掘机臂朝向基坑。搅拌车尾槽朝楼板，自卸车车头朝车口。',en:'Face the crane jib and excavator boom toward the pit. Point the mixer chute toward the slab and the tipper cab toward the gate.'},
    {zh:'叉车朝向材料堆，拖车坡道朝西放下。矿车横摆在西侧宽坪，车尾朝向独立入口。',en:'Face the forklift toward the materials and lower the recovery ramp to the west. Park the hauler across the wide pad with its rear toward the separate west entry.'},
  ],
  placements:[
    at(QUAY_WORKS.site,'construction','plot',0,0),
    at(QUAY_WORKS.crane,'construction','structure',...QUAY_WORKS.cranePad),
    at(CONSTRUCTION_VEHICLES.excavator,'construction','vehicle',...QUAY_WORKS.excavatorPad,0,rightAngle),
    at(CONSTRUCTION_VEHICLES.tipper,'construction','vehicle',...QUAY_WORKS.truckPad),
    at(WORKSHOP_VEHICLES.mixer,'construction','vehicle',...QUAY_WORKS.mixerPad),
    at(WORKSHOP_VEHICLES.forklift,'construction','vehicle',...QUAY_WORKS.forkliftPad,0,-rightAngle),
    at(WORKSHOP_VEHICLES.tow,'construction','vehicle',...QUAY_WORKS.recoveryPad,0,rightAngle),
    at(WORKSHOP_VEHICLES.haul,'construction','vehicle',...QUAY_WORKS.haulPad,0,rightAngle),
    at(QUAY_WORKS.approach,'siteAccess','road',0,worksiteRoad),
    ...[-crossingX,crossingX].map(x=>at('city-harbor-road-link','siteAccess','road',x,worksiteRoad,0,rightAngle)),
    at(boulevard,'siteAccess','road',yardStreetX,worksiteRoad,0,rightAngle),
    at('harbor-city-van','siteAccess','vehicle',yardStreetX-METRO_ROAD.avenue.length/4,worksiteRoad+15,asphalt,rightAngle),
  ],
}

export const LANDMARK_KITS=[works,inkstone,airport,stringbay,construction] as const
