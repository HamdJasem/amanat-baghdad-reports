import type { StatsSlideData, ThemeConfig } from '../../types/report';
import { STAT_COLOR_STYLES } from '../../data/presets';
import { renderStatIcon } from './SlideIcons';

interface StatsSlideProps {
  slide: StatsSlideData;
  theme: ThemeConfig;
}

export function StatsSlide({ slide, theme }: StatsSlideProps) {
  const cards = slide.cards;
  const cols =
    cards.length <= 2 ? 2 : cards.length === 4 ? 2 : 3;

  return (
    <div className="w-full h-full flex flex-col px-12 pt-[74px] pb-[52px]">
      <div className="text-center mb-6 shrink-0">
        <h2
          className="text-[36px] font-black leading-tight"
          style={{ color: theme.primaryDark }}
        >
          {slide.title || 'مؤشرات الإنجاز اليومي'}
        </h2>
        {slide.subtitle && (
          <p className="text-[18px] font-semibold text-slate-600 mt-1">
            {slide.subtitle}
          </p>
        )}
      </div>

      <div
        className="flex-1 min-h-0 grid gap-5"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        }}
      >
        {cards.map((card) => {
          const st = STAT_COLOR_STYLES[card.color] ?? STAT_COLOR_STYLES.sky;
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
                <div>
                  <div className="text-[18px] font-extrabold text-slate-600 mb-1">
                    {card.label}
                  </div>
                  {card.note && (
                    <div className="text-[13px] font-semibold text-slate-400">
                      {card.note}
                    </div>
                  )}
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
                  } font-black leading-none tracking-tight`}
                  style={{ color: st.text }}
                >
                  {card.value}
                </span>
                {card.unit && (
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
    </div>
  );
}
