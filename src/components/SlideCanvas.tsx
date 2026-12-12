import { Check, Image as ImageIcon, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { SLIDE_STRUCTURE_META } from '../data/slideStructure';
import { SlideData } from '../types';
import { compressImageFile } from '../utils/imageCompression';
import { SlideImage } from './SlideImage';
import { SlideVisualMockup } from './SlideVisualMockup';

interface SlideCanvasProps {
  slide: SlideData;
  productName: string;
  onUpdateSlide?: (updated: SlideData) => void;
}

export function renderTextWithPendingHighlight(text: string) {
  const parts = text.split(/(\[PENDIENTE[^\]]*\])/gi);
  return parts.map((part, idx) => {
    if (/^\[PENDIENTE[^\]]*\]$/i.test(part)) {
      return (
        <span
          key={idx}
          className="inline rounded bg-amber-100 dark:bg-amber-950/70 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-amber-900 dark:text-amber-200"
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function SlideCanvas({
  slide,
  productName,
  onUpdateSlide,
}: SlideCanvasProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<SlideData>(slide);
  const [imageError, setImageError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const meta = SLIDE_STRUCTURE_META.find((m) => m.order === slide.order);
  const isComparisonSlide =
    slide.type === 'competencia' && slide.comparison_rows && slide.comparison_rows.length > 0;

  const startEditing = () => {
    setDraft(JSON.parse(JSON.stringify(slide)) as SlideData);
    setIsEditing(true);
  };

  const saveEdits = () => {
    if (onUpdateSlide) {
      onUpdateSlide({
        ...draft,
        bullets: draft.bullets.map((b) => b.trim()).filter(Boolean),
      });
    }
    setIsEditing(false);
  };

  const cancelEdits = () => {
    setIsEditing(false);
    setImageError(null);
  };

  const handleImageSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError(null);
    try {
      const dataUrl = await compressImageFile(file);
      setDraft((d) => ({ ...d, image: dataUrl }));
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'No se pudo procesar la imagen.');
    }
    e.target.value = '';
  };

  if (isEditing && onUpdateSlide) {
    return (
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 transition-colors">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              {String(slide.order).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span>Editando {meta?.label || slide.type}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cancelEdits}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              Cancelar
            </button>
            <button
              type="button"
              onClick={saveEdits}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Check className="h-3.5 w-3.5" />
              Guardar cambios
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Título (máximo {slide.order === 12 ? 5 : 8} palabras)
            </label>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Subtítulo (1 línea con beneficio)
            </label>
            <input
              type="text"
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Puntos clave (2 a 4 frases completas)
            </label>
            <button
              type="button"
              onClick={() => setDraft({ ...draft, bullets: [...draft.bullets, ''] })}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:text-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar punto
            </button>
          </div>
          <div className="space-y-2">
            {draft.bullets.map((bullet, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={bullet}
                  onChange={(e) => {
                    const next = [...draft.bullets];
                    next[idx] = e.target.value;
                    setDraft({ ...draft, bullets: next });
                  }}
                  className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                />
                {draft.bullets.length > 1 && (
                  <button
                    type="button"
                    aria-label="Eliminar punto"
                    onClick={() => {
                      const next = draft.bullets.filter((_, i) => i !== idx);
                      setDraft({ ...draft, bullets: next });
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-500 hover:text-red-600 hover:border-red-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {draft.type === 'cierre' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Texto del botón (CTA)
            </label>
            <input
              type="text"
              value={draft.cta_label || ''}
              onChange={(e) => setDraft({ ...draft, cta_label: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Imagen real del producto (opcional — sustituye el gráfico de esta slide)
          </label>
          <div className="flex items-start gap-3">
            {draft.image && (
              <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-1">
                <img
                  src={draft.image}
                  alt="Vista previa de la imagen de la slide"
                  className="h-full w-full rounded object-contain"
                />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/40 px-3.5 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/70 transition-colors"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                {draft.image ? 'Cambiar imagen' : 'Subir imagen'}
              </button>
              {draft.image && (
                <button
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, image: undefined }))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 hover:border-red-200 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Quitar imagen
                </button>
              )}
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelected}
                className="hidden"
                aria-label="Subir imagen de la slide"
              />
            </div>
          </div>
          {imageError && (
            <p role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
              {imageError}
            </p>
          )}
          <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">
            PNG, JPG o WebP — se comprime automáticamente para guardarse con tu presentación.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Notas del presentador (3-4 oraciones conversacionales)
            </label>
            <textarea
              rows={4}
              value={draft.presenter_notes}
              onChange={(e) => setDraft({ ...draft, presenter_notes: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Referencia visual (Visual hint)
            </label>
            <textarea
              rows={4}
              value={draft.visual_hint}
              onChange={(e) => setDraft({ ...draft, visual_hint: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between transition-all duration-200 min-h-[430px] p-7 lg:p-9">
      {/* Top quiet metadata bar */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
            {String(slide.order).padStart(2, '0')} / 12
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-700 dark:text-slate-200">
            {meta?.label || slide.type}
          </span>
          <span aria-hidden="true">·</span>
          <span>{productName}</span>
        </div>

        {onUpdateSlide && (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" />
            Editar slide
          </button>
        )}
      </div>

      {/* Main Slide Body */}
      {isComparisonSlide ? (
        <div className="my-6 space-y-6">
          <div className="max-w-3xl">
            <h2 className="font-display font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] text-2xl lg:text-3xl">
              {renderTextWithPendingHighlight(slide.title)}
            </h2>
            <p className="mt-2 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {renderTextWithPendingHighlight(slide.subtitle)}
            </p>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <th className="px-4 py-3">Criterio</th>
                  <th className="px-4 py-3">Lo que haces hoy</th>
                  <th className="px-4 py-3">Otras soluciones</th>
                  <th className="px-4 py-3 text-blue-700 dark:text-blue-400">{productName}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs lg:text-sm">
                {slide.comparison_rows!.map((row, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      {row.criteria}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {renderTextWithPendingHighlight(row.today)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {renderTextWithPendingHighlight(row.others)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 bg-blue-50/40 dark:bg-blue-950/30">
                      {renderTextWithPendingHighlight(row.product)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="my-6 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <h2 className="font-display font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] text-2xl lg:text-[2rem] leading-tight">
              {renderTextWithPendingHighlight(slide.title)}
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {renderTextWithPendingHighlight(slide.subtitle)}
            </p>

            {slide.type === 'objeciones' ? (
              <div className="mt-6 space-y-3">
                {slide.bullets.map((bullet, idx) => {
                  const [question, answer] = bullet.split('→').map((s) => s.trim());
                  return (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-4 py-3"
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {renderTextWithPendingHighlight(question)}
                      </div>
                      {answer && (
                        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {renderTextWithPendingHighlight(answer)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <ul className="mt-6 space-y-3.5">
                {slide.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm lg:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <span className="mt-0.5 font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{renderTextWithPendingHighlight(bullet)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col">
            {slide.image ? (
              <SlideImage slide={slide} />
            ) : (
              <SlideVisualMockup slide={slide} productName={productName} />
            )}
          </div>
        </div>
      )}

      {/* Slide Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4 text-xs text-slate-400 dark:text-slate-500">
        <span>{meta?.purpose}</span>
        <span className="font-mono tabular-nums">Slide {slide.order}</span>
      </div>
    </div>
  );
}
