import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Layers, MonitorPlay, SlidersHorizontal } from 'lucide-react';
import {
  DEVELOPER_CREDIT_LABEL,
  DEVELOPER_PHONE,
  type ReportDocument,
  type Slide,
  type SlideType,
  type ThemeId,
} from './types/report';
import {
  createDefaultSlide,
  createInitialReport,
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
    createInitialReport()
  );
  const [hydrated, setHydrated] = useState(false);
  const [activeSlideId, setActiveSlideId] = useState<string>('');

  const [past, setPast] = useState<ReportDocument[]>([]);
  const [future, setFuture] = useState<ReportDocument[]>([]);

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

  const [captureIndex, setCaptureIndex] = useState<number | null>(null);
  const captureRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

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

  useEffect(() => {
    if (!report.slides.some((s) => s.id === activeSlideId)) {
      setActiveSlideId(report.slides[0]?.id ?? '');
    }
  }, [report.slides, activeSlideId]);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      void saveActiveReport(report);
    }, 550);
    return () => clearTimeout(t);
  }, [report, hydrated]);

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
    setMobileTab('edit');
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
  };

  const handleDeleteSlide = (id: string) => {
    if (report.slides.length <= 1) return;
    mutateReport((prev) => ({
      ...prev,
      slides: prev.slides.filter((s) => s.id !== id),
    }));
  };

  const handleBulkUpload = async (files: FileList) => {
    setBulkBusy(true);
    try {
      const processed = await processMultipleImages(files);
      if (processed.length === 0) {
        showToast('لا توجد صور صالحة');
        return;
      }
      const batches = autoBatchImagesForSlides(processed);
      const newSlides: Slide[] = batches.map((imgs) => ({
        id: makeId('slide'),
        type: 'photos',
        title: '',
        location: '',
        dateTag: '',
        images: imgs,
        layoutMode: 'auto',
        imageFit: 'cover',
        footerNote: '',
        backgroundId: 'grad-sky-breeze',
        overlayOpacity: 0,
      }));
      mutateReport((prev) => {
        const next = [...prev.slides, ...newSlides];
        return { ...prev, slides: next };
      });
      setActiveSlideId(newSlides[0].id);
      setMobileTab('canvas');
      showToast(`تمت إضافة ${newSlides.length} صفحة صور`);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleNewReport = () => {
    if (!window.confirm('بدء تقرير جديد فارغ؟')) return;
    const fresh = createInitialReport();
    setPast((p) => [...p.slice(-MAX_HISTORY + 1), report]);
    setFuture([]);
    setReport(fresh);
    setActiveSlideId(fresh.slides[0].id);
  };

  const handleOpenJson = async (file: File) => {
    try {
      const loaded = await readProjectJson(file);
      setPast((p) => [...p.slice(-MAX_HISTORY + 1), report]);
      setFuture([]);
      setReport(loaded);
      setActiveSlideId(loaded.slides[0].id);
      showToast('تم فتح الملف');
    } catch {
      showToast('تعذر فتح الملف');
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
    showToast('تم التطبيق على جميع الصفحات');
  };

  const captureSlide: SlideCaptureFn = useCallback(async (slideIdx, format) => {
    flushSync(() => {
      setCaptureIndex(slideIdx);
    });
    const node = captureRef.current;
    if (!node) throw new Error('تعذر تجهيز التصدير');
    return captureElement(node, format, 2);
  }, []);

  const handleDownloadCurrentPng = async () => {
    setPngBusy(true);
    try {
      await exportSingleSlidePng(report, activeIndex, captureSlide);
    } catch {
      showToast('تعذر حفظ الصورة');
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
    setExportProgress({ cur: 0, total: report.slides.length, text: 'جارٍ التجهيز...' });

    const onProgress = (cur: number, total: number, text: string) => {
      setExportProgress({ cur, total, text });
    };

    try {
      if (action === 'pdf') {
        await exportToPdf(report, captureSlide, onProgress);
      } else if (action === 'pptx-visual') {
        await exportToPptxVisual(report, captureSlide, onProgress);
      } else if (action === 'pptx-editable') {
        await exportToPptxEditable(report, onProgress);
      } else if (action === 'zip-images') {
        await exportAllSlidesZip(report, captureSlide, onProgress);
      }
      showToast('تم التصدير بنجاح');
      setTimeout(() => setExportOpen(false), 400);
    } catch (err) {
      setExportError(
        err instanceof Error ? `خطأ: ${err.message}` : 'حدث خطأ أثناء التصدير'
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
        <TopBar
          report={report}
          onRename={(name) => mutateReport((prev) => ({ ...prev, name }), false)}
          onSelectTheme={(themeId: ThemeId) =>
            mutateReport((prev) => ({ ...prev, themeId }))
          }
          onNewReport={handleNewReport}
          onSaveJson={() => downloadProjectJson(report)}
          onOpenJson={handleOpenJson}
          onOpenPreview={() => {
            setPreviewIndex(activeIndex);
            setPreviewOpen(true);
          }}
          onOpenExport={() => {
            setExportError(null);
            setExportOpen(true);
          }}
        />

        <main className="flex-1 min-h-0 flex lg:grid lg:grid-cols-[245px_minmax(0,1fr)_330px] overflow-hidden">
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

          <section
            className={`${
              mobileTab === 'canvas' ? 'flex w-full' : 'hidden'
            } lg:flex flex-col min-w-0 min-h-0 overflow-hidden`}
          >
            <CanvasToolbar
              slide={activeSlide}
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

        <nav className="lg:hidden grid grid-cols-3 bg-white border-t border-sky-200 px-2 py-1.5 shrink-0">
          {(
            [
              ['slides', 'الصفحات', Layers],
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

        <footer className="bg-white/95 border-t border-sky-200/80 px-4 py-1.5 flex items-center justify-center text-[11px] shrink-0">
          <span
            dir="rtl"
            className="font-bold text-slate-600 flex items-center gap-1"
          >
            <span>{DEVELOPER_CREDIT_LABEL}</span>
            <span dir="ltr" className="inline-block font-extrabold">
              {DEVELOPER_PHONE}
            </span>
          </span>
        </footer>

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

        {toast && (
          <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 bg-sky-900 text-white text-[13px] font-extrabold px-5 py-2 rounded-2xl shadow-xl border border-sky-700">
            {toast}
          </div>
        )}
      </div>

      {/* In-viewport clipped export stage — keeps browser decoding active without showing UI */}
      <div
        className="export-offscreen"
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          width: 1,
          height: 1,
          overflow: 'hidden',
          zIndex: -9999,
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        {captureSlideObj && captureIndex !== null && (
          <div ref={captureRef} style={{ width: 1280, height: 720, opacity: 1 }}>
            <SlideRenderer
              report={report}
              slide={captureSlideObj}
              slideIndex={captureIndex}
              isExport
            />
          </div>
        )}
      </div>

      {/* Print stage */}
      <div className="print-stage" aria-hidden="true">
        {report.slides.map((s, i) => (
          <div key={s.id} className="print-slide-page">
            <SlideRenderer
              report={report}
              slide={s}
              slideIndex={i}
              isExport
            />
          </div>
        ))}
      </div>
    </>
  );
}
