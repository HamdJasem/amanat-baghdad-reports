import { useRef } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Images,
  Plus,
  Trash2,
} from 'lucide-react';
import type { ReportDocument } from '../../types/report';
import { SLIDE_TYPE_META, toArabicDigits } from '../../data/presets';
import { ScaledSlidePreview } from '../slides/ScaledSlidePreview';
import { SlideRenderer } from '../slides/SlideRenderer';

interface SlideFilmstripProps {
  report: ReportDocument;
  activeSlideId: string;
  onSelectSlide: (id: string) => void;
  onMoveSlide: (id: string, dir: -1 | 1) => void;
  onDuplicateSlide: (id: string) => void;
  onDeleteSlide: (id: string) => void;
  onOpenAddModal: () => void;
  onBulkUploadImages: (files: FileList) => void;
  bulkBusy: boolean;
}

export function SlideFilmstrip({
  report,
  activeSlideId,
  onSelectSlide,
  onMoveSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onOpenAddModal,
  onBulkUploadImages,
  bulkBusy,
}: SlideFilmstripProps) {
  const bulkInputRef = useRef<HTMLInputElement>(null);

  return (
    <aside className="h-full flex flex-col bg-white/90 backdrop-blur-md border-l border-sky-200/80 shadow-xs overflow-hidden">
      {/* Header + Add CTA */}
      <div className="p-3 border-b border-sky-100 space-y-2 shrink-0">
        <div className="flex items-center justify-between px-1">
          <span className="text-[13px] font-black text-sky-900">
            صفحات التقرير ({toArabicDigits(report.slides.length)})
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="cursor-pointer w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-[13px] font-black text-white bg-gradient-to-l from-sky-600 to-cyan-500 hover:from-sky-500 hover:to-cyan-400 shadow-sm active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>إضافة صفحة جديدة</span>
        </button>

        <button
          type="button"
          disabled={bulkBusy}
          onClick={() => bulkInputRef.current?.click()}
          className="cursor-pointer w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-[12px] font-extrabold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors disabled:opacity-60"
          title="اختر مجموعة صور وسيقوم البرنامج بإنشاء صفحات مرتبة تلقائياً"
        >
          <Images className="w-4 h-4 text-sky-600 shrink-0" />
          <span>{bulkBusy ? 'جارٍ ترتيب الصور...' : 'رفع صور متعددة تلقائياً'}</span>
        </button>
        <input
          ref={bulkInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onBulkUploadImages(e.target.files);
            }
            e.target.value = '';
          }}
        />
      </div>

      {/* Thumbnails list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {report.slides.map((slide, idx) => {
          const active = slide.id === activeSlideId;
          const meta = SLIDE_TYPE_META[slide.type];
          return (
            <div
              key={slide.id}
              onClick={() => onSelectSlide(slide.id)}
              className={`group cursor-pointer rounded-2xl p-2 border-2 transition-all ${
                active
                  ? 'bg-sky-50 border-sky-500 shadow-[0_6px_20px_rgba(2,132,199,0.2)]'
                  : 'bg-white border-sky-100 hover:border-sky-300'
              }`}
            >
              <div className="rounded-xl overflow-hidden border border-sky-200/80 shadow-xs bg-sky-50">
                <ScaledSlidePreview>
                  <SlideRenderer report={report} slide={slide} slideIndex={idx} />
                </ScaledSlidePreview>
              </div>

              <div className="mt-2 flex items-center justify-between gap-1 px-0.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-md text-[11px] font-black flex items-center justify-center shrink-0 ${
                      active ? 'bg-sky-600 text-white' : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-[12px] font-bold text-slate-700 truncate">
                    {meta.shortAr}
                  </span>
                </div>

                <div
                  className="flex items-center gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onMoveSlide(slide.id, -1)}
                    className="cursor-pointer p-1 rounded-md hover:bg-sky-100 text-slate-500 hover:text-sky-700 disabled:opacity-25"
                    title="تحريك للأعلى"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === report.slides.length - 1}
                    onClick={() => onMoveSlide(slide.id, 1)}
                    className="cursor-pointer p-1 rounded-md hover:bg-sky-100 text-slate-500 hover:text-sky-700 disabled:opacity-25"
                    title="تحريك للأسفل"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateSlide(slide.id)}
                    className="cursor-pointer p-1 rounded-md hover:bg-sky-100 text-slate-500 hover:text-sky-700"
                    title="نسخ الشريحة"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={report.slides.length <= 1}
                    onClick={() => onDeleteSlide(slide.id)}
                    className="cursor-pointer p-1 rounded-md hover:bg-rose-50 text-slate-500 hover:text-rose-600 disabled:opacity-25"
                    title="حذف الشريحة"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
