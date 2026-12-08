import { ChevronLeft, ChevronRight, Eye, EyeOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PresentationDeck } from '../types';
import { SlideCanvas } from './SlideCanvas';

interface PresentationModeProps {
  deck: PresentationDeck;
  initialSlideOrder: number;
  onClose: () => void;
}

export function PresentationMode({
  deck,
  initialSlideOrder,
  onClose,
}: PresentationModeProps) {
  const [currentOrder, setCurrentOrder] = useState(initialSlideOrder);
  const [showNotes, setShowNotes] = useState(true);

  const currentSlide =
    deck.slides.find((s) => s.order === currentOrder) || deck.slides[0];

  const goPrev = () => {
    setCurrentOrder((prev) => Math.max(1, prev - 1));
  };

  const goNext = () => {
    setCurrentOrder((prev) => Math.min(deck.slides.length, prev + 1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setCurrentOrder((prev) => Math.min(deck.slides.length, prev + 1));
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentOrder((prev) => Math.max(1, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deck.slides.length, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900 text-white">
      {/* Top Control Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-800 px-6 py-3.5">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-display font-bold text-white">
            {deck.presentation.product}
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="max-w-md truncate text-slate-400">
            {deck.presentation.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700"
          >
            {showNotes ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showNotes ? 'Ocultar notas' : 'Ver notas'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700"
          >
            <X className="h-3.5 w-3.5" />
            Salir (Esc)
          </button>
        </div>
      </div>

      {/* Main Slide Area */}
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 py-4 sm:px-8 sm:py-6">
        <div className="w-full max-w-[1600px] space-y-4">
          <SlideCanvas
            slide={currentSlide}
            productName={deck.presentation.product}
            fullscreen
          />

          {showNotes && (
            <div className="rounded-xl border border-slate-800 bg-slate-800/70 px-6 py-4">
              <div className="mb-1 text-xs font-semibold text-blue-400">
                Guion del presentador
              </div>
              <p className="text-sm leading-relaxed text-slate-200">
                {currentSlide.presenter_notes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation Strip */}
      <div className="flex shrink-0 items-center justify-between border-t border-slate-800 px-6 py-3">
        <button
          type="button"
          onClick={goPrev}
          disabled={currentOrder <= 1}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-700 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </button>

        <div className="hidden items-center gap-1.5 md:flex">
          {deck.slides.map((s) => (
            <button
              key={s.order}
              type="button"
              onClick={() => setCurrentOrder(s.order)}
              className={`h-8 w-8 rounded-md font-mono text-xs tabular-nums transition-colors ${
                s.order === currentOrder
                  ? 'bg-blue-700 font-semibold text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {s.order}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={currentOrder >= deck.slides.length}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-40"
        >
          Siguiente
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
