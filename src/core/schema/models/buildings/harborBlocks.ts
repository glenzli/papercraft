import type { SchemaPart } from '../../papercraftSchema'
import { cutPanel, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import { footprintSolid, mappedPanel } from '../transport/physicalParts'
import { finishedBox } from './cityTransit'
import { HARBOR_TILE, harborBuilding, harborStep } from './harborCity'

const { streetHalfWidth: half, curbHeight: base } = HARBOR_TILE

function blockProfile(...args: Parameters<typeof frontProfile>) {
  const part = frontProfile(...args)
  const face = part.faces.find(face => face.id === 'front')!
  const xs = face.vertices3D.map(([x]) => x)
  const ys = face.vertices3D.map(([, y]) => y)
  const left = Math.min(...xs), bottom = Math.min(...ys)
  const width = Math.max(...xs) - left, height = Math.max(...ys) - bottom
  face.uvCoords = face.vertices3D.map(([x, y]) => [(x-left)/width, (y-bottom)/height])
  return part
}

function blockFoot(...args: Parameters<typeof footprintSolid>) {
  const part = footprintSolid(...args)
  for (const face of part.faces.filter(face => face.id.startsWith('wall-'))) {
    face.uvCoords = [[0, 0], [1, 0], [1, 1], [0, 1]]
  }
  return part
}

function plot(id: string, depth: number) {
  return finishedBox(`${id}-plot`, 'A 街坊地台 / Street plot',
    [-half, half, 0, base, -depth / 2, depth / 2], { walls: 'block-stone', top: `${id}-plan` })
}

function apron(id: string, x0: number, x1: number, bottom: number, top: number, z: number, rear: number,
  openings: CutPoint[][], slot: string): SchemaPart {
  return {
    id, name: 'C 镂空外廊 / Cutwork arcade', isAccessory: true,
    faces: [
      cutPanel('screen', slot, [[x0, bottom], [x1, bottom], [x1, top], [x0, top]], openings,
        ([x, y]) => [x, y, z], ([x, y]) => [(x - x0) / (x1 - x0), (y - bottom) / (top - bottom)]),
      ...[bottom, top].map((y, index) => mappedPanel(index ? 'head' : 'foot', 'block-stone',
        [[x0, y, z], [x1, y, z], [x1, y, rear], [x0, y, rear]])),
    ],
  }
}

function tallOpening(x: number, halfWidth: number, y0: number, spring: number, crown: number): CutPoint[] {
  return [[x - halfWidth, y0], [x - halfWidth, spring], [x - halfWidth * .7, crown - 1.6],
    [x, crown], [x + halfWidth * .7, crown - 1.6], [x + halfWidth, spring], [x + halfWidth, y0]]
}

export const harborMarket = harborBuilding({
  id: 'city-harbor-market', name: '西城花果市集', nameEn: 'Westside produce market',
  description: '三折采光屋顶下排着果蔬、花铺和面包档，镂空外廊与货架之间留出可见进深。',
  descriptionEn: 'Three shed skylights above a deep market arcade with stalls for produce, flowers and bread.',
  difficulty: 'hard', estimatedTime: '60–85 分钟',
  parts: [
    plot('block-market', 104),
    blockProfile('block-market-hall', 'B 折顶摊厅 / Sawtooth market hall',
      [[-42, base], [42, base], [42, 35], [28, 54], [17, 38], [0, 54], [-10, 38], [-27, 54], [-42, 35]], -38, 24,
      { front: 'block-market-stalls', back: 'block-market-back',
        walls: ['block-stone', 'block-market-back', 'block-market-roof', 'block-market-glass', 'block-market-roof',
          'block-market-glass', 'block-market-roof', 'block-market-glass', 'block-market-back'] }),
    apron('block-market-arcade', -42, 42, base, 30, 34, 24,
      [-27, 0, 27].map(x => [[x - 10, 10], [x - 10, 23], [x + 10, 23], [x + 10, 10]]), 'block-market-posts'),
    finishedBox('block-market-awning', 'D 连续摊檐 / Continuous stall canopy',
      [-42, 42, 30, 35, 24, 40], { walls: 'block-market-awning', top: 'block-market-awning' }),
  ],
  assemblySteps: [
    harborStep('闭合街坊 A。沿 B 的采光顶折线依次压折，再接上前后墙。让三间货架朝向门前铺装。',
      'Close plot A. Score and fold the individual skylight slopes in B, then join the end walls. Face the three stalls toward the forecourt.'),
    harborStep('裁开 C 三个窗洞再剪外轮廓，把上下贴脚都向货架一侧折。底脚贴 A，上脚承托 D 摊檐。',
      'Cut the three openings in C first. Fold both feet toward the stalls. Glue the lower foot onto A, and support canopy D on the upper foot.'),
    harborStep('D 背边贴住 B 正墙，调整三间摊位前的外廊与门口平行。',
      'Join the back edge of D to B and line up the arcade with the three stalls.'),
  ],
})

const cafeFoot: CutPoint[] = [[-37, -30], [31, -30], [37, -24], [37, 11], [22, 29], [-37, 29]]
const cafeTop: CutPoint[] = [[-34, -28], [28, -28], [34, -22], [34, 10], [20, 26], [-34, 26]]
export const harborCafe = harborBuilding({
  id: 'city-harbor-cafe', name: '春屿转角咖啡楼', nameEn: 'Spring Isle corner café',
  description: '斜切街角把两面橱窗连起来，二楼带退台、阳台和深色金属窗框。',
  descriptionEn: 'A chamfered entrance joins two sides of glazing below a setback upper storey and projecting balcony.',
  difficulty: 'medium', estimatedTime: '50–65 分钟',
  parts: [
    plot('block-cafe', 92.8),
    blockFoot('block-cafe-shop', 'B 斜角店面 / Chamfered storefront', cafeFoot, base, 31, 'block-stone',
      ['block-cafe-side', 'block-stone', 'block-cafe-side', 'block-cafe-entry', 'block-cafe-front', 'block-cafe-side']),
    blockFoot('block-cafe-upper', 'C 退台楼层 / Setback upper storey', cafeTop, 31, 61, 'block-cafe-roof',
      ['block-cafe-upper', 'block-stone', 'block-cafe-upper', 'block-cafe-upper', 'block-cafe-upper', 'block-cafe-upper']),
    finishedBox('block-cafe-balcony', 'D 露台挑板 / Balcony slab', [-29, 15, 31, 36, 26, 38],
      { walls: 'block-cafe-rail', top: 'block-timber' }),
    finishedBox('block-cafe-awning', 'E 平檐 / Cafe awning', [-34, 19, 24, 29, 29, 37],
      { walls: 'block-cafe-awning', top: 'block-cafe-awning' }),
  ],
  assemblySteps: [
    harborStep('闭合 A 和斜角店面 B，门上的咖啡招牌朝人行道的转角。',
      'Close A and chamfered storefront B, facing the café sign toward the sidewalk corner.'),
    harborStep('把 C 的退台对准 B 的轮廓上口，斜角同向。D 阳台贴在楼层窗前，E 雨檐背边贴首层。',
      'Set C on B with their chamfers facing the same way. Fit D below the upper windows and glue the rear of awning E to the ground floor.'),
  ],
})

const hotelFoot: CutPoint[] = [[-34, -31], [32, -31], [43, -20], [43, 20], [32, 31], [-34, 31], [-43, 20], [-43, -20]]
export const harborHotel = harborBuilding({
  id: 'city-harbor-hotel', name: '望潮旅社', nameEn: 'Harbor Outlook Hotel',
  description: '横向窗带绕过八面倒角，低矮石材门廊与顶层海景露台构成独立的滨水楼型。',
  descriptionEn: 'Horizontal glazing wraps eight chamfered faces above a stone porch and below a rooftop terrace.',
  difficulty: 'hard', estimatedTime: '65–95 分钟',
  parts: [
    plot('block-hotel', 120),
    finishedBox('block-hotel-podium', 'B 石材门厅 / Stone lobby', [-46, 46, base, 24, -37, 36],
      { walls: ['block-stone', 'block-hotel-lobby', 'block-hotel-lobby', 'block-hotel-lobby'], top: 'block-hotel-roof' }),
    blockFoot('block-hotel-tower', 'C 八面客房楼 / Chamfered guest rooms',
      hotelFoot, 24, 104, 'block-hotel-roof', hotelFoot.map(() => 'block-hotel-balconies')),
    finishedBox('block-hotel-rooftop', 'D 顶层海景厅 / Roof lounge', [-19, 19, 104, 118, -21, 2],
      { walls: 'block-hotel-lobby', top: 'block-hotel-roof' }),
    finishedBox('block-hotel-porch', 'E 雨檐 / Hotel entrance canopy', [-25, 25, 17, 22, 36, 45],
      { walls: 'block-hotel-lobby', top: 'block-hotel-roof' }),
  ],
  assemblySteps: [
    harborStep('闭合 A、B 后把门厅放在地台中央。压准 C 的八条竖折线，让两条长窗带同向。',
      'Close A and B and center the lobby on its plot. Score the eight corners of C, keeping the two long window runs aligned.'),
    harborStep('将 C 居中贴在 B 上。D 海景厅靠屋顶后部，正面露出一片开放露台。',
      'Center C on B. Fit lounge D toward the rear of the roof, leaving the front terrace open.'),
    harborStep('E 雨檐居中贴在 B 临街的玻璃墙上，顶面保持水平。',
      'Center canopy E on the street-facing lobby glazing with its roof level.'),
  ],
})

export const harborPostOffice = harborBuilding({
  id: 'city-harbor-post-office', name: '云桥钟楼邮局', nameEn: 'Yunqiao Clocktower Post Office',
  description: '红棕砖邮局的四拱廊架可以透视，收件大厅上立起一座偏心钟楼。',
  descriptionEn: 'Four open arches frame a brick post office below an offset clocktower.',
  difficulty: 'hard', estimatedTime: '70–95 分钟',
  parts: [
    plot('block-post', 112),
    finishedBox('block-post-hall', 'B 邮务厅 / Postal hall', [-42, 42, base, 34, -38, 24],
      { walls: ['block-post-brick', 'block-post-brick', 'block-post-hall', 'block-post-brick'] }),
    apron('block-post-arcade', -42, 42, base, 34, 34, 24,
      [-30, -10, 10, 30].map(x => tallOpening(x, 7.4, 10, 22, 28)), 'block-post-arches'),
    finishedBox('block-post-cornice', 'D 压檐 / Cornice', [-44, 44, 34, 40, -39, 37],
      { walls: 'block-stone', top: 'block-post-roof' }),
    finishedBox('block-post-tower', 'E 方钟塔 / Clocktower', [12, 35, 40, 74, -17, 7],
      { walls: ['block-post-brick', 'block-post-clock', 'block-post-clock', 'block-post-brick'], top: 'block-post-roof' }),
    blockProfile('block-post-cap', 'F 双坡塔帽 / Pitched tower roof',
      [[9, 74], [38, 74], [38, 80], [23.5, 89], [9, 80]], -20, 10,
      { front: 'block-post-roof', back: 'block-post-roof', walls: Array(5).fill('block-post-roof') }),
  ],
  assemblySteps: [
    harborStep('先裁开 C 的四扇拱门，再剪外缘并折贴脚。B 大厅贴 A，拱廊放在玻璃入口外侧。',
      'Cut the four arches in C before cutting its perimeter and scoring its feet. Fit hall B to A with the arcade outside the glazed entrance.'),
    harborStep('D 压檐同时压住 B 顶面和拱廊上贴脚。E 钟塔靠右安装，带钟面的两侧分别朝街面和前廊。',
      'Seat cornice D across the hall and upper arcade foot. Set tower E to the right with its two clock faces visible from the street and forecourt.'),
    harborStep('F 塔帽按中心对齐塔顶，左右各露出相同檐宽。',
      'Center roof F on the tower with even overhang on either side.'),
  ],
})

export const harborRowhouses = harborBuilding({
  id: 'city-harbor-rowhouses', name: '西城三户连排屋', nameEn: 'Westside terrace houses',
  description: '三户窄面住宅共用一条折顶，各有门牌、窗色和错落石阶。',
  descriptionEn: 'Three narrow homes with individual doors, window colors and doorstep heights under a continuous pitched roof.',
  difficulty: 'medium', estimatedTime: '45–65 分钟',
  parts: [
    plot('block-row', 92),
    blockProfile('block-row-shell', 'B 三户屋身 / Three connected homes',
      [[-45, base], [45, base], [45, 33], [30, 50], [15, 33], [0, 50], [-15, 33], [-30, 50], [-45, 33]], -30, 26,
      { front: 'block-row-front', back: 'block-row-back', walls: ['block-stone', 'block-row-back', 'block-row-roof-nickel',
        'block-row-roof-nickel', 'block-row-roof-clay', 'block-row-roof-clay', 'block-row-roof-grey', 'block-row-roof-grey', 'block-row-back'] }),
    ...[-31, 0, 30].map((x, i) => finishedBox(`block-row-stoop-${i}`, `C${i + 1} 门前石阶 / Stoop`,
      [x - 8, x + 8, base, 13 + i, 26, 34 + i], { walls: 'block-stone', top: 'block-stone' })),
  ],
  assemblySteps: [
    harborStep('按三条屋脊和两条谷线折 B，再闭合两端门面。三扇不同颜色的门朝路面。',
      'Score the three ridges and two valleys of B before closing the two facades. Face the three colored doors toward the street.'),
    harborStep('将 B 贴到 A。三块 C 按门前定位框贴合，台阶背面与墙贴紧。',
      'Fit B to A and butt each marked stoop C against its doorstep.'),
  ],
})

export const harborWorkshops = harborBuilding({
  id: 'city-harbor-workshops', name: '北横街修造所', nameEn: 'North Street repair works',
  description: '灰锌近弧形长屋面、侧置窄排气塔和两扇独立凹陷检修门，组成低矮的老街工坊。',
  descriptionEn: 'A broad zinc roof and side vent tower over two recessed workshop doors.',
  difficulty: 'medium', estimatedTime: '45–65 分钟',
  parts: [
    plot('block-works', 104),
    blockProfile('block-works-hall', 'B 分段弧顶工棚 / Workshop shell',
      [[-44, base], [44, base], [44, 31], [32, 41], [16, 47], [0, 49], [-16, 47], [-32, 41], [-44, 31]], -38, 24,
      { front: 'block-works-front', back: 'block-works-side', walls: ['block-stone', 'block-works-side',
        ...Array(6).fill('block-row-roof-nickel'), 'block-works-side'] }),
    apron('block-works-doors', -44, 44, base, 26, 30, 24,
      [-20, 20].map(x => [[x - 15, 10], [x - 15, 23], [x + 15, 23], [x + 15, 10]]), 'block-works-frame'),
    finishedBox('block-works-header', 'D 门楣 / Door header', [-44, 44, 26, 31, 24, 34],
      { walls: 'block-works-frame', top: 'block-row-roof-nickel' }),
    finishedBox('block-works-tower', 'E 排气塔 / Vent tower', [44, 50, base, 48, -20, -6],
      { walls: 'block-works-vent', top: 'block-row-roof-nickel' }),
  ],
  assemblySteps: [
    harborStep('先压好 B 的六片屋面，再合拢工棚两端。B 背部贴进 A 的定位区域。',
      'Score the six roof bands of B before closing both ends of the workshop, then fit it to A.'),
    harborStep('切出 C 的两个门洞并内折贴脚。在 C 上方贴 D 门楣。E 排气塔贴紧工棚侧墙。',
      'Open the two doors in C and fold its feet inward. Fit header D over them, then butt vent tower E against the side wall.'),
  ],
})

export const harborSportsHall = harborBuilding({
  id: 'city-harbor-sports-hall', name: '西城邻里球馆', nameEn: 'Westside neighborhood sports hall',
  description: '六片窄折板撑出浅拱屋顶，入口玻璃盒外设有小型球场与阶梯通道。',
  descriptionEn: 'Six narrow roof facets make a shallow vault over a glass lobby and marked outdoor court.',
  difficulty: 'medium', estimatedTime: '55–75 分钟',
  parts: [
    plot('block-sports', 144),
    blockProfile('block-sports-hall', 'B 浅拱球馆 / Vaulted court hall',
      [[-46, base], [46, base], [46, 31], [34, 41], [17, 48], [0, 50], [-17, 48], [-34, 41], [-46, 31]], -59, 11,
      { front: 'block-sports-ends', back: 'block-sports-ends', walls: ['block-stone', 'block-sports-side',
        ...Array(6).fill('block-sports-roof'), 'block-sports-side'] }),
    finishedBox('block-sports-entry', 'C 玻璃门厅 / Glazed entrance', [-23, 23, base, 26, 11, 24],
      { walls: 'block-hotel-lobby', top: 'block-sports-roof' }),
    finishedBox('block-sports-step', 'D 入口石阶 / Entrance step', [-16, 16, base, 13, 24, 30],
      { walls: 'block-stone', top: 'block-stone' }),
  ],
  assemblySteps: [
    harborStep('闭合 A 地台。B 的折板从中脊向左右分次预折，让六片屋顶自然贴合两座山墙。',
      'Close A. Score the six vault panels outward from the ridge and fit them naturally against the two end profiles.'),
    harborStep('把 B 贴到地台后侧，让 C 玻璃门厅与正墙相接。D 石阶居中，球场留在外侧。',
      'Set B at the back of the plot and butt glazed lobby C against its front wall. Center step D with the court in front.'),
  ],
})

export const harborApartments = harborBuilding({
  id: 'city-harbor-apartments', name: '西城叠院公寓', nameEn: 'Westside courtyard apartments',
  description: '两座高低错开的住宅楼围出入口小院，半空的玻璃连廊接通中层。',
  descriptionEn: 'Two staggered residential wings frame a courtyard and meet at a glazed mid-level gallery.',
  difficulty: 'medium', estimatedTime: '60–90 分钟',
  parts: [
    plot('block-apartments', 144),
    finishedBox('block-apartments-tall', 'B 高翼 / Tall wing', [-43, -7, base, 122, -38, 22],
      { walls: ['block-apartment-a', 'block-apartment-a-join', 'block-apartment-a', 'block-apartment-a'], top: 'block-sports-roof' }),
    finishedBox('block-apartments-low', 'C 低翼 / Low wing', [8, 44, base, 83, -25, 36],
      { walls: ['block-apartment-b', 'block-apartment-b', 'block-apartment-b', 'block-apartment-b-join'], top: 'block-sports-roof' }),
    finishedBox('block-apartments-gallery', 'D 空中连廊 / Sky gallery', [-7, 8, 49, 63, -13, 3],
      { walls: 'block-apartment-gallery', top: 'block-sports-roof' }),
    finishedBox('block-apartments-garden', 'E 院落花台 / Courtyard seat', [-17, 17, base, 14, 43, 51],
      { walls: 'block-stone', top: 'block-timber' }),
  ],
  assemblySteps: [
    harborStep('闭合 A、B、C。按照地台的深浅两块定位区摆放双翼，错开前墙，留出中间小院。',
      'Close A, B and C. Fit the two wings to the offset footprints, leaving the center courtyard open.'),
    harborStep('闭合 D 连廊，将两端贴在两楼相对墙面的灰框里。把 E 花台贴到庭院前缘。', 'Close gallery D and glue its ends into the marked gray panels on the facing walls. Fit seat E to the forecourt.'),
  ],
})

export const harborFireStation = harborBuilding({
  id: 'city-harbor-fire-station', name: '西城消防站', nameEn: 'Westside fire station',
  description: '三扇内退车库卷门、低层砖翼和独立训练塔，车库前留有清楚的出车标线。',
  descriptionEn: 'Three recessed vehicle bays, a brick service wing and a separate drill tower with marked apron.',
  difficulty: 'hard', estimatedTime: '55–80 分钟',
  parts: [
    plot('block-fire', 112),
    finishedBox('block-fire-hall', 'B 砖墙车库 / Brick appliance bay', [-44, 44, base, 36, -41, 14],
      { walls: ['block-fire-brick', 'block-fire-brick', 'block-fire-rollups', 'block-fire-brick'], top: 'block-sports-roof' }),
    apron('block-fire-bays', -44, 44, base, 30, 24, 14,
      [-28, 0, 28].map(x => [[x - 10, 10], [x - 10, 25], [x + 10, 25], [x + 10, 10]]), 'block-fire-apron'),
    finishedBox('block-fire-fascia', 'D 出车檐口 / Bay canopy', [-44, 44, 30, 36, 14, 29],
      { walls: 'block-fire-apron', top: 'block-sports-roof' }),
    finishedBox('block-fire-tower', 'E 训练塔 / Drill tower', [16, 32, 36, 84, -27, -11],
      { walls: 'block-fire-brick', top: 'block-sports-roof' }),
  ],
  assemblySteps: [
    harborStep('闭合 A 地台和 B 车库，带卷帘纹样的墙朝出车线。裁开 C 的三扇车门，折好上、下贴脚。',
      'Close plot A and garage B with the shutter wall facing the painted apron. Cut the three bay openings in C and score its two feet.'),
    harborStep('把 C 底脚粘在出车线上方的定位区域，用 D 檐口压住 C 上脚。E 塔贴在车库顶后角。',
      'Glue the lower arcade foot to the apron guide. Seat D over the upper foot and place drill tower E on the rear roof corner.'),
  ],
})

export const harborFoodCourt = harborBuilding({
  id: 'city-harbor-food-court', name: '南街食坊', nameEn: 'South Street food court',
  description: '鳞片状三折招棚和退后的两间食铺围出外摆座位，地台留出可连续通行的沿街铺装。',
  descriptionEn: 'A folded awning shades two food stalls and a row of outdoor seats along the south promenade.',
  difficulty: 'medium', estimatedTime: '40–60 分钟',
  parts: [
    plot('block-food', 144),
    blockProfile('block-food-shell', 'B 折顶食坊 / Folded-roof stalls',
      [[-44, base], [44, base], [44, 33], [12, 42], [-14, 36], [-44, 44]], -40, 17,
      { front: 'block-food-front', back: 'block-market-back', walls: ['block-stone', 'block-market-back',
        'block-food-roof', 'block-food-roof', 'block-food-roof', 'block-market-back'] }),
    finishedBox('block-food-awning', 'C 临街长檐 / Street canopy', [-42, 42, 25, 30, 17, 33],
      { walls: 'block-market-awning', top: 'block-market-awning' }),
    ...[-22, 22].map((x, i) => finishedBox(`block-food-table-${i + 1}`, `D${i + 1} 外摆长桌 / Outdoor table`,
      [x - 12, x + 12, base, 15, 42, 51], { walls: 'block-stone', top: 'block-timber' })),
  ],
  assemblySteps: [
    harborStep('闭合 A、B。用两段坡折线成形食坊屋顶，售卖窗面朝外摆广场。',
      'Close A and B. Fit the three sloping roof panels with the service windows facing the seating area.'),
    harborStep('把 C 檐口粘到正墙。两张 D 长桌放到向南的铺装区，两侧保留通道。',
      'Glue canopy C against the front. Put both D tables on the southern forecourt and leave access at either side.'),
  ],
})

export const harborRailWalk = harborBuilding({
  id: 'city-harbor-rail-walk', name: '铁路绿廊 · 续接段', nameEn: 'Rail greenway · Repeatable segment',
  description: '沿轨道西侧铺开的连续步行绿带，通道、种植带与长凳沿同一条轴线重复。',
  descriptionEn: 'A continuous walking route west of the railway, with aligned paths, planting strips and seating.',
  difficulty: 'easy', estimatedTime: '30–45 分钟',
  parts: [
    finishedBox('block-walk-plot', 'A 连续铺装 / Continuous paving', [-51.2, 51.2, 0, base, -72, 72],
      { walls: 'block-stone', top: 'block-walk-plan' }),
    finishedBox('block-walk-seat', 'B 长凳 / Trail seat', [26, 32, base, 13, -14, 14],
      { walls: 'block-stone', top: 'block-timber' }),
    finishedBox('block-walk-planter', 'C 种植带 / Repeating planter', [-41, -25, base, 14, -49, 49],
      { walls: 'block-stone', top: 'block-walk-planting' }),
  ],
  assemblySteps: [
    harborStep('闭合 A 地台。把 B 长凳和 C 花池按地台的两个细框粘好。',
      'Close paving tile A. Fit bench B and planter C to the two marked footprints.'),
    harborStep('多张绿廊拼接时，同向铺放，贴齐中间自行车线与两侧的铺砖。',
      'Repeat the tiles with the same orientation. Butt the paving and line up the cycle markings.'),
  ],
})

export const HARBOR_BLOCK_BUILDINGS = [
  harborMarket, harborCafe, harborHotel, harborPostOffice, harborRowhouses, harborWorkshops, harborSportsHall,
  harborApartments, harborFireStation, harborFoodCourt, harborRailWalk,
]
