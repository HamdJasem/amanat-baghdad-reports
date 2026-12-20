import type { StatsSlideData, ThemeConfig } from '../../types/report';
import { STAT_COLOR_STYLES } from '../../data/presets';
import { renderStatIcon } from './SlideIcons';

interface StatsSlideProps {
  slide: StatsSlideData;
  theme: ThemeConfig;
  isExport?: boolean;
}

export function StatsSlide({
  slide,
  theme,
  isExport = false,
}: StatsSlideProps) {
  const cards = isExport
    ? slide.cards.filter(
        (c) => c.label.trim().length > 0 || c.value.trim().length > 0
      )
    : slide.cards;
  const cols = cards.length <= 2 ? 2 : cards.length === 4 ? 2 : 3;
  const title = slide.title.trim();

  return (
    <div className="w-full h-full flex flex-col px-12 pt-[74px] pb-[52px]">
      {(title || !isExport) && (
        <div className="text-center mb-6 shrink-0">
          <h2
            className={`text-[36px] font-black leading-tight ${
              title ? '' : 'text-slate-300'
            }`}
            style={title ? { color: theme.primaryDark } : undefined}
          >
            {title || 'عنوان الصفحة'}
          </h2>
          {slide.subtitle.trim() && (
            <p className="text-[18px] font-semibold text-slate-600 mt-1">
              {slide.subtitle}
            </p>
          )}
        </div>
      )}

      {cards.length > 0 && (
        <div
          className="flex-1 min-h-0 grid gap-5"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          }}
        >
          {cards.map((card) => {
            const st = STAT_COLOR_STYLES[card.color] ?? STAT_COLOR_STYLES.sky;
            const hasLabel = card.label.trim().length > 0;
            const hasValue = card.value.trim().length > 0;
            return (
              <div
                key={card.id}
                className="relative rounded-[28px] bg-white/95 backdrop-blur-md border-2 border-white shadow-[0_14px_34px_rgba(3,105,161,0.13)] overflow-hidden p-6 flex flex-col justify-between"
              >
                <div
                  className="absolute top-0 left-0 right-0 h-2"
                  style={{ background: st.iconBg }}
                />

                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`text-[20px] font-extrabold ${
                      hasLabel ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {card.label.trim() || (!isExport ? 'العنوان' : '')}
                  </div>

                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0"
                    style={{ background: st.iconBg }}
                  >
                    {renderStatIcon(card.icon, 'w-7 h-7')}
                  </div>
                </div>

                <div className="flex items-baseline gap-2.5 mt-4">
                  <span
                    className={`${
                      cards.length <= 4 ? 'text-[56px]' : 'text-[46px]'
                    } font-black leading-none tracking-tight ${
                      hasValue ? '' : 'opacity-25'
                    }`}
                    style={{ color: st.text }}
                  >
                    {card.value.trim() || (!isExport ? '0' : '')}
                  </span>
                  {card.unit.trim() && (
                    <span
                      className="text-[20px] font-extrabold px-3.5 py-1 rounded-xl border"
                      style={{
                        background: st.bg,
                        borderColor: st.border,
                        color: st.text,
                      }}
                    >
                      {card.unit}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
