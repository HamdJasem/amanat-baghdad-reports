import type { TableSlideData, ThemeConfig } from '../../types/report';
import { toArabicDigits } from '../../data/presets';

interface TableSlideProps {
  slide: TableSlideData;
  theme: ThemeConfig;
}

export function TableSlide({ slide, theme }: TableSlideProps) {
  const rowCount = slide.rows.length;
  const compact = rowCount >= 7;

  return (
    <div className="w-full h-full flex flex-col px-10 pt-[70px] pb-[48px]">
      <div className="mb-4 shrink-0 flex items-end justify-between gap-4">
        <div>
          <h2
            className="text-[32px] font-black leading-tight"
            style={{ color: theme.primaryDark }}
          >
            {slide.title || 'تفاصيل المواقع والأعمال'}
          </h2>
          {slide.subtitle && (
            <p className="text-[16px] font-semibold text-slate-600 mt-0.5">
              {slide.subtitle}
            </p>
          )}
        </div>
        <div
          className="px-4 py-1 rounded-full text-[13px] font-bold border border-sky-200 bg-white/90 shadow-xs"
          style={{ color: theme.primaryDark }}
        >
          عدد الصفوف: {toArabicDigits(rowCount)}
        </div>
      </div>

      <div className="flex-1 min-h-0 bg-white/95 backdrop-blur-md rounded-[26px] border-2 border-white shadow-[0_18px_46px_rgba(3,105,161,0.16)] overflow-hidden flex flex-col">
        <div className="flex-1 overflow-hidden">
          <table className="w-full border-collapse text-right">
            <thead>
              <tr style={{ background: theme.tableHeaderBg }} className="text-white">
                <th className="py-3.5 px-4 text-[16px] font-black w-14 text-center border-l border-white/20">
                  ت
                </th>
                {slide.headers.map((header, idx) => (
                  <th
                    key={idx}
                    className={`py-3.5 px-5 text-[18px] font-black ${
                      idx < slide.headers.length - 1 ? 'border-l border-white/20' : ''
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slide.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    rIdx % 2 === 0
                      ? 'bg-sky-50/55 border-b border-sky-100'
                      : 'bg-white border-b border-sky-100'
                  }
                >
                  <td
                    className={`${compact ? 'py-2' : 'py-3'} px-3 text-center font-black text-[15px] border-l border-sky-100`}
                    style={{ color: theme.primary }}
                  >
                    {rIdx + 1}
                  </td>
                  {slide.headers.map((_, cIdx) => {
                    const cell = row[cIdx] ?? '';
                    const isDone = cell.trim() === 'منجز' || cell.trim() === 'مكتمل';
                    return (
                      <td
                        key={cIdx}
                        className={`${compact ? 'py-2 text-[15px]' : 'py-3 text-[17px]'} px-5 font-bold text-slate-700 ${
                          cIdx < slide.headers.length - 1 ? 'border-l border-sky-100' : ''
                        }`}
                      >
                        {isDone ? (
                          <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[14px] font-extrabold">
                            {cell}
                          </span>
                        ) : (
                          cell
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {slide.footerNote && (
          <div className="bg-sky-50/90 border-t border-sky-200/70 px-6 py-2.5 text-[14px] font-bold text-slate-600 shrink-0">
            {slide.footerNote}
          </div>
        )}
      </div>
    </div>
  );
}
