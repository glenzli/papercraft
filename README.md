# Papercraft Studio

[English](README.en.md) · [在线体验](https://glenzli.com/apps/papercraft/?lang=zh)

浏览器里的纸模工坊。挑选模型、设计涂装，把 3D 预览变成可打印的 A4 纸模图纸。

![霁海大都会全景，展示弯道、双线高架、商务区、湖滨公园和港口](docs/jihai-metropolis.png)

## 霁海大都会

霁海大都会有商务区、住宅区、医院、月门湖和作业港。双线高架横穿城区，地面电车与汽车共用嵌轨街。按约 1:100 拼装，成品占地约 272 × 254 厘米。

| 从港湾望向全城 | 商务区与高架车站 |
| :---: | :---: |
| ![从海港一侧隔着码头俯瞰霁海大都会，远处可见月门湖](docs/jihai-from-harbor.png) | ![商务区的摩天楼、嵌轨道路与双线高架车站](docs/jihai-business-district.png) |
| **月门湖与摩天轮** | **作业港与龙门吊** |
| ![低视角近看湖上的拱桥、摩天轮与环湖弯道，背景是高架列车](docs/jihai-lakeside.png) | ![作业港的龙门吊、集装箱船和连接装卸区的街道](docs/jihai-working-harbor.png) |

[打开霁海大都会](https://glenzli.com/apps/papercraft/?lang=zh&kit=jihai-metropolis)

## 选模型、改涂装、做纸模

1. 打开模型库，按名称、类别或制作难度寻找交通工具、建筑、物件、动物和植物纸艺。
2. 选择预设涂装，调整颜色和文字，或上传插画与贴图。支持编组的列车可以增减中间车厢。3D、2D 和分屏视图共用当前模型与涂装。
3. 在图纸上查看裁切线、山折、谷折和粘贴翼。需要配对时，打开图纸上的「编号」，或在「指南」里下载同版面的装配编号参考。
4. 导出 A4 PDF，按 **100% / 实际大小** 打印。核对校准框的 **50 mm 横边**和 **10 mm 竖边**，再剪裁和压折。带专属步骤的模型会另附装配页。

## 拼装组合场景

在模型库打开「组合场景」，可以从街区、火车站、机场或建筑工地等组合起步。除了霁海大都会，还可试试汀湾国际机场、弦湾空轨城和川麓建筑工地。

整套 ZIP 含摆位图、打印份数、A4 彩色裁切页、装配说明和接缝编号参考。大型组合还配有分区放大的摆位图。[拼城组件与接口](docs/city-rail-compatibility.md)

## 保存和分享

- `.papercraft` 用来交换模型和可捆绑的涂装，`.papercraft-livery` 用来单独交换涂装。
- 编辑草稿按模型保存在当前页面会话中。刷新会清除编组、调色、自定义文字和上传贴图的会话草稿。
- 链接可添加 `?lang=zh` 或 `?lang=en` 指定界面语言。该参数优先于浏览器中保存的语言偏好。

曲面由可剪折的平面近似，图纸自动排入 A4 页面。模型通过数字几何与排版检查，纸厚、胶合强度及装配手感仍需实物试做。

## 应用截图

| 汀湾国际机场 | 川麓建筑工地 |
| :---: | :---: |
| ![航站楼、登机桥、客机和连续跑道](docs/tingwan-international-airport.png) | ![塔吊、基坑、工程车与接到路口的纸路](docs/chuanlu-construction-quarter.png) |
| **纸艺动物与想象生物** | **3D 与 A4 分屏** |
| ![逐浪蝠鲼、折羽孔雀、月枝鹿与星灯浮灵](docs/paper-wildlife.png) | ![模块化轨道空间站和它的 A4 展开图](docs/preview.png) |

## 本地开发

需要 Node.js 和 npm。

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

`npm run dev` 启动开发服务器。`npm run build` 生成 `dist/`，可用 `npm run preview` 在本地查看。

使用 React、TypeScript、Vite、Three.js 和 Tailwind CSS。jsPDF 生成图纸，JSZip 处理 `.papercraft` 资源包。

## 文档

- [模型库、涂装与新增模型约定](docs/model-library.md)
- [展开、贴图与验证约束](docs/geometry-pipeline.md)
- [列车精细版装配](docs/professional-trains.md)
- [车辆、飞机与铰接公交装配](docs/transport-models.md)

[MIT 许可证](LICENSE)
