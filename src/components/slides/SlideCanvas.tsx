import type { ReactNode } from 'react';
import {
  DEVELOPER_CREDIT_LABEL,
  DEVELOPER_PHONE,
  type BaseSlide,
  type ThemeConfig,
} from '../../types/report';
import { DEFAULT_LOGO_SRC, getBackgroundById, toArabicDigits } from '../../data/presets';

interface SlideCanvasProps {
  slide: BaseSlide;
  theme: ThemeConfig;
  slideIndex: number;
  totalSlides: number;
  municipality?: string;
  department?: string;
  logoSrc?: string;
  showChrome?: boolean;
  children: ReactNode;
}

export function SlideCanvas({
  slide,
  theme,
  slideIndex,
  totalSlides,
  municipality,
  department,
  logoSrc,
  showChrome = true,
  children,
}: SlideCanvasProps) {
  const bgPreset = getBackgroundById(slide.backgroundId);
  const customBg = slide.customBackground;
  const hasImageBg = Boolean(customBg || bgPreset.kind === 'image');
  const bgUrl = customBg || bgPreset.src;
  const overlayAlpha = Math.max(0, Math.min(0.85, slide.overlayOpacity ?? bgPreset.defaultOverlay));
  const finalLogo = logoSrc || DEFAULT_LOGO_SRC;

  return (
    <div
      className={`slide-root relative w-[1280px] h-[720px] overflow-hidden ${
        hasImageBg ? '' : 'bg-sky-50'
      }`}
      style={{
        background: !hasImageBg ? bgPreset.css : 'transparent',
      }}
    >
      {/* Background Photo */}
      {hasImageBg && bgUrl && (
        <img
          src={bgUrl}
          alt=""
          crossOrigin="anonymous"
          data-export-bg="true"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}

      {/* Bright sky-blue atmospheric overlay for guaranteed readability */}
      {hasImageBg && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(135deg, rgba(240,249,255,${Math.min(0.92, overlayAlpha + 0.12)}) 0%, rgba(224,242,254,${overlayAlpha}) 50%, rgba(186,230,253,${Math.min(0.9, overlayAlpha + 0.08)}) 100%)`,
          }}
        />
      )}

      {/* Soft decorative geometric accent bubbles */}
      <div
        className="absolute -top-24 -left-24 w-72 h-72 rounded-full pointer-events-none opacity-25"
        style={{ background: theme.secondary, filter: 'blur(36px)' }}
      />
      <div
        className="absolute -bottom-20 -right-16 w-80 h-80 rounded-full pointer-events-none opacity-20"
        style={{ background: theme.primary, filter: 'blur(42px)' }}
      />

      {/* Top thin color accent strip */}
      <div
        className="absolute top-0 left-0 right-0 h-[7px] z-20"
        style={{ background: theme.headerGradient }}
      />

      {/* Inner-slide subtle corporate chrome header */}
      {showChrome && (
        <div className="absolute top-[18px] left-8 right-8 flex items-center justify-between z-20 pointer-events-none">
          <div className="flex items-center gap-2.5 bg-white/88 backdrop-blur-md border border-sky-200/80 rounded-full pl-4 pr-2 py-1.5 shadow-sm">
            <img
              src={finalLogo}
              alt="أمانة بغداد"
              data-export-photo="true"
              data-export-fit="contain"
              data-export-radius="999"
              className="w-8 h-8 rounded-full object-contain bg-white p-0.5 shadow-xs"
            />
            <span className="text-[13px] font-extrabold" style={{ color: theme.primaryDark }}>
              أمانة بغداد
            </span>
            {municipality && (
              <>
                <span className="w-1 h-1 rounded-full bg-sky-300" />
                <span className="text-[12px] font-semibold text-slate-600">{municipality}</span>
              </>
            )}
            {department && (
              <>
                <span className="w-1 h-1 rounded-full bg-sky-300" />
                <span className="text-[12px] font-bold" style={{ color: theme.primary }}>
                  {department}
                </span>
              </>
            )}
          </div>

          <div
            className="px-4 py-1 rounded-full text-[13px] font-bold shadow-sm border border-white/70 text-white"
            style={{ background: theme.badgeGradient }}
          >
            {toArabicDigits(slideIndex + 1)} / {toArabicDigits(totalSlides)}
          </div>
        </div>
      )}

      {/* Main Slide Content */}
      <div className="relative z-10 w-full h-full">{children}</div>

      {/* Subtle corporate footer credit bar (Arabic RTL with LTR phone number) */}
      <div className="absolute bottom-0 left-0 right-0 z-20 h-[34px] px-7 flex items-center justify-between bg-white/85 backdrop-blur-md border-t border-sky-200/70">
        <div className="flex items-center gap-2 text-[11px] font-bold" style={{ color: theme.primaryDark }}>
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ background: theme.primary }}
          />
          <span>
            أمانة بغداد {department ? `• ${department}` : ''}
          </span>
        </div>

        <span
          dir="rtl"
          className="text-[11px] font-bold text-slate-600 select-none flex items-center gap-1"
        >
          <span>{DEVELOPER_CREDIT_LABEL}</span>
          <span dir="ltr" className="inline-block font-extrabold">
            {DEVELOPER_PHONE}
          </span>
        </span>
      </div>
    </div>
  );
}
