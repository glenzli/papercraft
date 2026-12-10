import type { PapercraftModelSchema } from '../../papercraftSchema'
import type { TrainModelConsist } from '../../consistSchema'
import { detailedTrainBogies } from './detailedTrainBogies'
import { buildFacetedTrainBody, roofEquipment, type ProfileRow } from './facetedTrainBody'

// Paper dimensions are an interpretation of the reference silhouette, not a certified scale drawing.
// Reference: https://www.jr-odekake.net/railroad/train/haruka/
const section=(z:number):ProfileRow[]=>[
  {halfWidth:10,y:0,z},{halfWidth:14,y:5,z},{halfWidth:14,y:24,z},
  {halfWidth:11,y:31,z},{halfWidth:6,y:36,z}
]
const cab=section(61).map((p,i)=>({...p,y:p.y+(i>=3?1:0)}))
const nose:ProfileRow[]=[
  {halfWidth:10,y:0,z:90},{halfWidth:13.5,y:5,z:94},{halfWidth:13.5,y:24,z:94},
  {halfWidth:11,y:31,z:83},{halfWidth:6,y:37,z:76}
]

function schema(head:boolean):PapercraftModelSchema {
  const id=`haruka-281-pro-${head?'head':'middle'}`
  const length=head?184:180
  const bodyHeight=head?37:36
  return {
    version:'2.0',id,name:head?'Haruka 281 精细版先头车':'Haruka 281 精细版中间车',
    nameEn:head?'Haruka 281 Pro Head Car':'Haruka 281 Pro Middle Car',category:'shinkansen',difficulty:'hard',
    recommendedAge:'12+',estimatedTime:head?'45–60 分钟':'25–35 分钟',
    description:head?'圆肩车体、抬高驾驶室与后倾风挡，配独立双轮侧片。':'圆肩车体与两组独立双轮侧片。',
    descriptionEn:head?'Rounded shoulders, a raised cab, raked windshield and separate two-wheel bogie panels.':'Rounded coach body with separately attached two-wheel bogie panels.',
    dimensions:{length,width:28,height:47},
    parts:[
      buildFacetedTrainBody({id:`${id}-body`,name:'Haruka 281 车体 / Body',
        rear:section(-90),bodyFront:section(head?48:90),...(head?{cab,nose}:{}),
        length,width:28,height:bodyHeight}),
      ...detailedTrainBogies('haruka',-62,head?44:62,{
        foldX:12.4,foldY:3,flangeX:14,flangeY:5,maxFlangeZ:head?61:90,
      }),
    ],
    accessories:[roofEquipment(`${id}-ac`,-25,36)],
    assemblySteps:[
      head
        ? {text:'按编号先拼驾驶室与车鼻。拼好后将车鼻接到车身，再闭合折面车体。',textEn:'Join the numbered cab and nose pieces first. Fit them to the carriage shell, then close the faceted body.'}
        : {text:'先折出圆肩与车顶，再闭合车身和两端墙。',textEn:'Score the rounded shoulders and roof before closing the carriage body and both end walls.'},
      {text:'每节车剪出四张轮组侧片。沿根部折线折出贴翼，将折线对齐车体底边上方 3 毫米处。贴翼贴紧倾斜下裙，轮缘图案竖直朝外。',textEn:'Cut four bogie panels per car. Score each hinge and align it 3 mm above the body floor line. Fit the flange flush to the sloping skirt with the wheel artwork vertical and facing out.'},
      head
        ? {text:'先头车和反向尾车均从车体平端量出 28 与 134 毫米，作为两个轮组中心。中间车的两个轮组中心各距相邻车端 28 毫米。先将两侧对齐再粘牢。',textEn:'On the leading and reversed end cars, set the two bogie centres 28 and 134 mm from the flat gangway end. On a middle coach, set each bogie centre 28 mm from the nearer end. Align the two sides before gluing.'}
        : {text:'中间车的前后轮组各距相邻车端 28 毫米。先对齐左右两侧再粘牢。',textEn:'On a middle coach, set each bogie centre 28 mm from the nearer end. Align left and right panels before gluing.'},
    ],
  }
}
export const haruka281ProHead=schema(true)
export const haruka281ProMiddle=schema(false)
export const haruka281ProConsist:TrainModelConsist={
  id:'haruka-281-pro-consist',name:"Haruka 281系 · 精细版",nameEn:"Haruka 281 · Detailed",
  category:'shinkansen',difficulty:'hard',recommendedAge:'12+',estimatedTimePerCar:'45–60 分钟',
  description:"圆肩车体、抬高驾驶室与后倾风挡，各车配独立双轮侧片，可选白蓝或樱花涂装。",
  descriptionEn:"Faceted shoulders, raised cab and raked windshield with separate two-wheel panels on every car. Choose classic or Sakura liveries.",
  defaultThemeId:'haruka-classic-jr',assembly:{type:'consist',allowConsistCount:true,defaultMiddleCarCount:1,maxMiddleCars:6},
  carDefinitions:{
    head:{type:'head',name:'281 系先头车',nameEn:'281 Head',description:'带高位驾驶室的先头车',descriptionEn:'Raised driving cab',schema:haruka281ProHead},
    middle:{type:'middle',name:'281 系中间车',nameEn:'281 Middle',description:'圆肩客车体',descriptionEn:'Faceted coach body',schema:haruka281ProMiddle},
    tail:{type:'tail',name:'281 系尾车',nameEn:'281 Tail',description:'反向先头车',descriptionEn:'Reversed driving car',schema:haruka281ProHead}
  }
}
