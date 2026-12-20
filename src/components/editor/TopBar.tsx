import { useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  FilePlus2,
  FolderOpen,
  Palette,
  Play,
  Save,
  Sparkles,
} from 'lucide-react';
import type { ReportDocument, ThemeId } from '../../types/report';
import { DEFAULT_LOGO_SRC, THEME_LIST } from '../../data/presets';

interface TopBarProps {
  report: ReportDocument;
  onRename: (name: string) => void;
  onSelectTheme: (themeId: ThemeId) => void;
  onApplyTemplate: (key: 'daily-agri' | 'quick-field' | 'weekly-full' | 'blank') => void;
  onSaveJson: () => void;
  onOpenJson: (file: File) => void;
  onOpenPreview: () => void;
  onOpenExport: () => void;
  saveStatus: 'saved' | 'saving';
}

export function TopBar({
  report,
  onRename,
  onSelectTheme,
  onApplyTemplate,
  onSaveJson,
  onOpenJson,
  onOpenPreview,
  onOpenExport,
  saveStatus,
}: TopBarProps) {
  const [tplOpen, setTplOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <header className="relative z-40 bg-white/95 backdrop-blur-md border-b border-sky-200/90 shadow-[0_2px_14px_rgba(2,132,199,0.08)] px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 shrink-0">
      {/* Brand + editable name */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 p-1 shadow-xs shrink-0 flex items-center justify-center">
          <img
            src={report.customLogo || DEFAULT_LOGO_SRC}
            alt="أمانة بغداد"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-black text-sky-700 hidden sm:inline">
              صانع تقارير أمانة بغداد
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hidden md:inline">
              {saveStatus === 'saving' ? 'جارٍ الحفظ...' : 'محفوظ تلقائياً'}
            </span>
          </div>
          <input
            type="text"
            value={report.name}
            onChange={(e) => onRename(e.target.value)}
            aria-label="اسم التقرير"
            className="w-[155px] sm:w-[230px] lg:w-[280px] text-[13px] sm:text-[14px] font-extrabold text-slate-800 bg-transparent border border-transparent hover:border-sky-200 focus:border-sky-400 focus:bg-sky-50/70 rounded-lg px-1.5 py-0.5 outline-none transition-colors truncate"
          />
        </div>
      </div>

      {/* Center / Left action buttons */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Templates dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setTplOpen((v) => !v);
              setThemeOpen(false);
            }}
            className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-[12px] sm:text-[13px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 transition-colors"
            title="قوالب تقارير جاهزة"
          >
            <FilePlus2 className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">قوالب جاهزة</span>
            <ChevronDown className="w-3.5 h-3.5 hidden md:inline" />
          </button>

          {tplOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setTplOpen(false)} />
              <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl border border-sky-200 shadow-xl p-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-black text-sky-700 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  اختر قالباً جاهزاً للبداية السريعة
                </div>
                {[
                  {
                    key: 'daily-agri' as const,
                    title: 'التقرير اليومي للقسم الزراعي',
                    desc: 'غلاف + ملخص مرقم وشتلات + صور + إحصائيات + ختام',
                  },
                  {
                    key: 'quick-field' as const,
                    title: 'تقرير ميداني سريع بالصور',
                    desc: 'غلاف + قبل وبعد + شريحتين للصور + ختام',
                  },
                  {
                    key: 'weekly-full' as const,
                    title: 'تقرير إنجازات أسبوعي شامل',
                    desc: 'غلاف + ملخص + مؤشرات + جدول + صور + ختام',
                  },
                  {
                    key: 'blank' as const,
                    title: 'تقرير جديد فارغ',
                    desc: 'ابدأ من صفحة الغلاف فقط وأضف ما تريد',
                  },
                ].map((tpl) => (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => {
                      setTplOpen(false);
                      onApplyTemplate(tpl.key);
                    }}
                    className="cursor-pointer w-full text-right rounded-xl px-3 py-2.5 hover:bg-sky-50 transition-colors"
                  >
                    <div className="text-[13px] font-extrabold text-slate-800">{tpl.title}</div>
                    <div className="text-[11px] font-medium text-slate-500 mt-0.5">{tpl.desc}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Theme picker */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setThemeOpen((v) => !v);
              setTplOpen(false);
            }}
            className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-[12px] sm:text-[13px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 transition-colors"
            title="تغيير ألوان التقرير"
          >
            <Palette className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">الألوان</span>
          </button>

          {themeOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setThemeOpen(false)} />
              <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl border border-sky-200 shadow-xl p-2.5 z-50 space-y-1.5">
                <div className="px-2 py-1 text-[11px] font-black text-sky-700">
                  اختر طابع الألوان الأزرق المشرق
                </div>
                {THEME_LIST.map((t) => {
                  const active = t.id === report.themeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onSelectTheme(t.id);
                        setThemeOpen(false);
                      }}
                      className={`cursor-pointer w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 border transition-all ${
                        active
                          ? 'bg-sky-50 border-sky-400 shadow-xs'
                          : 'bg-white border-slate-100 hover:bg-sky-50/60'
                      }`}
                    >
                      <div className="text-right">
                        <div className="text-[13px] font-extrabold text-slate-800">{t.nameAr}</div>
                        <div className="text-[11px] text-slate-500">{t.descriptionAr}</div>
                      </div>
                      <div className="flex items-center -space-x-1 space-x-reverse shrink-0">
                        {t.swatch.map((color, i) => (
                          <span
                            key={i}
                            className="w-5 h-5 rounded-full border-2 border-white shadow-xs"
                            style={{ background: color }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Save / Open backup JSON */}
        <button
          type="button"
          onClick={onSaveJson}
          className="cursor-pointer hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[12px] font-bold bg-white hover:bg-sky-50 text-slate-700 border border-slate-200 transition-colors"
          title="حفظ نسخة احتياطية من المشروع"
        >
          <Save className="w-4 h-4 text-sky-600" />
          <span className="hidden xl:inline">حفظ ملف</span>
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="cursor-pointer hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[12px] font-bold bg-white hover:bg-sky-50 text-slate-700 border border-slate-200 transition-colors"
          title="فتح ملف تقرير محفوظ سابقاً"
        >
          <FolderOpen className="w-4 h-4 text-sky-600" />
          <span className="hidden xl:inline">فتح</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onOpenJson(file);
            e.target.value = '';
          }}
        />

        {/* Preview slideshow */}
        <button
          type="button"
          onClick={onOpenPreview}
          className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] sm:text-[13px] font-extrabold bg-white hover:bg-sky-50 text-sky-800 border border-sky-300 transition-colors"
          title="عرض الشرائح بملء الشاشة"
        >
          <Play className="w-4 h-4 fill-sky-600 text-sky-600 shrink-0" />
          <span className="hidden sm:inline">معاينة</span>
        </button>

        {/* Export CTA */}
        <button
          type="button"
          onClick={onOpenExport}
          className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-xl text-[12px] sm:text-[13px] font-black text-white bg-gradient-to-l from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 shadow-[0_4px_14px_rgba(2,132,199,0.34)] active:scale-[0.98] transition-all"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>تصدير التقرير</span>
        </button>
      </div>
    </header>
  );
}
