import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ReportDocument } from '../../types/report';
import { ScaledSlidePreview } from '../slides/ScaledSlidePreview';
import { SlideRenderer } from '../slides/SlideRenderer';

interface PresentationModalProps {
  open: boolean;
  report: ReportDocument;
  index: number;
  onIndexChange: (next: number) => void;
  onClose: () => void;
}

export function PresentationModal({
  open,
  report,
  index,
  onIndexChange,
  onClose,
}: PresentationModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onIndexChange(Math.min(report.slides.length - 1, index + 1));
      }
      if (e.key === 'ArrowRight') {
        onIndexChange(Math.max(0, index - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index, report.slides.length, onIndexChange, onClose]);

  if (!open) return null;
  const slide = report.slides[index] ?? report.slides[0];

  return (
    <div className="modal-overlay fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8">
      <button
        type="button"
        onClick={onClose}
        className="cursor-pointer fixed top-4 left-4 w-11 h-11 rounded-2xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
        title="إغلاق العرض (Esc)"
      >
        <X className="w-6 h-6" />
      </button>

      <div className="w-full max-w-[1160px] rounded-2xl overflow-hidden shadow-2xl border border-white/15">
        <ScaledSlidePreview>
          <SlideRenderer report={report} slide={slide} slideIndex={index} />
        </ScaledSlidePreview>
      </div>

      <div className="mt-5 flex items-center gap-4 bg-white/12 border border-white/20 backdrop-blur-md rounded-2xl px-4 py-2 text-white">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onIndexChange(Math.max(0, index - 1))}
          className="cursor-pointer p-2 rounded-xl hover:bg-white/20 disabled:opacity-30 transition-colors"
          title="السابقة"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <span className="text-sm font-black px-2">
          {index + 1} / {report.slides.length}
        </span>
        <button
          type="button"
          disabled={index >= report.slides.length - 1}
          onClick={() => onIndexChange(Math.min(report.slides.length - 1, index + 1))}
          className="cursor-pointer p-2 rounded-xl hover:bg-white/20 disabled:opacity-30 transition-colors"
          title="التالية"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
