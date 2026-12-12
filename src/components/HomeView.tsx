import { ArrowRight, BookOpen, Clock, FileText, FolderOpen, Presentation, Sparkles, Upload } from 'lucide-react';
import { SavedDeckRecord } from '../types';

interface HomeViewProps {
  records: SavedDeckRecord[];
  guideProductName?: string;
  onCreatePresentation: () => void;
  onCreateGuide: () => void;
  onImportClick: () => void;
  onSelectRecord: (rec: SavedDeckRecord) => void;
  onOpenGuide: () => void;
  onOpenLibrary: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

/** Pantalla de Inicio: accesos rápidos de creación y documentos recientes. */
export function HomeView({
  records,
  guideProductName,
  onCreatePresentation,
  onCreateGuide,
  onImportClick,
  onSelectRecord,
  onOpenGuide,
  onOpenLibrary,
}: HomeViewProps) {
  const recents = [...records]
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white to-blue-50/60 dark:from-slate-900 dark:to-blue-950/30 p-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-300">
          <Sparkles className="h-3.5 w-3.5" />
          De la idea a la presentación en 2 minutos
        </div>
        <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          ¿Qué quieres crear hoy?
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Parte de un documento, del formulario guiado o de una presentación existente. El brief se
          autocompleta, tú revisas, y las 12 slides comerciales quedan listas para pulir.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={onCreatePresentation}
            className="group flex items-center justify-between rounded-xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-slate-900 p-5 text-left hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
                <Presentation className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Nueva presentación comercial
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Documento, formulario o duplicar una guardada
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-700 group-hover:translate-x-1 transition-all" />
          </button>

          <button
            type="button"
            onClick={onCreateGuide}
            className="group flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Nueva guía de capacitación
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Manual operativo paso a paso para tu equipo
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition-all" />
          </button>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={onImportClick}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            ¿Ya tienes una presentación en JSON? Importar archivo
          </button>
        </div>
      </div>

      {/* Recientes */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-400" />
            Recientes
          </h2>
          {records.length > 0 && (
            <button
              type="button"
              onClick={onOpenLibrary}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:text-blue-800"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              Ver biblioteca completa
            </button>
          )}
        </div>

        {recents.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
              <FileText className="h-5 w-5 text-slate-400" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              No tienes presentaciones guardadas todavía
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Crea la primera desde un documento o el formulario guiado — aparecerá aquí.
            </p>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recents.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => onSelectRecord(rec)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all"
              >
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {rec.deck.presentation.product}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {rec.deck.presentation.title}
                </div>
                <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                  <span>{rec.deck.slides.length} slides</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDate(rec.updatedAt)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Guía actual */}
      {guideProductName && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/20 p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Guía de Uso · {guideProductName}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Tu manual operativo de equipo, guardado en este navegador
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
          >
            Abrir guía
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
