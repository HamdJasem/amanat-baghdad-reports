import type { GridLayoutId, SlideImage } from '../types/report';

export interface GridSlotPlacement {
  image: SlideImage;
  gridArea: string; // e.g. "1 / 1 / 2 / 2"
  slotAspect: number; // approximate rendered width/height
}

export interface GridTemplateDef {
  id: GridLayoutId;
  count: number;
  labelAr: string;
  shortLabelAr: string;
  gridTemplateColumns: string;
  gridTemplateRows: string;
  slots: {
    rowStart: number;
    rowEnd: number;
    colStart: number;
    colEnd: number;
    aspect: number;
  }[];
  /** Optional relative coordinates (0..1) for editable PPTX export */
  pptxBoxes: { x: number; y: number; w: number; h: number }[];
}

// Photo stage is ~1184x480 (aspect ~2.46)
const STAGE_ASPECT = 2.46;

export const GRID_TEMPLATES: GridTemplateDef[] = [
  // 1 image
  {
    id: 'single-full',
    count: 1,
    labelAr: 'صورة واحدة كاملة',
    shortLabelAr: 'كاملة',
    gridTemplateColumns: '1fr',
    gridTemplateRows: '1fr',
    slots: [{ rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT }],
    pptxBoxes: [{ x: 0, y: 0, w: 1, h: 1 }],
  },
  {
    id: 'single-portrait-card',
    count: 1,
    labelAr: 'صورة طولية مع بطاقة تعريفية',
    shortLabelAr: 'طولية + بطاقة',
    gridTemplateColumns: '1fr 1.15fr',
    gridTemplateRows: '1fr',
    slots: [{ rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: 1.1 }],
    pptxBoxes: [{ x: 0.54, y: 0, w: 0.46, h: 1 }],
  },

  // 2 images
  {
    id: 'two-cols',
    count: 2,
    labelAr: 'عمودان متجاوران (مثالي للصور الطولية والمربعة)',
    shortLabelAr: 'متجاورتان',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: '1fr',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT / 2 },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT / 2 },
    ],
    pptxBoxes: [
      { x: 0.51, y: 0, w: 0.49, h: 1 },
      { x: 0, y: 0, w: 0.49, h: 1 },
    ],
  },
  {
    id: 'two-rows',
    count: 2,
    labelAr: 'صفّان متتاليان (مثالي للصور البانورامية العريضة)',
    shortLabelAr: 'فوق بعض',
    gridTemplateColumns: '1fr',
    gridTemplateRows: '1fr 1fr',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 2 },
      { rowStart: 2, rowEnd: 3, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 2 },
    ],
    pptxBoxes: [
      { x: 0, y: 0, w: 1, h: 0.48 },
      { x: 0, y: 0.52, w: 1, h: 0.48 },
    ],
  },
  {
    id: 'two-asymmetric',
    count: 2,
    labelAr: 'توزيع متوازن (صورة عريضة + صورة طولية)',
    shortLabelAr: 'متوازن',
    gridTemplateColumns: '1.65fr 1fr',
    gridTemplateRows: '1fr',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 0.62 },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 0.38 },
    ],
    pptxBoxes: [
      { x: 0.39, y: 0, w: 0.61, h: 1 },
      { x: 0, y: 0, w: 0.37, h: 1 },
    ],
  },

  // 3 images
  {
    id: 'three-cols',
    count: 3,
    labelAr: '٣ أعمدة متجاورة (مثالي للصور الطولية)',
    shortLabelAr: '٣ أعمدة',
    gridTemplateColumns: '1fr 1fr 1fr',
    gridTemplateRows: '1fr',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT / 3 },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT / 3 },
      { rowStart: 1, rowEnd: 2, colStart: 3, colEnd: 4, aspect: STAGE_ASPECT / 3 },
    ],
    pptxBoxes: [
      { x: 0.68, y: 0, w: 0.32, h: 1 },
      { x: 0.34, y: 0, w: 0.32, h: 1 },
      { x: 0, y: 0, w: 0.32, h: 1 },
    ],
  },
  {
    id: 'three-hero-right',
    count: 3,
    labelAr: 'صورة رئيسية كبيرة + صورتان جانبيتان',
    shortLabelAr: 'رئيسية + ٢',
    gridTemplateColumns: '1.15fr 1fr',
    gridTemplateRows: '1fr 1fr',
    slots: [
      { rowStart: 1, rowEnd: 3, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 0.53 },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 0.47 * 2 },
      { rowStart: 2, rowEnd: 3, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 0.47 * 2 },
    ],
    pptxBoxes: [
      { x: 0.48, y: 0, w: 0.52, h: 1 },
      { x: 0, y: 0, w: 0.46, h: 0.48 },
      { x: 0, y: 0.52, w: 0.46, h: 0.48 },
    ],
  },
  {
    id: 'three-hero-top',
    count: 3,
    labelAr: 'صورة عريضة بالأعلى + صورتان بالأسفل',
    shortLabelAr: '١ فوق + ٢ تحت',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: '1.15fr 1fr',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 3, aspect: STAGE_ASPECT * 1.85 },
      { rowStart: 2, rowEnd: 3, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 1.07 },
      { rowStart: 2, rowEnd: 3, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 1.07 },
    ],
    pptxBoxes: [
      { x: 0, y: 0, w: 1, h: 0.53 },
      { x: 0.51, y: 0.56, w: 0.49, h: 0.44 },
      { x: 0, y: 0.56, w: 0.49, h: 0.44 },
    ],
  },

  // 4 images
  {
    id: 'four-grid-2x2',
    count: 4,
    labelAr: 'شبكة متناسقة ٢×٢ (مثالي للصور المربعة والعريضة)',
    shortLabelAr: 'شبكة ٢×٢',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: '1fr 1fr',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT },
      { rowStart: 2, rowEnd: 3, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT },
      { rowStart: 2, rowEnd: 3, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT },
    ],
    pptxBoxes: [
      { x: 0.51, y: 0, w: 0.49, h: 0.48 },
      { x: 0, y: 0, w: 0.49, h: 0.48 },
      { x: 0.51, y: 0.52, w: 0.49, h: 0.48 },
      { x: 0, y: 0.52, w: 0.49, h: 0.48 },
    ],
  },
  {
    id: 'four-cols',
    count: 4,
    labelAr: '٤ أعمدة متجاورة (مثالي لـ ٤ صور طولية)',
    shortLabelAr: '٤ أعمدة',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gridTemplateRows: '1fr',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT / 4 },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT / 4 },
      { rowStart: 1, rowEnd: 2, colStart: 3, colEnd: 4, aspect: STAGE_ASPECT / 4 },
      { rowStart: 1, rowEnd: 2, colStart: 4, colEnd: 5, aspect: STAGE_ASPECT / 4 },
    ],
    pptxBoxes: [
      { x: 0.76, y: 0, w: 0.24, h: 1 },
      { x: 0.51, y: 0, w: 0.24, h: 1 },
      { x: 0.25, y: 0, w: 0.24, h: 1 },
      { x: 0, y: 0, w: 0.24, h: 1 },
    ],
  },
  {
    id: 'four-hero-plus-3',
    count: 4,
    labelAr: 'صورة طولية رئيسية + ٣ صور متناسقة',
    shortLabelAr: 'رئيسية + ٣',
    gridTemplateColumns: '0.95fr 1fr 1fr',
    gridTemplateRows: '1fr 1fr',
    slots: [
      { rowStart: 1, rowEnd: 3, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 0.32 },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 4, aspect: STAGE_ASPECT * 1.36 },
      { rowStart: 2, rowEnd: 3, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 0.68 },
      { rowStart: 2, rowEnd: 3, colStart: 3, colEnd: 4, aspect: STAGE_ASPECT * 0.68 },
    ],
    pptxBoxes: [
      { x: 0.69, y: 0, w: 0.31, h: 1 },
      { x: 0, y: 0, w: 0.67, h: 0.48 },
      { x: 0.34, y: 0.52, w: 0.33, h: 0.48 },
      { x: 0, y: 0.52, w: 0.33, h: 0.48 },
    ],
  },

  // 5 images
  {
    id: 'five-2-top-3-bottom',
    count: 5,
    labelAr: 'صورتان بالأعلى + ٣ صور بالأسفل',
    shortLabelAr: '٢ + ٣',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gridTemplateRows: '1fr 1fr',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 4, aspect: STAGE_ASPECT },
      { rowStart: 1, rowEnd: 2, colStart: 4, colEnd: 7, aspect: STAGE_ASPECT },
      { rowStart: 2, rowEnd: 3, colStart: 1, colEnd: 3, aspect: STAGE_ASPECT * 0.66 },
      { rowStart: 2, rowEnd: 3, colStart: 3, colEnd: 5, aspect: STAGE_ASPECT * 0.66 },
      { rowStart: 2, rowEnd: 3, colStart: 5, colEnd: 7, aspect: STAGE_ASPECT * 0.66 },
    ],
    pptxBoxes: [
      { x: 0.51, y: 0, w: 0.49, h: 0.48 },
      { x: 0, y: 0, w: 0.49, h: 0.48 },
      { x: 0.68, y: 0.52, w: 0.32, h: 0.48 },
      { x: 0.34, y: 0.52, w: 0.32, h: 0.48 },
      { x: 0, y: 0.52, w: 0.32, h: 0.48 },
    ],
  },
  {
    id: 'five-hero-plus-4',
    count: 5,
    labelAr: 'صورة رئيسية + شبكة ٤ صور',
    shortLabelAr: 'رئيسية + ٤',
    gridTemplateColumns: '1.1fr 1fr 1fr',
    gridTemplateRows: '1fr 1fr',
    slots: [
      { rowStart: 1, rowEnd: 3, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 0.36 },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 0.64 },
      { rowStart: 1, rowEnd: 2, colStart: 3, colEnd: 4, aspect: STAGE_ASPECT * 0.64 },
      { rowStart: 2, rowEnd: 3, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 0.64 },
      { rowStart: 2, rowEnd: 3, colStart: 3, colEnd: 4, aspect: STAGE_ASPECT * 0.64 },
    ],
    pptxBoxes: [
      { x: 0.65, y: 0, w: 0.35, h: 1 },
      { x: 0.33, y: 0, w: 0.3, h: 0.48 },
      { x: 0, y: 0, w: 0.31, h: 0.48 },
      { x: 0.33, y: 0.52, w: 0.3, h: 0.48 },
      { x: 0, y: 0.52, w: 0.31, h: 0.48 },
    ],
  },

  // 6 images
  {
    id: 'six-grid-3x2',
    count: 6,
    labelAr: 'شبكة أنيقة ٣×٢ (٦ صور)',
    shortLabelAr: 'شبكة ٣×٢',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gridTemplateRows: '1fr 1fr',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 0.66 },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 0.66 },
      { rowStart: 1, rowEnd: 2, colStart: 3, colEnd: 4, aspect: STAGE_ASPECT * 0.66 },
      { rowStart: 2, rowEnd: 3, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 0.66 },
      { rowStart: 2, rowEnd: 3, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 0.66 },
      { rowStart: 2, rowEnd: 3, colStart: 3, colEnd: 4, aspect: STAGE_ASPECT * 0.66 },
    ],
    pptxBoxes: [
      { x: 0.68, y: 0, w: 0.32, h: 0.48 },
      { x: 0.34, y: 0, w: 0.32, h: 0.48 },
      { x: 0, y: 0, w: 0.32, h: 0.48 },
      { x: 0.68, y: 0.52, w: 0.32, h: 0.48 },
      { x: 0.34, y: 0.52, w: 0.32, h: 0.48 },
      { x: 0, y: 0.52, w: 0.32, h: 0.48 },
    ],
  },
  {
    id: 'six-grid-2x3',
    count: 6,
    labelAr: 'شبكة مزدوجة ٣ صفوف',
    shortLabelAr: '٢×٣',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: 'repeat(3, 1fr)',
    slots: [
      { rowStart: 1, rowEnd: 2, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 1.5 },
      { rowStart: 1, rowEnd: 2, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 1.5 },
      { rowStart: 2, rowEnd: 3, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 1.5 },
      { rowStart: 2, rowEnd: 3, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 1.5 },
      { rowStart: 3, rowEnd: 4, colStart: 1, colEnd: 2, aspect: STAGE_ASPECT * 1.5 },
      { rowStart: 3, rowEnd: 4, colStart: 2, colEnd: 3, aspect: STAGE_ASPECT * 1.5 },
    ],
    pptxBoxes: [
      { x: 0.51, y: 0, w: 0.49, h: 0.31 },
      { x: 0, y: 0, w: 0.49, h: 0.31 },
      { x: 0.51, y: 0.345, w: 0.49, h: 0.31 },
      { x: 0, y: 0.345, w: 0.49, h: 0.31 },
      { x: 0.51, y: 0.69, w: 0.49, h: 0.31 },
      { x: 0, y: 0.69, w: 0.49, h: 0.31 },
    ],
  },
];

export function getTemplatesForCount(count: number): GridTemplateDef[] {
  const clamped = Math.min(Math.max(count, 1), 6);
  return GRID_TEMPLATES.filter((t) => t.count === clamped);
}

function distortion(imgAspect: number, slotAspect: number): number {
  return Math.abs(Math.log(Math.max(slotAspect, 0.1) / Math.max(imgAspect, 0.1)));
}

/**
 * Pair images to slots minimizing total aspect distortion.
 * For <= 6 images, greedy sorted-by-aspect matching is clean and predictable.
 */
function assignImagesToSlots(
  images: SlideImage[],
  template: GridTemplateDef
): SlideImage[] {
  if (images.length <= 1) return images;

  const slotEntries = template.slots.map((s, idx) => ({ idx, aspect: s.aspect }));
  const sortedSlots = [...slotEntries].sort((a, b) => a.aspect - b.aspect);
  const sortedImgs = [...images].sort((a, b) => a.aspectRatio - b.aspectRatio);

  const result = new Array<SlideImage>(images.length);
  for (let i = 0; i < sortedImgs.length; i++) {
    result[sortedSlots[i].idx] = sortedImgs[i];
  }
  return result;
}

export interface ComputedSmartGrid {
  template: GridTemplateDef;
  placements: GridSlotPlacement[];
  isAutoSelected: boolean;
  reasonAr: string;
}

export function computeSmartGrid(
  rawImages: SlideImage[],
  forcedMode: 'auto' | GridLayoutId
): ComputedSmartGrid | null {
  if (rawImages.length === 0) return null;

  const images = rawImages.slice(0, 6);
  const n = images.length;
  const candidates = getTemplatesForCount(n);

  if (forcedMode !== 'auto') {
    const chosen = candidates.find((c) => c.id === forcedMode) ?? candidates[0];
    return {
      template: chosen,
      placements: images.map((img, i) => {
        const s = chosen.slots[i];
        return {
          image: img,
          gridArea: `${s.rowStart} / ${s.colStart} / ${s.rowEnd} / ${s.colEnd}`,
          slotAspect: s.aspect,
        };
      }),
      isAutoSelected: false,
      reasonAr: 'تخطيط يدوي مختار من قبلك',
    };
  }

  const portraitCount = images.filter((i) => i.orientation === 'portrait').length;
  const squareCount = images.filter((i) => i.orientation === 'square').length;
  const landscapeCount = images.filter((i) => i.orientation === 'landscape').length;

  let chosen: GridTemplateDef;
  let orderedImages: SlideImage[];
  let reasonAr = '';

  // Clear deterministic rules for the most iconic user cases
  if (n === 1) {
    if (portraitCount === 1) {
      chosen = candidates.find((c) => c.id === 'single-portrait-card')!;
      reasonAr = 'تم وضع الصورة الطولية بجانب بطاقة تعريفية أنيقة لتجنب القص';
    } else {
      chosen = candidates.find((c) => c.id === 'single-full')!;
      reasonAr = 'صورة أفقية واحدة — عرض كامل واسع';
    }
    orderedImages = images;
  } else if (n === 2) {
    if (portraitCount === 2 || squareCount === 2 || (portraitCount === 1 && squareCount === 1)) {
      chosen = candidates.find((c) => c.id === 'two-cols')!;
      reasonAr = portraitCount === 2 ? 'صورتان طوليتان — تم وضعهما جنباً إلى جنب' : 'صورتان مربعتان — تم وضعهما جنباً إلى جنب';
      orderedImages = images;
    } else if (portraitCount === 1 && landscapeCount === 1) {
      chosen = candidates.find((c) => c.id === 'two-asymmetric')!;
      reasonAr = 'صورة عريضة + صورة طولية — توزيع متوازن بدون قص';
      orderedImages = assignImagesToSlots(images, chosen);
    } else if (images.every((i) => i.aspectRatio > 2.0)) {
      chosen = candidates.find((c) => c.id === 'two-rows')!;
      reasonAr = 'صورتان عريضتان جداً — تم ترتيبهما فوق بعض';
      orderedImages = images;
    } else {
      chosen = candidates.find((c) => c.id === 'two-cols')!;
      reasonAr = 'صورتان متقاربتان — عرض متجاور متناسق';
      orderedImages = images;
    }
  } else if (n === 3 && portraitCount === 3) {
    chosen = candidates.find((c) => c.id === 'three-cols')!;
    reasonAr = '٣ صور طولية — تم وضعها في ٣ أعمدة متجاورة';
    orderedImages = images;
  } else if (n === 4 && portraitCount === 4) {
    chosen = candidates.find((c) => c.id === 'four-cols')!;
    reasonAr = '٤ صور طولية — تم وضعها في ٤ أعمدة متجاورة';
    orderedImages = images;
  } else if (n === 4 && (squareCount >= 3 || landscapeCount >= 3)) {
    chosen = candidates.find((c) => c.id === 'four-grid-2x2')!;
    reasonAr = squareCount >= 3 ? '٤ صور مربعة — تم ترتيبها في شبكة ٢×٢ جميلة' : '٤ صور عريضة — تم ترتيبها في شبكة ٢×٢ متناسقة';
    orderedImages = images;
  } else {
    // Score every valid candidate by minimum aspect-ratio distortion
    let bestScore = Number.POSITIVE_INFINITY;
    chosen = candidates[0];
    orderedImages = images;
    for (const tpl of candidates) {
      const assigned = assignImagesToSlots(images, tpl);
      const score = assigned.reduce(
        (sum, img, idx) => sum + distortion(img.aspectRatio, tpl.slots[idx].aspect),
        0
      );
      if (score < bestScore) {
        bestScore = score;
        chosen = tpl;
        orderedImages = assigned;
      }
    }
    reasonAr = `تم اختيار التوزيع الأفضل تلقائياً لـ ${n} صور حسب أبعادها`;
  }

  return {
    template: chosen,
    placements: orderedImages.map((img, i) => {
      const s = chosen.slots[i];
      return {
        image: img,
        gridArea: `${s.rowStart} / ${s.colStart} / ${s.rowEnd} / ${s.colEnd}`,
        slotAspect: s.aspect,
      };
    }),
    isAutoSelected: true,
    reasonAr,
  };
}

/**
 * Splits a large batch of uploaded field photos into balanced slide groups:
 * - Portrait photos paired in 2s or 3s
 * - Square/landscape photos grouped in 4s (or 2s/3s for remainders)
 */
export function autoBatchImagesForSlides(images: SlideImage[]): SlideImage[][] {
  if (images.length === 0) return [];
  if (images.length <= 4) return [images];

  const portraits = images.filter((i) => i.orientation === 'portrait');
  const others = images.filter((i) => i.orientation !== 'portrait');
  const batches: SlideImage[][] = [];

  const chunkBalanced = (list: SlideImage[], preferred: number) => {
    let i = 0;
    while (i < list.length) {
      const remaining = list.length - i;
      if (remaining === preferred + 1 && preferred >= 2) {
        // Avoid orphan single image: split e.g. 5 -> 3 + 2, 3 -> 2 + 1
        batches.push(list.slice(i, i + Math.ceil(remaining / 2)));
        batches.push(list.slice(i + Math.ceil(remaining / 2)));
        break;
      }
      const take = Math.min(preferred, remaining);
      batches.push(list.slice(i, i + take));
      i += take;
    }
  };

  chunkBalanced(others, 4);
  chunkBalanced(portraits, portraits.length >= 3 && portraits.length % 3 === 0 ? 3 : 2);

  // If the last batch has only 1 image and there's a previous batch with <= 4, merge it
  if (batches.length >= 2 && batches[batches.length - 1].length === 1) {
    const prev = batches[batches.length - 2];
    if (prev.length < 5) {
      const orphan = batches.pop()!;
      prev.push(orphan[0]);
    }
  }

  return batches;
}
