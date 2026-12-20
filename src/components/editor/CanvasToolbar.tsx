import { useRef, useState } from 'react';
import {
  Image,
  ImageDown,
  Redo2,
  Undo2,
  Upload,
} from 'lucide-react';
import type { Slide } from '../../types/report';
import { BACKGROUNDS } from '../../data/presets';
import { processSimpleDataUrl } from '../../utils/imageProcessor';

interface CanvasToolbarProps {
  slide: Slide;
  slideIndex: number;
  totalSlides: number;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onUpdateSlide: (patch: Partial<Slide>) => void;
  onApplyBackgroundToAll: (backgroundId: string, customBackground?: string, overlayOpacity?: number) => void;
  onDownloadCurrentPng: () => void;
  downloadingPng: boolean;
}

export function CanvasToolbar({
  slide,
  slideIndex,
  totalSlides,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onUpdateSlide,
  onApplyBackgroundToAll,
  onDownloadCurrentPng,
  downloadingPng,
}: CanvasToolbarProps) {
  const [bgOpen, setBgOpen] = useState(false);
  const bgFileRef = useRef<HTMLInputElement>(null);

  const handleCustomBg = async (file: File) => {
    try {
      const dataUrl = await processSimpleDataUrl(file, 1600);
      onUpdateSlide({ customBackground: dataUrl, overlayOpacity: 0.28 });
    } catch {
      // Ignore invalid image
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2 bg-white/85 backdrop-blur-md border-b border-sky-200/70 shrink-0">
      {/* Right: Undo/Redo + slide position */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={!canUndo}
          onClick={onUndo}
          className="cursor-pointer p-2 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200/80 disabled:opacity-35 transition-colors"
          title="تراجع"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          disabled={!canRedo}
          onClick={onRedo}
          className="cursor-pointer p-2 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200/80 disabled:opacity-35 transition-colors"
          title="إعادة"
        >
          <Redo2 className="w-4 h-4" />
        </button>
        <span className="text-[12px] font-bold text-slate-500 mr-1.5">
          شريحة {slideIndex + 1} من {totalSlides}
        </span>
      </div>

      {/* Left: Background picker + quick WhatsApp PNG */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setBgOpen((v) => !v)}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-extrabold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 transition-colors"
          >
            <Image className="w-4 h-4 text-sky-600" />
            <span>خلفية الشريحة</span>
          </button>

          {bgOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setBgOpen(false)} />
              <div className="absolute left-0 mt-2 w-[320px] sm:w-[360px] bg-white rounded-2xl border border-sky-200 shadow-2xl p-3.5 z-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-sky-900">
                    خلفيات بغداد والتدرجات الزرقاء
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyBackgroundToAll(
                        slide.backgroundId,
                        slide.customBackground,
                        slide.overlayOpacity
                      );
                      setBgOpen(false);
                    }}
                    className="cursor-pointer text-[11px] font-extrabold text-sky-700 hover:text-sky-900 bg-sky-50 hover:bg-sky-100 px-2.5 py-1 rounded-lg border border-sky-200"
                  >
                    تطبيق على الكل
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {BACKGROUNDS.map((bg) => {
                    const selected = !slide.customBackground && slide.backgroundId === bg.id;
                    return (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() =>
                          onUpdateSlide({
                            backgroundId: bg.id,
                            customBackground: undefined,
                            overlayOpacity: bg.defaultOverlay,
                          })
                        }
                        className={`cursor-pointer rounded-xl overflow-hidden border-2 text-right transition-all ${
                          selected
                            ? 'border-sky-500 shadow-md ring-2 ring-sky-200'
                            : 'border-slate-200 hover:border-sky-300'
                        }`}
                      >
                        <div
                          className="h-14 w-full bg-cover bg-center"
                          style={
                            bg.kind === 'image'
                              ? { backgroundImage: `url(${bg.src})` }
                              : { background: bg.css }
                          }
                        />
                        <div className="px-2 py-1 text-[11px] font-bold text-slate-700 truncate bg-white">
                          {bg.nameAr}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Overlay softness slider */}
                <div className="pt-1 border-t border-sky-100">
                  <label className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                    <span>درجة تفتيح الخلفية لوضوح النص</span>
                    <span>{Math.round((slide.overlayOpacity ?? 0.2) * 100)}%</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={0.8}
                    step={0.02}
                    value={slide.overlayOpacity ?? 0.2}
                    onChange={(e) =>
                      onUpdateSlide({ overlayOpacity: Number(e.target.value) })
                    }
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => bgFileRef.current?.click()}
                  className="cursor-pointer w-full flex items-center justify-center gap-2 py-2 rounded-xl text-[12px] font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-dashed border-sky-300"
                >
                  <Upload className="w-4 h-4" />
                  <span>رفع صورة خلفية من جهازك</span>
                </button>
                <input
                  ref={bgFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleCustomBg(f);
                    e.target.value = '';
                  }}
                />
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          disabled={downloadingPng}
          onClick={onDownloadCurrentPng}
          className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-extrabold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors disabled:opacity-60"
          title="تحميل هذه الشريحة كصورة عالية الدقة لإرسالها عبر واتساب"
        >
          <ImageDown className="w-4 h-4 text-emerald-600" />
          <span className="hidden sm:inline">
            {downloadingPng ? 'جارٍ التجهيز...' : 'تحميل كصورة'}
          </span>
        </button>
      </div>
    </div>
  );
}
