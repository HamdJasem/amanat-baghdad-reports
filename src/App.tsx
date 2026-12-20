import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Layers, MonitorPlay, SlidersHorizontal } from 'lucide-react';
import {
  DEVELOPER_CREDIT,
  type ReportDocument,
  type Slide,
  type SlideType,
  type ThemeId,
} from './types/report';
import {
  createDefaultSlide,
  createTemplateReport,
  getTodayArabicDate,
  makeId,
} from './data/presets';
import { processMultipleImages } from './utils/imageProcessor';
import { autoBatchImagesForSlides } from './utils/smartImageGrid';
import {
  downloadProjectJson,
  loadActiveReport,
  readProjectJson,
  saveActiveReport,
} from './utils/storage';
import {
  captureElement,
  exportAllSlidesZip,
  exportSingleSlidePng,
  exportToPdf,
  exportToPptxEditable,
  exportToPptxVisual,
  type SlideCaptureFn,
} from './utils/exporters';
import { ScaledSlidePreview } from './components/slides/ScaledSlidePreview';
import { SlideRenderer } from './components/slides/SlideRenderer';
import { TopBar } from './components/editor/TopBar';
import { SlideFilmstrip } from './components/editor/SlideFilmstrip';
import { CanvasToolbar } from './components/editor/CanvasToolbar';
import { SlideEditorPanel } from './components/editor/SlideEditorPanel';
import { AddSlideModal } from './components/editor/AddSlideModal';
import { PresentationModal } from './components/editor/PresentationModal';
import { ExportModal, type ExportAction } from './components/editor/ExportModal';

const MAX_HISTORY = 25;

export default function App() {
  const [report, setReport] = useState<ReportDocument>(() =>
    createTemplateReport('daily-agri')
  );
  const [hydrated, setHydrated] = useState(false);
  const [activeSlideId, setActiveSlideId] = useState<string>('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  // Undo / Redo stacks
  const [past, setPast] = useState<ReportDocument[]>([]);
  const [future, setFuture] = useState<ReportDocument[]>([]);

  // Modals & UI states
  const [addOpen, setAddOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportProgress, setExportProgress] = useState({ cur: 0, total: 1, text: '' });
  const [exportError, setExportError] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [pngBusy, setPngBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'slides' | 'canvas' | 'edit'>('canvas');

  // Offscreen render target for crisp 2x export capture
  const [captureIndex, setCaptureIndex] = useState<number | null>(null);
  const captureRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Load saved report from IndexedDB on startup
  useEffect(() => {
    let mounted = true;
    (async () => {
      const saved = await loadActiveReport();
      if (mounted && saved && Array.isArray(saved.slides) && saved.slides.length > 0) {
        setReport(saved);
        setActiveSlideId(saved.slides[0].id);
      } else if (mounted) {
        setActiveSlideId((prev) => prev || report.slides[0].id);
      }
      if (mounted) setHydrated(true);
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ensure activeSlideId always points to a valid slide
  useEffect(() => {
    if (!report.slides.some((s) => s.id === activeSlideId)) {
      setActiveSlideId(report.slides[0]?.id ?? '');
    }
  }, [report.slides, activeSlideId]);

  // Debounced auto-save to IndexedDB
  useEffect(() => {
    if (!hydrated) return;
    setSaveStatus('saving');
    const t = setTimeout(async () => {
      await saveActiveReport(report);
      setSaveStatus('saved');
    }, 550);
    return () => clearTimeout(t);
  }, [report, hydrated]);

  // Mutate helper with undo history
  const mutateReport = useCallback(
    (updater: (prev: ReportDocument) => ReportDocument, recordHistory = true) => {
      setReport((prev) => {
        const next = { ...updater(prev), updatedAt: new Date().toISOString() };
        if (recordHistory) {
          setPast((p) => [...p.slice(-MAX_HISTORY + 1), prev]);
          setFuture([]);
        }
        return next;
      });
    },
    []
  );

  const handleUndo = () => {
    if (past.length === 0) return;
    const prevDoc = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [report, ...f.slice(0, MAX_HISTORY - 1)]);
    setReport(prevDoc);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const nextDoc = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p.slice(-MAX_HISTORY + 1), report]);
    setReport(nextDoc);
  };

  const activeIndex = Math.max(
    0,
    report.slides.findIndex((s) => s.id === activeSlideId)
  );
  const activeSlide = report.slides[activeIndex] ?? report.slides[0];

  const handleUpdateSlide = (patch: Partial<Slide>) => {
    mutateReport((prev) => ({
      ...prev,
      slides: prev.slides.map((s) =>
        s.id === activeSlide.id ? ({ ...s, ...patch } as Slide) : s
      ),
    }));
  };

  const handleAddSlide = (type: SlideType) => {
    const newSlide = createDefaultSlide(type);
    mutateReport((prev) => {
      const insertAt = Math.min(prev.slides.length, activeIndex + 1);
      const nextSlides = [...prev.slides];
      nextSlides.splice(insertAt, 0, newSlide);
      return { ...prev, slides: nextSlides };
    });
    setActiveSlideId(newSlide.id);
    setMobileTab('canvas');
    showToast('تمت إضافة صفحة جديدة إلى التقرير');
  };

  const handleMoveSlide = (id: string, dir: -1 | 1) => {
    mutateReport((prev) => {
      const idx = prev.slides.findIndex((s) => s.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.slides.length) return prev;
      const arr = [...prev.slides];
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      return { ...prev, slides: arr };
    });
  };

  const handleDuplicateSlide = (id: string) => {
    const source = report.slides.find((s) => s.id === id);
    if (!source) return;
    const clone: Slide = {
      ...JSON.parse(JSON.stringify(source)),
      id: makeId('slide'),
    };
    mutateReport((prev) => {
      const idx = prev.slides.findIndex((s) => s.id === id);
      const arr = [...prev.slides];
      arr.splice(idx + 1, 0, clone);
      return { ...prev, slides: arr };
    });
    setActiveSlideId(clone.id);
    showToast('تم نسخ الشريحة بنجاح');
  };

  const handleDeleteSlide = (id: string) => {
    if (report.slides.length <= 1) return;
    mutateReport((prev) => ({
      ...prev,
      slides: prev.slides.filter((s) => s.id !== id),
    }));
    showToast('تم حذف الشريحة');
  };

  const handleBulkUpload = async (files: FileList) => {
    setBulkBusy(true);
    try {
      const processed = await processMultipleImages(files);
      if (processed.length === 0) {
        showToast('لم يتم العثور على صور صالحة');
        return;
      }
      const batches = autoBatchImagesForSlides(processed);
      const today = getTodayArabicDate();
      const newSlides: Slide[] = batches.map((imgs, i) => ({
        id: makeId('slide'),
        type: 'photos',
        title:
          batches.length === 1
            ? 'صور الأعمال الميدانية'
            : `صور الأعمال الميدانية (${i + 1})`,
        location: 'مواقع متفرقة — أمانة بغداد',
        dateTag: `${today.dateShort}/${today.year}`,
        images: imgs,
        layoutMode: 'auto',
        imageFit: 'cover',
        footerNote: '',
        backgroundId: 'grad-sky-breeze',
        overlayOpacity: 0,
      }));
      mutateReport((prev) => {
        // Insert before closing slide if last slide is closing
        const lastIsClosing =
          prev.slides.length > 0 &&
          prev.slides[prev.slides.length - 1].type === 'notes';
        const next = [...prev.slides];
        const insertAt = lastIsClosing ? next.length - 1 : next.length;
        next.splice(insertAt, 0, ...newSlides);
        return { ...prev, slides: next };
      });
      setActiveSlideId(newSlides[0].id);
      setMobileTab('canvas');
      showToast(
        `تم ترتيب ${processed.length} صورة تلقائياً في ${newSlides.length} شريحة!`
      );
    } finally {
      setBulkBusy(false);
    }
  };

  const handleApplyTemplate = (
    key: 'daily-agri' | 'quick-field' | 'weekly-full' | 'blank'
  ) => {
    if (
      !window.confirm(
        'سيتم استبدال التقرير الحالي بالقالب الجديد. هل تريد المتابعة؟'
      )
    ) {
      return;
    }
    const fresh = createTemplateReport(key);
    setPast((p) => [...p.slice(-MAX_HISTORY + 1), report]);
    setFuture([]);
    setReport(fresh);
    setActiveSlideId(fresh.slides[0].id);
    showToast('تم تحميل القالب الجديد');
  };

  const handleOpenJson = async (file: File) => {
    try {
      const loaded = await readProjectJson(file);
      setPast((p) => [...p.slice(-MAX_HISTORY + 1), report]);
      setFuture([]);
      setReport(loaded);
      setActiveSlideId(loaded.slides[0].id);
      showToast('تم فتح ملف التقرير بنجاح');
    } catch {
      showToast('تعذر فتح الملف — تأكد أنه ملف مشروع صالح (.json)');
    }
  };

  const handleApplyBackgroundToAll = (
    backgroundId: string,
    customBackground?: string,
    overlayOpacity?: number
  ) => {
    mutateReport((prev) => ({
      ...prev,
      slides: prev.slides.map((s) => ({
        ...s,
        backgroundId,
        customBackground,
        overlayOpacity: overlayOpacity ?? s.overlayOpacity,
      })),
    }));
    showToast('تم تطبيق الخلفية على جميع الشرائح');
  };

  // Capture slide via dedicated offscreen 1280x720 node
  const captureSlide: SlideCaptureFn = useCallback(async (slideIdx, format) => {
    flushSync(() => {
      setCaptureIndex(slideIdx);
    });
    const node = captureRef.current;
    if (!node) throw new Error('تعذر تجهيز مساحة التصدير');
    return captureElement(node, format, 2);
  }, []);

  const handleDownloadCurrentPng = async () => {
    setPngBusy(true);
    try {
      await exportSingleSlidePng(report, activeIndex, captureSlide);
      showToast('تم تحميل صورة الشريحة بنجاح');
    } catch {
      showToast('حدث خطأ أثناء تجهيز الصورة');
    } finally {
      setCaptureIndex(null);
      setPngBusy(false);
    }
  };

  const handleRunExport = async (action: ExportAction) => {
    setExportError(null);
    if (action === 'print') {
      setExportOpen(false);
      setTimeout(() => window.print(), 180);
      return;
    }

    setExportBusy(true);
    setExportProgress({ cur: 0, total: report.slides.length, text: 'جارٍ التحضير...' });

    const onProgress = (cur: number, total: number, text: string) => {
      setExportProgress({ cur, total, text });
    };

    try {
      if (action === 'pdf') {
        await exportToPdf(report, captureSlide, onProgress);
        showToast('تم تصدير ملف PDF بنجاح!');
      } else if (action === 'pptx-visual') {
        await exportToPptxVisual(report, captureSlide, onProgress);
        showToast('تم تصدير عرض PowerPoint المطابق بنجاح!');
      } else if (action === 'pptx-editable') {
        await exportToPptxEditable(report, onProgress);
        showToast('تم تصدير عرض PowerPoint القابل للتعديل!');
      } else if (action === 'zip-images') {
        await exportAllSlidesZip(report, captureSlide, onProgress);
        showToast('تم تحميل جميع الصور في ملف ZIP!');
      }
      setTimeout(() => setExportOpen(false), 450);
    } catch (err) {
      setExportError(
        err instanceof Error
          ? `حدث خطأ أثناء التصدير: ${err.message}`
          : 'حدث خطأ غير متوقع أثناء التصدير'
      );
    } finally {
      setCaptureIndex(null);
      setExportBusy(false);
    }
  };

  const captureSlideObj =
    captureIndex !== null ? report.slides[captureIndex] : null;

  return (
    <>
      <div className="app-shell h-full flex flex-col overflow-hidden bg-gradient-to-br from-sky-50 via-blue-50/70 to-cyan-50/60">
        {/* Top Bar */}
        <TopBar
          report={report}
          onRename={(name) => mutateReport((prev) => ({ ...prev, name }), false)}
          onSelectTheme={(themeId: ThemeId) =>
            mutateReport((prev) => ({ ...prev, themeId }))
          }
          onApplyTemplate={handleApplyTemplate}
          onSaveJson={() => {
            downloadProjectJson(report);
            showToast('تم حفظ نسخة احتياطية (.json)');
          }}
          onOpenJson={handleOpenJson}
          onOpenPreview={() => {
            setPreviewIndex(activeIndex);
            setPreviewOpen(true);
          }}
          onOpenExport={() => {
            setExportError(null);
            setExportOpen(true);
          }}
          saveStatus={saveStatus}
        />

        {/* Main 3-column Studio Workspace (Desktop) / Tabbed (Mobile) */}
        <main className="flex-1 min-h-0 flex lg:grid lg:grid-cols-[265px_minmax(0,1fr)_345px] overflow-hidden">
          {/* Right Sidebar (RTL first): Slide Filmstrip */}
          <div
            className={`${
              mobileTab === 'slides' ? 'block w-full' : 'hidden'
            } lg:block h-full min-h-0`}
          >
            <SlideFilmstrip
              report={report}
              activeSlideId={activeSlide.id}
              onSelectSlide={(id) => {
                setActiveSlideId(id);
                setMobileTab('canvas');
              }}
              onMoveSlide={handleMoveSlide}
              onDuplicateSlide={handleDuplicateSlide}
              onDeleteSlide={handleDeleteSlide}
              onOpenAddModal={() => setAddOpen(true)}
              onBulkUploadImages={handleBulkUpload}
              bulkBusy={bulkBusy}
            />
          </div>

          {/* Center: Live Slide Stage */}
          <section
            className={`${
              mobileTab === 'canvas' ? 'flex w-full' : 'hidden'
            } lg:flex flex-col min-w-0 min-h-0 overflow-hidden`}
          >
            <CanvasToolbar
              slide={activeSlide}
              slideIndex={activeIndex}
              totalSlides={report.slides.length}
              canUndo={past.length > 0}
              canRedo={future.length > 0}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onUpdateSlide={handleUpdateSlide}
              onApplyBackgroundToAll={handleApplyBackgroundToAll}
              onDownloadCurrentPng={handleDownloadCurrentPng}
              downloadingPng={pngBusy}
            />

            <div className="flex-1 min-h-0 overflow-auto p-3 sm:p-6 flex items-center justify-center">
              <div className="w-full max-w-[1060px] rounded-2xl overflow-hidden shadow-[0_20px_54px_rgba(3,105,161,0.18)] border-2 border-white bg-white">
                <ScaledSlidePreview>
                  <SlideRenderer
                    report={report}
                    slide={activeSlide}
                    slideIndex={activeIndex}
                  />
                </ScaledSlidePreview>
              </div>
            </div>
          </section>

          {/* Left Sidebar (RTL last): Active Slide Editor */}
          <div
            className={`${
              mobileTab === 'edit' ? 'block w-full' : 'hidden'
            } lg:block h-full min-h-0`}
          >
            <SlideEditorPanel
              slide={activeSlide}
              customLogo={report.customLogo}
              onUpdateSlide={handleUpdateSlide}
              onUpdateLogo={(customLogo) =>
                mutateReport((prev) => ({ ...prev, customLogo }))
              }
            />
          </div>
        </main>

        {/* Mobile Bottom Switcher */}
        <nav className="lg:hidden grid grid-cols-3 bg-white border-t border-sky-200 px-2 py-1.5 shrink-0">
          {(
            [
              ['slides', 'الشرائح', Layers],
              ['canvas', 'المعاينة', MonitorPlay],
              ['edit', 'التعديل', SlidersHorizontal],
            ] as const
          ).map(([tab, label, Icon]) => {
            const active = mobileTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setMobileTab(tab)}
                className={`cursor-pointer flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-black transition-colors ${
                  active ? 'bg-sky-100 text-sky-800' : 'text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Slim App Footer */}
        <footer className="bg-white/95 border-t border-sky-200/80 px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
          <span className="font-bold text-sky-800">
            منصة إعداد تقارير أمانة بغداد — جميع البيانات والصور تبقى داخل جهازك بأمان
          </span>
          <span dir="ltr" className="font-bold text-slate-600">
            {DEVELOPER_CREDIT}
          </span>
        </footer>

        {/* Modals */}
        <AddSlideModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onPickType={handleAddSlide}
        />

        <PresentationModal
          open={previewOpen}
          report={report}
          index={previewIndex}
          onIndexChange={setPreviewIndex}
          onClose={() => setPreviewOpen(false)}
        />

        <ExportModal
          open={exportOpen}
          busy={exportBusy}
          progressCurrent={exportProgress.cur}
          progressTotal={exportProgress.total}
          statusText={exportProgress.text}
          errorText={exportError}
          onClose={() => setExportOpen(false)}
          onRunExport={handleRunExport}
        />

        {/* Toast notification */}
        {toast && (
          <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 bg-sky-900 text-white text-[13px] font-extrabold px-5 py-2.5 rounded-2xl shadow-xl border border-sky-700 animate-bounce-once">
            {toast}
          </div>
        )}
      </div>

      {/* Off-screen fixed 1280x720 render stage for crisp exports */}
      <div
        className="export-offscreen"
        style={{
          position: 'fixed',
          left: -99999,
          top: 0,
          width: 1280,
          height: 720,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
        aria-hidden="true"
      >
        {captureSlideObj && captureIndex !== null && (
          <div ref={captureRef} style={{ width: 1280, height: 720 }}>
            <SlideRenderer
              report={report}
              slide={captureSlideObj}
              slideIndex={captureIndex}
            />
          </div>
        )}
      </div>

      {/* Print-only full report stage */}
      <div className="print-stage" aria-hidden="true">
        {report.slides.map((s, i) => (
          <div key={s.id} className="print-slide-page">
            <SlideRenderer report={report} slide={s} slideIndex={i} />
          </div>
        ))}
      </div>
    </>
  );
}
