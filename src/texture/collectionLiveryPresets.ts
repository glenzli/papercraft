import { RESCUE_PATROL_LIVERY, RESCUE_TRAINING_LIVERY } from './beginnerRescueArtwork'
import type { TextureTheme } from './types'

type Label = Pick<TextureTheme, 'name' | 'nameEn' | 'description' | 'descriptionEn'>
type Preset = Label & Pick<TextureTheme, 'id' | 'colors'>

const blueTransit: Label = {
  name: '站前蓝线', nameEn: 'Junction blue line',
  description: '灰白构件与站前蓝线路标识。', descriptionEn: 'Pale gray structures with Junction blue wayfinding.',
}

export const COLLECTION_STOCK_LABELS: Partial<Record<string, Label>> = {
  'coast-rescue-launch-consist': {
    name: '搜救橙白', nameEn: 'Orange rescue',
    description: '珊瑚橙舷侧带识别条和 01 舷号，浅色甲板配深色防滑作业区。',
    descriptionEn: 'Coral-orange sides with rescue stripes and hull number 01, plus a light deck and dark non-slip work area.',
  },
  'city-elevated-station-consist': blueTransit,
  'city-rail-viaduct-consist': blueTransit,
  'city-bus-stop-consist': blueTransit,
  'city-footbridge-consist': blueTransit,
  'district-commuter-railcar-consist': blueTransit,
  'district-shuttle-minibus-consist': blueTransit,
  'district-corner-bookshop-consist': {
    name: '暖砖与深红', nameEn: 'Warm brick & red',
    description: '暖砖墙和深红条纹雨檐，橱窗里能看见木色书架。', descriptionEn: 'Warm brick and a striped red canopy over the recessed wooden shelves.',
  },
  'district-pocket-park-consist': {
    name: '初夏树影', nameEn: 'Early summer',
    description: '低饱和青绿树冠、青灰铺装和木色坐凳。', descriptionEn: 'Muted green crowns above gray-green paving and timber benches.',
  },
  'eight-panel-paper-parasol-consist': {
    name: '杏白朱花', nameEn: 'Apricot white & vermilion',
    description: '杏白伞面，隔瓣绘朱花，边缘印一道卷水纹。', descriptionEn: 'Apricot paper with vermilion blossoms in alternating panels and wave lines at the hem.',
  },
  'cutwork-paper-swallow-consist': {
    name: '月蓝剪影', nameEn: 'Moon-blue swallow',
    description: '钴蓝羽背、乳白胸腹和少量赭红喉羽。', descriptionEn: 'Cobalt feathers, a cream breast and a small rust-colored throat patch.',
  },
}

// The four street components share a line color so alternate builds still make one district.
const brickTransit: TextureTheme['colors'] = {
  primary: '#e6d8ca', secondary: '#fff5e8', accent: '#c04d35', roof: '#96786e', window: '#5d7685', frame: '#463b44',
}

export const COLLECTION_LIVERY_PRESETS: Partial<Record<string, readonly Preset[]>> = {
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
