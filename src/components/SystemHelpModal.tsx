import { BookOpen, FileCode2, Keyboard, Play, Plus, X } from 'lucide-react';
import { useEffect } from 'react';

interface SystemHelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function SystemHelpModal({ open, onClose }: SystemHelpModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="zent-help-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-5">
          <div>
            <h2
              id="zent-help-title"
              className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Zent — Tu discurso, en foco
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Guía práctica de uso · Funciona 100% local sin claves externas
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía del sistema"
            className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <p>
            <strong>Zent</strong> reúne en un solo espacio tus{' '}
            <strong>presentaciones comerciales B2B de 12 láminas</strong> y las{' '}
            <strong>guías prácticas de capacitación</strong> para tus clientes o equipo, con
            generadores locales listos para usar sin claves externas.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <Play className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>01. Presentaciones (12 Slides)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Usa el menú desplegable superior o <strong>Anterior / Siguiente</strong> para
                recorrer las 12 láminas. Haz clic en <strong>Editar slide</strong> para ajustar
                cualquier texto y usa <strong>Presentar</strong> para proyectar a pantalla completa.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <Plus className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>02. Nueva presentación</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Sube un documento (`.md`/`.txt`), completa el formulario guiado o duplica una
                guardada. El traductor local convierte la jerga técnica en lenguaje comercial y,
                si falta un dato, lo marca como <span className="font-mono text-[11px]">[PENDIENTE]</span> sin
                inventar cifras.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <BookOpen className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>03. Guía de Uso</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Navega con el índice lateral, abre preguntas en los acordeones de FAQ y Glosario,
                edita el texto en Markdown o presiona <strong>Exportar PDF</strong> para imprimir o
                enviar el manual.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <FileCode2 className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>04. Salida JSON y Buscador</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Copia o descarga el JSON estricto, edítalo directamente con{' '}
                <strong>Editar JSON</strong> o usa el buscador superior para saltar al instante a
                cualquier lámina o sección.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
            <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
              <Keyboard className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>Atajos en Modo Presentar</span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">→</strong> o{' '}
                <strong className="font-mono text-slate-800 dark:text-slate-200">Espacio</strong>:
                siguiente lámina
              </span>
              <span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">←</strong>: lámina
                anterior
              </span>
              <span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">Esc</strong>: salir
                de pantalla completa
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Todos tus cambios se guardan automáticamente en este navegador y puedes alternar entre
            modo claro y oscuro desde el botón superior derecho.
          </p>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
