# 精细版列车 / Detailed trains

| 车型 / Model | 几何特征 / Geometry | 默认编组 / Default consist |
| --- | --- | --- |
| CR400 复兴号 | 八折面车身、分片长鼻 / Eight-facet body and sectional long nose | 3 节，31 片，4 张 A4 / 3 cars, 31 pieces, 4 A4 sheets |
| 小田急 GSE 70000 | 阶梯驾驶室、前部展望窗 / Stepped cab and observation windows | 4 节，41 片，5 张 A4 / 4 cars, 41 pieces, 5 A4 sheets |
| Haruka 281 | 圆肩车体、抬高驾驶室、后倾前脸 / Faceted shoulders, raised cab and raked nose | 3 节，35 片，3 张 A4 / 3 cars, 35 pieces, 3 A4 sheets |
| 南海 Rapi:t 50000 | 圆拱车体、隆起驾驶室、立体凸鼻 / Arched body, domed cab and bowed nose | 3 节，43 片，3 张 A4 / 3 cars, 43 pieces, 3 A4 sheets |

四款精细版的每节车各有四张双轮侧片，分别贴在左右下裙的前后轮位。按 PDF 最后一页的车端距离定位，轮面朝外，试合后再粘。表中只计裁切页。

Each car in all four detailed trains has four separate twin-wheel panels, one at each front and rear position on both skirts. Use the setbacks on the PDF's final page and dry-fit the flanges with the wheel faces outward. The counts above cover cut sheets only.

Haruka 与 Rapi:t 的车身长约 18 cm。Haruka 可选经典白蓝与 Hello Kitty 樱花涂装。Rapi:t 采用深蓝涂装、近圆舷窗和凸起的前鼻折脊。

The Haruka and Rapi:t shells are about 18 cm long. Haruka offers classic white/blue and Hello Kitty Sakura liveries. Rapi:t uses navy blue, nearly round portholes and a raised nose ridge.

## Haruka 与 Rapi:t 制作顺序 / Haruka and Rapi:t assembly sequence

1. 按实际大小 / 100% 打印，核对图纸底部 50 × 10 mm 的校准框。先压折痕，再沿实线剪切。Print at Actual size / 100% and measure both sides of the 50 × 10 mm calibration box. Score the folds, then cut the solid outlines.
2. 先预折驾驶室后顶、左右后侧，再组合顶壳与左右侧片；按同一车厢内相同接缝编号配对。Pre-fold the cab rear panels, then join the roof and side panels by matching seam numbers within the same car.
3. Haruka 的车头前面是一整片，先折出下裙与风挡倾角。Rapi:t 的前脸分为下鼻、风挡与前额；连接条从内侧跨接同号切口。Haruka has one complete face panel. Rapi:t separates the lower nose, windshield and brow; glue the numbered joining strips behind their matching cut edges.
4. 将车头组件接到车体前端，再闭合车体纵向接缝、后壁和底部。把空调底缘粘在车顶平面。相邻车厢留 8 mm 间隔，将底部连接片的两个宽端分别粘在车底。Attach the cab and close the longitudinal seam, rear and floor. Glue the air conditioning unit onto the flat roof crown. Leave an 8 mm gap between cars and glue the wide ends of the underfloor link beneath the two cars.

以上是建议装配次序，尚未完成纸张实物试装。折面近似、纸厚、内侧粘贴空间与接缝强度仍需实物验证。

This is a suggested assembly sequence; no physical paper trial has been completed. Faceted approximations, paper thickness, glue access and joint strength still need practical verification.

## 几何与贴图 / Geometry and artwork

`facetedTrainBody.ts` 按纵向截面生成闭合车体。制作分区只控制哪些邻面可保留折边，不改变 3D 面片或复制装饰表面。肩部与侧墙使用统一的纵向 / 高度 UV，驾驶室侧窗可跨过肩部；正面、车顶冠部和底面各有对应投影。3D、SVG 展开和 PDF 使用同一套面片与涂装画布。

`facetedTrainBody.ts` lofts a closed shell from longitudinal profiles. Construction regions constrain retained fold edges without changing the physical triangles. Side walls and shoulders share a longitudinal/height UV projection, allowing cab windows to continue over the shoulders. Front, crown and floor use their own projections. 3D, SVG nets and PDF use the same triangles and artwork canvases.

自动回归检查覆盖全部内置车型，并对这两款模型检查闭合拓扑、完整分区、无孤立三角片、等距展开、UV、粘合翼碰撞、接缝配对、A4 分页和模型 JSON 往返。浏览器画面和实际导出的 PDF 另行核对。

Automated checks cover all built-in models, with dedicated checks for closed shells, intact panels, no isolated triangles, isometry, UV projection, tab collisions, seam pairing, A4 packing and model JSON round trips. Browser rendering and actual PDF downloads are also inspected.

外形参考 / Silhouette references: [JR 西日本 Haruka](https://www.jr-odekake.net/railroad/train/haruka/), [南海 Rapi:t](https://www.nankai.co.jp/traffic/express/rapit.html). 涂装由程序绘制，未将参考照片作为贴图打包。Artwork is drawn procedurally; reference photographs are not bundled as textures.
