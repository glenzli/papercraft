import { jsPDF } from 'jspdf'
import type { ConsistCarItem } from '../core/models/consistManager'
import { RAIL_COUPLER_GAP_MM, RAIL_COUPLER_ID } from '../core/schema/accessories/couplerAccessories'
import { packConsistToA4Pages, A4_WIDTH_MM, A4_HEIGHT_MM, type ConsistPageLayout } from '../core/unfoldEngine'
import { AffineTextureProjector } from '../core/unfolder/AffineTextureProjector'
import { getPrintMarks, lineStyle, PRINT_SCALE_BOX, shortPartTitle } from '../core/paper/printMarks'
import type { TextureBaker } from '../texture/textureBaker'

export interface ExportConsistPdfOptions {
  consistName:string
  cars:ConsistCarItem[]
  baker:TextureBaker
  isBlankTemplate?:boolean
  seamReference?:boolean
  locale?:'zh-CN'|'en-US'
}

const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
const a4Format: [number, number] = [A4_WIDTH_MM, A4_HEIGHT_MM]
const scaleBoxLabel = `${PRINT_SCALE_BOX.width} × ${PRINT_SCALE_BOX.height} mm`

/** Raster art/captions at 300 DPI. PDF adds the same construction marks as vectors. */
export function renderConsistPageToCanvas(page:ConsistPageLayout,consistName:string,totalPages:number,baker:TextureBaker,isBlankTemplate=false,locale:'zh-CN'|'en-US'='zh-CN',includeMarks=true,seamReference=false):HTMLCanvasElement {
  const canvas=document.createElement('canvas')
  // The numbered PDF draws the geometry and seam labels as vectors.
  const vectorReference=seamReference&&!includeMarks
  canvas.width=vectorReference?1240:2480;canvas.height=vectorReference?1754:3508
  const ctx=canvas.getContext('2d',{alpha:false})!,scale=canvas.width/A4_WIDTH_MM,isEn=locale==='en-US'
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.scale(scale,canvas.height/A4_HEIGHT_MM)
  ctx.fillStyle='#0f172a';ctx.font=`bold 2.5px ${font}`
  const pageLabel=page.car?.carNumberText || page.pageTitle
  const title=pageLabel===consistName?consistName:`${consistName} · ${pageLabel}`
  const referenceTitle=isEn?'Seam reference':'装配编号参考'
  ctx.fillText(seamReference?`${referenceTitle} · ${title}`:title,10,8,167)
  ctx.textAlign='right';ctx.fillText(`${page.pageIndex+1} / ${totalPages}`,200,8);ctx.textAlign='left'
  const legend=[['cut',isEn?'Cut':'剪切'],['mountain',isEn?'Mountain':'山折'],['valley',isEn?'Valley':'谷折']] as const
  legend.forEach(([type,label],i)=>{
    const x=10+i*30,style=lineStyle(type)
    ctx.strokeStyle=style.color;ctx.lineWidth=style.width;ctx.setLineDash(style.dash)
    ctx.beginPath();ctx.moveTo(x,12);ctx.lineTo(x+7,12);ctx.stroke()
    ctx.fillStyle=style.color;ctx.font=`2px ${font}`;ctx.fillText(label,x+9,12.7)
  })
  ctx.setLineDash([])
  for(const placement of page.placements) {
    const {part,car}=placement
    ctx.save();ctx.translate(placement.x,placement.y)
    ctx.fillStyle='#475569';ctx.font=`2px ${font}`;ctx.textAlign='center'
    ctx.fillText(shortPartTitle(part,car.carIndex),part.bounds.minX+part.bounds.width/2,part.bounds.minY-1.5,Math.max(12,part.bounds.width))
    for(const face of part.faces) {
      const p=face.polygon2D
      const source=isBlankTemplate||seamReference?null:baker.getSurfaceCanvas(face.textureSlot,car.carType,car.carIndex)
      if(source&&p.length===3&&face.uvCoords.length===3) {
        AffineTextureProjector.renderTriangleToCanvas(ctx,source,p[0],p[1],p[2],face.uvCoords[0],face.uvCoords[1],face.uvCoords[2])
      }
      for(const tab of face.glueTabs) {
        const poly=tab.polygon2D!
        ctx.beginPath();ctx.moveTo(poly[0].x,poly[0].y);poly.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.closePath()
        ctx.fillStyle='#f1f5f9';ctx.fill()
      }
    }
    if(includeMarks) {
      const marks=getPrintMarks(part,true,true,seamReference)
      for(const line of marks.lines) {
        const style=lineStyle(line.type)
        ctx.strokeStyle=style.color;ctx.lineWidth=style.width;ctx.setLineDash(style.dash)
        ctx.beginPath();ctx.moveTo(line.p1.x,line.p1.y);ctx.lineTo(line.p2.x,line.p2.y);ctx.stroke()
      }
      ctx.setLineDash([])
      for(const label of marks.labels) {
        ctx.save();ctx.translate(label.point.x,label.point.y);ctx.rotate(label.angle*Math.PI/180)
        ctx.font=`bold ${label.size}px ${font}`;ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.strokeStyle='white';ctx.lineWidth=.5;ctx.strokeText(label.text,0,0)
        ctx.fillStyle='#334155';ctx.fillText(label.text,0,0);ctx.restore()
      }
    }
    ctx.restore()
  }
  ctx.setLineDash([]);ctx.fillStyle='#64748b';ctx.font=`1.9px ${font}`;ctx.textAlign='left'
  const hasUnderfloorLink=page.placements.some(({part})=>part.sourcePartId===RAIL_COUPLER_ID)
  const seamNote=seamReference
    ? isEn?'Match seam numbers within each section.':'同一节段内按编号配对。'
    : isEn?'Match seams using the separate reference PDF.':'对照独立的装配编号参考配对接缝。'
  const stripNote=isEn?'Glue seam strips from inside.':'接缝连接条从内侧粘贴。'
  const linkNote=isEn?`Glue the wide link ends under adjacent cars. Leave a ${RAIL_COUPLER_GAP_MM} mm gap.`:`连接片的宽端各粘在一节车底，两车留 ${RAIL_COUPLER_GAP_MM} mm 间距。`
  ctx.fillText(`${seamNote} ${stripNote}`,10,hasUnderfloorLink?284.5:286,131)
  if(hasUnderfloorLink)ctx.fillText(linkNote,10,287.4,131)
  ctx.fillText(isEn?'Print at 100% / Actual size. Measure both sides of the box.':'打印选择 100% / 实际大小，并量校准框的横边和竖边。',10,290)
  const {x,y,width,height}=PRINT_SCALE_BOX
  if(includeMarks) {
    ctx.strokeStyle='#0f172a';ctx.lineWidth=.2
    ctx.strokeRect(x,y,width,height)
  }
  ctx.textAlign='center';ctx.fillText(scaleBoxLabel,x+width/2,y+6)
  return canvas
}

/** Explicit millimetre vector lines, folds and pair numbers, with no tab-base cut line. */
export function drawPageVectors(doc:jsPDF,page:ConsistPageLayout,showFaceLabels=false) {
  for(const {part,x,y} of page.placements) {
    const marks=getPrintMarks(part,true,true,showFaceLabels)
    for(const line of marks.lines) {
      const style=lineStyle(line.type)
      doc.setDrawColor(style.color);doc.setLineWidth(style.width);doc.setLineDashPattern(style.dash,0)
      doc.line(x+line.p1.x,y+line.p1.y,x+line.p2.x,y+line.p2.y)
    }
    doc.setLineDashPattern([],0);doc.setFont('helvetica','bold');doc.setTextColor('#334155')
    for(const label of marks.labels) {
      doc.setFontSize(label.size*72/25.4)
      // jsPDF aligns text before rotating it. Rotate the baseline offset about the label center.
      const radians = label.angle * Math.PI / 180
      const halfWidth = doc.getTextWidth(label.text) / 2
      const baseline = label.size * .35
      const startX = x + label.point.x - halfWidth * Math.cos(radians) - baseline * Math.sin(radians)
      const startY = y + label.point.y - halfWidth * Math.sin(radians) + baseline * Math.cos(radians)
      const options = { angle: -label.angle }
      doc.setDrawColor('#ffffff');doc.setLineWidth(.5)
      doc.text(label.text,startX,startY,{...options,renderingMode:'stroke'})
      doc.text(label.text,startX,startY,options)
    }
  }
  doc.setLineDashPattern([],0)
  doc.setDrawColor('#0f172a');doc.setLineWidth(.2)
  const {x,y,width,height}=PRINT_SCALE_BOX
  doc.rect(x,y,width,height,'S')
}

async function addPdfArtwork(doc: jsPDF, canvas: HTMLCanvasElement) {
  // Encode the opaque print layer asynchronously and let jsPDF reuse the PNG color stream.
  const png = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob)
      else reject(new Error('Could not encode A4 artwork'))
    }, 'image/png')
  })
  canvas.width = canvas.height = 1
  const bytes = new Uint8Array(await png.arrayBuffer())
  doc.addImage(bytes, 'PNG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, 'FAST')
}

export async function createConsistPdf(options:ExportConsistPdfOptions):Promise<jsPDF> {
  const {consistName,cars,baker,isBlankTemplate=false,seamReference=false,locale='zh-CN'}=options
  const steps=seamReference?[]:(cars[0]?.schema.assemblySteps||[])
  const pages=packConsistToA4Pages(cars),totalPages=pages.length+(steps.length?1:0),doc=new jsPDF({orientation:'portrait',unit:'mm',format:a4Format})
  // jsPDF does not raise the file version when writing this PDF 1.6 print preference.
  const {setPdfVersion}=(doc as jsPDF & {__private__:{setPdfVersion:(version:string)=>void}}).__private__
  setPdfVersion('1.6')
  doc.viewerPreferences({PrintScaling:'None'})
  for(const [i,page] of pages.entries()) {
    if(i)doc.addPage(a4Format,'portrait')
    const canvas=renderConsistPageToCanvas(page,consistName,totalPages,baker,isBlankTemplate,locale,false,seamReference)
    await addPdfArtwork(doc,canvas)
    drawPageVectors(doc,page,seamReference)
  }
  if(steps.length) {
    doc.addPage(a4Format,'portrait')
    const instructions=renderAssemblySteps(consistName,steps,locale)
    await addPdfArtwork(doc,instructions)
  }
  return doc
}

export async function exportConsistToPdf(options:ExportConsistPdfOptions):Promise<void> {
  const doc=await createConsistPdf(options),isEn=options.locale==='en-US'
  const suffix=options.seamReference?(isEn?'Seam-Reference':'装配编号参考')
    :options.isBlankTemplate?(isEn?'Coloring-Template':'填色模版'):(isEn?'Assembly-Sheets':'全套组装图纸')
  doc.save(`${options.consistName}-${suffix}.pdf`)
}

export function exportConsistPageToPng(options:{page:ConsistPageLayout;consistName:string;totalPages:number;baker:TextureBaker;isBlankTemplate?:boolean;locale?:'zh-CN'|'en-US'}):void {
  const {page,consistName,totalPages,baker,isBlankTemplate=false,locale='zh-CN'}=options
  const canvas=renderConsistPageToCanvas(page,consistName,totalPages,baker,isBlankTemplate,locale),link=document.createElement('a')
  link.download=`${consistName}-P${page.pageIndex+1}-${isBlankTemplate?'Coloring':'Assembly'}.png`
  link.href=canvas.toDataURL('image/png');link.click()
}

/** Bilingual assembly instructions are an extra sheet, never laid over construction parts. */
export function renderAssemblySteps(name:string,steps:{text:string;textEn:string}[],locale:'zh-CN'|'en-US'):HTMLCanvasElement {
  const c=document.createElement('canvas');c.width=2480;c.height=3508
  const ctx=c.getContext('2d',{alpha:false})!;ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.scale(c.width/A4_WIDTH_MM,c.height/A4_HEIGHT_MM)
  const en=locale==='en-US';ctx.fillStyle='#0f172a';ctx.font=`bold 5px ${font}`;ctx.fillText(name,12,18,186)
  ctx.font=`bold 3.5px ${font}`;ctx.fillText(en?'Assembly sequence':'装配顺序',12,28)
  ctx.font=`3px ${font}`;let y=40
  for(const [i,step] of steps.entries()) {
    const value=`${i+1}. ${en?step.textEn:step.text}`
    let line=''
    for(const ch of value){if(ctx.measureText(line+ch).width>184){ctx.fillText(line,12,y);y+=5;line=''}line+=ch}
    if(line){ctx.fillText(line,12,y);y+=5}y+=4
  }
  ctx.font=`2.8px ${font}`;ctx.fillStyle='#475569'
  ctx.fillText(en?'Use the separate seam reference PDF to match the edges.':'对照独立的装配编号参考 PDF 配对接缝。',12,y+6,186)
  ctx.fillText(en?'Print nets at 100% / Actual size and measure both sides of the calibration box.':'展开图按 100% / 实际大小打印，并量校准框的横边和竖边。',12,y+14,186)
  ctx.fillText(en?'Geometry checks do not replace a physical paper assembly trial.':'几何检查不能替代纸张实物试装。',12,y+22,186)
  return c
}
