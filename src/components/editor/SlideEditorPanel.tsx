import { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  BeforeAfterSlideData,
  CoverSlideData,
  GridLayoutId,
  NotesSlideData,
  PhotoGridSlideData,
  Slide,
  StatColorId,
  StatsSlideData,
  SummarySlideData,
  TableSlideData,
} from '../../types/report';
import {
  DEPARTMENT_SUGGESTIONS,
  getTodayArabicDate,
  makeId,
  MUNICIPALITY_SUGGESTIONS,
  SLIDE_TYPE_META,
  STAT_COLOR_STYLES,
} from '../../data/presets';
import {
  processMultipleImages,
  processSimpleDataUrl,
  processUploadedImage,
} from '../../utils/imageProcessor';
import { getTemplatesForCount } from '../../utils/smartImageGrid';

interface SlideEditorPanelProps {
  slide: Slide;
  customLogo?: string;
  onUpdateSlide: (patch: Partial<Slide>) => void;
  onUpdateLogo: (dataUrl?: string) => void;
}

const inputCls =
  'w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-[13px] font-bold text-slate-800 placeholder:text-slate-400 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition-all';

const labelCls = 'block text-[12px] font-extrabold text-sky-950 mb-1';

const COLOR_KEYS = Object.keys(STAT_COLOR_STYLES) as StatColorId[];

export function SlideEditorPanel({
  slide,
  customLogo,
  onUpdateSlide,
  onUpdateLogo,
}: SlideEditorPanelProps) {
  const meta = SLIDE_TYPE_META[slide.type];

  return (
    <aside className="h-full flex flex-col bg-white/92 backdrop-blur-md border-r border-sky-200/80 shadow-xs overflow-hidden">
      <div className="px-4 py-3 border-b border-sky-100 bg-sky-50/70 shrink-0">
        <div className="text-[14px] font-black text-sky-950">{meta.labelAr}</div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {slide.type === 'cover' && (
          <CoverEditor
            slide={slide}
            customLogo={customLogo}
            onUpdate={onUpdateSlide}
            onUpdateLogo={onUpdateLogo}
          />
        )}
        {slide.type === 'summary' && (
          <SummaryEditor slide={slide} onUpdate={onUpdateSlide} />
        )}
        {slide.type === 'photos' && (
          <PhotosEditor slide={slide} onUpdate={onUpdateSlide} />
        )}
        {slide.type === 'before-after' && (
          <BeforeAfterEditor slide={slide} onUpdate={onUpdateSlide} />
        )}
        {slide.type === 'stats' && (
          <StatsEditor slide={slide} onUpdate={onUpdateSlide} />
        )}
        {slide.type === 'table' && (
          <TableEditor slide={slide} onUpdate={onUpdateSlide} />
        )}
        {slide.type === 'notes' && (
          <NotesEditor slide={slide} onUpdate={onUpdateSlide} />
        )}
      </div>
    </aside>
  );
}

/* ==================== 1. COVER ==================== */
function CoverEditor({
  slide,
  customLogo,
  onUpdate,
  onUpdateLogo,
}: {
  slide: CoverSlideData;
  customLogo?: string;
  onUpdate: (patch: Partial<CoverSlideData>) => void;
  onUpdateLogo: (dataUrl?: string) => void;
}) {
  const logoInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3.5">
      <div>
        <label className={labelCls}>العنوان</label>
        <input
          className={inputCls}
          value={slide.reportTitle}
          onChange={(e) => onUpdate({ reportTitle: e.target.value })}
          placeholder="مثال: التقرير اليومي"
        />
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {['التقرير اليومي', 'التقرير الأسبوعي', 'التقرير الميداني'].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => onUpdate({ reportTitle: chip })}
              className="cursor-pointer text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelCls}>التوجيه</label>
        <input
          className={inputCls}
          value={slide.directive}
          onChange={(e) => onUpdate({ directive: e.target.value })}
          placeholder="اختياري"
        />
        <button
          type="button"
          onClick={() =>
            onUpdate({ directive: 'حسب توجيهات السيد الوكيل البلدي' })
          }
          className="cursor-pointer mt-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white hover:bg-sky-50 text-sky-700 border border-sky-200"
        >
          حسب توجيهات السيد الوكيل البلدي
        </button>
      </div>

      <div>
        <label className={labelCls}>البلدية</label>
        <input
          className={inputCls}
          value={slide.municipality}
          onChange={(e) => onUpdate({ municipality: e.target.value })}
          placeholder="اختر أو اكتب اسم البلدية"
        />
        <div className="flex flex-wrap gap-1 mt-1.5">
          {MUNICIPALITY_SUGGESTIONS.slice(0, 6).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onUpdate({ municipality: m })}
              className="cursor-pointer text-[10px] font-bold px-2 py-0.5 rounded-full bg-white hover:bg-sky-50 text-slate-600 border border-slate-200"
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelCls}>القسم</label>
        <input
          className={inputCls}
          value={slide.department}
          onChange={(e) => onUpdate({ department: e.target.value })}
          placeholder="اختر أو اكتب اسم القسم"
        />
        <div className="flex flex-wrap gap-1 mt-1.5">
          {DEPARTMENT_SUGGESTIONS.slice(0, 6).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onUpdate({ department: d })}
              className="cursor-pointer text-[10px] font-bold px-2 py-0.5 rounded-full bg-white hover:bg-sky-50 text-slate-600 border border-slate-200"
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 rounded-2xl bg-sky-50/75 border border-sky-200 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-black text-sky-900">التاريخ</span>
          <button
            type="button"
            onClick={() => onUpdate(getTodayArabicDate())}
            className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-extrabold text-sky-700 bg-white px-2.5 py-0.5 rounded-lg border border-sky-200"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            اليوم
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <input
            className={inputCls + ' py-1.5 text-[12px]'}
            value={slide.dayName}
            placeholder="اليوم"
            onChange={(e) => onUpdate({ dayName: e.target.value })}
          />
          <input
            className={inputCls + ' py-1.5 text-[12px]'}
            dir="ltr"
            value={slide.dateShort}
            placeholder="D/M"
            onChange={(e) => onUpdate({ dateShort: e.target.value })}
          />
          <input
            className={inputCls + ' py-1.5 text-[12px]'}
            dir="ltr"
            value={slide.year}
            placeholder="السنة"
            onChange={(e) => onUpdate({ year: e.target.value })}
          />
        </div>
      </div>

      <div className="p-3 rounded-2xl bg-white border border-sky-200 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-extrabold text-sky-950">الشعار</span>
          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={slide.showLogo}
              onChange={(e) => onUpdate({ showLogo: e.target.checked })}
              className="accent-sky-600 w-4 h-4 rounded"
            />
            إظهار
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => logoInputRef.current?.click()}
            className="cursor-pointer flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-[11px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200"
          >
            <Upload className="w-3.5 h-3.5" />
            تغيير
          </button>
          {customLogo && (
            <button
              type="button"
              onClick={() => onUpdateLogo(undefined)}
              className="cursor-pointer px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              الأصلي
            </button>
          )}
        </div>
        <input
          ref={logoInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) onUpdateLogo(await processSimpleDataUrl(f, 512));
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
}

/* ==================== 2. SUMMARY ==================== */
function SummaryEditor({
  slide,
  onUpdate,
}: {
  slide: SummarySlideData;
  onUpdate: (patch: Partial<SummarySlideData>) => void;
}) {
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const rowRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const applyPastedLines = () => {
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.replace(/^\s*[\d٠-٩]+[.\-)\s]+/, '').trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    onUpdate({
      items: lines.slice(0, 16).map((text) => ({ id: makeId('item'), text })),
    });
    setPasteText('');
    setPasteOpen(false);
  };

  const addItemAndFocus = () => {
    if (slide.items.length >= 16) return;
    const next = { id: makeId('item'), text: '' };
    onUpdate({ items: [...slide.items, next] });
    setTimeout(() => rowRefs.current[next.id]?.focus(), 30);
  };

  const addHighlight = (preset: 'seasonal' | 'permanent' | 'custom') => {
    if (slide.highlights.length >= 4) return;
    const hl =
      preset === 'seasonal'
        ? {
            id: makeId('hl'),
            label: 'النباتات الموسمية المزروعة',
            value: '',
            unit: 'شتلة',
            color: 'emerald' as StatColorId,
            icon: 'flower' as const,
          }
        : preset === 'permanent'
          ? {
              id: makeId('hl'),
              label: 'النباتات الدائمية المزروعة',
              value: '',
              unit: 'شتلة',
              color: 'sky' as StatColorId,
              icon: 'trees' as const,
            }
          : {
              id: makeId('hl'),
              label: '',
              value: '',
              unit: '',
              color: 'blue' as StatColorId,
              icon: 'sparkles' as const,
            };
    onUpdate({ highlights: [...slide.highlights, hl] });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className={labelCls}>العنوان</label>
        <input
          className={inputCls}
          value={slide.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="ملخص أعمال القسم"
        />
      </div>

      {/* Numbered items */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className={labelCls + ' mb-0'}>النقاط</span>
          <button
            type="button"
            onClick={() => setPasteOpen((v) => !v)}
            className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-extrabold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg px-2 py-1"
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            لصق قائمة
          </button>
        </div>

        {pasteOpen && (
          <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-300 space-y-2">
            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="كل نقطة بسطر..."
              className={inputCls + ' resize-none text-[12px]'}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={applyPastedLines}
                className="cursor-pointer flex-1 py-1.5 rounded-lg text-[12px] font-black bg-sky-600 text-white hover:bg-sky-500"
              >
                إضافة
              </button>
              <button
                type="button"
                onClick={() => setPasteOpen(false)}
                className="cursor-pointer px-3 py-1.5 rounded-lg text-[12px] font-bold bg-white border border-slate-200 text-slate-600"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          {slide.items.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-1.5">
              <span className="w-6 h-6 rounded-lg bg-sky-600 text-white text-[11px] font-black flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <input
                ref={(el) => {
                  rowRefs.current[item.id] = el;
                }}
                className={inputCls + ' py-1.5 text-[12px]'}
                value={item.text}
                placeholder="اكتب هنا..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addItemAndFocus();
                  }
                }}
                onChange={(e) =>
                  onUpdate({
                    items: slide.items.map((it) =>
                      it.id === item.id ? { ...it, text: e.target.value } : it
                    ),
                  })
                }
              />
              <button
                type="button"
                onClick={() =>
                  onUpdate({ items: slide.items.filter((it) => it.id !== item.id) })
                }
                className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                title="حذف"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={slide.items.length >= 16}
          onClick={addItemAndFocus}
          className="cursor-pointer w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-extrabold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-dashed border-sky-300 disabled:opacity-40"
        >
          <Plus className="w-4 h-4" />
          نقطة جديدة
        </button>
      </div>

      {/* Bottom counters */}
      <div className="pt-2 border-t border-sky-100 space-y-2">
        <span className={labelCls + ' mb-0'}>عدّادات أسفل الصفحة</span>

        {slide.highlights.length < 4 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => addHighlight('seasonal')}
              className="cursor-pointer text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
            >
              + شتلات موسمية
            </button>
            <button
              type="button"
              onClick={() => addHighlight('permanent')}
              className="cursor-pointer text-[11px] font-bold px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200"
            >
              + نباتات دائمية
            </button>
            <button
              type="button"
              onClick={() => addHighlight('custom')}
              className="cursor-pointer text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200"
            >
              + عدّاد
            </button>
          </div>
        )}

        {slide.highlights.map((hl) => (
          <div
            key={hl.id}
            className="p-2.5 rounded-xl bg-white border border-sky-200 space-y-1.5"
          >
            <div className="flex items-center gap-1.5">
              <input
                className={inputCls + ' py-1.5 text-[12px]'}
                value={hl.label}
                placeholder="العنوان"
                onChange={(e) =>
                  onUpdate({
                    highlights: slide.highlights.map((h) =>
                      h.id === hl.id ? { ...h, label: e.target.value } : h
                    ),
                  })
                }
              />
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    highlights: slide.highlights.filter((h) => h.id !== hl.id),
                  })
                }
                className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <input
                className={inputCls + ' py-1 text-[12px]'}
                value={hl.value}
                placeholder="العدد"
                onChange={(e) =>
                  onUpdate({
                    highlights: slide.highlights.map((h) =>
                      h.id === hl.id ? { ...h, value: e.target.value } : h
                    ),
                  })
                }
              />
              <input
                className={inputCls + ' py-1 text-[12px]'}
                value={hl.unit}
                placeholder="الوحدة"
                onChange={(e) =>
                  onUpdate({
                    highlights: slide.highlights.map((h) =>
                      h.id === hl.id ? { ...h, unit: e.target.value } : h
                    ),
                  })
                }
              />
              <select
                className={inputCls + ' py-1 text-[11px]'}
                value={hl.color}
                onChange={(e) =>
                  onUpdate({
                    highlights: slide.highlights.map((h) =>
                      h.id === hl.id
                        ? { ...h, color: e.target.value as StatColorId }
                        : h
                    ),
                  })
                }
              >
                {COLOR_KEYS.map((c) => (
                  <option key={c} value={c}>
                    {STAT_COLOR_STYLES[c].nameAr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 3. PHOTOS (SMART GRID) ==================== */
function PhotosEditor({
  slide,
  onUpdate,
}: {
  slide: PhotoGridSlideData;
  onUpdate: (patch: Partial<PhotoGridSlideData>) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);

  const availableTemplates =
    slide.images.length >= 2 ? getTemplatesForCount(slide.images.length) : [];

  const handleFiles = async (files: FileList | File[]) => {
    setUploading(true);
    try {
      const processed = await processMultipleImages(files);
      if (processed.length > 0) {
        onUpdate({
          images: [...slide.images, ...processed].slice(0, 6),
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= slide.images.length) return;
    const arr = [...slide.images];
    [arr[idx], arr[nextIdx]] = [arr[nextIdx], arr[idx]];
    onUpdate({ images: arr });
  };

  return (
    <div className="space-y-3.5">
      {/* Big dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length > 0) handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-all ${
          dragOver
            ? 'border-sky-500 bg-sky-100/80 scale-[0.99]'
            : 'border-sky-300 bg-sky-50/70 hover:bg-sky-50'
        }`}
      >
        <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white mx-auto flex items-center justify-center shadow-sm mb-2">
          <ImagePlus className="w-6 h-6" />
        </div>
        <div className="text-[13px] font-black text-sky-900">
          {uploading ? 'جارٍ الرفع...' : 'اختر الصور'}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFiles(e.target.files);
            }
            e.target.value = '';
          }}
        />
      </div>

      <div>
        <label className={labelCls}>العنوان</label>
        <input
          className={inputCls}
          value={slide.title}
          placeholder="اختياري"
          onChange={(e) => onUpdate({ title: e.target.value })}
        />
      </div>

      <div>
        <label className={labelCls}>الموقع</label>
        <input
          className={inputCls}
          value={slide.location}
          placeholder="اختياري"
          onChange={(e) => onUpdate({ location: e.target.value })}
        />
      </div>

      {/* Compact layout override chips — only when >= 2 images */}
      {slide.images.length >= 2 && (
        <div className="space-y-2 p-2.5 rounded-2xl bg-sky-50/70 border border-sky-200">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onUpdate({ layoutMode: 'auto' })}
              className={`cursor-pointer px-2.5 py-1 rounded-lg text-[11px] font-black border ${
                slide.layoutMode === 'auto'
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-sky-800 border-sky-200'
              }`}
            >
              تلقائي
            </button>
            {availableTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onUpdate({ layoutMode: tpl.id as GridLayoutId })}
                className={`cursor-pointer px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                  slide.layoutMode === tpl.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {tpl.shortLabelAr}
              </button>
            ))}
          </div>

          <div className="flex gap-1">
            {(
              [
                ['cover', 'ملء'],
                ['contain', 'كامل'],
              ] as const
            ).map(([fit, label]) => (
              <button
                key={fit}
                type="button"
                onClick={() => onUpdate({ imageFit: fit })}
                className={`cursor-pointer flex-1 py-1 rounded-lg text-[11px] font-black ${
                  slide.imageFit === fit
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Single-image fit toggle */}
      {slide.images.length === 1 && (
        <div className="flex gap-1.5">
          {(
            [
              ['cover', 'ملء الإطار'],
              ['contain', 'كامل'],
            ] as const
          ).map(([fit, label]) => (
            <button
              key={fit}
              type="button"
              onClick={() => onUpdate({ imageFit: fit })}
              className={`cursor-pointer flex-1 py-1.5 rounded-xl text-[11px] font-black border ${
                slide.imageFit === fit
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Uploaded images list */}
      {slide.images.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className={labelCls + ' mb-0'}>
              الصور ({slide.images.length}/6)
            </span>
            <button
              type="button"
              onClick={() => onUpdate({ images: [], layoutMode: 'auto' })}
              className="cursor-pointer text-[11px] font-bold text-rose-600 hover:underline"
            >
              مسح
            </button>
          </div>

          {slide.images.map((img, idx) => (
            <div
              key={img.id}
              className="flex items-center gap-2 p-1.5 rounded-xl bg-white border border-sky-200"
            >
              <img
                src={img.dataUrl}
                alt=""
                className="w-12 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
              />
              <input
                className="flex-1 min-w-0 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-700 outline-none focus:border-sky-400"
                placeholder="تعليق (اختياري)"
                value={img.caption || ''}
                onChange={(e) =>
                  onUpdate({
                    images: slide.images.map((im) =>
                      im.id === img.id ? { ...im, caption: e.target.value } : im
                    ),
                  })
                }
              />
              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveImage(idx, -1)}
                  className="cursor-pointer p-1 rounded hover:bg-sky-50 text-slate-500 disabled:opacity-25"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === slide.images.length - 1}
                  onClick={() => moveImage(idx, 1)}
                  className="cursor-pointer p-1 rounded hover:bg-sky-50 text-slate-500 disabled:opacity-25"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      images: slide.images.filter((im) => im.id !== img.id),
                      layoutMode: 'auto',
                    })
                  }
                  className="cursor-pointer p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== 4. BEFORE / AFTER ==================== */
function BeforeAfterEditor({
  slide,
  onUpdate,
}: {
  slide: BeforeAfterSlideData;
  onUpdate: (patch: Partial<BeforeAfterSlideData>) => void;
}) {
  const beforeRef = useRef<HTMLInputElement>(null);
  const afterRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3.5">
      <div>
        <label className={labelCls}>العنوان</label>
        <input
          className={inputCls}
          value={slide.title}
          placeholder="اختياري"
          onChange={(e) => onUpdate({ title: e.target.value })}
        />
      </div>
      <div>
        <label className={labelCls}>الموقع</label>
        <input
          className={inputCls}
          value={slide.location}
          placeholder="اختياري"
          onChange={(e) => onUpdate({ location: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => beforeRef.current?.click()}
          className="cursor-pointer py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[13px] font-black shadow-xs"
        >
          {slide.beforeImage ? 'تغيير قبل' : 'صورة قبل'}
        </button>
        <button
          type="button"
          onClick={() => afterRef.current?.click()}
          className="cursor-pointer py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-black shadow-xs"
        >
          {slide.afterImage ? 'تغيير بعد' : 'صورة بعد'}
        </button>
        <input
          ref={beforeRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) onUpdate({ beforeImage: await processUploadedImage(f) });
            e.target.value = '';
          }}
        />
        <input
          ref={afterRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) onUpdate({ afterImage: await processUploadedImage(f) });
            e.target.value = '';
          }}
        />
      </div>

      <button
        type="button"
        onClick={() =>
          onUpdate({
            beforeImage: slide.afterImage,
            afterImage: slide.beforeImage,
          })
        }
        className="cursor-pointer w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200"
      >
        <ArrowLeftRight className="w-4 h-4" />
        تبديل الصورتين
      </button>

      <div>
        <label className={labelCls}>ملاحظة</label>
        <input
          className={inputCls}
          value={slide.note}
          placeholder="اختياري"
          onChange={(e) => onUpdate({ note: e.target.value })}
        />
      </div>
    </div>
  );
}

/* ==================== 5. STATS ==================== */
function StatsEditor({
  slide,
  onUpdate,
}: {
  slide: StatsSlideData;
  onUpdate: (patch: Partial<StatsSlideData>) => void;
}) {
  return (
    <div className="space-y-3.5">
      <div>
        <label className={labelCls}>العنوان</label>
        <input
          className={inputCls}
          value={slide.title}
          placeholder="اختياري"
          onChange={(e) => onUpdate({ title: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className={labelCls + ' mb-0'}>البطاقات</span>
          {slide.cards.length < 6 && (
            <button
              type="button"
              onClick={() =>
                onUpdate({
                  cards: [
                    ...slide.cards,
                    {
                      id: makeId('st'),
                      label: '',
                      value: '',
                      unit: '',
                      note: '',
                      icon: 'check-circle',
                      color: 'sky',
                    },
                  ],
                })
              }
              className="cursor-pointer text-[11px] font-extrabold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg px-2 py-1"
            >
              + بطاقة
            </button>
          )}
        </div>

        {slide.cards.map((card) => (
          <div key={card.id} className="p-2.5 rounded-2xl bg-white border border-sky-200 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <input
                className={inputCls + ' py-1.5 text-[12px]'}
                value={card.label}
                placeholder="العنوان"
                onChange={(e) =>
                  onUpdate({
                    cards: slide.cards.map((c) =>
                      c.id === card.id ? { ...c, label: e.target.value } : c
                    ),
                  })
                }
              />
              <button
                type="button"
                disabled={slide.cards.length <= 1}
                onClick={() =>
                  onUpdate({ cards: slide.cards.filter((c) => c.id !== card.id) })
                }
                className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-25"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <input
                className={inputCls + ' py-1 text-[12px]'}
                value={card.value}
                placeholder="الرقم"
                onChange={(e) =>
                  onUpdate({
                    cards: slide.cards.map((c) =>
                      c.id === card.id ? { ...c, value: e.target.value } : c
                    ),
                  })
                }
              />
              <input
                className={inputCls + ' py-1 text-[12px]'}
                value={card.unit}
                placeholder="الوحدة"
                onChange={(e) =>
                  onUpdate({
                    cards: slide.cards.map((c) =>
                      c.id === card.id ? { ...c, unit: e.target.value } : c
                    ),
                  })
                }
              />
              <select
                className={inputCls + ' py-1 text-[11px]'}
                value={card.color}
                onChange={(e) =>
                  onUpdate({
                    cards: slide.cards.map((c) =>
                      c.id === card.id
                        ? { ...c, color: e.target.value as StatColorId }
                        : c
                    ),
                  })
                }
              >
                {COLOR_KEYS.map((ck) => (
                  <option key={ck} value={ck}>
                    {STAT_COLOR_STYLES[ck].nameAr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 6. TABLE ==================== */
function TableEditor({
  slide,
  onUpdate,
}: {
  slide: TableSlideData;
  onUpdate: (patch: Partial<TableSlideData>) => void;
}) {
  return (
    <div className="space-y-3.5">
      <div>
        <label className={labelCls}>العنوان</label>
        <input
          className={inputCls}
          value={slide.title}
          placeholder="اختياري"
          onChange={(e) => onUpdate({ title: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className={labelCls + ' mb-0'}>الأعمدة</span>
          {slide.headers.length < 5 && (
            <button
              type="button"
              onClick={() =>
                onUpdate({
                  headers: [...slide.headers, 'عمود'],
                  rows: slide.rows.map((r) => [...r, '']),
                })
              }
              className="cursor-pointer text-[11px] font-bold text-sky-700 hover:underline"
            >
              + عمود
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {slide.headers.map((h, i) => (
            <div key={i} className="flex items-center gap-1">
              <input
                className={inputCls + ' py-1 text-[11px]'}
                value={h}
                onChange={(e) => {
                  const next = [...slide.headers];
                  next[i] = e.target.value;
                  onUpdate({ headers: next });
                }}
              />
              {slide.headers.length > 2 && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      headers: slide.headers.filter((_, idx) => idx !== i),
                      rows: slide.rows.map((r) => r.filter((_, idx) => idx !== i)),
                    })
                  }
                  className="cursor-pointer p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <span className={labelCls + ' mb-0'}>الصفوف</span>
        {slide.rows.map((row, rIdx) => (
          <div
            key={rIdx}
            className="p-2 rounded-xl bg-sky-50/60 border border-sky-200 space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-sky-800">#{rIdx + 1}</span>
              <button
                type="button"
                disabled={slide.rows.length <= 1}
                onClick={() =>
                  onUpdate({ rows: slide.rows.filter((_, idx) => idx !== rIdx) })
                }
                className="cursor-pointer text-slate-400 hover:text-rose-600 disabled:opacity-25"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {slide.headers.map((header, cIdx) => (
                <input
                  key={cIdx}
                  className={inputCls + ' py-1 text-[11px]'}
                  placeholder={header}
                  value={row[cIdx] ?? ''}
                  onChange={(e) => {
                    const nextRows = slide.rows.map((r, ri) =>
                      ri === rIdx
                        ? r.map((cell, ci) => (ci === cIdx ? e.target.value : cell))
                        : r
                    );
                    onUpdate({ rows: nextRows });
                  }}
                />
              ))}
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onUpdate({
              rows: [...slide.rows, slide.headers.map(() => '')],
            })
          }
          className="cursor-pointer w-full flex items-center justify-center gap-1 py-2 rounded-xl text-[12px] font-extrabold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-dashed border-sky-300"
        >
          <Plus className="w-4 h-4" />
          صف جديد
        </button>
      </div>
    </div>
  );
}

/* ==================== 7. NOTES / CLOSING ==================== */
function NotesEditor({
  slide,
  onUpdate,
}: {
  slide: NotesSlideData;
  onUpdate: (patch: Partial<NotesSlideData>) => void;
}) {
  return (
    <div className="space-y-3.5">
      <div className="flex gap-1.5 bg-sky-50 p-1 rounded-xl border border-sky-200">
        {(
          [
            ['notes', 'ملاحظات'],
            ['closing', 'ختام'],
          ] as const
        ).map(([val, lbl]) => (
          <button
            key={val}
            type="button"
            onClick={() => onUpdate({ variant: val })}
            className={`cursor-pointer flex-1 py-1.5 rounded-lg text-[12px] font-black transition-all ${
              slide.variant === val
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-sky-800 hover:bg-white/60'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div>
        <label className={labelCls}>العنوان</label>
        <input
          className={inputCls}
          value={slide.title}
          placeholder={slide.variant === 'closing' ? 'شكراً لجهودكم' : 'ملاحظات'}
          onChange={(e) => onUpdate({ title: e.target.value })}
        />
      </div>
      <div>
        <label className={labelCls}>النص</label>
        <textarea
          rows={3}
          className={inputCls + ' resize-none'}
          value={slide.body}
          placeholder="اكتب هنا..."
          onChange={(e) => onUpdate({ body: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <span className={labelCls + ' mb-0'}>نقاط</span>
        {slide.bullets.map((b, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <input
              className={inputCls + ' py-1.5 text-[12px]'}
              value={b}
              placeholder="اكتب هنا..."
              onChange={(e) => {
                const next = [...slide.bullets];
                next[idx] = e.target.value;
                onUpdate({ bullets: next });
              }}
            />
            <button
              type="button"
              onClick={() =>
                onUpdate({ bullets: slide.bullets.filter((_, i) => i !== idx) })
              }
              className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onUpdate({ bullets: [...slide.bullets, ''] })}
          className="cursor-pointer w-full py-1.5 rounded-xl text-[12px] font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-dashed border-sky-300"
        >
          + نقطة
        </button>
      </div>

      <div>
        <label className={labelCls}>التوقيع</label>
        <input
          className={inputCls}
          value={slide.closingSignature}
          placeholder="اختياري"
          onChange={(e) => onUpdate({ closingSignature: e.target.value })}
        />
      </div>
    </div>
  );
}
