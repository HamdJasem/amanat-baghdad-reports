export const DEVELOPER_CREDIT_LABEL = 'تم التطوير بواسطة محمود جاسم • الرقم:';
export const DEVELOPER_PHONE = '+964 7745010779';
export const DEVELOPER_CREDIT = `${DEVELOPER_CREDIT_LABEL} ${DEVELOPER_PHONE}`;

export type ThemeId = 'baghdad-sky' | 'royal-blue' | 'tigris-teal' | 'garden-azure';

export type SlideType =
  | 'cover'
  | 'summary'
  | 'photos'
  | 'before-after'
  | 'stats'
  | 'table'
  | 'notes';

export type ImageOrientation = 'portrait' | 'square' | 'landscape';

export interface SlideImage {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
  aspectRatio: number;
  orientation: ImageOrientation;
  caption?: string;
}

export type GridLayoutId =
  | 'single-full'
  | 'single-portrait-card'
  | 'two-cols'
  | 'two-rows'
  | 'two-asymmetric'
  | 'three-cols'
  | 'three-hero-right'
  | 'three-hero-top'
  | 'four-grid-2x2'
  | 'four-cols'
  | 'four-hero-plus-3'
  | 'five-2-top-3-bottom'
  | 'five-hero-plus-4'
  | 'six-grid-3x2'
  | 'six-grid-2x3';

export type StatIconId =
  | 'sprout'
  | 'flower'
  | 'trees'
  | 'droplets'
  | 'truck'
  | 'users'
  | 'sparkles'
  | 'map-pin'
  | 'check-circle'
  | 'award'
  | 'sun'
  | 'wrench';

export type StatColorId = 'sky' | 'emerald' | 'blue' | 'cyan' | 'amber' | 'rose';

export interface HighlightItem {
  id: string;
  label: string;
  value: string;
  unit: string;
  color: StatColorId;
  icon: StatIconId;
}

export interface SummaryItem {
  id: string;
  text: string;
}

export interface StatCardItem {
  id: string;
  label: string;
  value: string;
  unit: string;
  note?: string;
  icon: StatIconId;
  color: StatColorId;
}

export interface BaseSlide {
  id: string;
  type: SlideType;
  backgroundId: string;
  customBackground?: string;
  overlayOpacity: number;
}

export interface CoverSlideData extends BaseSlide {
  type: 'cover';
  directive: string;
  municipality: string;
  department: string;
  reportTitle: string;
  dayName: string;
  dateShort: string;
  year: string;
  subtitle: string;
  showLogo: boolean;
}

export interface SummarySlideData extends BaseSlide {
  type: 'summary';
  title: string;
  subtitle: string;
  items: SummaryItem[];
  numberStyle: 'arabic' | 'western';
  highlights: HighlightItem[];
}

export interface PhotoGridSlideData extends BaseSlide {
  type: 'photos';
  title: string;
  location: string;
  dateTag: string;
  images: SlideImage[];
  layoutMode: 'auto' | GridLayoutId;
  imageFit: 'cover' | 'contain';
  footerNote: string;
}

export interface BeforeAfterSlideData extends BaseSlide {
  type: 'before-after';
  title: string;
  location: string;
  beforeImage?: SlideImage;
  afterImage?: SlideImage;
  beforeLabel: string;
  afterLabel: string;
  note: string;
}

export interface StatsSlideData extends BaseSlide {
  type: 'stats';
  title: string;
  subtitle: string;
  cards: StatCardItem[];
}

export interface TableSlideData extends BaseSlide {
  type: 'table';
  title: string;
  subtitle: string;
  headers: string[];
  rows: string[][];
  footerNote: string;
}

export interface NotesSlideData extends BaseSlide {
  type: 'notes';
  title: string;
  badge: string;
  body: string;
  bullets: string[];
  variant: 'notes' | 'closing';
  closingSignature: string;
}

export type Slide =
  | CoverSlideData
  | SummarySlideData
  | PhotoGridSlideData
  | BeforeAfterSlideData
  | StatsSlideData
  | TableSlideData
  | NotesSlideData;

export interface ReportDocument {
  id: string;
  name: string;
  themeId: ThemeId;
  customLogo?: string;
  slides: Slide[];
  updatedAt: string;
}

export interface ThemeConfig {
  id: ThemeId;
  nameAr: string;
  descriptionAr: string;
  swatch: [string, string, string];
  primary: string;
  primaryDark: string;
  secondary: string;
  accent: string;
  surfaceTint: string;
  borderLight: string;
  headerGradient: string;
  pillBg: string;
  pillText: string;
  badgeGradient: string;
  crestBg: string;
  coverWave: string;
  tableHeaderBg: string;
}

export interface BackgroundPreset {
  id: string;
  nameAr: string;
  kind: 'image' | 'gradient';
  src?: string;
  css?: string;
  defaultOverlay: number;
}
