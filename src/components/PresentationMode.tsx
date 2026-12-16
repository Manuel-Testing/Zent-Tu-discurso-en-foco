import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Grid3x3,
  Maximize2,
  Minimize2,
  Timer,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PresentationDeck, SlideData } from '../types';
import {
  PresentationSlide,
  SLIDE_DESIGN_HEIGHT,
  SLIDE_DESIGN_WIDTH,
} from './PresentationSlide';

interface PresentationModeProps {
  deck: PresentationDeck;
  initialSlideOrder: number;
  onClose: () => void;
}

function formatElapsed(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PresentationMode({
  deck,
  initialSlideOrder,
  onClose,
}: PresentationModeProps) {
  const total = deck.slides.length;
  const [currentOrder, setCurrentOrder] = useState(initialSlideOrder);
  const [notesOpen, setNotesOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [uiVisible, setUiVisible] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [scale, setScale] = useState(1);
  const [fsActive, setFsActive] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const userToggledFsRef = useRef(false);
  const suppressFsCloseRef = useRef(false);
  const touchXRef = useRef<number | null>(null);

  const currentSlide: SlideData =
    deck.slides.find((s) => s.order === currentOrder) || deck.slides[0];

  const goPrev = useCallback(() => {
    setCurrentOrder((prev) => Math.max(1, prev - 1));
  }, []);

  const goNext = useCallback(() => {
    setCurrentOrder((prev) => Math.min(total, prev + 1));
  }, [total]);

  /* ---- Escalado del slide 16:9 para llenar el área disponible ---- */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth / SLIDE_DESIGN_WIDTH;
      const h = el.clientHeight / SLIDE_DESIGN_HEIGHT;
      setScale(Math.max(0.1, Math.min(w, h)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- Cronómetro de la reunión ---- */
  useEffect(() => {
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  /* ---- Controles auto-ocultables tras 3.2 s de inactividad ---- */
  const bumpActivity = useCallback(() => {
    setUiVisible(true);
    if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setUiVisible(false), 3200);
  }, []);

  useEffect(() => {
    bumpActivity();
    window.addEventListener('mousemove', bumpActivity);
    window.addEventListener('touchstart', bumpActivity);
    window.addEventListener('click', bumpActivity);
    window.addEventListener('keydown', bumpActivity);
    return () => {
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
      window.removeEventListener('mousemove', bumpActivity);
      window.removeEventListener('touchstart', bumpActivity);
      window.removeEventListener('click', bumpActivity);
      window.removeEventListener('keydown', bumpActivity);
    };
  }, [bumpActivity]);

  /* ---- Pantalla completa nativa del navegador ---- */
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      userToggledFsRef.current = true;
      document.exitFullscreen().catch(() => {
        // Ignorar: el navegador puede rechazar la salida
      });
    } else {
      const p = rootRef.current?.requestFullscreen?.();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Sin permiso de pantalla completa (p. ej. iframe): seguir en ventana
        });
      }
    }
  }, []);

  const handleExit = useCallback(() => {
    suppressFsCloseRef.current = true;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {
        // Ignorar
      });
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    const el = rootRef.current;
    if (el && !document.fullscreenElement) {
      const p = el.requestFullscreen?.();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Sin permiso de pantalla completa: continuar en ventana
        });
      }
    }
    return () => {
      if (document.fullscreenElement) {
        suppressFsCloseRef.current = true;
        document.exitFullscreen().catch(() => {
          // Ignorar
        });
      }
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setFsActive(Boolean(document.fullscreenElement));
      if (document.fullscreenElement) return;
      if (suppressFsCloseRef.current || userToggledFsRef.current) {
        userToggledFsRef.current = false;
        return;
      }
      // El usuario salió de pantalla completa (p. ej. con Esc): cerrar el modo presentación.
      onClose();
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [onClose]);

  /* ---- Teclado ---- */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (overviewOpen) {
        if (e.key === 'Escape' || e.key.toLowerCase() === 'g') {
          e.preventDefault();
          setOverviewOpen(false);
        }
        return;
      }
      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          handleExit();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
          e.preventDefault();
          goNext();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          goPrev();
          break;
        case 'Home':
          e.preventDefault();
          setCurrentOrder(1);
          break;
        case 'End':
          e.preventDefault();
          setCurrentOrder(total);
          break;
        default:
          if (e.key.toLowerCase() === 'n') {
            setNotesOpen((v) => !v);
          } else if (e.key.toLowerCase() === 'g') {
            setOverviewOpen(true);
          } else if (e.key.toLowerCase() === 'f') {
            toggleFullscreen();
          }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, handleExit, overviewOpen, toggleFullscreen, total]);

  /* ---- Swipe táctil ---- */
  const onTouchStart = (e: React.TouchEvent) => {
    touchXRef.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchXRef.current;
    touchXRef.current = null;
    if (start === null) return;
    const dx = e.changedTouches[0].clientX - start;
    if (dx < -50) goNext();
    else if (dx > 50) goPrev();
  };

  const controlsClass = `transition-opacity duration-300 ${
    uiVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
  }`;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 flex flex-col zent-aurora-dark text-white select-none"
    >
      {/* Área del slide (llena el alto disponible) */}
      <div
        ref={stageRef}
        className="relative min-h-0 flex-1 overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Slide 16:9 escalado para llenar la pantalla */}
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: SLIDE_DESIGN_WIDTH,
            height: SLIDE_DESIGN_HEIGHT,
            transform: `translate(-50%, -50%) scale(${scale})`,
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentOrder}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full"
            >
              <PresentationSlide slide={currentSlide} productName={deck.presentation.product} totalSlides={total} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Zonas de clic: cuarto izquierdo = anterior, resto = siguiente */}
        <button
          type="button"
          aria-label="Slide anterior"
          onClick={goPrev}
          className="absolute inset-y-0 left-0 z-10 w-1/4"
        />
        <button
          type="button"
          aria-label="Slide siguiente"
          onClick={goNext}
          className="absolute inset-y-0 right-0 z-10 w-3/4"
        />

        {/* Flechas laterales */}
        <button
          type="button"
          onClick={goPrev}
          disabled={currentOrder <= 1}
          aria-label="Slide anterior"
          className={`absolute left-4 top-1/2 z-20 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-slate-950/50 text-white backdrop-blur-sm transition hover:bg-slate-950/70 disabled:opacity-25 ${controlsClass}`}
        >
          <ChevronLeft className="h-8 w-8" />
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={currentOrder >= total}
          aria-label="Slide siguiente"
          className={`absolute right-4 top-1/2 z-20 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-slate-950/50 text-white backdrop-blur-sm transition hover:bg-slate-950/70 disabled:opacity-25 ${controlsClass}`}
        >
          <ChevronRight className="h-8 w-8" />
        </button>

        {/* Barra superior flotante */}
        <div
          className={`absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 bg-gradient-to-b from-slate-950/95 via-slate-950/60 to-transparent px-5 pb-8 pt-3.5 ${controlsClass}`}
        >
          <div className="flex min-w-0 items-center gap-3 text-sm">
            <span className="font-display font-bold text-white">{deck.presentation.product}</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="max-w-md truncate text-slate-300">{deck.presentation.title}</span>
            <span className="ml-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-xs tabular-nums text-slate-200">
              {String(currentOrder).padStart(2, '0')} / {total}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 font-mono text-xs tabular-nums text-slate-300 sm:inline-flex">
              <Timer className="h-3.5 w-3.5" />
              {formatElapsed(elapsed)}
            </span>

            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              aria-label={notesOpen ? 'Ocultar notas' : 'Ver notas'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            >
              {notesOpen ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              Notas
            </button>

            <button
              type="button"
              onClick={() => setOverviewOpen(true)}
              aria-label="Vista general de slides"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            >
              <Grid3x3 className="h-3.5 w-3.5" />
              Vista
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Alternar pantalla completa"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            >
              {fsActive ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleExit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-red-500/20 hover:text-red-200"
            >
              <X className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>

        {/* Vista general (minimapa) */}
        {overviewOpen && (
          <div className="absolute inset-0 z-40 overflow-y-auto bg-slate-950/95 backdrop-blur-sm">
            <div className="mx-auto max-w-6xl px-6 py-16">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Vista general · {total} slides
                </h3>
                <button
                  type="button"
                  onClick={() => setOverviewOpen(false)}
                  aria-label="Cerrar vista general"
                  className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {deck.slides.map((s) => {
                  const isActive = s.order === currentOrder;
                  return (
                    <button
                      key={s.order}
                      type="button"
                      onClick={() => {
                        setCurrentOrder(s.order);
                        setOverviewOpen(false);
                      }}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        isActive
                          ? 'border-blue-500 bg-blue-500/15'
                          : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'
                      }`}
                    >
                      <div className="font-mono text-xs font-bold tabular-nums text-blue-400">
                        {String(s.order).padStart(2, '0')}
                      </div>
                      <div className="mt-1 text-[13px] font-semibold text-white">
                        {deck.presentation.product}
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {s.title || s.subtitle || 'Slide sin contenido'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Guion del presentador (no reduce el área del slide hasta abrirse) */}
      {notesOpen && (
        <div className="max-h-[30vh] shrink-0 overflow-y-auto border-t border-slate-700/80 bg-slate-900/95 px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs font-semibold text-blue-400">
              Guion del presentador · Slide {String(currentOrder).padStart(2, '0')}
            </div>
            <button
              type="button"
              onClick={() => setNotesOpen(false)}
              aria-label="Cerrar notas"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 max-w-5xl text-[15px] leading-relaxed text-slate-200">
            {currentSlide.presenter_notes || 'Sin notas para este slide.'}
          </p>
        </div>
      )}

      {/* Barra de progreso */}
      <div className="h-1.5 shrink-0 bg-slate-800">
        <div
          className="h-full bg-blue-600 transition-all duration-300"
          style={{ width: `${(currentOrder / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
