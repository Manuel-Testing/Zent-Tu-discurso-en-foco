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
    <div className="fixed inset-0 z-50 bg-slate-900 text-white flex flex-col">
      {/* Top Control Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 px-6 py-3.5">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-display font-bold text-white">
            {deck.presentation.product}
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="text-slate-400 truncate max-w-md">
            {deck.presentation.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            {showNotes ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showNotes ? 'Ocultar notas' : 'Ver notas'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" />
            Salir (Esc)
          </button>
        </div>
      </div>

      {/* Main Slide Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col items-center justify-center">
        <div className="w-full max-w-6xl space-y-4">
          <SlideCanvas
            slide={currentSlide}
            productName={deck.presentation.product}
            fullscreen
          />

          {showNotes && (
            <div className="rounded-xl border border-slate-800 bg-slate-800/70 px-6 py-4">
              <div className="text-xs font-semibold text-blue-400 mb-1">
                Guion del presentador
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {currentSlide.presenter_notes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation Strip */}
      <div className="border-t border-slate-800 px-6 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={goPrev}
          disabled={currentOrder <= 1}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </button>

        <div className="hidden md:flex items-center gap-1.5">
          {deck.slides.map((s) => (
            <button
              key={s.order}
              type="button"
              onClick={() => setCurrentOrder(s.order)}
              className={`h-8 w-8 rounded-md font-mono text-xs tabular-nums transition-colors ${
                s.order === currentOrder
                  ? 'bg-blue-700 text-white font-semibold'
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
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
        >
          Siguiente
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
