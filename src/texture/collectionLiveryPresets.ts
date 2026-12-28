import { HARBOR_CAR_PRESETS, HARBOR_CAR_STOCK_LABELS } from './harborCarArtwork'
import { RESCUE_PATROL_LIVERY, RESCUE_TRAINING_LIVERY } from './beginnerRescueArtwork'
import { CONSTRUCTION_VEHICLES } from '../core/schema/models/transport/expanded/constructionVehicles'
import { WORKSHOP_VEHICLES } from '../core/schema/models/transport/expanded/workshopVehicles'
import { GLIDING_MANTA_ID } from '../core/schema/models/animals/glidingManta'
import { PLEATED_PEACOCK_ID } from '../core/schema/models/animals/pleatedPeacock'
import { MOONBRANCH_STAG_ID } from '../core/schema/models/animals/moonbranchStag'
import { STARLIGHT_DRIFTER_ID } from '../core/schema/models/animals/starlightDrifter'
import type { TextureTheme } from './types'

type Label = Pick<TextureTheme, 'name' | 'nameEn' | 'description' | 'descriptionEn'>
type Preset = Label & Pick<TextureTheme, 'id' | 'colors'>

const blueTransit: Label = {
  name: '站前蓝线', nameEn: 'Station blue line',
  description: '灰白构件与云桥站的蓝色线路标识。', descriptionEn: 'Pale gray structures and blue signs for the Yunqiao station district.',
}

const harborStone: Label = {
  name: '暖石与陶红', nameEn: 'Limestone & terracotta',
  description: '浅石灰、陶红标识与烟灰玻璃，沿用云桥港城的配色。', descriptionEn: 'Warm stone, terracotta signs and smoked glazing for Yunqiao Harbor City.',
}

export const COLLECTION_STOCK_LABELS: Partial<Record<string, Label>> = {
  ...HARBOR_CAR_STOCK_LABELS,
  'coast-rescue-launch-consist': {
    name: '搜救橙白', nameEn: 'Orange rescue',
    description: '珊瑚橙舷侧带识别条和 01 舷号，浅色甲板配深色防滑作业区。',
    descriptionEn: 'Coral-orange sides with rescue stripes and hull number 01, plus a light deck and dark non-slip work area.',
  },
  'harbor-tug-consist': {
    name: '砖红港务', nameEn: 'Brick-red harbor service',
    description: '砖红船壳、深色碰垫和浅木甲板，拖带区印有缆绳与系缆件。',
    descriptionEn: 'Brick-red hull, dark fenders and a pale wood deck with painted tow rope and cleats.',
  },
  'day-sailer-consist': {
    name: '晴湾双帆', nameEn: 'Fairwater sails',
    description: '奶白帆用浅蓝帆脚和缝线分层，船身留深蓝收边。',
    descriptionEn: 'Cream sails with blue edging and sewn-panel lines above a deep-blue hull stripe.',
  },
  'a-frame-cabin-consist': {
    name: '板蓝与浅木', nameEn: 'Slate blue & pale timber',
    description: '板蓝压缝屋顶、浅木平台与灰蓝玻璃。',
    descriptionEn: 'Slate-blue standing seams, a pale timber deck and blue-gray glazing.',
  },
  'city-elevated-station-consist': blueTransit,
  'city-rail-viaduct-consist': blueTransit,
  'city-bus-stop-consist': blueTransit,
  'city-footbridge-consist': blueTransit,
  'city-elevated-station-district-consist': harborStone,
  'city-rail-viaduct-district-consist': harborStone,
  'city-bus-stop-district-consist': harborStone,
  'city-footbridge-district-consist': harborStone,
  'district-shuttle-minibus-district-consist': {
    name: '港城灰青', nameEn: 'Harbor teal',
    description: '浅石灰色车身与灰青腰线，与地面电车同色。', descriptionEn: 'A pale limestone body and slate-teal belt matching the street tram.',
  },
  'city-rail-straight-consist': harborStone,
  'city-rail-curve-consist': harborStone,
  'city-rail-riser-consist': harborStone,
  'city-inset-track-street-consist': harborStone,
  'district-commuter-railcar-consist': blueTransit,
  'district-commuter-railcar-display-consist': harborStone,
  'lanwan-suspended-monorail-consist': {
    name:'琥珀海线',nameEn:'Amber coast',
    description:'象牙白车身、琥珀腰线和烟蓝车窗，搭配钢灰箱梁。',
    descriptionEn:'An amber stripe across an ivory car with smoked-blue glazing and a steel-grey beam.',
  },
  'district-shuttle-minibus-consist': blueTransit,
  'district-corner-bookshop-consist': {
    name: '暖砖与深红', nameEn: 'Warm brick & red',
    description: '暖砖墙和深红条纹雨檐，橱窗里能看见木色书架。', descriptionEn: 'Warm brick and a striped red canopy over the recessed wooden shelves.',
  },
  'district-pocket-park-consist': {
    name: '初夏树影', nameEn: 'Early summer',
    description: '低饱和青绿树冠、青灰铺装和木色坐凳。', descriptionEn: 'Muted green crowns above gray-green paving and timber benches.',
  },
  'district-corner-bookshop-district-consist': harborStone,
  'district-pocket-park-district-consist': {
    name: '暖石庭园', nameEn: 'Limestone garden',
    description: '暖石铺装接街区人行道，搭配低饱和树冠和暖木长座。',
    descriptionEn: 'Warm stone paving matches the district sidewalk, with muted foliage and timber benches.',
  },
  'city-harbor-office-consist': harborStone,
  'city-harbor-library-consist': harborStone,
  'eight-panel-paper-parasol-consist': {
    name: '杏白朱花', nameEn: 'Apricot white & vermilion',
    description: '杏白伞面，隔瓣绘朱花，边缘印一道卷水纹。', descriptionEn: 'Apricot paper with vermilion blossoms in alternating panels and wave lines at the hem.',
  },
  'cutwork-paper-swallow-consist': {
    name: '月蓝剪影', nameEn: 'Moon-blue swallow',
    description: '钴蓝羽背、乳白胸腹和少量赭红喉羽。', descriptionEn: 'Cobalt feathers, a cream breast and a small rust-colored throat patch.',
  },
  [`${GLIDING_MANTA_ID}-consist`]:{
    name:'海盐靛蓝',nameEn:'Saltwater indigo',
    description:'深靛背翼、贝白腹面与淡蓝肩纹。',descriptionEn:'Deep indigo above, shell white below, with pale blue shoulder markings.',
  },
  [`${PLEATED_PEACOCK_ID}-consist`]:{
    name:'靛蓝铜羽',nameEn:'Indigo and copper',
    description:'靛蓝扇羽配铜金眼斑，背面印细羽轴。',descriptionEn:'An indigo fan with copper eyespots and fine shafts on the reverse.',
  },
  [`${MOONBRANCH_STAG_ID}-consist`]:{
    name:'月夜紫铜',nameEn:'Moonlit copper',
    description:'雾紫灰侧身、铜金月枝角与淡色星图。',descriptionEn:'Dusky violet-gray flanks, copper-gold antlers and pale constellation marks.',
  },
  [`${STARLIGHT_DRIFTER_ID}-consist`]:{
    name:'暮紫星灯',nameEn:'Dusk lantern',
    description:'暮紫灯腹、杏铜星窗边与珠白触须。',descriptionEn:'A dusk-violet bell, peach-copper window borders and pearl ribbons.',
  },
}

// The four street components share a line color so alternate builds still make one district.
const brickTransit: TextureTheme['colors'] = {
  primary: '#e6d8ca', secondary: '#fff5e8', accent: '#c04d35', roof: '#96786e', window: '#5d7685', frame: '#463b44',
}

const siteFleet = { secondary:'#efdfc0', window:'#405872', frame:'#374351' }

export const COLLECTION_LIVERY_PRESETS: Partial<Record<string, readonly Preset[]>> = {
  ...HARBOR_CAR_PRESETS,
  [`${GLIDING_MANTA_ID}-consist`]: [{
    id:'manta-twilight',name:'暮潮烟紫',nameEn:'Violet tide',
    description:'烟紫背翼、贝白腹面和浅银肩纹。',descriptionEn:'Smoky violet above, shell white below and silver shoulder markings.',
    colors:{primary:'#53506b',secondary:'#f5eee7',accent:'#d5b5bb',roof:'#917e9a',window:'#2c2a44',frame:'#403953'},
  }],
  [`${PLEATED_PEACOCK_ID}-consist`]: [{
    id:'peacock-dusk-plum',name:'莓紫与月银',nameEn:'Plum and moon silver',
    description:'烟梅紫尾屏配玫瑰铜和细银羽轴。',descriptionEn:'Smoky plum fan with rose-copper eyespots and fine silver shafts.',
    colors:{primary:'#503b57',secondary:'#e9dad8',accent:'#bd8390',roof:'#8a6382',window:'#523c6a',frame:'#33273d'},
  }],
  [`${MOONBRANCH_STAG_ID}-consist`]: [{
    id:'moonbranch-snow',name:'雪枝月白',nameEn:'Snowbranch moon',
    description:'烟蓝脊、浅灰腹侧与月银色枝角。',descriptionEn:'Smoky blue along the back with pale gray flanks and silvery moonbranches.',
    colors:{primary:'#647388',secondary:'#f1ede0',accent:'#ddcdb0',roof:'#aab6c3',window:'#273445',frame:'#46546b'},
  }],
  [`${STARLIGHT_DRIFTER_ID}-consist`]: [{
    id:'drifter-moon-glass',name:'月蓝玻璃灯',nameEn:'Moon-blue glass',
    description:'矿蓝灯腹、月白织带和细铜线。',descriptionEn:'Mineral-blue bell with moon-white ribbons and copper tracery.',
    colors:{primary:'#395d7c',secondary:'#e6e5da',accent:'#d0aa80',roof:'#6c95ab',window:'#26495f',frame:'#203448'},
  }],
  [`${WORKSHOP_VEHICLES.mixer}-consist`]: [{
    id:'chuanlu-mixer',name:'川麓 · 陶红搅拌',nameEn:'Chuanlu · Terracotta mixer',
    description:'骨白车身搭配陶红鼓筒色带，深石板灰收边。',descriptionEn:'Bone-white body with terracotta drum bands and a graphite pinstripe.',
    colors:{...siteFleet,primary:'#e8e4dc',accent:'#b85e50',roof:'#b9c1cb'},
  }],
  [`${WORKSHOP_VEHICLES.tow}-consist`]: [{
    id:'chuanlu-recovery',name:'川麓 · 钢蓝救援',nameEn:'Chuanlu · Steel-blue recovery',
    description:'低饱和钢蓝车身、石墨平板和琥珀反光条。',descriptionEn:'Muted steel-blue paint, a graphite deck and amber reflectors.',
    colors:{...siteFleet,primary:'#5e788e',accent:'#e2ad62',roof:'#a2b0bd'},
  }],
  [`${WORKSHOP_VEHICLES.forklift}-consist`]: [{
    id:'chuanlu-forklift',name:'川麓 · 朱橙备料',nameEn:'Chuanlu · Clay-orange forklift',
    description:'朱橙配重与石板灰门架，对应工地材料区。',descriptionEn:'Clay-orange counterweight and a slate-gray mast for the materials bay.',
    colors:{...siteFleet,primary:'#c36044',accent:'#e0ab63',roof:'#75818d'},
  }],
  [`${WORKSHOP_VEHICLES.haul}-consist`]: [{
    id:'chuanlu-hauler',name:'川麓 · 琥珀重载',nameEn:'Chuanlu · Amber heavy haul',
    description:'琥珀色挡石檐呼应塔吊，矿斗内侧用深灰钢板。',descriptionEn:'An amber rock canopy echoes the tower crane, with dark steel inside the dump bed.',
    colors:{...siteFleet,primary:'#d1a253',accent:'#e8bf79',roof:'#9c9ea6'},
  }],
  [`${CONSTRUCTION_VEHICLES.tipper}-consist`]: [{
    id:'chuanlu-tipper',name:'川麓 · 石板灰自卸',nameEn:'Chuanlu · Slate-gray tipper',
    description:'浅灰驾驶室、深灰加强货斗和琥珀反光标记。',descriptionEn:'Pale cab, slate ribbed load body and amber reflector marks.',
    colors:{...siteFleet,secondary:'#c3cbd3',primary:'#d1d3d6',accent:'#d8a354',roof:'#6b7583'},
  }],
  ...Object.fromEntries(['city-elevated-station-district','city-rail-viaduct-district','city-bus-stop-district',
    'city-footbridge-district','district-shuttle-minibus-district','city-rail-straight','city-rail-curve','city-rail-riser','city-inset-track-street']
    .map(id=>[`${id}-consist`,[{id:`${id}-brick`,name:'赤砖线',nameEn:'Brick line',
      description:'暖灰构件配陶红标识线。',descriptionEn:'Warm grey surfaces with a terracotta accent line.',colors:brickTransit}]])),
  'coast-rescue-launch-consist': [
    {
      id: RESCUE_PATROL_LIVERY, name: '港湾蓝白', nameEn: 'Blue harbor patrol',
      description: '钴蓝船壳、白色宽标识和 07 舷号，配琥珀色甲板边线。',
      descriptionEn: 'Cobalt hull with a broad white patrol mark and hull number 07, edged with amber on the work deck.',
      colors: { primary: '#2b597e', secondary: '#f4f7f5', accent: '#edb754', roof: '#bccfdc', window: '#246082', frame: '#20364b' },
    },
    {
      id: RESCUE_TRAINING_LIVERY, name: '训练灰橙', nameEn: 'Silver training launch',
      description: '浅灰船壳用斜切橙带标出训练用途，深色 12 舷号容易辨认。',
      descriptionEn: 'A light-gray hull with a diagonal orange training band and a dark, readable hull number 12.',
      colors: { primary: '#b8c9d5', secondary: '#f8f4e8', accent: '#e67a40', roof: '#d6e0e4', window: '#457085', frame: '#2f4051' },
    },
  ],
  'coast-rescue-launch-detailed-consist': [{
    id: 'rescue-detail-offshore-blue', name: '近海蓝白', nameEn: 'Offshore blue & white',
    description: '深海蓝舷侧、象牙色驾驶舱和亮黄警示线。',
    descriptionEn: 'Deep-blue sides, an ivory pilothouse and a yellow safety stripe.',
    colors: { primary: '#285f83', secondary: '#f8f5e9', accent: '#efbc54', roof: '#b5cbd6', window: '#26546f', frame: '#26364d' },
  }],
  'harbor-tug-consist': [{
    id: 'tug-slate-copper', name: '蓝灰铜烟囱', nameEn: 'Slate-blue & copper',
    description: '蓝灰船壳、浅木甲板，铜色烟囱与黑色碰垫。',
    descriptionEn: 'Slate-blue hull, pale timber deck, copper stack and dark fenders.',
    colors: { primary: '#405f7e', secondary: '#fbf2e1', accent: '#d47c4f', roof: '#ebd4ad', window: '#6b92af', frame: '#313c50' },
  }],
  'day-sailer-consist': [{
    id: 'sailer-regatta-coral', name: '帆赛珊瑚红', nameEn: 'Coral regatta',
    description: '奶白帆面压珊瑚红帆脚，船壳用深靛蓝收边。',
    descriptionEn: 'Cream sails with coral lower panels, set over an indigo-trimmed hull.',
    colors: { primary: '#c0565e', secondary: '#fff4dd', accent: '#d28e65', roof: '#d9b78d', window: '#5f718e', frame: '#283751' },
  }],
  'harbor-ferry-consist': [{
    id: 'ferry-terracotta-quay', name: '陶红渡线', nameEn: 'Terracotta ferry',
    description: '陶红船壳、暖石色客舱与烟灰玻璃，适合搭配云桥港城。',
    descriptionEn: 'A terracotta hull, limestone saloons and smoked glazing for Yunqiao Harbor City.',
    colors: { primary: '#a65449', secondary: '#eeefeb', accent: '#af897a', roof: '#a1adae', window: '#516d70', frame: '#36464b' },
  }, {
    id: 'ferry-cobalt-service', name: '海峡蓝白', nameEn: 'Cobalt harbor line',
    description: '蓝色船壳、暖白双层客舱和细铜腰线。',
    descriptionEn: 'Cobalt hull, warm-white double saloon and a fine copper belt.',
    colors: { primary: '#4274aa', secondary: '#fcf3e1', accent: '#d68d59', roof: '#d0d9e3', window: '#395977', frame: '#293750' },
  }],
  'hydrofoil-express-ferry-consist': [{
    id: 'hydrofoil-coral-express', name: '朱红快线', nameEn: 'Vermilion express',
    description: '朱红船侧几何带、暖白客舱和烟蓝连续窗带。',
    descriptionEn: 'A vermilion hull band, warm-white saloons and a long smoked-blue window ribbon.',
    colors: { primary: '#f7f3ea', secondary: '#b84f3f', accent: '#e6b267', roof: '#eae6df', window: '#596d91', frame: '#333d53' },
  }],
  'ocean-research-vessel-consist': [{
    id: 'research-vessel-polar-orange', name: '极地橙灰', nameEn: 'Polar orange',
    description: '高可见度橙色船侧和冰灰甲板，配深蓝窗框。',
    descriptionEn: 'High-visibility orange sides, an ice-gray deck and deep-blue window frames.',
    colors: { primary: '#c8583b', secondary: '#f5f2e8', accent: '#f1bf67', roof: '#a8bac6', window: '#506e8a', frame: '#334257' },
  }],
  'ocean-cruise-liner-consist': [{
    id: 'ocean-liner-midnight-blue', name: '深蓝邮轮', nameEn: 'Midnight liner',
    description: '深蓝船身托起象牙白上层甲板，救生设备保留暖橙标识。',
    descriptionEn: 'Midnight-blue hull under ivory upper decks, with warm-orange safety equipment.',
    colors: { primary: '#345375', secondary: '#fff6e7', accent: '#e7845c', roof: '#d7cab9', window: '#536c89', frame: '#25344d' },
  }],
  'swiftwing-test-aircraft-consist': [{
    id: 'swiftwing-amber-flight-test', name: '琥珀试飞', nameEn: 'Amber flight test',
    description: '骨白机体、石墨翼面和醒目的琥珀色试飞条纹。',
    descriptionEn: 'Bone-white airframe with graphite panels and bold amber flight-test stripes.',
    colors: { primary: '#eee8dd', secondary: '#3f484f', accent: '#e5a54b', roof: '#b3b1ab', window: '#426071', frame: '#30343d' },
  }],
  'night-manta-flying-wing-consist': [{
    id: 'night-manta-ceramic-study', name: '陶瓷白试验涂装', nameEn: 'Ceramic test finish',
    description: '陶瓷白翼面与冷灰分区，发动机周围用冷蓝和珊瑚标记。',
    descriptionEn: 'Ceramic-white wings with cool-gray panels and blue and coral markings around the engines.',
    colors: { primary: '#cfd8df', secondary: '#f6f4ef', accent: '#df785f', roof: '#a5bbc9', window: '#42647d', frame: '#303f56' },
  }],
  'orbital-shuttle-display-consist': [{
    id: 'dawn-shuttle-copper-thermal', name: '铜金隔热层', nameEn: 'Copper thermal tiles',
    description: '砂白机身、深褐隔热瓦和铜金标记，保留清晰的舱门轮廓。',
    descriptionEn: 'Sand-white airframe, dark thermal panels and copper markings, with the hatch details preserved.',
    colors: { primary: '#f4ede0', secondary: '#796157', accent: '#e0a062', roof: '#c8b4a8', window: '#455b75', frame: '#373647' },
  }],
  'pop-top-camper-consist': [{
    id: 'camper-salt-blue', name: '海盐蓝露营', nameEn: 'Salt-blue camper',
    description: '海盐蓝车身配暖白顶盖和焦糖色升顶帆布。',
    descriptionEn: 'Salt-blue body, warm-white roof and caramel pop-top canvas.',
    colors: { primary: '#648daf', secondary: '#f6eee0', accent: '#c99462', roof: '#e5e3d8', window: '#36536c', frame: '#334155' },
  }],
  'city-box-truck-consist': [{
    id: 'city-truck-bookmobile', name: '流动藏书车', nameEn: 'Library on wheels',
    description: '青灰驾驶室、霜白书厢、手绘书脊标识与淡铜色专线。', descriptionEn: 'A slate-teal cab, frost-white book box and illustrated spines with a pale bronze route band.',
    colors: { primary: '#648784', secondary: '#e5ece6', accent: '#be9b75', roof: '#e5e9e3', window: '#47666d', frame: '#344950' },
  }, {
    id: 'city-truck-farm-fresh', name: '晨市青果班', nameEn: 'Morning produce route',
    description: '低饱和陶砖驾驶室、石灰货厢和果箱标记。', descriptionEn: 'Terracotta cab, lime-gray cargo box and crate insignia.',
    colors: { primary: '#ad7264', secondary: '#ece8da', accent: '#889d83', roof: '#e4e6dc', window: '#556a72', frame: '#4b4d53' },
  }, {
    id: 'city-truck-indigo-parcel', name: '靛蓝邮运', nameEn: 'Indigo parcel service',
    description: '靛蓝驾驶室配米灰货厢，柠檬黄留作小面积识别线。',
    descriptionEn: 'Indigo cab and warm-gray cargo box with small lemon-yellow route markings.',
    colors: { primary: '#465884', secondary: '#f1eade', accent: '#e3b95d', roof: '#e1e4e7', window: '#27445b', frame: '#2a3347' },
  }],
  'airport-control-tower-consist': [{
    id: 'airport-tower-sandstone', name: '砂岩与铜', nameEn: 'Sandstone & copper',
    description: '暖石色塔身，铜色设备屋面和烟青色玻璃塔冠。',
    descriptionEn: 'Warm sandstone shaft, copper equipment roof and smoked blue-green control glazing.',
    colors: { primary: '#e7d9c4', secondary: '#fcf5ea', accent: '#bd734d', roof: '#a17464', window: '#4d7787', frame: '#424753' },
  }],
  'corner-coffee-kiosk-consist': [{
    id: 'coffee-kiosk-cobalt', name: '钴蓝咖啡亭', nameEn: 'Cobalt coffee bar',
    description: '奶油色立面、钴蓝平檐和黄铜菜单框。',
    descriptionEn: 'Cream walls with a cobalt canopy and brass-toned menu and counter trim.',
    colors: { primary: '#efe6d5', secondary: '#fff3dd', accent: '#b6824e', roof: '#45658e', window: '#c29a73', frame: '#344653' },
  }],
  'arched-glasshouse-consist': [{
    id: 'glasshouse-ivory-cobalt', name: '象牙白与钴蓝', nameEn: 'Ivory & cobalt',
    description: '象牙白拱架、钴蓝踢脚和带灰度的浅蓝玻璃。',
    descriptionEn: 'Ivory arches, cobalt base trim and pale smoky-blue glazing.',
    colors: { primary: '#f1eadc', secondary: '#fff8e8', accent: '#b07c5e', roof: '#7e9bbf', window: '#b9cfe4', frame: '#3f587c' },
  }],
  'twin-canopy-arena-consist': [{
    id: 'arena-copper-canopy', name: '铜色双翼', nameEn: 'Copper canopies',
    description: '赤陶和淡铜交织的双翼屋面，配蓝色座席和银灰骨架。',
    descriptionEn: 'Terracotta and pale-copper canopy panels over blue seats and silver framing.',
    colors: { primary: '#ede7df', secondary: '#b76150', accent: '#d8a468', roof: '#d5dbe0', window: '#5d7089', frame: '#444359' },
  }],
  'rangefinder-camera-consist': [{
    id: 'rangefinder-silver-charcoal', name: '银黑纪实', nameEn: 'Silver & charcoal',
    description: '银灰肩线、石墨皮纹和微暖的镜头环。',
    descriptionEn: 'Silver shoulders, graphite leatherette and a warm metal lens ring.',
    colors: { primary: '#595963', secondary: '#dddfe3', accent: '#be9b73', roof: '#aab7c3', window: '#5d7198', frame: '#2b313f' },
  }],
  'modern-handheld-console-consist': [{
    id: 'handheld-frost-blue', name: '冰蓝果橙', nameEn: 'Frost blue & tangerine',
    description: '冰蓝外壳配深海蓝面板，果橙只用在几个主要按键。',
    descriptionEn: 'Ice-blue shell and deep-blue fascia with tangerine reserved for the main controls.',
    colors: { primary: '#739bb2', secondary: '#edf4ee', accent: '#e89a65', roof: '#acccd8', window: '#32637b', frame: '#24445e' },
  }],
  'city-elevated-station-consist': [{
    id: 'city-station-brick-line', name: '赤砖线', nameEn: 'Brick line',
    description: '浅砖色站厅、陶红线路带和暖白雨棚。', descriptionEn: 'Pale brick concourse, terracotta line strip and warm-white platform roofs.',
    colors: brickTransit,
  }],
  'city-rail-viaduct-consist': [{
    id: 'city-viaduct-brick-line', name: '赤砖线', nameEn: 'Brick line',
    description: '暖灰桥墩与陶红边带，能和赤砖线车站连起来。', descriptionEn: 'Warm piers and a terracotta edge stripe to pair with the Brick line station.',
    colors: brickTransit,
  }],
  'city-bus-stop-consist': [{
    id: 'city-stop-brick-line', name: '赤砖线', nameEn: 'Brick line',
    description: '陶红站牌、暖白檐口和烟蓝候车窗。', descriptionEn: 'Terracotta signs, warm-white eaves and smoked-blue glazing.',
    colors: brickTransit,
  }],
  'city-footbridge-consist': [{
    id: 'city-footbridge-brick-line', name: '赤砖线', nameEn: 'Brick line',
    description: '暖砖色电梯井、陶红桁架和蓝灰窗带。', descriptionEn: 'Warm elevator shafts with a terracotta truss and blue-gray glazing.',
    colors: brickTransit,
  }],
  'district-commuter-railcar-consist': [{
    id: 'district-train-brick-line',name: '赤砖线',nameEn: 'Brick line',
    description: '陶红腰线和暖白车壳，与赤砖线车站同一套配色。', descriptionEn: 'Terracotta belt and warm-white shell, matched to the Brick line station.',
    colors: brickTransit,
  }],
  'district-commuter-railcar-display-consist': [{
    id:'district-display-train-brick-line',name:'赤砖线',nameEn:'Brick line',
    description:'暖白车壳配陶红腰带和轨台饰边。',descriptionEn:'Warm-white body with a terracotta stripe and stand trim.',
    colors:brickTransit,
  }],
  'lanwan-suspended-monorail-consist': [{
    id:'lanwan-night-blue',name:'雾蓝快线',nameEn:'Mist-blue express',
    description:'珍珠灰车身、霁蓝腰线和深蓝窗带。',descriptionEn:'A clear blue stripe with dark glazing on a pearl-grey car.',
    colors:{primary:'#e5ecf1',secondary:'#f5f6ef',accent:'#4b91bf',roof:'#a9bfc9',window:'#274966',frame:'#27394c'},
  }],
  'district-shuttle-minibus-consist': [{
    id: 'district-bus-brick-line',name: '赤砖线',nameEn: 'Brick line',
    description: '陶红车身识别条、烟蓝侧窗和浅砖色顶盖。', descriptionEn: 'Terracotta route stripes, smoky glazing and a pale brick-toned roof.',
    colors: brickTransit,
  }],
  'district-corner-bookshop-consist': [{
    id: 'district-bookshop-cobalt',name: '冰灰与钴蓝',nameEn: 'Pale gray & cobalt',
    description: '冰灰砖墙与钴蓝招牌，黄铜色窗框衬暖色书脊。', descriptionEn: 'Pale gray brick and cobalt signage, with brass-toned window trim over the warm bookshelf.',
    colors:{primary:'#dce3e9',secondary:'#fff4e0',accent:'#42658d',roof:'#94a7b3',window:'#5e7d94',frame:'#324454'},
  }],
  'district-pocket-park-consist': [{
    id: 'district-park-autumn',name: '金秋树影',nameEn: 'Autumn crowns',
    description: '秋金色树冠点缀赭叶，换成暖灰铺地与深色花池。', descriptionEn: 'Golden crowns with rust leaf accents, warm stone paving and a dark planter.',
    colors:{primary:'#d8b585',secondary:'#fbedd2',accent:'#a95c45',roof:'#a99c8e',window:'#bc884f',frame:'#5c5149'},
  }],
  'eight-panel-paper-parasol-consist': [{
    id: 'parasol-indigo-rain',name: '靛蓝雨纹',nameEn: 'Indigo rain',
    description: '靛蓝伞面让淡金花纹和伞缘的波线更显眼。', descriptionEn: 'Indigo panels bring out the pale gold blossoms and rippling hem.',
    colors:{primary:'#305a7f',secondary:'#5b7794',accent:'#ecd2a1',roof:'#69788b',window:'#41546f',frame:'#29364e'},
  }],
  'cutwork-paper-swallow-consist': [{
    id: 'swallow-rust-throat',name: '朱喉春燕',nameEn: 'Rust-throated swallow',
    description: '炭黑羽背衬出朱喉，羽缝沿边有暖灰筋线与淡金色点缀。', descriptionEn: 'Charcoal wings highlight the rust throat, with warm-gray ribs and fine gold accents around the cutouts.',
    colors:{primary:'#514c5c',secondary:'#fff1dc',accent:'#d47954',roof:'#b8a8ab',window:'#6b7180',frame:'#323642'},
  }],
}
