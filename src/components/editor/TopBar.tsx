import { useRef, useState } from 'react';
import {
  Download,
  FilePlus2,
  FolderOpen,
  MoreHorizontal,
  Palette,
  Play,
  Save,
} from 'lucide-react';
import type { ReportDocument, ThemeId } from '../../types/report';
import { DEFAULT_LOGO_SRC, THEME_LIST } from '../../data/presets';

interface TopBarProps {
  report: ReportDocument;
  onRename: (name: string) => void;
  onSelectTheme: (themeId: ThemeId) => void;
  onNewReport: () => void;
  onSaveJson: () => void;
  onOpenJson: (file: File) => void;
  onOpenPreview: () => void;
  onOpenExport: () => void;
}

export function TopBar({
  report,
  onRename,
  onSelectTheme,
  onNewReport,
  onSaveJson,
  onOpenJson,
  onOpenPreview,
  onOpenExport,
}: TopBarProps) {
  const [themeOpen, setThemeOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <header className="relative z-40 bg-white/95 backdrop-blur-md border-b border-sky-200/90 shadow-[0_2px_14px_rgba(2,132,199,0.08)] px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 shrink-0">
      {/* Brand + editable name */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 p-1 shadow-xs shrink-0 flex items-center justify-center">
          <img
            src={report.customLogo || DEFAULT_LOGO_SRC}
            alt="أمانة بغداد"
            className="w-full h-full object-contain"
          />
        </div>
        <input
          type="text"
          value={report.name}
          onChange={(e) => onRename(e.target.value)}
          aria-label="اسم التقرير"
          placeholder="اسم التقرير"
          className="w-[155px] sm:w-[240px] lg:w-[300px] text-[14px] font-extrabold text-slate-800 bg-transparent border border-transparent hover:border-sky-200 focus:border-sky-400 focus:bg-sky-50/70 rounded-lg px-2 py-1 outline-none transition-colors truncate"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Theme picker */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setThemeOpen((v) => !v);
              setMenuOpen(false);
            }}
            className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-[12px] sm:text-[13px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 transition-colors"
            title="الألوان"
          >
            <Palette className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">الألوان</span>
          </button>

          {themeOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setThemeOpen(false)} />
              <div className="absolute left-0 mt-2 w-56 bg-white rounded-2xl border border-sky-200 shadow-xl p-2 z-50 space-y-1">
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
                      className={`cursor-pointer w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 border transition-all ${
                        active
                          ? 'bg-sky-50 border-sky-400'
                          : 'bg-white border-transparent hover:bg-sky-50/60'
                      }`}
                    >
                      <span className="text-[13px] font-extrabold text-slate-800">
                        {t.nameAr}
                      </span>
                      <div className="flex items-center -space-x-1 space-x-reverse shrink-0">
                        {t.swatch.map((color, i) => (
                          <span
                            key={i}
                            className="w-4 h-4 rounded-full border-2 border-white shadow-xs"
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

        {/* Preview slideshow */}
        <button
          type="button"
          onClick={onOpenPreview}
          className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-[12px] sm:text-[13px] font-extrabold bg-white hover:bg-sky-50 text-sky-800 border border-sky-300 transition-colors"
          title="معاينة"
        >
          <Play className="w-4 h-4 fill-sky-600 text-sky-600 shrink-0" />
          <span className="hidden sm:inline">معاينة</span>
        </button>

        {/* Export CTA */}
        <button
          type="button"
          onClick={onOpenExport}
          className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-xl text-[12px] sm:text-[13px] font-black text-white bg-gradient-to-l from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 shadow-[0_4px_14px_rgba(2,132,199,0.3)] active:scale-[0.98] transition-all"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>تصدير</span>
        </button>

        {/* Overflow Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setMenuOpen((v) => !v);
              setThemeOpen(false);
            }}
            className="cursor-pointer p-2 rounded-xl bg-white hover:bg-sky-50 text-slate-600 border border-slate-200 transition-colors"
            title="المزيد"
            aria-label="المزيد"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute left-0 mt-2 w-44 bg-white rounded-2xl border border-sky-200 shadow-xl p-1.5 z-50 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNewReport();
                  }}
                  className="cursor-pointer w-full flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-bold text-slate-700 hover:bg-sky-50"
                >
                  <FilePlus2 className="w-4 h-4 text-sky-600" />
                  <span>تقرير جديد</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onSaveJson();
                  }}
                  className="cursor-pointer w-full flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-bold text-slate-700 hover:bg-sky-50"
                >
                  <Save className="w-4 h-4 text-sky-600" />
                  <span>حفظ ملف</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    fileRef.current?.click();
                  }}
                  className="cursor-pointer w-full flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-bold text-slate-700 hover:bg-sky-50"
                >
                  <FolderOpen className="w-4 h-4 text-sky-600" />
                  <span>فتح ملف</span>
                </button>
              </div>
            </>
          )}
        </div>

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
      </div>
    </header>
  );
}
