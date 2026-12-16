import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { SlideData } from '../types';
import { SLIDE_STRUCTURE_META } from '../data/slideStructure';
import { renderTextWithPendingHighlight } from './SlideCanvas';
import { SlideImage } from './SlideImage';
import { SlideVisualMockup } from './SlideVisualMockup';

export const SLIDE_DESIGN_WIDTH = 1280;
export const SLIDE_DESIGN_HEIGHT = 720;

interface PresentationSlideProps {
  slide: SlideData;
  productName: string;
  /** Total real de slides del deck (importados pueden no ser 12). */
  totalSlides?: number;
}

/**
 * Lámina optimizada para proyección, diseñada sobre un lienzo fijo de
 * 1280×720 (16:9) que el modo presentación escala para llenar la pantalla.
 * Tipografía grande y sin chrome de edición.
 * Auto-ajuste: si el contenido excede los 720 px, su escala (transform:
 * scale) se reduce hasta caber completo — Presentar, vista general y PDF
 * nunca cortan información.
 */
export function PresentationSlide({ slide, productName, totalSlides = 12 }: PresentationSlideProps) {
  const meta = SLIDE_STRUCTURE_META.find((m) => m.order === slide.order);
  const safeProduct = productName || 'Tu Producto';
  const isComparisonSlide =
    slide.type === 'competencia' && slide.comparison_rows && slide.comparison_rows.length > 0;

  // Auto-ajuste vertical: si el contenido no cabe en los 720 px de la lámina,
  // se reduce su escala (transform: scale) hasta que quepa completo — nunca se
  // pierde información en Presentar, la vista general ni el PDF exportado.
  // Técnica: escala visual con origen arriba-izquierda + ancho/min-height
  // compensados (100/fit) para que el contenido siga llenando la lámina.
  const bodyAreaRef = useRef<HTMLDivElement>(null);
  const bodyInnerRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);

  const measureFit = useCallback(() => {
    const el = bodyInnerRef.current;
    const area = bodyAreaRef.current;
    if (!el || !area) return;
    // Medir con escala y ancho naturales para obtener la altura real del contenido.
    el.style.transform = 'none';
    el.style.width = '100%';
    el.style.minHeight = '100%';
    const natural = el.scrollHeight;
    const available = area.clientHeight;
    if (!natural || !available) {
      setFit(1);
      return;
    }
    setFit(Math.min(1, Math.max(0.55, available / natural)));
  }, []);

  useLayoutEffect(() => {
    measureFit();
    const el = bodyInnerRef.current;
    if (!el) return;
    // Re-medir cuando una imagen del slide termine de cargar.
    const onLoad = () => measureFit();
    el.addEventListener('load', onLoad, true);
    // Re-medir al redimensionar la ventana (con throttle de frame): sin esto,
    // el fit quedaba desfasado y el contenido se desbordaba o encogía.
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => measureFit());
    };
    window.addEventListener('resize', onResize);
    return () => {
      el.removeEventListener('load', onLoad, true);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    };
  }, [slide, productName, measureFit]);

  return (
    <div className="flex h-full w-full flex-col rounded-2xl bg-white text-slate-900 shadow-2xl ring-1 ring-black/10 dark:bg-slate-900 dark:text-white dark:ring-white/10">
      {/* Cabecera mínima */}
      <div className="flex items-center justify-between gap-6 px-12 pt-9 pb-4">
        <div className="flex items-center gap-3 text-[15px]">
          <span className="font-mono font-bold text-blue-700 dark:text-blue-400 tabular-nums">
            {String(slide.order).padStart(2, '0')} / {totalSlides}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {meta?.label || slide.type}
          </span>
        </div>
        <span className="text-[15px] font-medium text-slate-400 dark:text-slate-500">
          {safeProduct}
        </span>
      </div>
      <div className="mx-12 border-t border-slate-100 dark:border-slate-800" />

      {/* Cuerpo con auto-ajuste de escala (nunca cortar contenido) */}
      <div ref={bodyAreaRef} className="relative min-h-0 flex-1">
        <div
          ref={bodyInnerRef}
          className="flex min-h-full flex-col justify-center"
          style={{
            transform: fit < 1 ? `scale(${fit})` : undefined,
            transformOrigin: 'top left',
            width: fit < 1 ? `${(100 / fit).toFixed(3)}%` : '100%',
            minHeight: fit < 1 ? `${(100 / fit).toFixed(3)}%` : '100%',
          }}
        >
      {isComparisonSlide ? (
        <div className="flex flex-col justify-center px-12 pb-10">
          <h2 className="max-w-4xl font-display text-[44px] font-bold leading-[1.06] tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
            {renderTextWithPendingHighlight(slide.title)}
          </h2>
          <p className="mt-3 text-[21px] leading-relaxed text-slate-600 dark:text-slate-300">
            {renderTextWithPendingHighlight(slide.subtitle)}
          </p>

          <div className="mt-7 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 text-[15px] font-semibold text-slate-700 dark:text-slate-200">
                  <th className="px-5 py-3.5">Criterio</th>
                  <th className="px-5 py-3.5">Lo que haces hoy</th>
                  <th className="px-5 py-3.5">Otras soluciones</th>
                  <th className="px-5 py-3.5 text-blue-700 dark:text-blue-400">{safeProduct}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:text-slate-200">
                {slide.comparison_rows!.map((row, idx) => (
                  <tr key={idx} className="text-[16px]">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {row.criteria}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">
                      {renderTextWithPendingHighlight(row.today)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">
                      {renderTextWithPendingHighlight(row.others)}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100 bg-blue-50/60 dark:bg-blue-950/30">
                      {renderTextWithPendingHighlight(row.product)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-12 items-stretch gap-10 px-12 pb-10 pt-6">
          <div className="col-span-7 flex flex-col justify-center">
            <h2 className="font-display text-[52px] font-bold leading-[1.04] tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
              {renderTextWithPendingHighlight(slide.title)}
            </h2>
            <p className="mt-4 max-w-2xl text-[23px] leading-relaxed text-slate-600 dark:text-slate-300">
              {renderTextWithPendingHighlight(slide.subtitle)}
            </p>

            {slide.type === 'objeciones' ? (
              <div className="mt-7 space-y-3.5">
                {slide.bullets.map((bullet, idx) => {
                  const [question, answer] = bullet.split('→').map((s) => s.trim());
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-6 py-4"
                    >
                      <div className="text-[20px] font-semibold text-slate-900 dark:text-white">
                        {renderTextWithPendingHighlight(question)}
                      </div>
                      {answer && (
                        <div className="mt-1.5 text-[18px] leading-relaxed text-slate-600 dark:text-slate-300">
                          {renderTextWithPendingHighlight(answer)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <ul className="mt-7 space-y-4">
                {slide.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-4 text-[20px] leading-relaxed text-slate-700 dark:text-slate-200"
                  >
                    <span className="mt-1 font-mono text-[16px] font-bold text-blue-700 dark:text-blue-400 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{renderTextWithPendingHighlight(bullet)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="col-span-5 flex flex-col justify-center">
            {slide.image ? (
              <SlideImage slide={slide} />
            ) : (
              <SlideVisualMockup slide={slide} productName={safeProduct} />
            )}
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
}
