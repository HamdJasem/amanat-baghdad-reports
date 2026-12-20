import {
  ArrowLeftRight,
  BarChart3,
  FileText,
  LayoutGrid,
  ListOrdered,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import type { SlideType } from '../../types/report';
import { SLIDE_TYPE_META } from '../../data/presets';

interface AddSlideModalProps {
  open: boolean;
  onClose: () => void;
  onPickType: (type: SlideType) => void;
}

const SLIDE_CHOICES: { type: SlideType; icon: typeof FileText; accent: string }[] = [
  { type: 'photos', icon: LayoutGrid, accent: 'from-sky-500 to-cyan-500' },
  { type: 'summary', icon: ListOrdered, accent: 'from-blue-600 to-sky-500' },
  { type: 'before-after', icon: ArrowLeftRight, accent: 'from-emerald-500 to-teal-500' },
  { type: 'stats', icon: BarChart3, accent: 'from-indigo-500 to-blue-500' },
  { type: 'table', icon: Table2, accent: 'from-cyan-600 to-sky-500' },
  { type: 'notes', icon: FileText, accent: 'from-sky-600 to-emerald-500' },
  { type: 'cover', icon: Sparkles, accent: 'from-blue-700 to-cyan-500' },
];

export function AddSlideModal({ open, onClose, onPickType }: AddSlideModalProps) {
  if (!open) return null;

  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-sky-950/45 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-sky-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-l from-sky-600 to-blue-600 text-white flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black">اختر نوع الصفحة الجديدة</h3>
            <p className="text-xs text-sky-100 mt-0.5">
              انقر على أي تصميم لإضافته فوراً إلى تقريرك
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[75vh] overflow-y-auto">
          {SLIDE_CHOICES.map(({ type, icon: Icon, accent }) => {
            const meta = SLIDE_TYPE_META[type];
            return (
              <button
                key={type}
                type="button"
                onClick={() => {
                  onPickType(type);
                  onClose();
                }}
                className="cursor-pointer text-right flex items-start gap-3.5 p-4 rounded-2xl bg-sky-50/70 hover:bg-sky-50 border-2 border-sky-100 hover:border-sky-400 transition-all shadow-xs hover:shadow-md active:scale-[0.99]"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${accent} text-white flex items-center justify-center shadow-sm shrink-0`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-black text-sky-950">{meta.labelAr}</div>
                  <div className="text-[12px] font-medium text-slate-500 mt-0.5 leading-snug">
                    {meta.descAr}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
