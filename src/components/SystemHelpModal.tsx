import { BookOpen, FileCode2, History, Keyboard, Pencil, Play, Plus, Share2, Sparkles, X } from 'lucide-react';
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
      <div className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 zent-panel shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 zent-panel px-6 py-5">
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
            generadores locales listos para usar sin claves externas. Este es tu flujo completo:
            crear, personalizar, editar, presentar, compartir y respaldar.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <Plus className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>01. Crear presentación</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                El wizard de 3 pasos parte de un documento (`.md`/`.txt`), del formulario guiado,
                de una <strong>plantilla de industria</strong> (Inmobiliaria, Salud, Logística,
                Servicios B2B) o de una guardada. El traductor local convierte la jerga en lenguaje
                comercial y marca lo faltante como{' '}
                <span className="font-mono text-[11px]">[PENDIENTE]</span>, sin inventar datos.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <Pencil className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>02. Editar slides</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Recorre las láminas con <strong>Anterior / Siguiente</strong> y haz clic en{' '}
                <strong>Editar slide</strong>. Puedes subir <strong>imágenes reales</strong> (logo
                o capturas del producto) y la auditoría te avisa de títulos largos o jerga en
                tiempo real.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <Play className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>03. Presentar</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>Presentar</strong> proyecta la lámina a pantalla completa estilo sala de
                juntas: notas del presentador con <strong>N</strong>, vista general con{' '}
                <strong>G</strong>, cronómetro de reunión y controles que se ocultan solos.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <Share2 className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>04. Exportar y compartir</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>Exportar PDF</strong> genera tu presentación apaisada 16:9 exacta, con o
                sin notas. <strong>Compartir</strong> descarga un HTML de solo lectura para tu
                prospecto (sin notas privadas), listo para enviar por WhatsApp o correo.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <Sparkles className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>05. Personalizar por prospecto</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Desde la Biblioteca, el botón <strong>Personalizar</strong> crea en segundos una
                copia del deck: reemplaza los marcadores{' '}
                <span className="font-mono text-[11px]">[EMPRESA]</span>,{' '}
                <span className="font-mono text-[11px]">[PRECIO]</span> y{' '}
                <span className="font-mono text-[11px]">[OBJECION]</span> y renombra el título con
                la empresa.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <History className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>06. Historial de versiones</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Guarda <strong>puntos de control</strong> con nombre (ej. «Versión reunión del
                jueves») antes de editar o presentar. Si algo sale mal, <strong>Restaurar</strong>{' '}
                vuelve a ese estado y guarda automáticamente el actual como respaldo.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <BookOpen className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>07. Guía de capacitación</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Navega con el índice lateral, abre los acordeones de FAQ y Glosario, edita el
                Markdown o presiona <strong>Exportar PDF</strong> para imprimir o enviar el manual
                limpio.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-slate-900 dark:text-white">
                <FileCode2 className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>08. JSON, respaldo y buscador</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Copia o descarga el JSON estricto, edítalo con <strong>Editar JSON</strong>, importa
                archivos `.json`/`.md`, y usa <strong>Respaldar todo / Restaurar respaldo</strong>{' '}
                para mover tu trabajo completo entre computadoras. El buscador superior salta a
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
                <strong className="font-mono text-slate-800 dark:text-slate-200">N</strong>: notas
                del presentador
              </span>
              <span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">G</strong>: vista
                general
              </span>
              <span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">Esc</strong>: salir
                de pantalla completa
              </span>
              <span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">Home</strong> /{' '}
                <strong className="font-mono text-slate-800 dark:text-slate-200">Fin</strong>:
                primera / última lámina (editor)
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Todos tus cambios se guardan automáticamente en este navegador y puedes alternar entre
            modo claro y oscuro desde el botón superior derecho. Tras la primera visita la app
            funciona <strong>sin conexión</strong> e puedes <strong>instalarla</strong> como
            programa desde el navegador. Recomendación: guarda un punto de control antes de cada
            reunión importante y descarga un respaldo periódico con <strong>Respaldar todo</strong>.
          </p>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg zent-btn-primary px-4 py-2 text-xs font-semibold"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
