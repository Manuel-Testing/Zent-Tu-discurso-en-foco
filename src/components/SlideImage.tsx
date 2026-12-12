import { SlideData } from '../types';

interface SlideImageProps {
  slide: SlideData;
}

/**
 * Zona visual de una slide cuando el cliente subió una imagen real:
 * sustituye al mockup generado, con proporción contenida y borde limpio.
 */
export function SlideImage({ slide }: SlideImageProps) {
  return (
    <div className="flex h-full min-h-[240px] w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-2">
      <img
        src={slide.image}
        alt={slide.visual_hint || slide.title}
        className="max-h-full max-w-full rounded-lg object-contain shadow-sm"
      />
    </div>
  );
}
