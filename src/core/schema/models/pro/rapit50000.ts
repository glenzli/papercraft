import type { PapercraftModelSchema } from '../../papercraftSchema'
import type { TrainModelConsist } from '../../consistSchema'
import { detailedTrainBogies } from './detailedTrainBogies'
import { buildFacetedTrainBody, roofEquipment, type ProfileRow } from './facetedTrainBody'

// Reference: https://www.nankai.co.jp/traffic/express/rapit.html
const section=(z:number):ProfileRow[]=>[
  {halfWidth:10,y:0,z},{halfWidth:14,y:5,z},{halfWidth:14,y:18,z},
  {halfWidth:13,y:25,z},{halfWidth:10,y:31,z},{halfWidth:5,y:36,z}
]
const cab=section(55).map((p,i)=>({...p,y:p.y+(i>=3?2:0)}))
const nose:ProfileRow[]=[
  {halfWidth:10,y:0,z:94},{halfWidth:13,y:5,z:93},{halfWidth:13,y:17,z:87},
  {halfWidth:12,y:27,z:77},{halfWidth:10,y:31,z:67},{halfWidth:5,y:38,z:60}
]
const skirtMount = { foldX: 12.4, foldY: 3, flangeX: 14, flangeY: 5 }

function schema(head:boolean):PapercraftModelSchema {
  const id=`rapit-50000-pro-${head?'head':'middle'}`
  const length = head ? 184 : 180
  const bodyHeight = head ? 38 : 36
  const frontBogieZ = head ? 28 : 63
  return {
    version:'2.0',id,name:head?'Rapi:t 50000 精细版先头车':'Rapi:t 50000 精细版中间车',
    nameEn:head?'Rapi:t 50000 Pro Head Car':'Rapi:t 50000 Pro Middle Car',category:'shinkansen',difficulty:'hard',
    recommendedAge:'12+',estimatedTime:head?'50–70 分钟':'30–40 分钟',
    description:head?'圆拱车体、隆起驾驶室、弯曲前脸与独立双轴轮组纸片。':'圆拱车体、椭圆舷窗与独立双轴轮组纸片。',
    descriptionEn:head?'Arched body, domed cab, bowed nose and separate twin-axle bogie panels.':'Arched coach with oval portholes and separate twin-axle bogie panels.',
    // The roof enclosure reaches y=41 and the wheel panels reach y=-6.
    dimensions:{length,width:28,height:47},
    parts:[
      buildFacetedTrainBody({id:`${id}-body`,name:'Rapi:t 50000 车体 / Body',
        rear:section(-90),bodyFront:section(head?42:90),
        ...(head?{cab,nose,noseBow:[0,2.5,6,5,2.5,0],frontRegions:['front-lower','front-lower','front-upper','front-upper','front-brow']}:{}),
        length,width:28,height:bodyHeight}),
      ...detailedTrainBogies('rapit', -63, frontBogieZ, skirtMount)
    ],
    accessories:[roofEquipment(`${id}-ac`,-25,36)],
    assemblySteps: [
      {
        text:'按编号围合车壳并装好车顶空调。沿四张双轴轮组的完整外轮廓裁剪，保留与轮片相连的安装翼。',
        textEn:'Close the body by seam number and fit the roof unit. Cut all four twin-axle panels around their full outlines, keeping each mounting flange attached.'
      },
      head ? {
        text:'先头车和尾车从车鼻对侧的平端量入 27 毫米和 118 毫米。中间车从两侧平端各向内量 27 毫米。将两组轮组的中心分别对准这些位置。',
        textEn:'On each end car, measure 27 mm and 118 mm from the flat end opposite its nose. On a middle car, measure 27 mm in from each flat end. Align the bogie centers with these positions.'
      } : {
        text:'中间车从两侧平端各向内量 27 毫米，对准两组轮组的中心。',
        textEn:'For a middle car, mark each bogie center 27 mm in from its nearest flat end.'
      },
      {
        text:'轮盘朝外，将轮片折线对准车体底面上方 3 毫米处。安装翼沿折线贴合内收的斜裙面。先试合两侧，确认四张轮片等高，再薄涂胶固定。',
        textEn:'Face the wheels outward and align each fold line 3 mm above the carbody underside. Fold the flanges against the inset sloped skirt. Dry-fit both sides, check that all four panels sit at the same height, then glue with a thin coat.'
      }
    ]
  }
}
export const rapit50000ProHead=schema(true)
export const rapit50000ProMiddle=schema(false)
export const rapit50000ProConsist:TrainModelConsist={
  id:'rapit-50000-pro-consist',name:"南海 Rapi:t 50000系 · 精细版",nameEn:"Nankai Rapi:t 50000 · Detailed",
  category:'shinkansen',difficulty:'hard',recommendedAge:'12+',estimatedTimePerCar:'50–70 分钟',
  description:"大舷窗、圆拱车体与中央凸起的前鼻，俗称“黑武士”。各车带独立双轴轮组纸片。",
  descriptionEn:"Large portholes, an arched body and a projecting central nose ridge, with separate twin-axle bogie panels on every car.",
  defaultThemeId:'nankai-rapit',assembly:{type:'consist',allowConsistCount:true,defaultMiddleCarCount:1,maxMiddleCars:6},
  carDefinitions:{
    head:{type:'head',name:'50000 系先头车',nameEn:'50000 Head',description:'圆拱驾驶室与前脸分片',descriptionEn:'Domed cab and nose panels',schema:rapit50000ProHead},
    middle:{type:'middle',name:'50000 系中间车',nameEn:'50000 Middle',description:'椭圆舷窗圆拱车体',descriptionEn:'Arched coach with oval portholes',schema:rapit50000ProMiddle},
    tail:{type:'tail',name:'50000 系尾车',nameEn:'50000 Tail',description:'反向先头车',descriptionEn:'Reversed driving car',schema:rapit50000ProHead}
  }
}
