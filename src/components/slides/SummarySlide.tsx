import type { SummarySlideData, ThemeConfig } from '../../types/report';
import { STAT_COLOR_STYLES, toArabicDigits } from '../../data/presets';
import { renderStatIcon } from './SlideIcons';

interface SummarySlideProps {
  slide: SummarySlideData;
  theme: ThemeConfig;
  isExport?: boolean;
}

export function SummarySlide({
  slide,
  theme,
  isExport = false,
}: SummarySlideProps) {
  const items = isExport
    ? slide.items.filter((it) => it.text.trim().length > 0)
    : slide.items;
  const twoCols = items.length >= 7;
  const compact = items.length >= 11;
  const highlights = (
    isExport
      ? slide.highlights.filter(
          (hl) => hl.label.trim().length > 0 || hl.value.trim().length > 0
        )
      : slide.highlights
  ).slice(0, 4);

  const formatNum = (idx: number) =>
    slide.numberStyle === 'arabic' ? toArabicDigits(idx + 1) : String(idx + 1);

  return (
    <div className="w-full h-full flex flex-col px-10 pt-[70px] pb-[48px]">
      <div className="flex-1 flex flex-col bg-white/92 backdrop-blur-md rounded-[30px] border-2 border-white shadow-[0_20px_54px_rgba(3,105,161,0.18)] overflow-hidden">
        {/* Vibrant Blue Header Ribbon */}
        {(slide.title.trim() || !isExport) && (
          <div
            className="px-8 py-4 flex items-center justify-between text-white shrink-0"
            style={{ background: theme.headerGradient }}
          >
            <div>
              <h2 className="text-[31px] font-black leading-tight">
                {slide.title.trim() || 'ملخص الأعمال'}
              </h2>
              {slide.subtitle.trim() && (
                <p className="text-[14px] font-medium text-sky-50/95 mt-0.5">
                  {slide.subtitle}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Numbered Items Area */}
        <div className="flex-1 px-7 py-5 overflow-hidden flex flex-col justify-center">
          {items.length === 0 ? (
            !isExport && (
              <div className="text-center text-slate-300 font-bold text-xl py-10">
                أضف فقرات من القائمة الجانبية
              </div>
            )
          ) : (
            <div
              className={`grid gap-x-5 ${compact ? 'gap-y-2' : 'gap-y-3'} ${
                twoCols ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {items.map((item, idx) => {
                const isEmpty = !item.text.trim();
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3.5 rounded-2xl border ${
                      isEmpty
                        ? 'bg-sky-50/45 border-dashed border-sky-200'
                        : idx % 2 === 0
                          ? 'bg-sky-50/85 border-sky-200/75'
                          : 'bg-white border-slate-200/80'
                    } ${compact ? 'px-3.5 py-2' : 'px-4 py-3'} shadow-[0_2px_8px_rgba(2,132,199,0.05)]`}
                  >
                    <div
                      className={`${
                        compact ? 'w-8 h-8 text-[15px]' : 'w-9 h-9 text-[17px]'
                      } rounded-xl text-white font-black flex items-center justify-center shrink-0 shadow-sm`}
                      style={{
                        background:
                          idx % 2 === 0 ? theme.primary : theme.accent,
                      }}
                    >
                      {formatNum(idx)}
                    </div>
                    <div
                      className={`${
                        compact
                          ? 'text-[16px]'
                          : twoCols
                            ? 'text-[18px]'
                            : 'text-[21px]'
                      } font-bold leading-snug ${
                        isEmpty ? 'text-slate-300' : 'text-slate-800'
                      }`}
                    >
                      {item.text.trim() || 'اكتب هنا...'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Highlights Strip — only rendered when user adds counters */}
        {highlights.length > 0 && (
          <div
            className="px-7 pb-5 pt-2 shrink-0 grid gap-3.5"
            style={{
              gridTemplateColumns: `repeat(${highlights.length}, minmax(0, 1fr))`,
            }}
          >
            {highlights.map((hl) => {
              const st = STAT_COLOR_STYLES[hl.color] ?? STAT_COLOR_STYLES.emerald;
              return (
                <div
                  key={hl.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border-2 px-5 py-3 shadow-sm"
                  style={{ background: st.bg, borderColor: st.border }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
                      style={{ background: st.iconBg }}
                    >
                      {renderStatIcon(hl.icon, 'w-6 h-6')}
                    </div>
                    <span
                      className={`${
                        highlights.length >= 3 ? 'text-[15px]' : 'text-[18px]'
                      } font-extrabold leading-tight truncate`}
                      style={{ color: st.text }}
                    >
                      {hl.label.trim() || (!isExport ? 'العنوان' : '')}
                    </span>
                  </div>

                  {(hl.value.trim() || !isExport) && (
                    <div
                      className="flex items-baseline gap-1.5 shrink-0 bg-white rounded-xl px-4 py-1.5 border shadow-xs"
                      style={{ borderColor: st.border }}
                    >
                      <span
                        className={`text-[24px] font-black leading-none ${
                          hl.value.trim() ? '' : 'opacity-30'
                        }`}
                        style={{ color: st.text }}
                      >
                        {hl.value.trim() || '0'}
                      </span>
                      {hl.unit.trim() && (
                        <span className="text-[13px] font-bold text-slate-500">
                          {hl.unit}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
