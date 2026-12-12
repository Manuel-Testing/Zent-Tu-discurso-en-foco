import { FileDown, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PresentationDeck, SlideData } from '../types';
import {
  PresentationSlide,
  SLIDE_DESIGN_HEIGHT,
  SLIDE_DESIGN_WIDTH,
} from './PresentationSlide';

interface PdfExportViewProps {
  deck: PresentationDeck;
  onClose: () => void;
}

type PrintMode = 'slides' | 'notes';

/**
 * Vista de impresión dedicada: cada slide ocupa exactamente una página
 * horizontal 16:9 (13.333in × 7.5in = 1280×720 px @96dpi). Opcionalmente
 * intercala una página de notas del presentador después de cada slide.
 * La salida es vectorial vía el diálogo «Guardar como PDF» del navegador.
 */
export function PdfExportView({ deck, onClose }: PdfExportViewProps) {
  const [mode, setMode] = useState<PrintMode>('slides');
  const [scale, setScale] = useState(1);
  const columnRef = useRef<HTMLDivElement | null>(null);
  const previousTitleRef = useRef<string>(document.title);

  const pages = useMemo(() => {
    const sorted = [...deck.slides].sort((a, b) => a.order - b.order);
    const out: Array<{ kind: PrintMode; slide: SlideData; key: string }> = [];
    for (const slide of sorted) {
      out.push({ kind: 'slides', slide, key: `s-${slide.order}` });
      if (mode === 'notes') {
        out.push({ kind: 'notes', slide, key: `n-${slide.order}` });
      }
    }
    return out;
  }, [deck.slides, mode]);

  /* ---- Reglas de impresión (@page 16:9) solo mientras esta vista está abierta ---- */
  useEffect(() => {
    const style = document.createElement('style');
    style.id = 'zent-pdf-export-print';
    style.textContent = `
      @page { size: 13.333333in 7.5in; margin: 0; }
      @media print {
        body * { visibility: hidden !important; }
        .pdf-export-root, .pdf-export-root * { visibility: visible !important; }
        .pdf-export-root { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
        body { margin: 0 !important; background: #fff !important; }
        .pdf-page-frame { width: ${SLIDE_DESIGN_WIDTH}px !important; height: ${SLIDE_DESIGN_HEIGHT}px !important; margin: 0 !important; overflow: hidden !important; break-after: page; page-break-after: always; }
        .pdf-page-frame:last-of-type { break-after: auto; page-break-after: auto; }
        .pdf-page-inner { transform: none !important; }
      }
    `;
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, []);

  /* ---- El PDF guardado lleva el nombre del producto como título ---- */
  useEffect(() => {
    document.title = `${deck.presentation.product} — Presentación`;
    return () => {
      document.title = previousTitleRef.current;
    };
  }, [deck.presentation.product]);

  /* ---- Escalado de la vista previa en pantalla ---- */
  useEffect(() => {
    const el = columnRef.current;
    if (!el) return;
    const update = () => setScale(Math.max(0.1, Math.min(1, el.clientWidth / SLIDE_DESIGN_WIDTH)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- Cerrar con Esc ---- */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="pdf-export-root fixed inset-0 z-[80] overflow-y-auto bg-slate-100 dark:bg-slate-950">
      {/* Barra de herramientas (no se imprime) */}
      <div className="no-print sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="min-w-0">
            <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
              Exportar PDF — {deck.presentation.product}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {pages.length} páginas horizontales 16:9. En el diálogo elige «Guardar como PDF» y
              desactiva encabezados y pies de página.
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('slides')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'slides'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Solo slides
              </button>
              <button
                type="button"
                onClick={() => setMode('notes')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'notes'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Slides + notas
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              <FileDown className="h-3.5 w-3.5" />
              Imprimir / Guardar PDF
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar exportación"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" />
              Cerrar
            </button>
          </div>
        </div>
      </div>

      {/* Vista previa de páginas */}
      <div ref={columnRef} className="mx-auto max-w-[1100px] space-y-6 px-5 py-8">
        {pages.map((page) => (
          <div key={page.key} className="space-y-1.5">
            <div className="no-print flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
              <span className="font-mono tabular-nums">
                Página {pages.indexOf(page) + 1} / {pages.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{page.kind === 'notes' ? 'Notas del presentador' : `Slide ${page.slide.order}`}</span>
            </div>
            <div
              className="pdf-page-frame relative overflow-hidden rounded-lg shadow-md ring-1 ring-slate-200 dark:ring-slate-800 bg-white dark:bg-slate-900"
              style={{ width: SLIDE_DESIGN_WIDTH * scale, height: SLIDE_DESIGN_HEIGHT * scale }}
            >
              <div
                className="pdf-page-inner absolute left-0 top-0 origin-top-left"
                style={{
                  width: SLIDE_DESIGN_WIDTH,
                  height: SLIDE_DESIGN_HEIGHT,
                  transform: `scale(${scale})`,
                }}
              >
                {page.kind === 'slides' ? (
                  <PresentationSlide slide={page.slide} productName={deck.presentation.product} />
                ) : (
                  <NotesPage slide={page.slide} productName={deck.presentation.product} />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Página de notas del presentador (misma medida 16:9 que el slide). */
function NotesPage({ slide, productName }: { slide: SlideData; productName: string }) {
  return (
    <div className="flex h-full w-full flex-col rounded-2xl bg-white text-slate-900 shadow-2xl ring-1 ring-black/10 dark:bg-slate-900 dark:text-white dark:ring-white/10">
      <div className="flex items-center justify-between gap-6 px-12 pt-9 pb-4">
        <div className="flex items-center gap-3 text-[15px]">
          <span className="font-mono font-bold text-blue-700 dark:text-blue-400 tabular-nums">
            {String(slide.order).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Notas del presentador
          </span>
        </div>
        <span className="text-[15px] font-medium text-slate-400 dark:text-slate-500">
          {productName}
        </span>
      </div>
      <div className="mx-12 border-t border-slate-100 dark:border-slate-800" />

      <div className="flex flex-1 flex-col justify-center px-12 pb-10">
        <h2 className="font-display text-[34px] font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
          {slide.title}
        </h2>
        <p className="mt-5 max-w-4xl text-[24px] leading-[1.6] text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
          {slide.presenter_notes}
        </p>
        {slide.visual_hint && (
          <p className="mt-8 border-t border-slate-100 dark:border-slate-800 pt-4 text-[15px] text-slate-400 dark:text-slate-500">
            Referencia visual: {slide.visual_hint}
          </p>
        )}
      </div>
    </div>
  );
}
