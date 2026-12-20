import type {
  BackgroundPreset,
  ReportDocument,
  Slide,
  SlideType,
  StatColorId,
  ThemeConfig,
  ThemeId,
} from '../types/report';

export const DEFAULT_LOGO_SRC = '/assets/amanat-baghdad-logo.png';

export function makeId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

const ARABIC_DAYS = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export function getTodayArabicDate(): { dayName: string; dateShort: string; year: string } {
  const now = new Date();
  return {
    dayName: ARABIC_DAYS[now.getDay()],
    dateShort: `${now.getDate()}/${now.getMonth() + 1}`,
    year: String(now.getFullYear()),
  };
}

export function toArabicDigits(value: string | number): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value).replace(/\d/g, (d) => map[Number(d)]);
}

export const STAT_COLOR_STYLES: Record<
  StatColorId,
  { nameAr: string; bg: string; border: string; text: string; iconBg: string; hex: string }
> = {
  sky: {
    nameAr: 'سماوي',
    bg: '#f0f9ff',
    border: '#bae6fd',
    text: '#0369a1',
    iconBg: '#0ea5e9',
    hex: '0EA5E9',
  },
  emerald: {
    nameAr: 'أخضر حدائق',
    bg: '#ecfdf5',
    border: '#a7f3d0',
    text: '#047857',
    iconBg: '#10b981',
    hex: '10B981',
  },
  blue: {
    nameAr: 'أزرق رسمي',
    bg: '#eff6ff',
    border: '#bfdbfe',
    text: '#1d4ed8',
    iconBg: '#2563eb',
    hex: '2563EB',
  },
  cyan: {
    nameAr: 'فيروزي دجلة',
    bg: '#ecfeff',
    border: '#a5f3fc',
    text: '#0e7490',
    iconBg: '#06b6d4',
    hex: '06B6D4',
  },
  amber: {
    nameAr: 'ذهبي شمس',
    bg: '#fffbeb',
    border: '#fde68a',
    text: '#b45309',
    iconBg: '#f59e0b',
    hex: 'F59E0B',
  },
  rose: {
    nameAr: 'وردي بغداد',
    bg: '#fff1f2',
    border: '#fecdd3',
    text: '#be123c',
    iconBg: '#f43f5e',
    hex: 'F43F5E',
  },
};

export const THEMES: Record<ThemeId, ThemeConfig> = {
  'baghdad-sky': {
    id: 'baghdad-sky',
    nameAr: 'سماء بغداد',
    descriptionAr: 'أزرق سماوي مشرق ومبهج',
    swatch: ['#0284c7', '#38bdf8', '#10b981'],
    primary: '#0284c7',
    primaryDark: '#0369a1',
    secondary: '#38bdf8',
    accent: '#10b981',
    surfaceTint: 'rgba(240, 249, 255, 0.72)',
    borderLight: '#bae6fd',
    headerGradient: 'linear-gradient(135deg, #0284c7 0%, #0ea5e9 55%, #38bdf8 100%)',
    pillBg: '#e0f2fe',
    pillText: '#0369a1',
    badgeGradient: 'linear-gradient(135deg, #0369a1 0%, #0284c7 100%)',
    crestBg: 'linear-gradient(180deg, rgba(255,255,255,0.97) 0%, rgba(224,242,254,0.96) 55%, rgba(186,230,253,0.96) 100%)',
    coverWave: 'linear-gradient(135deg, rgba(2,132,199,0.22) 0%, rgba(56,189,248,0.14) 50%, rgba(224,242,254,0.34) 100%)',
    tableHeaderBg: 'linear-gradient(135deg, #0369a1 0%, #0ea5e9 100%)',
  },
  'royal-blue': {
    id: 'royal-blue',
    nameAr: 'الأزرق الملكي',
    descriptionAr: 'طابع رسمي أنيق ومشرق',
    swatch: ['#1d4ed8', '#60a5fa', '#0ea5e9'],
    primary: '#1d4ed8',
    primaryDark: '#1e3a8a',
    secondary: '#60a5fa',
    accent: '#0ea5e9',
    surfaceTint: 'rgba(239, 246, 255, 0.76)',
    borderLight: '#bfdbfe',
    headerGradient: 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 55%, #3b82f6 100%)',
    pillBg: '#dbeafe',
    pillText: '#1e40af',
    badgeGradient: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
    crestBg: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(239,246,255,0.97) 58%, rgba(191,219,254,0.96) 100%)',
    coverWave: 'linear-gradient(135deg, rgba(29,78,216,0.22) 0%, rgba(96,165,250,0.14) 50%, rgba(239,246,255,0.34) 100%)',
    tableHeaderBg: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
  },
  'tigris-teal': {
    id: 'tigris-teal',
    nameAr: 'فيروزي دجلة',
    descriptionAr: 'أزرق مائي هادئ ومريح',
    swatch: ['#0891b2', '#22d3ee', '#0284c7'],
    primary: '#0891b2',
    primaryDark: '#0e7490',
    secondary: '#22d3ee',
    accent: '#10b981',
    surfaceTint: 'rgba(236, 254, 255, 0.74)',
    borderLight: '#a5f3fc',
    headerGradient: 'linear-gradient(135deg, #0e7490 0%, #0891b2 55%, #06b6d4 100%)',
    pillBg: '#cffafe',
    pillText: '#0e7490',
    badgeGradient: 'linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)',
    crestBg: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(236,254,255,0.96) 55%, rgba(165,243,252,0.95) 100%)',
    coverWave: 'linear-gradient(135deg, rgba(8,145,178,0.22) 0%, rgba(34,211,238,0.12) 50%, rgba(236,254,255,0.34) 100%)',
    tableHeaderBg: 'linear-gradient(135deg, #0e7490 0%, #0891b2 100%)',
  },
  'garden-azure': {
    id: 'garden-azure',
    nameAr: 'حدائق بغداد',
    descriptionAr: 'أزرق سماوي بلمسة خضراء',
    swatch: ['#0284c7', '#0d9488', '#22c55e'],
    primary: '#0369a1',
    primaryDark: '#075985',
    secondary: '#0d9488',
    accent: '#16a34a',
    surfaceTint: 'rgba(240, 253, 250, 0.74)',
    borderLight: '#99f6e4',
    headerGradient: 'linear-gradient(135deg, #0369a1 0%, #0d9488 60%, #10b981 100%)',
    pillBg: '#ccfbf1',
    pillText: '#0f766e',
    badgeGradient: 'linear-gradient(135deg, #0369a1 0%, #0d9488 100%)',
    crestBg: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(240,253,250,0.96) 55%, rgba(186,230,253,0.95) 100%)',
    coverWave: 'linear-gradient(135deg, rgba(3,105,161,0.20) 0%, rgba(13,148,136,0.12) 50%, rgba(240,253,250,0.34) 100%)',
    tableHeaderBg: 'linear-gradient(135deg, #0369a1 0%, #0d9488 100%)',
  },
};

export const THEME_LIST: ThemeConfig[] = Object.values(THEMES);

export const BACKGROUNDS: BackgroundPreset[] = [
  {
    id: 'baghdad-sky-doves',
    nameAr: 'سماء دجلة والحمام',
    kind: 'image',
    src: '/backgrounds/baghdad-sky-doves.jpg',
    defaultOverlay: 0.16,
  },
  {
    id: 'baghdad-love-plaza',
    nameAr: 'ساحة I ♥ BAGHDAD',
    kind: 'image',
    src: '/backgrounds/baghdad-love-plaza.jpg',
    defaultOverlay: 0.34,
  },
  {
    id: 'baghdad-park-garden',
    nameAr: 'متنزهات بغداد',
    kind: 'image',
    src: '/backgrounds/baghdad-park-garden.jpg',
    defaultOverlay: 0.3,
  },
  {
    id: 'baghdad-shaheed',
    nameAr: 'نصب الشهيد',
    kind: 'image',
    src: '/backgrounds/baghdad-shaheed.jpg',
    defaultOverlay: 0.28,
  },
  {
    id: 'baghdad-tigris',
    nameAr: 'ضفاف نهر دجلة',
    kind: 'image',
    src: '/backgrounds/baghdad-tigris.jpg',
    defaultOverlay: 0.36,
  },
  {
    id: 'grad-sky-breeze',
    nameAr: 'تدرج نسيم السماء',
    kind: 'gradient',
    css: 'radial-gradient(circle at 12% 18%, #bae6fd 0%, transparent 45%), radial-gradient(circle at 88% 82%, #7dd3fc 0%, transparent 48%), linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #dbeafe 100%)',
    defaultOverlay: 0,
  },
  {
    id: 'grad-crystal-blue',
    nameAr: 'تدرج بلوري أزرق',
    kind: 'gradient',
    css: 'radial-gradient(circle at 85% 15%, #93c5fd 0%, transparent 42%), radial-gradient(circle at 18% 85%, #a5f3fc 0%, transparent 44%), linear-gradient(160deg, #eff6ff 0%, #e0f2fe 55%, #f0fdfa 100%)',
    defaultOverlay: 0,
  },
  {
    id: 'grad-pure-horizon',
    nameAr: 'تدرج الأفق الصافي',
    kind: 'gradient',
    css: 'linear-gradient(180deg, #38bdf8 0%, #7dd3fc 26%, #e0f2fe 68%, #f8fafc 100%)',
    defaultOverlay: 0,
  },
];

export function getBackgroundById(id: string): BackgroundPreset {
  return BACKGROUNDS.find((bg) => bg.id === id) ?? BACKGROUNDS[0];
}

export const MUNICIPALITY_SUGGESTIONS = [
  'بلدية مركز الرصافة',
  'بلدية الكرخ',
  'بلدية الكرادة',
  'بلدية المنصور',
  'بلدية الأعظمية',
  'بلدية الصدر الأولى',
  'بلدية الصدر الثانية',
  'بلدية الشعب',
  'بلدية الدورة',
  'بلدية الغدير',
  'بلدية الرشيد',
  'بلدية الكاظمية',
  'دائرة المتنزهات والتشجير',
];

export const DEPARTMENT_SUGGESTIONS = [
  'القسم الزراعي',
  'قسم النظافة',
  'قسم المشاريع',
  'قسم الآليات',
  'قسم الصيانة',
  'قسم المتابعة والتنسيق',
  'قسم الحدائق والمتنزهات',
  'شعبة التوعية والإعلام',
];

export const SLIDE_TYPE_META: Record<
  SlideType,
  { labelAr: string; shortAr: string; descAr: string }
> = {
  cover: {
    labelAr: 'شريحة الغلاف الرسمي',
    shortAr: 'الغلاف',
    descAr: 'شعار أمانة بغداد، اسم البلدية، القسم والتاريخ بتصميم عصري مشرق',
  },
  summary: {
    labelAr: 'ملخص الأعمال المرقّم',
    shortAr: 'ملخص الأعمال',
    descAr: 'قائمة مرقمة منظمة مع شريط أرقام سريعة (مثل أعداد الشتلات)',
  },
  photos: {
    labelAr: 'معرض صور ذكي',
    shortAr: 'صور ذكية',
    descAr: 'يرتب الصور تلقائياً حسب شكلها (طولية، مربعة، أو عريضة)',
  },
  'before-after': {
    labelAr: 'مقارنة قبل وبعد',
    shortAr: 'قبل وبعد',
    descAr: 'عرض صورتين جنباً إلى جنب لإبراز فرق الإنجاز في الموقع',
  },
  stats: {
    labelAr: 'بطاقات أرقام وإنجازات',
    shortAr: 'إحصائيات',
    descAr: 'بطاقات ملونة واضحة لإبراز الكميات والمؤشرات اليومية',
  },
  table: {
    labelAr: 'جدول بيانات مرتب',
    shortAr: 'جدول',
    descAr: 'جدول رسمي أنيق لتفاصيل المواقع والآليات والفرق الميدانية',
  },
  notes: {
    labelAr: 'ملاحظات أو شريحة ختامية',
    shortAr: 'ملاحظات / ختام',
    descAr: 'توجيهات وملاحظات إدارية أو شريحة شكر وختام للتقرير',
  },
};

export function createDefaultSlide(type: SlideType): Slide {
  const today = getTodayArabicDate();

  switch (type) {
    case 'cover':
      return {
        id: makeId('slide'),
        type: 'cover',
        directive: 'حسب توجيهات السيد الوكيل البلدي',
        municipality: 'بلدية مركز الرصافة',
        department: 'القسم الزراعي',
        reportTitle: 'التقرير اليومي',
        dayName: today.dayName,
        dateShort: today.dateShort,
        year: today.year,
        subtitle: 'متابعة الأعمال الميدانية والخدمات البلدية',
        showLogo: true,
        backgroundId: 'baghdad-sky-doves',
        overlayOpacity: 0.14,
      };
    case 'summary':
      return {
        id: makeId('slide'),
        type: 'summary',
        title: 'ملخص أعمال القسم',
        subtitle: 'أبرز الفعاليات والواجبات المنجزة لهذا اليوم',
        items: [
          { id: makeId('item'), text: 'تشغيل منظومة الري والسقي في شارع الشركات' },
          { id: makeId('item'), text: 'أعمال التشجير وزراعة الشتلات الموسمية في الساحات' },
          { id: makeId('item'), text: 'تنظيف وإدامة الجزرات الوسطية والمسطحات الخضراء' },
          { id: makeId('item'), text: 'تقليم الأشجار وإزالة الأغصان اليابسة على الشوارع الرئيسية' },
          { id: makeId('item'), text: 'فحص وصيانة شبكات الري بالتنقيط والرشاشات' },
          { id: makeId('item'), text: 'متابعة فرق العمل الميدانية في القواطع السكنية' },
        ],
        numberStyle: 'western',
        highlights: [
          {
            id: makeId('hl'),
            label: 'النباتات الموسمية المزروعة لهذا اليوم',
            value: '2400',
            unit: 'شتلة',
            color: 'emerald',
            icon: 'flower',
          },
          {
            id: makeId('hl'),
            label: 'النباتات الدائمية المزروعة لهذا اليوم',
            value: '450',
            unit: 'شتلة',
            color: 'sky',
            icon: 'trees',
          },
        ],
        backgroundId: 'baghdad-love-plaza',
        overlayOpacity: 0.34,
      };
    case 'photos':
      return {
        id: makeId('slide'),
        type: 'photos',
        title: 'صور الأعمال الميدانية',
        location: 'شارع الشركات — قاطع الرصافة',
        dateTag: `${today.dateShort}/${today.year}`,
        images: [],
        layoutMode: 'auto',
        imageFit: 'cover',
        footerNote: 'يتم ترتيب الصور تلقائياً بشكل متناسق حسب حجم كل صورة (طولية أو مربعة أو عريضة).',
        backgroundId: 'grad-sky-breeze',
        overlayOpacity: 0,
      };
    case 'before-after':
      return {
        id: makeId('slide'),
        type: 'before-after',
        title: 'مقارنة الموقع قبل وبعد الإنجاز',
        location: 'الساحة الرئيسية — ضمن حدود البلدية',
        beforeLabel: 'قبل العمل',
        afterLabel: 'بعد الإنجاز',
        note: 'تم إنجاز أعمال التأهيل والزراعة وإعادة إظهار الموقع بالمظهر اللائق.',
        backgroundId: 'baghdad-park-garden',
        overlayOpacity: 0.36,
      };
    case 'stats':
      return {
        id: makeId('slide'),
        type: 'stats',
        title: 'مؤشرات الإنجاز اليومي',
        subtitle: 'ملخص الأرقام والكميات المنفذة خلال الدوام',
        cards: [
          {
            id: makeId('st'),
            label: 'شتلات موسمية مزروعة',
            value: '2,400',
            unit: 'شتلة',
            note: 'موزعة على الساحات والجزرات',
            icon: 'flower',
            color: 'emerald',
          },
          {
            id: makeId('st'),
            label: 'نباتات دائمية وأشجار',
            value: '450',
            unit: 'نبتة',
            note: 'أصناف مقاومة للحرارة',
            icon: 'trees',
            color: 'sky',
          },
          {
            id: makeId('st'),
            label: 'المواقع المخدومة',
            value: '12',
            unit: 'موقعاً',
            note: 'شوارع رئيسية وحدائق',
            icon: 'map-pin',
            color: 'blue',
          },
          {
            id: makeId('st'),
            label: 'الفرق الميدانية المشاركة',
            value: '6',
            unit: 'فرق',
            note: 'كادر فني وحرفي متكامل',
            icon: 'users',
            color: 'cyan',
          },
        ],
        backgroundId: 'grad-crystal-blue',
        overlayOpacity: 0,
      };
    case 'table':
      return {
        id: makeId('slide'),
        type: 'table',
        title: 'تفاصيل المواقع والأعمال المنفذة',
        subtitle: 'جدول توزيع الفرق والمواقع ليوم التقرير',
        headers: ['الموقع / الشارع', 'نوع العمل', 'الكمية / العدد', 'الحالة'],
        rows: [
          ['شارع الشركات', 'تشغيل منظومة الري والسقي', '1 منظومة', 'منجز'],
          ['ساحة الخلاني', 'زراعة شتلات موسمية', '850 شتلة', 'منجز'],
          ['الجزرة الوسطية — فلسطين', 'تقليم وتنظيف المسطحات', '3 فرق', 'قيد المتابعة'],
          ['متنزه الزوراء / المحيط', 'صيانة شبكات التنقيط', '120 متر', 'منجز'],
        ],
        footerNote: 'جميع الأعمال موثقة ومصادق عليها من قبل مسؤولي الشعب الميدانية.',
        backgroundId: 'grad-sky-breeze',
        overlayOpacity: 0,
      };
    case 'notes':
      return {
        id: makeId('slide'),
        type: 'notes',
        title: 'شكراً لجهودكم المبذولة',
        badge: 'خاتمة التقرير',
        body: 'نثمن عالياً جهود كوادرنا الميدانية والفنية في خدمة العاصمة بغداد وإظهارها بأبهى صورة.',
        bullets: [
          'الاستمرار بمتابعة منظومات الري خلال أوقات الصباح والمساء',
          'إكمال زراعة الوجبة القادمة من الشتلات الموسمية غداً',
          'رفع أي معوقات فنية أو احتياجات للآليات بشكل فوري',
        ],
        variant: 'closing',
        closingSignature: 'أمانة بغداد — بلدية مركز الرصافة — القسم الزراعي',
        backgroundId: 'baghdad-shaheed',
        overlayOpacity: 0.34,
      };
  }
}

export function createTemplateReport(
  templateKey: 'daily-agri' | 'quick-field' | 'weekly-full' | 'blank'
): ReportDocument {
  const today = getTodayArabicDate();

  if (templateKey === 'quick-field') {
    const cover = createDefaultSlide('cover');
    if (cover.type === 'cover') cover.reportTitle = 'التقرير الميداني';
    const ba = createDefaultSlide('before-after');
    const p1 = createDefaultSlide('photos');
    if (p1.type === 'photos') p1.title = 'توثيق الأعمال — المجموعة الأولى';
    const p2 = createDefaultSlide('photos');
    if (p2.type === 'photos') p2.title = 'توثيق الأعمال — المجموعة الثانية';
    const closing = createDefaultSlide('notes');
    return {
      id: makeId('report'),
      name: `تقرير ميداني ${today.dateShort}-${today.year}`,
      themeId: 'tigris-teal',
      slides: [cover, ba, p1, p2, closing],
      updatedAt: new Date().toISOString(),
    };
  }

  if (templateKey === 'weekly-full') {
    const cover = createDefaultSlide('cover');
    if (cover.type === 'cover') cover.reportTitle = 'التقرير الأسبوعي';
    return {
      id: makeId('report'),
      name: `التقرير الأسبوعي الشامل ${today.dateShort}-${today.year}`,
      themeId: 'royal-blue',
      slides: [
        cover,
        createDefaultSlide('summary'),
        createDefaultSlide('stats'),
        createDefaultSlide('table'),
        createDefaultSlide('photos'),
        createDefaultSlide('notes'),
      ],
      updatedAt: new Date().toISOString(),
    };
  }

  if (templateKey === 'blank') {
    return {
      id: makeId('report'),
      name: `تقرير جديد ${today.dateShort}-${today.year}`,
      themeId: 'baghdad-sky',
      slides: [createDefaultSlide('cover')],
      updatedAt: new Date().toISOString(),
    };
  }

  // Default: Daily Agricultural Report (modernized version of user's reference slides)
  return {
    id: makeId('report'),
    name: `التقرير اليومي - ${today.dayName} ${today.dateShort}-${today.year}`,
    themeId: 'baghdad-sky',
    slides: [
      createDefaultSlide('cover'),
      createDefaultSlide('summary'),
      createDefaultSlide('photos'),
      createDefaultSlide('stats'),
      createDefaultSlide('notes'),
    ],
    updatedAt: new Date().toISOString(),
  };
}
