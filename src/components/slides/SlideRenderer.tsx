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
}

export function SlideRenderer({ report, slide, slideIndex }: SlideRendererProps) {
  const theme = THEMES[report.themeId] ?? THEMES['baghdad-sky'];
  const coverSlide = report.slides.find((s) => s.type === 'cover');
  const municipality = coverSlide?.type === 'cover' ? coverSlide.municipality : undefined;
  const department = coverSlide?.type === 'cover' ? coverSlide.department : undefined;

  let content = null;
  switch (slide.type) {
    case 'cover':
      content = <CoverSlide slide={slide} theme={theme} logoSrc={report.customLogo} />;
      break;
    case 'summary':
      content = <SummarySlide slide={slide} theme={theme} />;
      break;
    case 'photos':
      content = <PhotoGridSlide slide={slide} theme={theme} />;
      break;
    case 'before-after':
      content = <BeforeAfterSlide slide={slide} theme={theme} />;
      break;
    case 'stats':
      content = <StatsSlide slide={slide} theme={theme} />;
      break;
    case 'table':
      content = <TableSlide slide={slide} theme={theme} />;
      break;
    case 'notes':
      content = <NotesSlide slide={slide} theme={theme} logoSrc={report.customLogo} />;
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
