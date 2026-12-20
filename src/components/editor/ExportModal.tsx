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
    badge?: string;
    desc: string;
    icon: typeof FileDown;
    gradient: string;
  }[] = [
    {
      action: 'pdf',
      title: 'ملف PDF جاهز للطباعة والمشاركة',
      badge: 'الأكثر استخداماً',
      desc: 'جودة عالية جداً وألوان مطابقة تماماً للمعاينة ومناسب لواتساب والإيميل والطباعة.',
      icon: FileDown,
      gradient: 'from-rose-500 to-orange-500',
    },
    {
      action: 'pptx-visual',
      title: 'عرض PowerPoint مطابق تماماً (PPTX)',
      badge: 'مضمون الشكل',
      desc: 'يفتح على أي جهاز ويندوز بنفس الخطوط والتصميم ١٠٠٪ بدون أي تغيّر في التنسيق.',
      icon: Presentation,
      gradient: 'from-sky-600 to-blue-600',
    },
    {
      action: 'pptx-editable',
      title: 'عرض PowerPoint قابل لتعديل النصوص',
      desc: 'شرائح بنصوص عربية وجداول وصور منفصلة يمكن تعديلها مباشرة داخل PowerPoint.',
      icon: FileSliders,
      gradient: 'from-indigo-600 to-sky-600',
    },
    {
      action: 'zip-images',
      title: 'جميع الصفحات كصور عالية الدقة (ZIP)',
      desc: 'يحفظ كل شريحة كصورة PNG مستقلة داخل ملف مضغوط لإرسالها بسهولة.',
      icon: FileArchive,
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      action: 'print',
      title: 'طباعة مباشرة',
      desc: 'يفتح نافذة الطباعة من المتصفح بقياس عرضي مرتب لكل صفحة.',
      icon: Printer,
      gradient: 'from-slate-600 to-sky-700',
    },
  ];

  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-sky-950/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-sky-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-l from-sky-600 to-blue-600 text-white flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black">تصدير التقرير</h3>
            <p className="text-xs text-sky-100 mt-0.5">
              اختر الصيغة المطلوبة بضغطة واحدة — يتم التجهيز داخل جهازك مباشرة
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="cursor-pointer w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors disabled:opacity-40"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3 max-h-[75vh] overflow-y-auto">
          {busy && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[13px] font-black text-sky-900">
                <span>{statusText || 'جارٍ تجهيز الملف...'}</span>
                <span>{pct}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-sky-200/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-sky-600 to-emerald-500 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="text-[11px] font-bold text-slate-500">
                يرجى عدم إغلاق الصفحة حتى يكتمل التحميل تلقائياً.
              </div>
            </div>
          )}

          {errorText && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-[13px] font-bold text-rose-700">
              {errorText}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            {options.map(({ action, title, badge, desc, icon: Icon, gradient }) => (
              <button
                key={action}
                type="button"
                disabled={busy}
                onClick={() => onRunExport(action)}
                className="cursor-pointer w-full text-right flex items-center gap-4 p-4 rounded-2xl bg-sky-50/55 hover:bg-sky-50 border-2 border-sky-100 hover:border-sky-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs hover:shadow-md"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-sm shrink-0`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[14px] font-black text-slate-800">{title}</span>
                    {badge && (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        {badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] font-medium text-slate-500 mt-0.5 leading-snug">
                    {desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
