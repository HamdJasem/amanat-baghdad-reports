import type { ReportDocument, Slide } from '../../types/report';
import { THEMES } from '../../data/presets';
import { SlideCanvas } from './SlideCanvas';
import { CoverSlide } from './CoverSlide';
import { SummarySlide } from './SummarySlide';
import { PhotoGridSlide } from './PhotoGridSlide';
import { BeforeAfterSlide } from './BeforeAfterSlide';
import { StatsSlide } from './StatsSlide';
import { TableSlide } from './TableSlide';
import { NotesSlide } from './NotesSlide';

interface SlideRendererProps {
  report: ReportDocument;
  slide: Slide;
  slideIndex: number;
  isExport?: boolean;
}

export function SlideRenderer({
  report,
  slide,
  slideIndex,
  isExport = false,
}: SlideRendererProps) {
  const theme = THEMES[report.themeId] ?? THEMES['baghdad-sky'];
  const coverSlide = report.slides.find((s) => s.type === 'cover');
  const municipality =
    coverSlide?.type === 'cover' && coverSlide.municipality.trim()
      ? coverSlide.municipality.trim()
      : undefined;
  const department =
    coverSlide?.type === 'cover' && coverSlide.department.trim()
      ? coverSlide.department.trim()
      : undefined;

  let content = null;
  switch (slide.type) {
    case 'cover':
      content = (
        <CoverSlide
          slide={slide}
          theme={theme}
          logoSrc={report.customLogo}
          isExport={isExport}
        />
      );
      break;
    case 'summary':
      content = (
        <SummarySlide slide={slide} theme={theme} isExport={isExport} />
      );
      break;
    case 'photos':
      content = (
        <PhotoGridSlide slide={slide} theme={theme} isExport={isExport} />
      );
      break;
    case 'before-after':
      content = (
        <BeforeAfterSlide slide={slide} theme={theme} isExport={isExport} />
      );
      break;
    case 'stats':
      content = (
        <StatsSlide slide={slide} theme={theme} isExport={isExport} />
      );
      break;
    case 'table':
      content = (
        <TableSlide slide={slide} theme={theme} isExport={isExport} />
      );
      break;
    case 'notes':
      content = (
        <NotesSlide
          slide={slide}
          theme={theme}
          logoSrc={report.customLogo}
          isExport={isExport}
        />
      );
      break;
  }

  return (
    <SlideCanvas
      slide={slide}
      theme={theme}
      slideIndex={slideIndex}
      totalSlides={report.slides.length}
      municipality={municipality}
      department={department}
      logoSrc={report.customLogo}
      showChrome={slide.type !== 'cover'}
    >
      {content}
    </SlideCanvas>
  );
}
