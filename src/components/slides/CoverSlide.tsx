import { CalendarDays, Sparkles } from 'lucide-react';
import type { CoverSlideData, ThemeConfig } from '../../types/report';
import { DEFAULT_LOGO_SRC } from '../../data/presets';

interface CoverSlideProps {
  slide: CoverSlideData;
  theme: ThemeConfig;
  logoSrc?: string;
}

export function CoverSlide({ slide, theme, logoSrc }: CoverSlideProps) {
  const finalLogo = logoSrc || DEFAULT_LOGO_SRC;

  return (
    <div className="relative w-full h-full flex flex-col justify-between px-12 pt-10 pb-14">
      {/* Subtle bright decorative wave across mid-section */}
      <div
        className="absolute left-0 right-0 top-[258px] h-[196px] border-y-2 border-white/80 backdrop-blur-[6px] pointer-events-none shadow-[0_14px_45px_rgba(2,132,199,0.12)]"
        style={{ background: theme.coverWave }}
      />

      {/* Top directive banner (top-right, inspired by Image 1) */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-3 bg-white/88 backdrop-blur-md border-2 border-white shadow-[0_8px_24px_rgba(2,132,199,0.14)] rounded-2xl px-6 py-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
            style={{ background: theme.headerGradient }}
          >
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="text-right">
            <div className="text-[11px] font-bold text-sky-600">توجيه إداري</div>
            <div
              className="text-[20px] font-extrabold leading-tight"
              style={{ color: theme.primaryDark }}
            >
              {slide.directive || 'حسب توجيهات السيد الوكيل البلدي'}
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-md border border-white rounded-full px-5 py-2 text-[14px] font-bold text-sky-700 shadow-sm">
          جمهورية العراق • بغداد
        </div>
      </div>

      {/* Main 3-column centerpiece matching Image 1's iconic composition, modernized! */}
      <div className="relative z-10 grid grid-cols-[1fr_410px_1fr] items-center gap-8 my-auto pt-2">
        {/* RIGHT (first in RTL): Report Title */}
        <div className="flex flex-col items-center justify-center text-center bg-white/84 backdrop-blur-md border-2 border-white rounded-3xl px-7 py-9 shadow-[0_16px_42px_rgba(2,132,199,0.16)]">
          <span
            className="inline-flex items-center gap-1.5 text-[13px] font-bold px-4 py-1 rounded-full mb-3"
            style={{ background: theme.pillBg, color: theme.pillText }}
          >
            <span className="w-2 h-2 rounded-full" style={{ background: theme.accent }} />
            نشرة رسمية مصوّرة
          </span>
          <h1
            className="text-[54px] font-black leading-[1.12] tracking-tight"
            style={{ color: theme.primaryDark }}
          >
            {slide.reportTitle || 'التقرير اليومي'}
          </h1>
          {slide.subtitle && (
            <p className="mt-3 text-[16px] font-semibold text-slate-600 leading-relaxed max-w-[300px]">
              {slide.subtitle}
            </p>
          )}
        </div>

        {/* CENTER: Elevated Amanat Baghdad Crest Pillar */}
        <div className="relative flex flex-col items-center">
          {/* Outer glowing halo */}
          <div
            className="w-full rounded-[44px] p-1.5 shadow-[0_24px_60px_rgba(3,105,161,0.28)]"
            style={{ background: theme.headerGradient }}
          >
            <div
              className="rounded-[39px] px-7 pt-7 pb-8 flex flex-col items-center text-center relative overflow-hidden"
              style={{ background: theme.crestBg }}
            >
              {/* Soft inner top ring */}
              <div
                className="w-[178px] h-[178px] rounded-full bg-white p-2.5 shadow-[0_12px_32px_rgba(2,132,199,0.22)] border-4 border-sky-100 flex items-center justify-center mb-5"
              >
                {slide.showLogo ? (
                  <img
                    src={finalLogo}
                    alt="شعار أمانة بغداد"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div
                    className="w-full h-full rounded-full flex items-center justify-center text-white text-[26px] font-black"
                    style={{ background: theme.headerGradient }}
                  >
                    أمانة بغداد
                  </div>
                )}
              </div>

              <div
                className="text-[28px] font-black leading-snug"
                style={{ color: theme.primaryDark }}
              >
                {slide.municipality || 'بلدية مركز الرصافة'}
              </div>

              {/* Cute decorative dots matching Image 1 */}
              <div className="flex items-center gap-2 my-3.5">
                {[0, 1, 2, 3, 4].map((d) => (
                  <span
                    key={d}
                    className="rounded-full"
                    style={{
                      width: d === 2 ? 12 : 8,
                      height: d === 2 ? 12 : 8,
                      background: d === 2 ? theme.accent : theme.secondary,
                      opacity: d === 0 || d === 4 ? 0.55 : 0.95,
                    }}
                  />
                ))}
              </div>

              <div
                className="w-full rounded-2xl px-5 py-3 text-white shadow-md"
                style={{ background: theme.badgeGradient }}
              >
                <div className="text-[32px] font-black leading-tight">
                  {slide.department || 'القسم الزراعي'}
                </div>
              </div>

              {/* Year pill */}
              <div
                className="mt-4 inline-flex items-center justify-center px-7 py-1 rounded-full bg-white border-2 text-[28px] font-black shadow-sm"
                style={{ borderColor: theme.borderLight, color: theme.primary }}
              >
                {slide.year || '2026'}
              </div>
            </div>
          </div>
        </div>

        {/* LEFT (last in RTL): Day & Date */}
        <div className="flex flex-col items-center justify-center text-center bg-white/84 backdrop-blur-md border-2 border-white rounded-3xl px-7 py-9 shadow-[0_16px_42px_rgba(2,132,199,0.16)]">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md mb-4"
            style={{ background: theme.headerGradient }}
          >
            <CalendarDays className="w-7 h-7" />
          </div>
          <div
            className="text-[48px] font-black leading-tight"
            style={{ color: theme.primaryDark }}
          >
            {slide.dayName || 'الخميس'}
          </div>
          <div
            className="mt-2 px-7 py-1.5 rounded-2xl text-[46px] font-black leading-none tracking-tight border-2 bg-sky-50/90"
            style={{ borderColor: theme.borderLight, color: '#e11d48' }}
            dir="ltr"
          >
            {slide.dateShort || '3/12'}
          </div>
          <div className="mt-3 text-[13px] font-bold text-slate-500">
            تاريخ إصدار التقرير
          </div>
        </div>
      </div>

      {/* Bottom breathing spacer (footer strip sits on SlideCanvas) */}
      <div className="h-2" />
    </div>
  );
}
