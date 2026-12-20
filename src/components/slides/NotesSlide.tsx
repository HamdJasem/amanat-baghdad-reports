import { CheckCircle2 } from 'lucide-react';
import type { NotesSlideData, ThemeConfig } from '../../types/report';
import { DEFAULT_LOGO_SRC } from '../../data/presets';

interface NotesSlideProps {
  slide: NotesSlideData;
  theme: ThemeConfig;
  logoSrc?: string;
  isExport?: boolean;
}

export function NotesSlide({
  slide,
  theme,
  logoSrc,
  isExport = false,
}: NotesSlideProps) {
  const finalLogo = logoSrc || DEFAULT_LOGO_SRC;
  const isClosing = slide.variant === 'closing';
  const title = slide.title.trim();
  const body = slide.body.trim();
  const bullets = slide.bullets.filter((b) => b.trim().length > 0);
  const sig = slide.closingSignature.trim();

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
                data-export-photo="true"
                data-export-fit="contain"
                data-export-radius="999"
                className="w-full h-full object-contain"
              />
            </div>

            {(title || !isExport) && (
              <h2
                className={`text-[44px] font-black leading-tight mb-3 ${
                  title ? '' : 'text-slate-300'
                }`}
                style={title ? { color: theme.primaryDark } : undefined}
              >
                {title || 'شكراً لجهودكم'}
              </h2>
            )}

            {body && (
              <p className="text-[20px] font-semibold text-slate-600 max-w-2xl leading-relaxed mb-6">
                {body}
              </p>
            )}

            {bullets.length > 0 && (
              <div className="w-full max-w-3xl bg-sky-50/85 border border-sky-200/80 rounded-2xl p-5 text-right space-y-2.5 mb-6">
                {bullets.map((bullet, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 text-[17px] font-bold text-slate-700"
                  >
                    <CheckCircle2
                      className="w-5 h-5 mt-1 shrink-0"
                      style={{ color: theme.accent }}
                    />
                    <span>{bullet}</span>
                  </div>
                ))}
              </div>
            )}

            {sig && (
              <div
                className="rounded-full px-7 py-2 text-white text-[17px] font-black shadow-md"
                style={{ background: theme.badgeGradient }}
              >
                {sig}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-5">
              {(title || !isExport) && (
                <h2
                  className={`text-[36px] font-black leading-tight ${
                    title ? '' : 'text-slate-300'
                  }`}
                  style={title ? { color: theme.primaryDark } : undefined}
                >
                  {title || 'عنوان الملاحظات'}
                </h2>
              )}
              <img
                src={finalLogo}
                alt="أمانة بغداد"
                data-export-photo="true"
                data-export-fit="contain"
                data-export-radius="999"
                className="w-20 h-20 object-contain opacity-90 shrink-0"
              />
            </div>

            {body ? (
              <p className="text-[20px] font-semibold text-slate-700 leading-relaxed bg-sky-50/80 border border-sky-200/70 rounded-2xl p-5 mb-5">
                {body}
              </p>
            ) : !isExport ? (
              <div className="text-[18px] font-semibold text-slate-300 bg-sky-50/45 border-2 border-dashed border-sky-200 rounded-2xl p-5 mb-5">
                اكتب النص هنا...
              </div>
            ) : null}

            {bullets.length > 0 && (
              <div className="space-y-3">
                {bullets.map((bullet, idx) => (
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

            {sig && (
              <div
                className="mt-6 text-left text-[15px] font-extrabold"
                style={{ color: theme.primaryDark }}
              >
                {sig}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
