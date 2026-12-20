import { CheckCircle2, HeartHandshake, Sparkles } from 'lucide-react';
import type { NotesSlideData, ThemeConfig } from '../../types/report';
import { DEFAULT_LOGO_SRC } from '../../data/presets';

interface NotesSlideProps {
  slide: NotesSlideData;
  theme: ThemeConfig;
  logoSrc?: string;
}

export function NotesSlide({ slide, theme, logoSrc }: NotesSlideProps) {
  const finalLogo = logoSrc || DEFAULT_LOGO_SRC;
  const isClosing = slide.variant === 'closing';

  return (
    <div className="w-full h-full flex items-center justify-center px-14 pt-[66px] pb-[48px]">
      <div className="w-full max-w-[1040px] bg-white/93 backdrop-blur-md rounded-[36px] border-2 border-white shadow-[0_24px_60px_rgba(3,105,161,0.22)] p-10 relative overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-2.5"
          style={{ background: theme.headerGradient }}
        />

        {isClosing ? (
          <div className="flex flex-col items-center text-center">
            <div className="w-28 h-28 rounded-full bg-white p-2 border-4 border-sky-100 shadow-lg mb-5">
              <img
                src={finalLogo}
                alt="أمانة بغداد"
                className="w-full h-full object-contain"
              />
            </div>

            <span
              className="inline-flex items-center gap-1.5 rounded-full px-5 py-1 text-[14px] font-bold mb-3"
              style={{ background: theme.pillBg, color: theme.pillText }}
            >
              <HeartHandshake className="w-4 h-4" />
              {slide.badge || 'خاتمة التقرير'}
            </span>

            <h2
              className="text-[44px] font-black leading-tight mb-3"
              style={{ color: theme.primaryDark }}
            >
              {slide.title || 'شكراً لجهودكم المبذولة'}
            </h2>

            {slide.body && (
              <p className="text-[20px] font-semibold text-slate-600 max-w-2xl leading-relaxed mb-6">
                {slide.body}
              </p>
            )}

            {slide.bullets.filter(Boolean).length > 0 && (
              <div className="w-full max-w-3xl bg-sky-50/85 border border-sky-200/80 rounded-2xl p-5 text-right space-y-2.5 mb-6">
                {slide.bullets.filter(Boolean).map((bullet, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-[17px] font-bold text-slate-700">
                    <CheckCircle2
                      className="w-5 h-5 mt-1 shrink-0"
                      style={{ color: theme.accent }}
                    />
                    <span>{bullet}</span>
                  </div>
                ))}
              </div>
            )}

            {slide.closingSignature && (
              <div
                className="rounded-full px-7 py-2 text-white text-[17px] font-black shadow-md"
                style={{ background: theme.badgeGradient }}
              >
                {slide.closingSignature}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-[13px] font-bold mb-2"
                  style={{ background: theme.pillBg, color: theme.pillText }}
                >
                  <Sparkles className="w-4 h-4" />
                  {slide.badge || 'ملاحظات وتوصيات'}
                </span>
                <h2
                  className="text-[36px] font-black leading-tight"
                  style={{ color: theme.primaryDark }}
                >
                  {slide.title || 'ملاحظات وتوجيهات العمل'}
                </h2>
              </div>
              <img
                src={finalLogo}
                alt="أمانة بغداد"
                className="w-20 h-20 object-contain opacity-90 shrink-0"
              />
            </div>

            {slide.body && (
              <p className="text-[20px] font-semibold text-slate-700 leading-relaxed bg-sky-50/80 border border-sky-200/70 rounded-2xl p-5 mb-5">
                {slide.body}
              </p>
            )}

            {slide.bullets.filter(Boolean).length > 0 && (
              <div className="space-y-3">
                {slide.bullets.filter(Boolean).map((bullet, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3.5 bg-white border border-sky-200/80 rounded-2xl px-5 py-3.5 shadow-xs"
                  >
                    <div
                      className="w-8 h-8 rounded-xl text-white font-black flex items-center justify-center shrink-0"
                      style={{ background: theme.primary }}
                    >
                      {idx + 1}
                    </div>
                    <span className="text-[19px] font-bold text-slate-800 leading-snug pt-0.5">
                      {bullet}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {slide.closingSignature && (
              <div className="mt-6 text-left text-[15px] font-extrabold" style={{ color: theme.primaryDark }}>
                {slide.closingSignature}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
