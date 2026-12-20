import { ArrowLeft, ImagePlus, MapPin } from 'lucide-react';
import type { BeforeAfterSlideData, SlideImage, ThemeConfig } from '../../types/report';

interface BeforeAfterSlideProps {
  slide: BeforeAfterSlideData;
  theme: ThemeConfig;
  isExport?: boolean;
}

export function BeforeAfterSlide({
  slide,
  theme,
  isExport = false,
}: BeforeAfterSlideProps) {
  const title = slide.title.trim();
  const location = slide.location.trim();
  const note = slide.note.trim();
  const hasHeader = Boolean(title || location);

  return (
    <div className="w-full h-full flex flex-col px-9 pt-[68px] pb-[44px]">
      {hasHeader && (
        <div className="flex items-center justify-between gap-4 mb-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {title && (
              <>
                <div
                  className="w-2.5 h-10 rounded-full shrink-0"
                  style={{ background: theme.headerGradient }}
                />
                <h2
                  className="text-[30px] font-black leading-tight truncate"
                  style={{ color: theme.primaryDark }}
                >
                  {title}
                </h2>
              </>
            )}
          </div>

          {location && (
            <div className="flex items-center gap-1.5 bg-white/92 backdrop-blur-md border border-sky-200 rounded-full px-4 py-1.5 text-[14px] font-bold text-slate-700 shadow-sm shrink-0">
              <MapPin className="w-4 h-4 text-sky-600" />
              <span>{location}</span>
            </div>
          )}
        </div>
      )}

      <div className="flex-1 min-h-0 relative grid grid-cols-2 gap-6">
        <CompareBox
          image={slide.beforeImage}
          label={slide.beforeLabel.trim() || 'قبل'}
          badgeBg="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
          placeholder="صورة قبل"
          isExport={isExport}
        />

        <div
          data-export-overlay="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full bg-white shadow-[0_10px_28px_rgba(3,105,161,0.28)] border-4 border-sky-100 flex items-center justify-center"
        >
          <ArrowLeft className="w-7 h-7" style={{ color: theme.primary }} />
        </div>

        <CompareBox
          image={slide.afterImage}
          label={slide.afterLabel.trim() || 'بعد'}
          badgeBg="linear-gradient(135deg, #10b981 0%, #059669 100%)"
          placeholder="صورة بعد"
          isExport={isExport}
        />
      </div>

      {note && (
        <div className="mt-3.5 shrink-0 bg-white/92 backdrop-blur-md border border-sky-200/80 rounded-2xl px-6 py-2.5 text-[15px] font-bold text-slate-700 shadow-sm flex items-center gap-2.5">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ background: theme.accent }}
          />
          <span>{note}</span>
        </div>
      )}
    </div>
  );
}

function CompareBox({
  image,
  label,
  badgeBg,
  placeholder,
  isExport,
}: {
  image?: SlideImage;
  label: string;
  badgeBg: string;
  placeholder: string;
  isExport: boolean;
}) {
  return (
    <div className="relative w-full h-full rounded-[26px] overflow-hidden bg-white/90 border-[5px] border-white shadow-[0_16px_38px_rgba(3,105,161,0.18)]">
      {image ? (
        <img
          src={image.dataUrl}
          alt={label}
          data-export-photo="true"
          data-export-fit="cover"
          data-export-radius="21"
          className="w-full h-full object-cover"
        />
      ) : !isExport ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-sky-50/80 border-2 border-dashed border-sky-300 rounded-[20px]">
          <ImagePlus className="w-14 h-14 text-sky-400 mb-3" />
          <span className="text-[22px] font-extrabold text-sky-700">{placeholder}</span>
        </div>
      ) : (
        <div className="w-full h-full bg-sky-50/40" />
      )}

      <div
        data-export-overlay="true"
        className="absolute top-3.5 right-3.5 text-white text-[16px] font-black px-5 py-1.5 rounded-full shadow-lg"
        style={{ background: badgeBg }}
      >
        {label}
      </div>
    </div>
  );
}
