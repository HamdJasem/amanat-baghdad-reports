import type { ImageOrientation, SlideImage } from '../types/report';
import { makeId } from '../data/presets';

const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.86;

export function classifyOrientation(width: number, height: number): ImageOrientation {
  const ratio = width / Math.max(height, 1);
  if (ratio < 0.82) return 'portrait';
  if (ratio > 1.25) return 'landscape';
  return 'square';
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذر تحميل الصورة'));
    img.src = src;
  });
}

export async function processUploadedImage(file: File): Promise<SlideImage> {
  const rawUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawUrl);

  const srcW = img.naturalWidth || img.width || 1200;
  const srcH = img.naturalHeight || img.height || 900;

  let targetW = srcW;
  let targetH = srcH;
  const longest = Math.max(srcW, srcH);
  if (longest > MAX_EDGE) {
    const scale = MAX_EDGE / longest;
    targetW = Math.round(srcW * scale);
    targetH = Math.round(srcH * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      id: makeId('img'),
      dataUrl: rawUrl,
      width: srcW,
      height: srcH,
      aspectRatio: srcW / Math.max(srcH, 1),
      orientation: classifyOrientation(srcW, srcH),
      caption: '',
    };
  }

  // Fill white behind transparent PNGs before converting to JPEG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const optimizedUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  return {
    id: makeId('img'),
    dataUrl: optimizedUrl,
    width: targetW,
    height: targetH,
    aspectRatio: targetW / Math.max(targetH, 1),
    orientation: classifyOrientation(targetW, targetH),
    caption: '',
  };
}

export async function processMultipleImages(files: FileList | File[]): Promise<SlideImage[]> {
  const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
  const results: SlideImage[] = [];
  for (const file of validFiles) {
    try {
      results.push(await processUploadedImage(file));
    } catch {
      // Skip unreadable file silently
    }
  }
  return results;
}

export async function processSimpleDataUrl(file: File, maxEdge = 1600): Promise<string> {
  const rawUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const longest = Math.max(srcW, srcH);
  const scale = longest > maxEdge ? maxEdge / longest : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(srcW * scale);
  canvas.height = Math.round(srcH * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return file.type === 'image/png'
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', 0.85);
}
