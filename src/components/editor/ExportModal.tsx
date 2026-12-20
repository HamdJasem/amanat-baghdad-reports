import {
  FileArchive,
  FileDown,
  FileSliders,
  Presentation,
  Printer,
  X,
} from 'lucide-react';

export type ExportAction =
  | 'pdf'
  | 'pptx-visual'
  | 'pptx-editable'
  | 'zip-images'
  | 'print';

interface ExportModalProps {
  open: boolean;
  busy: boolean;
  progressCurrent: number;
  progressTotal: number;
  statusText: string;
  errorText: string | null;
  onClose: () => void;
  onRunExport: (action: ExportAction) => void;
}

export function ExportModal({
  open,
  busy,
  progressCurrent,
  progressTotal,
  statusText,
  errorText,
  onClose,
  onRunExport,
}: ExportModalProps) {
  if (!open) return null;

  const pct =
    progressTotal > 0 ? Math.min(100, Math.round((progressCurrent / progressTotal) * 100)) : 0;

  const options: {
    action: ExportAction;
    title: string;
    hint: string;
    icon: typeof FileDown;
    gradient: string;
  }[] = [
    {
      action: 'pdf',
      title: 'PDF',
      hint: 'للطباعة والمشاركة',
      icon: FileDown,
      gradient: 'from-rose-500 to-orange-500',
    },
    {
      action: 'pptx-visual',
      title: 'PowerPoint مطابق',
      hint: 'نفس الشكل تماماً',
      icon: Presentation,
      gradient: 'from-sky-600 to-blue-600',
    },
    {
      action: 'pptx-editable',
      title: 'PowerPoint قابل للتعديل',
      hint: 'نصوص وجداول منفصلة',
      icon: FileSliders,
      gradient: 'from-indigo-600 to-sky-600',
    },
    {
      action: 'zip-images',
      title: 'صور (ZIP)',
      hint: 'كل صفحة كصورة PNG',
      icon: FileArchive,
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      action: 'print',
      title: 'طباعة',
      hint: 'مباشرة من المتصفح',
      icon: Printer,
      gradient: 'from-slate-600 to-sky-700',
    },
  ];

  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-sky-950/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-sky-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-gradient-to-l from-sky-600 to-blue-600 text-white flex items-center justify-between">
          <h3 className="text-base font-black">تصدير التقرير</h3>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="cursor-pointer w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors disabled:opacity-40"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          {busy && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[12px] font-black text-sky-900">
                <span>{statusText || 'جارٍ التجهيز...'}</span>
                <span>{pct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-sky-200/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-sky-600 to-emerald-500 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}

          {errorText && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12px] font-bold text-rose-700">
              {errorText}
            </div>
          )}

          <div className="space-y-2">
            {options.map(({ action, title, hint, icon: Icon, gradient }) => (
              <button
                key={action}
                type="button"
                disabled={busy}
                onClick={() => onRunExport(action)}
                className="cursor-pointer w-full text-right flex items-center gap-3.5 p-3 rounded-2xl bg-sky-50/55 hover:bg-sky-50 border-2 border-sky-100 hover:border-sky-400 transition-all disabled:opacity-50"
              >
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-sm shrink-0`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-black text-slate-800">{title}</div>
                  <div className="text-[11px] font-bold text-slate-500">{hint}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
