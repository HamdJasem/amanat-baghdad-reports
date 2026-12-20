import { toJpeg, toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import PptxGenJS from 'pptxgenjs';
import {
  DEVELOPER_CREDIT,
  type ReportDocument,
  type Slide,
} from '../types/report';
import { DEFAULT_LOGO_SRC, STAT_COLOR_STYLES, THEMES } from '../data/presets';
import { computeSmartGrid } from './smartImageGrid';

export type SlideCaptureFn = (
  slideIndex: number,
  format: 'png' | 'jpeg'
) => Promise<string>;

export type ProgressCallback = (current: number, total: number, statusText: string) => void;

function safeFileName(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|]/g, '-').trim();
  return cleaned || 'amanat-baghdad-report';
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)?.[1] ?? 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export async function waitForNodeAssets(node: HTMLElement): Promise<void> {
  if ('fonts' in document) {
    await document.fonts.ready;
  }
  const imgs = Array.from(node.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        img.complete && img.naturalWidth > 0
          ? Promise.resolve()
          : new Promise<void>((res) => {
              img.addEventListener('load', () => res(), { once: true });
              img.addEventListener('error', () => res(), { once: true });
              setTimeout(res, 2500);
            })
    )
  );
  // Two animation frames ensure CSS transforms, blurs, and fonts settle
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}

export async function captureElement(
  node: HTMLElement,
  format: 'png' | 'jpeg' = 'png',
  pixelRatio = 2
): Promise<string> {
  await waitForNodeAssets(node);
  const opts = {
    width: 1280,
    height: 720,
    pixelRatio,
    cacheBust: false,
    skipAutoScale: true,
    backgroundColor: '#eff6ff',
  };
  if (format === 'jpeg') {
    return toJpeg(node, { ...opts, quality: 0.94 });
  }
  return toPng(node, opts);
}

/* ==================== 1. PDF EXPORT ==================== */
export async function exportToPdf(
  report: ReportDocument,
  captureSlide: SlideCaptureFn,
  onProgress: ProgressCallback
): Promise<void> {
  const total = report.slides.length;
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [1280, 720],
    hotfixes: ['px_scaling'],
    compress: true,
  });

  for (let i = 0; i < total; i++) {
    onProgress(i, total, `جارٍ تجهيز الصفحة ${i + 1} من ${total} بصيغة PDF...`);
    const dataUrl = await captureSlide(i, 'jpeg');
    if (i > 0) pdf.addPage([1280, 720], 'landscape');
    pdf.addImage(dataUrl, 'JPEG', 0, 0, 1280, 720, undefined, 'FAST');
  }

  onProgress(total, total, 'جارٍ حفظ ملف PDF...');
  pdf.save(`${safeFileName(report.name)}.pdf`);
}

/* ==================== 2. VISUAL PPTX EXPORT ==================== */
export async function exportToPptxVisual(
  report: ReportDocument,
  captureSlide: SlideCaptureFn,
  onProgress: ProgressCallback
): Promise<void> {
  const total = report.slides.length;
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.title = report.name;
  pptx.author = DEVELOPER_CREDIT;

  for (let i = 0; i < total; i++) {
    onProgress(i, total, `جارٍ تجهيز الشريحة ${i + 1} من ${total} لعرض PowerPoint...`);
    const dataUrl = await captureSlide(i, 'png');
    const slide = pptx.addSlide();
    slide.addImage({ data: dataUrl, x: 0, y: 0, w: 10, h: 5.625 });
  }

  onProgress(total, total, 'جارٍ حفظ ملف PowerPoint...');
  await pptx.writeFile({ fileName: `${safeFileName(report.name)}.pptx` });
}

/* ==================== 3. EDITABLE NATIVE PPTX EXPORT ==================== */
async function fetchLogoDataUrl(logoSrc: string): Promise<string | null> {
  try {
    if (logoSrc.startsWith('data:')) return logoSrc;
    const res = await fetch(logoSrc);
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportToPptxEditable(
  report: ReportDocument,
  onProgress: ProgressCallback
): Promise<void> {
  const theme = THEMES[report.themeId] ?? THEMES['baghdad-sky'];
  const primaryHex = theme.primary.replace('#', '');
  const darkHex = theme.primaryDark.replace('#', '');
  const accentHex = theme.accent.replace('#', '');

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.rtlMode = true;
  pptx.title = report.name;
  pptx.author = DEVELOPER_CREDIT;

  const logoData = await fetchLogoDataUrl(report.customLogo || DEFAULT_LOGO_SRC);
  const total = report.slides.length;

  for (let idx = 0; idx < total; idx++) {
    onProgress(idx, total, `جارٍ بناء الشريحة القابلة للتعديل ${idx + 1} من ${total}...`);
    const sData: Slide = report.slides[idx];
    const pSlide = pptx.addSlide();
    pSlide.background = { color: 'EFF6FF' };

    // Top accent bar
    pSlide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.08,
      fill: { color: primaryHex },
      line: { type: 'none' },
    });

    // Footer credit strip
    pSlide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 5.3,
      w: 10,
      h: 0.325,
      fill: { color: 'FFFFFF', transparency: 15 },
      line: { color: 'BAE6FD', width: 0.5 },
    });
    pSlide.addText(DEVELOPER_CREDIT, {
      x: 0.3,
      y: 5.33,
      w: 6.2,
      h: 0.25,
      fontSize: 9,
      color: '475569',
      fontFace: 'Arial',
      align: 'left',
      rtlMode: false,
    });
    pSlide.addText(`أمانة بغداد  •  ${idx + 1} / ${total}`, {
      x: 6.7,
      y: 5.33,
      w: 3.0,
      h: 0.25,
      fontSize: 9,
      bold: true,
      color: darkHex,
      fontFace: 'Cairo',
      align: 'right',
      rtlMode: true,
    });

    if (sData.type === 'cover') {
      pSlide.addText(sData.directive, {
        x: 5.0,
        y: 0.35,
        w: 4.5,
        h: 0.45,
        fontSize: 16,
        bold: true,
        color: darkHex,
        fontFace: 'Cairo',
        align: 'right',
        rtlMode: true,
      });

      // Center crest panel
      pSlide.addShape(pptx.ShapeType.roundRect, {
        x: 3.35,
        y: 0.95,
        w: 3.3,
        h: 4.05,
        rectRadius: 0.28,
        fill: { color: 'FFFFFF' },
        line: { color: primaryHex, width: 2 },
      });
      if (sData.showLogo && logoData) {
        pSlide.addImage({ data: logoData, x: 4.35, y: 1.2, w: 1.3, h: 1.3 });
      }
      pSlide.addText(sData.municipality, {
        x: 3.55,
        y: 2.65,
        w: 2.9,
        h: 0.5,
        fontSize: 19,
        bold: true,
        color: darkHex,
        fontFace: 'Cairo',
        align: 'center',
        rtlMode: true,
      });
      pSlide.addShape(pptx.ShapeType.roundRect, {
        x: 3.65,
        y: 3.3,
        w: 2.7,
        h: 0.65,
        rectRadius: 0.14,
        fill: { color: primaryHex },
        line: { type: 'none' },
      });
      pSlide.addText(sData.department, {
        x: 3.65,
        y: 3.35,
        w: 2.7,
        h: 0.55,
        fontSize: 20,
        bold: true,
        color: 'FFFFFF',
        fontFace: 'Cairo',
        align: 'center',
        rtlMode: true,
      });
      pSlide.addText(sData.year, {
        x: 4.2,
        y: 4.2,
        w: 1.6,
        h: 0.45,
        fontSize: 20,
        bold: true,
        color: primaryHex,
        fontFace: 'Cairo',
        align: 'center',
      });

      // Right title card
      pSlide.addText(sData.reportTitle, {
        x: 6.9,
        y: 2.15,
        w: 2.8,
        h: 0.9,
        fontSize: 30,
        bold: true,
        color: darkHex,
        fontFace: 'Cairo',
        align: 'center',
        rtlMode: true,
      });
      pSlide.addText(sData.subtitle, {
        x: 6.9,
        y: 3.05,
        w: 2.8,
        h: 0.6,
        fontSize: 12,
        color: '475569',
        fontFace: 'Cairo',
        align: 'center',
        rtlMode: true,
      });

      // Left date card
      pSlide.addText(sData.dayName, {
        x: 0.35,
        y: 2.15,
        w: 2.75,
        h: 0.7,
        fontSize: 28,
        bold: true,
        color: darkHex,
        fontFace: 'Cairo',
        align: 'center',
        rtlMode: true,
      });
      pSlide.addText(sData.dateShort, {
        x: 0.6,
        y: 2.95,
        w: 2.25,
        h: 0.7,
        fontSize: 28,
        bold: true,
        color: 'E11D48',
        fontFace: 'Cairo',
        align: 'center',
      });
    } else if (sData.type === 'summary') {
      pSlide.addShape(pptx.ShapeType.rect, {
        x: 0.4,
        y: 0.32,
        w: 9.2,
        h: 0.68,
        fill: { color: primaryHex },
        line: { type: 'none' },
      });
      pSlide.addText(sData.title, {
        x: 0.6,
        y: 0.42,
        w: 8.8,
        h: 0.48,
        fontSize: 22,
        bold: true,
        color: 'FFFFFF',
        fontFace: 'Cairo',
        align: 'right',
        rtlMode: true,
      });

      const tableRows = sData.items.map((it, i) => [
        {
          text: it.text,
          options: {
            fill: { color: i % 2 === 0 ? 'F0F9FF' : 'FFFFFF' },
            color: '1E293B',
            fontFace: 'Cairo',
            fontSize: sData.items.length >= 9 ? 12 : 14,
            bold: true,
            align: 'right' as const,
            rtlMode: true,
          },
        },
        {
          text: String(i + 1),
          options: {
            fill: { color: i % 2 === 0 ? primaryHex : accentHex },
            color: 'FFFFFF',
            fontFace: 'Cairo',
            fontSize: 13,
            bold: true,
            align: 'center' as const,
          },
        },
      ]);

      if (tableRows.length > 0) {
        pSlide.addTable(tableRows, {
          x: 0.4,
          y: 1.12,
          w: 9.2,
          colW: [8.55, 0.65],
          border: { color: 'BAE6FD', pt: 0.75 },
          rowH: Math.min(0.45, 3.25 / Math.max(tableRows.length, 1)),
        });
      }

      if (sData.highlights.length > 0) {
        const wEach = (9.2 - 0.15 * (sData.highlights.length - 1)) / sData.highlights.length;
        sData.highlights.slice(0, 4).forEach((hl, i) => {
          const st = STAT_COLOR_STYLES[hl.color] ?? STAT_COLOR_STYLES.emerald;
          const x = 0.4 + i * (wEach + 0.15);
          pSlide.addShape(pptx.ShapeType.roundRect, {
            x,
            y: 4.5,
            w: wEach,
            h: 0.65,
            rectRadius: 0.1,
            fill: { color: 'FFFFFF' },
            line: { color: st.hex, width: 1.5 },
          });
          pSlide.addText(`${hl.label}:  ${hl.value} ${hl.unit}`, {
            x: x + 0.12,
            y: 4.58,
            w: wEach - 0.24,
            h: 0.48,
            fontSize: 13,
            bold: true,
            color: st.hex,
            fontFace: 'Cairo',
            align: 'center',
            rtlMode: true,
          });
        });
      }
    } else if (sData.type === 'photos') {
      pSlide.addText(sData.title, {
        x: 0.4,
        y: 0.3,
        w: 9.2,
        h: 0.5,
        fontSize: 22,
        bold: true,
        color: darkHex,
        fontFace: 'Cairo',
        align: 'right',
        rtlMode: true,
      });

      const smart = computeSmartGrid(sData.images, sData.layoutMode);
      if (smart) {
        const areaX = 0.4;
        const areaY = 0.92;
        const areaW = 9.2;
        const areaH = 3.85;
        smart.placements.forEach((pl, i) => {
          const box = smart.template.pptxBoxes[i];
          if (!box) return;
          pSlide.addImage({
            data: pl.image.dataUrl,
            x: areaX + box.x * areaW,
            y: areaY + box.y * areaH,
            w: box.w * areaW,
            h: box.h * areaH,
            sizing: {
              type: sData.imageFit === 'contain' ? 'contain' : 'cover',
              w: box.w * areaW,
              h: box.h * areaH,
            },
          });
        });
      }

      if (sData.footerNote) {
        pSlide.addText(sData.footerNote, {
          x: 0.4,
          y: 4.86,
          w: 9.2,
          h: 0.35,
          fontSize: 11,
          color: '475569',
          fontFace: 'Cairo',
          align: 'right',
          rtlMode: true,
        });
      }
    } else if (sData.type === 'before-after') {
      pSlide.addText(sData.title, {
        x: 0.4,
        y: 0.3,
        w: 9.2,
        h: 0.5,
        fontSize: 22,
        bold: true,
        color: darkHex,
        fontFace: 'Cairo',
        align: 'right',
        rtlMode: true,
      });
      if (sData.beforeImage) {
        pSlide.addImage({
          data: sData.beforeImage.dataUrl,
          x: 5.1,
          y: 0.95,
          w: 4.5,
          h: 3.7,
          sizing: { type: 'cover', w: 4.5, h: 3.7 },
        });
      }
      if (sData.afterImage) {
        pSlide.addImage({
          data: sData.afterImage.dataUrl,
          x: 0.4,
          y: 0.95,
          w: 4.5,
          h: 3.7,
          sizing: { type: 'cover', w: 4.5, h: 3.7 },
        });
      }
      pSlide.addText(sData.beforeLabel, {
        x: 7.4,
        y: 1.05,
        w: 2.0,
        h: 0.38,
        fill: { color: 'F59E0B' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 13,
        align: 'center',
        fontFace: 'Cairo',
      });
      pSlide.addText(sData.afterLabel, {
        x: 2.7,
        y: 1.05,
        w: 2.0,
        h: 0.38,
        fill: { color: '10B981' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 13,
        align: 'center',
        fontFace: 'Cairo',
      });
      if (sData.note) {
        pSlide.addText(sData.note, {
          x: 0.4,
          y: 4.78,
          w: 9.2,
          h: 0.4,
          fontSize: 12,
          color: '334155',
          fontFace: 'Cairo',
          align: 'right',
          rtlMode: true,
        });
      }
    } else if (sData.type === 'stats') {
      pSlide.addText(sData.title, {
        x: 0.4,
        y: 0.32,
        w: 9.2,
        h: 0.55,
        fontSize: 24,
        bold: true,
        color: darkHex,
        fontFace: 'Cairo',
        align: 'center',
        rtlMode: true,
      });
      const cols = sData.cards.length <= 2 ? 2 : sData.cards.length === 4 ? 2 : 3;
      const rows = Math.ceil(sData.cards.length / cols);
      const gap = 0.25;
      const cardW = (9.2 - gap * (cols - 1)) / cols;
      const cardH = (3.65 - gap * (rows - 1)) / rows;
      sData.cards.forEach((c, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = 0.4 + col * (cardW + gap);
        const y = 1.15 + row * (cardH + gap);
        const st = STAT_COLOR_STYLES[c.color] ?? STAT_COLOR_STYLES.sky;
        pSlide.addShape(pptx.ShapeType.roundRect, {
          x,
          y,
          w: cardW,
          h: cardH,
          rectRadius: 0.14,
          fill: { color: 'FFFFFF' },
          line: { color: st.hex, width: 1.5 },
        });
        pSlide.addText(c.label, {
          x: x + 0.2,
          y: y + 0.2,
          w: cardW - 0.4,
          h: 0.4,
          fontSize: 14,
          bold: true,
          color: '475569',
          fontFace: 'Cairo',
          align: 'right',
          rtlMode: true,
        });
        pSlide.addText(`${c.value} ${c.unit}`, {
          x: x + 0.2,
          y: y + cardH * 0.48,
          w: cardW - 0.4,
          h: 0.65,
          fontSize: 26,
          bold: true,
          color: st.hex,
          fontFace: 'Cairo',
          align: 'right',
          rtlMode: true,
        });
      });
    } else if (sData.type === 'table') {
      pSlide.addText(sData.title, {
        x: 0.4,
        y: 0.3,
        w: 9.2,
        h: 0.5,
        fontSize: 22,
        bold: true,
        color: darkHex,
        fontFace: 'Cairo',
        align: 'right',
        rtlMode: true,
      });
      const headerRow = [...sData.headers].reverse().map((h) => ({
        text: h,
        options: {
          fill: { color: primaryHex },
          color: 'FFFFFF',
          bold: true,
          fontSize: 13,
          fontFace: 'Cairo',
          align: 'center' as const,
          rtlMode: true,
        },
      }));
      const bodyRows = sData.rows.map((r, ri) =>
        [...sData.headers]
          .map((_, ci) => r[ci] ?? '')
          .reverse()
          .map((cell) => ({
            text: cell,
            options: {
              fill: { color: ri % 2 === 0 ? 'F0F9FF' : 'FFFFFF' },
              color: '1E293B',
              fontSize: 12,
              fontFace: 'Cairo',
              align: 'right' as const,
              rtlMode: true,
            },
          }))
      );
      pSlide.addTable([headerRow, ...bodyRows], {
        x: 0.4,
        y: 1.0,
        w: 9.2,
        border: { color: 'BAE6FD', pt: 0.75 },
      });
    } else if (sData.type === 'notes') {
      pSlide.addShape(pptx.ShapeType.roundRect, {
        x: 0.85,
        y: 0.55,
        w: 8.3,
        h: 4.45,
        rectRadius: 0.2,
        fill: { color: 'FFFFFF' },
        line: { color: 'BAE6FD', width: 1.5 },
      });
      pSlide.addText(sData.title, {
        x: 1.2,
        y: 0.95,
        w: 7.6,
        h: 0.65,
        fontSize: 26,
        bold: true,
        color: darkHex,
        fontFace: 'Cairo',
        align: sData.variant === 'closing' ? 'center' : 'right',
        rtlMode: true,
      });
      pSlide.addText(sData.body, {
        x: 1.25,
        y: 1.72,
        w: 7.5,
        h: 0.85,
        fontSize: 15,
        color: '334155',
        fontFace: 'Cairo',
        align: sData.variant === 'closing' ? 'center' : 'right',
        rtlMode: true,
      });
      const bulletText = sData.bullets
        .filter(Boolean)
        .map((b) => `• ${b}`)
        .join('\n');
      if (bulletText) {
        pSlide.addText(bulletText, {
          x: 1.35,
          y: 2.7,
          w: 7.3,
          h: 1.4,
          fontSize: 14,
          bold: true,
          color: '1E293B',
          fontFace: 'Cairo',
          align: 'right',
          rtlMode: true,
        });
      }
      if (sData.closingSignature) {
        pSlide.addText(sData.closingSignature, {
          x: 1.25,
          y: 4.25,
          w: 7.5,
          h: 0.45,
          fontSize: 13,
          bold: true,
          color: primaryHex,
          fontFace: 'Cairo',
          align: 'center',
          rtlMode: true,
        });
      }
    }
  }

  onProgress(total, total, 'جارٍ حفظ ملف PowerPoint القابل للتعديل...');
  await pptx.writeFile({ fileName: `${safeFileName(report.name)}-editable.pptx` });
}

/* ==================== 4. IMAGES (SINGLE PNG & ZIP) ==================== */
export async function exportSingleSlidePng(
  report: ReportDocument,
  slideIndex: number,
  captureSlide: SlideCaptureFn
): Promise<void> {
  const dataUrl = await captureSlide(slideIndex, 'png');
  triggerDownload(
    dataUrlToBlob(dataUrl),
    `${safeFileName(report.name)}-slide-${slideIndex + 1}.png`
  );
}

export async function exportAllSlidesZip(
  report: ReportDocument,
  captureSlide: SlideCaptureFn,
  onProgress: ProgressCallback
): Promise<void> {
  const zip = new JSZip();
  const total = report.slides.length;
  for (let i = 0; i < total; i++) {
    onProgress(i, total, `جارٍ حفظ الصورة ${i + 1} من ${total}...`);
    const dataUrl = await captureSlide(i, 'png');
    const base64 = dataUrl.split(',')[1];
    const num = String(i + 1).padStart(2, '0');
    zip.file(`slide-${num}.png`, base64, { base64: true });
  }
  onProgress(total, total, 'جارٍ ضغط الصور في ملف ZIP...');
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, `${safeFileName(report.name)}-images.zip`);
}
