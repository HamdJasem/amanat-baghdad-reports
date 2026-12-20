import { toCanvas } from 'html-to-image';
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
    imgs.map(async (img) => {
      if (!img.complete || img.naturalWidth === 0) {
        await new Promise<void>((res) => {
          img.addEventListener('load', () => res(), { once: true });
          img.addEventListener('error', () => res(), { once: true });
          setTimeout(res, 3000);
        });
      }
      if (typeof img.decode === 'function') {
        await img.decode().catch(() => {});
      }
    })
  );
  // Two animation frames ensure CSS layout, blurs, and fonts settle
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}

function loadDecodedImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = async () => {
      if (typeof img.decode === 'function') {
        await img.decode().catch(() => {});
      }
      resolve(img);
    };
    img.onerror = () => reject(new Error('تعذر تحميل الصورة للتصدير'));
    img.src = src;
  });
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, radius);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih || !dw || !dh) return;
  const imgRatio = iw / ih;
  const boxRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  if (imgRatio > boxRatio) {
    sw = ih * boxRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / boxRatio;
    sy = (ih - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawContainImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih || !dw || !dh) return;
  const imgRatio = iw / ih;
  const boxRatio = dw / dh;
  let rw = dw;
  let rh = dh;
  if (imgRatio > boxRatio) {
    rh = dw / imgRatio;
  } else {
    rw = dh * imgRatio;
  }
  const rx = dx + (dw - rw) / 2;
  const ry = dy + (dh - rh) / 2;
  ctx.drawImage(img, rx, ry, rw, rh);
}

function drawImageFitted(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: 'cover' | 'contain',
  radius: number,
  blurBackdrop: boolean
) {
  ctx.save();
  if (radius > 0) {
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  }
  if (fit === 'contain') {
    if (blurBackdrop) {
      ctx.save();
      ctx.filter = 'blur(24px)';
      ctx.globalAlpha = 0.45;
      drawCoverImage(ctx, img, x - 20, y - 20, w + 40, h + 40);
      ctx.restore();
    }
    drawContainImage(ctx, img, x, y, w, h);
  } else {
    drawCoverImage(ctx, img, x, y, w, h);
  }
  ctx.restore();
}

export async function captureElement(
  node: HTMLElement,
  format: 'png' | 'jpeg' = 'png',
  pixelRatio = 2
): Promise<string> {
  await waitForNodeAssets(node);

  const width = 1280;
  const height = 720;
  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = width * pixelRatio;
  finalCanvas.height = height * pixelRatio;
  const ctx = finalCanvas.getContext('2d');
  if (!ctx) throw new Error('تعذر تهيئة لوحة الرسم للتصدير');

  ctx.fillStyle = '#eff6ff';
  ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);

  const rootRect = node.getBoundingClientRect();

  // Pass 0: Draw background image directly via Canvas2D (guaranteed decoded)
  const bgImg = node.querySelector<HTMLImageElement>('img[data-export-bg="true"]');
  const bgSrc = bgImg ? bgImg.currentSrc || bgImg.src : '';
  if (bgSrc) {
    try {
      const decodedBg = await loadDecodedImage(bgSrc);
      drawCoverImage(ctx, decodedBg, 0, 0, finalCanvas.width, finalCanvas.height);
    } catch {
      // Keep fallback fill
    }
  }

  // Pass 1: Render layout, translucent glass overlays, cards, and crisp Arabic text
  const layoutCanvas = await toCanvas(node, {
    width,
    height,
    pixelRatio,
    cacheBust: false,
    skipAutoScale: true,
    backgroundColor: bgSrc ? undefined : '#eff6ff',
    style: bgSrc
      ? { background: 'transparent', backgroundColor: 'transparent' }
      : undefined,
    filter: (el) => {
      if (el instanceof HTMLElement) {
        if (
          el.dataset.exportBg === 'true' ||
          el.dataset.exportPhoto === 'true' ||
          el.dataset.exportSkip === 'true' ||
          el.dataset.exportOverlay === 'true'
        ) {
          return false;
        }
      }
      return true;
    },
  });
  ctx.drawImage(layoutCanvas, 0, 0, finalCanvas.width, finalCanvas.height);

  // Pass 2: Composite all user-uploaded photos & logos natively on Canvas2D
  const photoEls = Array.from(
    node.querySelectorAll<HTMLImageElement>('img[data-export-photo="true"]')
  );
  for (const imgEl of photoEls) {
    const src = imgEl.currentSrc || imgEl.src;
    if (!src) continue;
    const rect = imgEl.getBoundingClientRect();
    const x = rect.left - rootRect.left;
    const y = rect.top - rootRect.top;
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) continue;

    try {
      const decoded = await loadDecodedImage(src);
      const fit = imgEl.dataset.exportFit === 'contain' ? 'contain' : 'cover';
      const rawRadius = Number(imgEl.dataset.exportRadius || 0);
      const radius = Number.isFinite(rawRadius) ? rawRadius : 0;
      const blurBg = imgEl.dataset.exportBlurBg === 'true';
      drawImageFitted(
        ctx,
        decoded,
        x * pixelRatio,
        y * pixelRatio,
        w * pixelRatio,
        h * pixelRatio,
        fit,
        radius * pixelRatio,
        blurBg
      );
    } catch {
      // Skip unreadable photo rather than aborting entire PDF
    }
  }

  // Pass 3: Render badges/captions/center arrows cleanly on top of user photos
  const overlayEls = Array.from(
    node.querySelectorAll<HTMLElement>('[data-export-overlay="true"]')
  );
  for (const overlayEl of overlayEls) {
    const rect = overlayEl.getBoundingClientRect();
    const x = rect.left - rootRect.left;
    const y = rect.top - rootRect.top;
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) continue;

    try {
      const overlayCanvas = await toCanvas(overlayEl, {
        width: Math.ceil(w),
        height: Math.ceil(h),
        pixelRatio,
        cacheBust: false,
        skipAutoScale: true,
        backgroundColor: undefined,
        style: {
          margin: '0',
          position: 'relative',
          top: 'auto',
          right: 'auto',
          bottom: 'auto',
          left: 'auto',
          transform: 'none',
          width: `${w}px`,
          height: `${h}px`,
        },
      });
      ctx.drawImage(
        overlayCanvas,
        x * pixelRatio,
        y * pixelRatio,
        Math.ceil(w) * pixelRatio,
        Math.ceil(h) * pixelRatio
      );
    } catch {
      // Non-fatal overlay failure
    }
  }

  if (format === 'jpeg') {
    return finalCanvas.toDataURL('image/jpeg', 0.94);
  }
  return finalCanvas.toDataURL('image/png');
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
      fontFace: 'Cairo',
      align: 'left',
      rtlMode: true,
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
