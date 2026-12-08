import {
  ArrowRight,
  Check,
  FileText,
  Layers,
  Lock,
  MessageSquare,
  Monitor,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { SlideData } from '../types';

interface SlideVisualMockupProps {
  slide: SlideData;
  productName: string;
}

export function SlideVisualMockup({ slide, productName }: SlideVisualMockupProps) {
  const safeProduct = productName || 'Tu Producto';

  switch (slide.type) {
    case 'portada':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 p-5 text-white flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="font-display text-sm font-bold tracking-tight text-white">
              {safeProduct}
            </span>
            <span className="font-mono text-[11px] text-slate-400">MARCA PROPIA</span>
          </div>
          <div className="my-4 space-y-3">
            <div className="rounded-lg border border-slate-700 bg-slate-800/80 p-3.5">
              <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
                <span>Vista previa del cliente</span>
                <Monitor className="h-3.5 w-3.5 text-blue-400" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="h-14 rounded bg-slate-700/70 p-2 flex flex-col justify-end">
                  <div className="h-1.5 w-8 rounded bg-slate-400" />
                </div>
                <div className="h-14 rounded bg-slate-700/70 p-2 flex flex-col justify-end">
                  <div className="h-1.5 w-10 rounded bg-blue-400" />
                </div>
                <div className="h-14 rounded bg-slate-700/70 p-2 flex flex-col justify-end">
                  <div className="h-1.5 w-7 rounded bg-slate-400" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-800/50 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-blue-400 shrink-0" />
                <span className="text-xs text-slate-200">Documento listo para compartir</span>
              </div>
              <span className="font-mono text-[11px] text-emerald-400">PDF</span>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );

    case 'problema':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Operación sin control
            </span>
            <span className="text-[11px] font-medium text-red-700 dark:text-red-400">
              Riesgo diario
            </span>
          </div>
          <div className="my-3 space-y-2.5">
            {[
              'Información dispersa en chats informales',
              'Falta de validación previa antes de ofrecer',
              'Exposición innecesaria de contactos clave',
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5"
              >
                <X className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
                <span className="text-xs text-slate-700 dark:text-slate-300">{item}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );

    case 'solucion':
    case 'demo':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="font-display text-xs font-bold text-slate-900 dark:text-white">
              {safeProduct}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Flujo integrado
            </span>
          </div>
          <div className="my-3 space-y-2.5">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  1. Carga ordenada
                </span>
                <Layers className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
              </div>
              <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full w-4/5 bg-blue-700 dark:bg-blue-500 rounded" />
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  2. Validación y formato
                </span>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Salida directa para el cliente final bajo tu identidad.
              </p>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );

    case 'roles':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Mapa de perfiles
            </span>
            <Users className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="my-3 grid grid-cols-1 gap-2">
            {slide.bullets.slice(0, 3).map((b, idx) => {
              const roleName = b.split(':')[0] || `Rol ${idx + 1}`;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5"
                >
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[180px]">
                    {roleName}
                  </span>
                  <span className="font-mono text-[11px] text-blue-700 dark:text-blue-400 shrink-0">
                    Nivel {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );

    case 'caracteristicas':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 flex flex-col justify-between">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Pilares clave
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {slide.bullets.length} módulos
            </span>
          </div>
          <div className="my-3 grid grid-cols-2 gap-2.5">
            {slide.bullets.slice(0, 4).map((bullet, idx) => {
              const label = bullet.split(':')[0] || `Ventaja ${idx + 1}`;
              return (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3"
                >
                  <div className="font-mono text-[11px] text-blue-700 dark:text-blue-400 mb-1 tabular-nums">
                    0{idx + 1}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                    {label}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );

    case 'competencia':
      return null;

    case 'prueba_social':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Validación en vivo
            </span>
            <Monitor className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="my-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Recorrido funcional de {safeProduct}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Demostración práctica sobre escenarios reales de operación comercial antes de contratar.
            </p>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Evaluación guiada</span>
              <span className="font-mono tabular-nums">15 min</span>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );

    case 'inversion':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 p-5 text-white flex flex-col justify-between">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">Estructura de inversión</span>
            <span className="font-mono text-[11px] text-blue-400">TRANSPARENTE</span>
          </div>
          <div className="my-3 space-y-2.5">
            <div className="rounded-lg border border-slate-700 bg-slate-800/80 p-3.5">
              <div className="text-[11px] text-slate-400 mb-1">Modelo de contratación</div>
              <div className="font-display text-sm font-bold text-white leading-snug">
                {slide.bullets[0]?.replace(/^Qué incluye:\s*/i, '') || 'Tarifa transparente'}
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Check className="h-4 w-4 text-emerald-400 shrink-0" />
              <span className="line-clamp-2">
                {slide.bullets[1]?.replace(/^Qué NO incluye:\s*/i, '') || 'Sin costos ocultos'}
              </span>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );

    case 'objeciones':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Preguntas clave
            </span>
            <MessageSquare className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="my-3 space-y-2">
            {slide.bullets.slice(0, 3).map((b, idx) => {
              const q = b.split('→')[0]?.trim() || b;
              return (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 font-medium line-clamp-2"
                >
                  {q}
                </div>
              );
            })}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );

    case 'seguridad':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Resguardo operativo
            </span>
            <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="my-3 flex flex-col items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-slate-900 dark:bg-slate-800 text-white">
              <Lock className="h-5 w-5" />
            </div>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Control privado de tus activos
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Acceso segmentado y revisión previa
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );

    case 'cierre':
      return (
        <div className="h-full w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-blue-700 p-5 text-white flex flex-col justify-between">
          <div className="border-b border-blue-600 pb-3 flex items-center justify-between">
            <span className="font-display text-xs font-bold">{safeProduct}</span>
            <span className="font-mono text-[11px] text-blue-200">PRÓXIMO PASO</span>
          </div>
          <div className="my-4 space-y-3">
            <div className="text-sm font-semibold leading-snug text-white">
              {slide.cta_label || 'Agenda una demostración personalizada'}
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-blue-800">
              <span>{slide.cta_label || 'Agendar ahora'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-blue-100 line-clamp-2">
            {slide.visual_hint}
          </p>
        </div>
      );
  }
}
