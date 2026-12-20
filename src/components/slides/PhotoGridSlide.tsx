import { CalendarDays, ImagePlus, MapPin } from 'lucide-react';
import type { PhotoGridSlideData, ThemeConfig } from '../../types/report';
import { computeSmartGrid } from '../../utils/smartImageGrid';

interface PhotoGridSlideProps {
  slide: PhotoGridSlideData;
  theme: ThemeConfig;
  isExport?: boolean;
}

export function PhotoGridSlide({
  slide,
  theme,
  isExport = false,
}: PhotoGridSlideProps) {
  const smart = computeSmartGrid(slide.images, slide.layoutMode);
  const isSinglePortraitCard = smart?.template.id === 'single-portrait-card';
  const title = slide.title.trim();
  const location = slide.location.trim();
  const dateTag = slide.dateTag.trim();
  const footerNote = slide.footerNote.trim();
  const hasHeader = Boolean(title || location || dateTag);

  return (
    <div className="w-full h-full flex flex-col px-9 pt-[68px] pb-[44px]">
      {hasHeader && (
        <div className="flex items-center justify-between gap-4 mb-3.5 shrink-0">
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

          <div className="flex items-center gap-2 shrink-0">
            {location && (
              <div className="flex items-center gap-1.5 bg-white/92 backdrop-blur-md border border-sky-200 rounded-full px-4 py-1.5 text-[14px] font-bold text-slate-700 shadow-sm">
                <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
                <span>{location}</span>
              </div>
            )}
            {dateTag && (
              <div
                className="flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[14px] font-bold shadow-sm border border-sky-200 bg-sky-50/95"
                style={{ color: theme.primaryDark }}
              >
                <CalendarDays className="w-4 h-4 shrink-0" />
                <span dir="ltr">{dateTag}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex-1 min-h-0 flex flex-col">
        {!smart ? (
          !isExport ? (
            <div className="flex-1 rounded-[28px] border-3 border-dashed border-sky-300/90 bg-white/75 backdrop-blur-sm flex flex-col items-center justify-center text-center px-10">
              <div
                className="w-20 h-20 rounded-3xl flex items-center justify-center text-white shadow-lg mb-4"
                style={{ background: theme.headerGradient }}
              >
                <ImagePlus className="w-10 h-10" />
              </div>
              <div className="text-[28px] font-black text-sky-900">
                أضف الصور هنا
              </div>
            </div>
          ) : null
        ) : isSinglePortraitCard ? (
          <div className="flex-1 min-h-0 grid grid-cols-[1.05fr_1fr] gap-5">
            <PhotoTile
              image={smart.placements[0].image}
              imageFit={slide.imageFit}
              theme={theme}
            />
            <div className="rounded-[28px] bg-white/92 backdrop-blur-md border-2 border-white shadow-[0_14px_38px_rgba(2,132,199,0.14)] p-8 flex flex-col justify-center">
              {(smart.placements[0].image.caption || title) && (
                <h3
                  className="text-[32px] font-black leading-snug mb-3"
                  style={{ color: theme.primaryDark }}
                >
                  {smart.placements[0].image.caption || title}
                </h3>
              )}
              {location && (
                <div className="flex items-center gap-2 text-[19px] font-bold text-slate-700 mb-3">
                  <MapPin className="w-5 h-5 text-sky-600" />
                  <span>{location}</span>
                </div>
              )}
              {footerNote && (
                <p className="text-[17px] font-semibold text-slate-500 leading-relaxed mt-2 border-t border-sky-100 pt-4">
                  {footerNote}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div
            className="flex-1 min-h-0 grid gap-3.5"
            style={{
              gridTemplateColumns: smart.template.gridTemplateColumns,
              gridTemplateRows: smart.template.gridTemplateRows,
            }}
          >
            {smart.placements.map((placement) => (
              <div
                key={placement.image.id}
                className="min-w-0 min-h-0"
                style={{ gridArea: placement.gridArea }}
              >
                <PhotoTile
                  image={placement.image}
                  imageFit={slide.imageFit}
                  theme={theme}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {footerNote && !isSinglePortraitCard && (
        <div className="mt-3 shrink-0 bg-white/88 backdrop-blur-md border border-sky-200/80 rounded-2xl px-5 py-2 text-[14px] font-bold text-slate-700 shadow-xs flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ background: theme.accent }}
          />
          <span className="truncate">{footerNote}</span>
        </div>
      )}
    </div>
  );
}

function PhotoTile({
  image,
  imageFit,
  theme,
}: {
  image: PhotoGridSlideData['images'][number];
  imageFit: 'cover' | 'contain';
  theme: ThemeConfig;
}) {
  return (
    <div className="relative w-full h-full rounded-[22px] overflow-hidden bg-white border-[4px] border-white shadow-[0_10px_28px_rgba(3,105,161,0.16)]">
      {imageFit === 'contain' && (
        <img
          src={image.dataUrl}
          alt=""
          data-export-skip="true"
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45"
        />
      )}
      <img
        src={image.dataUrl}
        alt={image.caption || ''}
        data-export-photo="true"
        data-export-fit={imageFit}
        data-export-radius="18"
        data-export-blur-bg={imageFit === 'contain' ? 'true' : undefined}
        className={`relative w-full h-full ${
          imageFit === 'contain' ? 'object-contain' : 'object-cover'
        }`}
      />
      {image.caption?.trim() && (
        <div
          data-export-overlay="true"
          className="absolute bottom-2.5 right-2.5 left-2.5 flex justify-start"
        >
          <div
            className="max-w-full bg-white/92 backdrop-blur-md border rounded-xl px-3.5 py-1 text-[13px] font-extrabold shadow-sm truncate"
            style={{ borderColor: theme.borderLight, color: theme.primaryDark }}
          >
            {image.caption}
          </div>
        </div>
      )}
    </div>
  );
}
