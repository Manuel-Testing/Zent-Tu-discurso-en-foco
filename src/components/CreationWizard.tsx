import { ArrowLeft, ClipboardList, Copy, FileUp } from 'lucide-react';
import { useState } from 'react';
import { EMPTY_PRODUCT_BRIEF } from '../data/defaults';
import { PresentationDeck, ProductBrief, SavedDeckRecord } from '../types';
import { BriefEditor } from './BriefEditor';

interface CreationWizardProps {
  records: SavedDeckRecord[];
  onDeckGenerated: (deck: PresentationDeck, brief: ProductBrief) => void;
}

type WizardStep = 'origin' | 'review';

function deepCopyBrief(brief: ProductBrief): ProductBrief {
  return JSON.parse(JSON.stringify(brief)) as ProductBrief;
}

/**
 * Wizard de creación de presentaciones: 1) elige el origen (documento,
 * formulario o duplicar una guardada), 2) revisa el brief autocompletado,
 * 3) crea las 12 slides con un clic.
 */
export function CreationWizard({ records, onDeckGenerated }: CreationWizardProps) {
  const [step, setStep] = useState<WizardStep>('origin');
  const [editorMode, setEditorMode] = useState<'form' | 'raw'>('form');
  const [prefill, setPrefill] = useState<ProductBrief>(deepCopyBrief(EMPTY_PRODUCT_BRIEF));
  const [editorKey, setEditorKey] = useState(0);

  const startFresh = (mode: 'form' | 'raw') => {
    setPrefill(deepCopyBrief(EMPTY_PRODUCT_BRIEF));
    setEditorMode(mode);
    setEditorKey((k) => k + 1);
    setStep('review');
  };

  const startFromRecord = (rec: SavedDeckRecord) => {
    setPrefill(deepCopyBrief(rec.brief));
    setEditorMode('form');
    setEditorKey((k) => k + 1);
    setStep('review');
  };

  const steps: Array<{ n: number; label: string; active: boolean }> = [
    { n: 1, label: 'Elige el origen', active: step === 'origin' },
    { n: 2, label: 'Revisa el brief', active: step === 'review' },
    { n: 3, label: 'Crea la presentación', active: false },
  ];

  return (
    <div className="space-y-6">
      {/* Indicador de pasos */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {steps.map((s, idx) => (
          <div key={s.n} className="flex items-center gap-3">
            {idx > 0 && (
              <span aria-hidden="true" className="h-px w-8 bg-slate-200 dark:bg-slate-700" />
            )}
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  s.active
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {s.n}
              </span>
              <span
                className={`text-xs font-medium ${
                  s.active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {s.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {step === 'origin' ? (
        <div className="space-y-4">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              ¿Cómo quieres empezar?
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Todas las opciones terminan en el mismo brief editable. Lo que el documento no traiga
              queda marcado como [PENDIENTE], sin inventar datos.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <button
              type="button"
              onClick={() => startFresh('raw')}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-left hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md transition-all"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
                <FileUp className="h-5 w-5" />
              </div>
              <div className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                Subir o pegar un documento
              </div>
              <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                README, Project Brief o notas sueltas (.md/.txt). El traductor local lo convierte en
                lenguaje comercial y descarta la jerga técnica.
              </div>
            </button>

            <button
              type="button"
              onClick={() => startFresh('form')}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-left hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md transition-all"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-700 dark:bg-slate-600 text-white">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                Rellenar el formulario
              </div>
              <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Paso a paso con ejemplos: nombre, problemas, características, precio, objeciones y
                llamado a la acción.
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                if (records.length > 0) {
                  // Se muestra la lista justo debajo, en la misma tarjeta.
                  document.getElementById('wizard-duplicate-list')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
              }}
              disabled={records.length === 0}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-left hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-700 text-white">
                <Copy className="h-5 w-5" />
              </div>
              <div className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                Duplicar una guardada
              </div>
              <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {records.length === 0
                  ? 'Cuando tengas presentaciones guardadas, podrás partir de su brief.'
                  : 'Parte del brief de una presentación existente y edítalo para un nuevo producto.'}
              </div>
            </button>
          </div>

          {records.length > 0 && (
            <div id="wizard-duplicate-list" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Presentaciones guardadas — elige una para copiar su brief
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {records.map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => startFromRecord(rec)}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-left hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {rec.deck.presentation.product}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {rec.deck.presentation.audience}
                      </div>
                    </div>
                    <Copy className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setStep('origin')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Cambiar el origen
          </button>
          <BriefEditor
            key={editorKey}
            initialBrief={prefill}
            initialMode={editorMode}
            onDeckGenerated={onDeckGenerated}
          />
        </div>
      )}
    </div>
  );
}
