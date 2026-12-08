import { FileText, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { CATASTRAVE_BRIEF } from '../data/catastraExample';
import { PresentationDeck, PresentationTone, ProductBrief } from '../types';
import {
  generateLocalPresentationDeck,
  parseRawBriefText,
} from '../utils/localGenerators';

interface BriefEditorProps {
  initialBrief: ProductBrief;
  onDeckGenerated: (deck: PresentationDeck, brief: ProductBrief) => void;
}

const EMPTY_BRIEF: ProductBrief = {
  productName: '',
  description: '',
  targetAudience: '',
  tone: 'conversacional',
  painPoints: ['', '', ''],
  features: ['', '', ''],
  pricing: '',
  objections: ['', ''],
  differentiators: ['', ''],
  cta: '',
  hasLiveDemo: true,
  hasRealScreenshots: false,
  screenshotsDescription: '',
  allowTechnicalJargon: false,
};

export function BriefEditor({ initialBrief, onDeckGenerated }: BriefEditorProps) {
  const [brief, setBrief] = useState<ProductBrief>(initialBrief);
  const [mode, setMode] = useState<'form' | 'raw'>('form');
  const [rawBriefText, setRawBriefText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const updateListField = (
    field: 'painPoints' | 'features' | 'objections' | 'differentiators',
    index: number,
    value: string
  ) => {
    const updated = [...brief[field]];
    updated[index] = value;
    setBrief({ ...brief, [field]: updated });
  };

  const addListItem = (field: 'painPoints' | 'features' | 'objections' | 'differentiators') => {
    setBrief({ ...brief, [field]: [...brief[field], ''] });
  };

  const removeListItem = (
    field: 'painPoints' | 'features' | 'objections' | 'differentiators',
    index: number
  ) => {
    if (brief[field].length <= 1) return;
    setBrief({ ...brief, [field]: brief[field].filter((_, i) => i !== index) });
  };

  const handleLoadCatastra = () => {
    setBrief(JSON.parse(JSON.stringify(CATASTRAVE_BRIEF)) as ProductBrief);
    setMode('form');
    setErrorMessage(null);
  };

  const handleReset = () => {
    setBrief(JSON.parse(JSON.stringify(EMPTY_BRIEF)) as ProductBrief);
    setRawBriefText('');
    setErrorMessage(null);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (mode === 'form' && !brief.productName.trim()) {
      setErrorMessage('Ingresa el nombre del producto o servicio para crear las 12 slides.');
      return;
    }
    if (mode === 'raw' && !rawBriefText.trim()) {
      setErrorMessage('Pega el texto completo del brief antes de continuar.');
      return;
    }

    const effectiveBrief = mode === 'raw' ? parseRawBriefText(rawBriefText) : brief;
    const generatedDeck = generateLocalPresentationDeck(effectiveBrief);
    onDeckGenerated(generatedDeck, effectiveBrief);
  };

  return (
    <form onSubmit={handleGenerate} className="max-w-5xl mx-auto space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Brief Comercial B2B
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Completa los datos reales de tu producto. Si falta algo, la presentación lo marcará como{' '}
            <span className="font-mono text-xs font-semibold text-amber-800 dark:text-amber-200 bg-amber-100 dark:bg-amber-950/70 px-1.5 py-0.5 rounded">
              [PENDIENTE]
            </span>{' '}
            sin inventar cifras.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('form')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'form'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Formulario guiado
            </button>
            <button
              type="button"
              onClick={() => setMode('raw')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'raw'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Pegar texto
            </button>
          </div>

          <button
            type="button"
            onClick={handleLoadCatastra}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            Ejemplo CatastraVE
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpiar
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-5 py-4 text-sm text-red-800 dark:text-red-200"
        >
          {errorMessage}
        </div>
      )}

      {mode === 'raw' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-900 dark:text-white">
            Pega aquí tu Brief completo (desde WhatsApp, correo o documento)
          </label>
          <textarea
            rows={14}
            value={rawBriefText}
            onChange={(e) => setRawBriefText(e.target.value)}
            placeholder="Nombre del producto/servicio: ...&#10;Descripción: ...&#10;Audiencia objetivo: ...&#10;Problemas que resuelve: ...&#10;Precio: ..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs text-slate-900 dark:text-slate-100 leading-relaxed focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Core Context */}
          <div className="lg:col-span-6 space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              01. Contexto Comercial
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Nombre del producto o servicio
              </label>
              <input
                type="text"
                value={brief.productName}
                onChange={(e) => setBrief({ ...brief, productName: e.target.value })}
                placeholder="Ej. CatastraVE"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Descripción (1-2 oraciones directas)
              </label>
              <textarea
                rows={3}
                value={brief.description}
                onChange={(e) => setBrief({ ...brief, description: e.target.value })}
                placeholder="Qué entrega exactamente y en cuánto tiempo..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Audiencia objetivo
              </label>
              <input
                type="text"
                value={brief.targetAudience}
                onChange={(e) => setBrief({ ...brief, targetAudience: e.target.value })}
                placeholder="Ej. Brokers inmobiliarios en Venezuela, 3-15 asesores"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tono de la presentación
                </label>
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {(['conversacional', 'formal', 'técnico'] as PresentationTone[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setBrief({ ...brief, tone: t })}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                        brief.tone === t
                          ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Precio / Inversión
                </label>
                <input
                  type="text"
                  value={brief.pricing}
                  onChange={(e) => setBrief({ ...brief, pricing: e.target.value })}
                  placeholder="Ej. $290 USD + $49 USD/mes"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Llamado a la acción (CTA)
              </label>
              <input
                type="text"
                value={brief.cta}
                onChange={(e) => setBrief({ ...brief, cta: e.target.value })}
                placeholder="Ej. Agenda una demo en vivo de 15 minutos"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              />
            </div>

            <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={brief.hasLiveDemo}
                  onChange={(e) => setBrief({ ...brief, hasLiveDemo: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-blue-700 focus:ring-blue-700"
                />
                <span>Hay demo en vivo disponible</span>
              </label>

              <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={brief.hasRealScreenshots}
                  onChange={(e) => setBrief({ ...brief, hasRealScreenshots: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-blue-700 focus:ring-blue-700"
                />
                <span>Capturas de pantalla reales disponibles</span>
              </label>

              {brief.hasRealScreenshots && (
                <input
                  type="text"
                  value={brief.screenshotsDescription}
                  onChange={(e) =>
                    setBrief({ ...brief, screenshotsDescription: e.target.value })
                  }
                  placeholder="Describe cuáles capturas tienes (ej. catálogo público, panel de broker)"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                />
              )}

              <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={brief.allowTechnicalJargon}
                  onChange={(e) => setBrief({ ...brief, allowTechnicalJargon: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-blue-700 focus:ring-blue-700"
                />
                <span>Permitir términos técnicos (solo si tu audiencia es técnica)</span>
              </label>
            </div>
          </div>

          {/* Right Column: Lists */}
          <div className="lg:col-span-6 space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              02. Dolor, Valor y Objeciones
            </h2>

            {(
              [
                {
                  key: 'painPoints',
                  label: 'Problemas que resuelve (pain points)',
                  placeholder: 'Ej. Publican fotos sueltas por WhatsApp sin control',
                },
                {
                  key: 'features',
                  label: 'Características principales (features)',
                  placeholder: 'Ej. Catálogo web con logo y colores propios',
                },
                {
                  key: 'differentiators',
                  label: 'Diferenciadores únicos',
                  placeholder: 'Ej. 48 horas de activación, no 3 meses de desarrollo',
                },
                {
                  key: 'objections',
                  label: 'Objeciones típicas del cliente',
                  placeholder: 'Ej. ¿Tengo que pagar por cada asesor que meta?',
                },
              ] as const
            ).map((section) => (
              <div key={section.key}>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {section.label}
                  </label>
                  <button
                    type="button"
                    onClick={() => addListItem(section.key)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:text-blue-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Agregar
                  </button>
                </div>
                <div className="space-y-2">
                  {brief[section.key].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => updateListField(section.key, idx, e.target.value)}
                        placeholder={section.placeholder}
                        className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                      />
                      {brief[section.key].length > 1 && (
                        <button
                          type="button"
                          aria-label="Eliminar elemento"
                          onClick={() => removeListItem(section.key, idx)}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-400 hover:text-red-600 hover:border-red-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit Bar */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Arma automáticamente las 12 slides comerciales en español con notas del presentador y JSON estricto, sin requerir claves externas.
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
        >
          <FileText className="h-4 w-4" />
          Crear presentación
        </button>
      </div>
    </form>
  );
}
