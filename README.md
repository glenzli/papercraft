# Papercraft Studio

[在线体验](https://glenzli.com/apps/papercraft/?lang=zh) · [Live demo](https://glenzli.com/apps/papercraft/?lang=en) · [中文](#中文) · [English](#english)

浏览器里的纸模工坊。挑选模型、设计涂装，把 3D 预览变成可打印的 A4 纸模图纸。

A browser-based papercraft studio for choosing models, customizing liveries, and exporting printable A4 patterns.

![模块化轨道空间站的 3D 预览与 A4 裁切图 / Split view of the modular orbital station and its A4 pattern](docs/preview.png)

<a id="中文"></a>

## 中文

### 选模型、改涂装、做纸模

1. 打开模型库，从 **91 款内置模型**中挑选。按名称、类别或制作难度寻找交通工具、建筑、物件、动物和植物纸艺。
2. 选择预设涂装，调整颜色和文字，或上传插画与贴图。支持编组的列车可以增减中间车厢。3D、2D 和分屏视图共用当前模型与涂装。
3. 在图纸上查看裁切线、山折、谷折和胶舌。需要配对时，打开图纸上的「编号」，或在「指南」里下载同版面的装配编号参考。
4. 导出 A4 PDF，按 **100% / 实际大小** 打印。核对校准框的 **50 mm 横边**和 **10 mm 竖边**，再剪裁和压折。带专属步骤的模型会另附装配页。

![新版模型库的分类、难度筛选和 WebP 渲染缩略图](docs/model-library.png)

### 保存和分享

- `.papercraft` 用来交换模型和可捆绑的涂装，`.papercraft-livery` 用来单独交换涂装。
- 编辑草稿按模型保存在当前页面会话中。刷新会清除编组、调色、自定义文字和上传贴图的会话草稿。
- 链接可添加 `?lang=zh` 或 `?lang=en` 指定界面语言。该参数优先于浏览器中保存的语言偏好。

曲面由可剪折的平面近似，当前图纸自动分页到 A4。模型通过数字几何与排版检查，纸厚、胶合强度及装配手感仍需实物试做。

<a id="english"></a>

## English

### From model to paper

1. Open the library to browse **91 built-in models**, including vehicles, architecture, objects, animals, and botanical paper designs. Filter by name, category, or crafting difficulty. [View the model library](docs/model-library.png).
2. Choose a livery preset, edit its colors and lettering, or upload your own artwork. Add or remove middle cars on supported trains. Inspect the result in 3D, 2D, or split view.
3. Check the cut lines, mountain and valley folds, and glue tabs. Turn on **Numbers** in the sheet viewer or download a matching seam reference from **Guide** when you need the edge pairs.
4. Export the A4 PDF and print at **100% / Actual size**. Measure the **50 mm horizontal edge** and **10 mm vertical edge** on the calibration box before cutting and scoring. Models with dedicated instructions include an assembly page.

### Save and share

- Use `.papercraft` to exchange models with bundled liveries and `.papercraft-livery` to share an individual livery.
- Edit drafts are kept per model for the current page session. Reloading clears session edits to consists, colors, lettering, and uploaded artwork.
- Add `?lang=en` or `?lang=zh` to a link to set the interface language and override the browser's saved preference.

Folded panels approximate curved surfaces, and patterns are laid out on A4 sheets. Digital checks cover geometry and placement. Paper thickness, glue strength, and assembly still require a physical trial.

## 本地开发 · Local development

需要 Node.js 和 npm。Requires Node.js and npm.

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

`npm run dev` starts the development server. `npm run build` produces `dist/`, which you can inspect locally with `npm run preview`.

Built with React, TypeScript, Vite, Three.js, and Tailwind CSS. jsPDF generates print sheets, and JSZip handles `.papercraft` packages.

## 文档 · Documentation

- [模型库、涂装与新增模型约定 / Model library and liveries](docs/model-library.md)
- [展开、贴图与验证约束 / Geometry and printing checks](docs/geometry-pipeline.md)
- [列车精细版装配 / Detailed train assembly](docs/professional-trains.md)
- [车辆、飞机与铰接公交装配 / Transport assembly](docs/transport-models.md)

[MIT License](LICENSE).
