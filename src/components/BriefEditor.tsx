import { FileText, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { EMPTY_PRODUCT_BRIEF } from '../data/defaults';
import { PresentationDeck, PresentationTone, ProductBrief } from '../types';
import {
  BriefExtraction,
  parseDocumentToBrief,
} from '../utils/documentTranslator';
import { BRIEF_TEMPLATES, BriefTemplate } from '../utils/briefTemplates';
import { generateLocalPresentationDeck } from '../utils/localGenerators';

interface BriefEditorProps {
  initialBrief: ProductBrief;
  initialMode?: 'form' | 'raw';
  onDeckGenerated: (deck: PresentationDeck, brief: ProductBrief) => void;
}

export function BriefEditor({ initialBrief, initialMode = 'form', onDeckGenerated }: BriefEditorProps) {
  const [brief, setBrief] = useState<ProductBrief>(initialBrief);
  const [mode, setMode] = useState<'form' | 'raw'>(initialMode);
  const [rawBriefText, setRawBriefText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [extraction, setExtraction] = useState<BriefExtraction | null>(null);
  const [pendingTemplate, setPendingTemplate] = useState<BriefTemplate | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const applyTemplate = () => {
    if (!pendingTemplate) return;
    setBrief(JSON.parse(JSON.stringify(pendingTemplate.brief)) as ProductBrief);
    setPendingTemplate(null);
    setErrorMessage(null);
  };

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

  const handleReset = () => {
    setBrief(JSON.parse(JSON.stringify(EMPTY_PRODUCT_BRIEF)) as ProductBrief);
    setRawBriefText('');
    setErrorMessage(null);
    setExtraction(null);
  };

  /** Analiza el documento pegado y rellena el formulario para revisión. */
  const handleAnalyzeDocument = () => {
    setErrorMessage(null);
    if (!rawBriefText.trim()) {
      setErrorMessage('Pega o sube el documento del producto (README, Project Brief o notas) antes de analizar.');
      return;
    }
    const result = parseDocumentToBrief(rawBriefText);
    setBrief(result.brief);
    setExtraction(result);
    setMode('form');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setRawBriefText(text);
      setErrorMessage(null);
      const result = parseDocumentToBrief(text);
      setBrief(result.brief);
      setExtraction(result);
      setMode('form');
    };
    reader.onerror = () => setErrorMessage('No se pudo leer el archivo. Intenta de nuevo o pega el texto manualmente.');
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!brief.productName.trim()) {
      setErrorMessage('Ingresa el nombre del producto o servicio para crear las 12 slides.');
      return;
    }

    const generatedDeck = generateLocalPresentationDeck(brief);
    onDeckGenerated(generatedDeck, brief);
  };

  return (
    <form onSubmit={handleGenerate} className="max-w-5xl mx-auto space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 zent-panel p-5">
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
                  ? 'zent-panel-deep text-slate-900 dark:text-white shadow-sm'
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
                  ? 'zent-panel-deep text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Pegar texto
            </button>
          </div>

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

      {mode === 'form' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 zent-panel px-5 py-4 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Plantillas de industria:
            </span>
            {BRIEF_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPendingTemplate(t)}
                title={t.description}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  pendingTemplate?.id === t.id
                    ? 'border-blue-700 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {pendingTemplate && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 px-3 py-2">
              <p className="text-xs text-blue-900 dark:text-blue-200">
                ¿Reemplazar el brief actual con «{pendingTemplate.label}»? El contenido es genérico
                de la industria, con marcadores [EMPRESA], [PRECIO] y [OBJECION] por completar.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPendingTemplate(null)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={applyTemplate}
                  className="rounded-lg zent-btn-primary px-3 py-1.5 text-xs font-semibold"
                >
                  Aplicar plantilla
                </button>
              </div>
            </div>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Contenido genérico de la industria (sin datos de clientes): revísalo y ajústalo antes de
            crear la presentación.
          </p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-5 py-4 text-sm text-red-800 dark:text-red-200"
        >
          {errorMessage}
        </div>
      )}

      {mode === 'form' && extraction && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 px-5 py-4 space-y-2">
          <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            Documento analizado — revisa los campos antes de crear la presentación
          </p>
          <ul className="space-y-1 text-xs text-emerald-800 dark:text-emerald-300">
            {extraction.notes.map((note, idx) => (
              <li key={idx}>• {note}</li>
            ))}
          </ul>
          {extraction.missingFields.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs text-amber-800 dark:text-amber-200">Por completar:</span>
              {extraction.missingFields.map((field) => (
                <span
                  key={field}
                  className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-200"
                >
                  {field}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {mode === 'raw' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 zent-panel p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Pega o sube tu documento (README, Project Brief o notas sueltas)
              </label>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                El traductor local detecta secciones, extrae lo comercial y descarta la jerga técnica.
              </p>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/40 px-4 py-2 text-sm font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/70 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="h-4 w-4" />
              Subir archivo .md o .txt
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,.txt,text/plain,text/markdown"
              onChange={handleFileUpload}
              className="hidden"
              aria-label="Subir archivo del producto"
            />
          </div>
          <textarea
            rows={14}
            value={rawBriefText}
            onChange={(e) => setRawBriefText(e.target.value)}
            placeholder={'Project Brief: Mi Producto\n\n1. Resumen Ejecutivo\n...\n\n2. Alcance del Producto\n- Incluye: ...\n\n3. Funcionalidades Clave\n...'}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs text-slate-900 dark:text-slate-100 leading-relaxed focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Core Context */}
          <div className="lg:col-span-6 space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 zent-panel p-6">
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
                placeholder="Ej. Mi Producto"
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
                          ? 'zent-panel-deep text-slate-900 dark:text-white shadow-sm'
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
          <div className="lg:col-span-6 space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 zent-panel p-6">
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
      <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 zent-panel px-6 py-4">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {mode === 'raw'
            ? 'Analizamos el documento en tu navegador (sin enviarlo a ningún servidor) y rellenamos el formulario para que revises.'
            : 'Arma automáticamente las 12 slides comerciales en español con notas del presentador y JSON estricto, sin requerir claves externas.'}
        </div>
        {mode === 'raw' ? (
          <button
            type="button"
            onClick={handleAnalyzeDocument}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="h-4 w-4" />
            Analizar documento y revisar
          </button>
        ) : (
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="h-4 w-4" />
            Crear presentación
          </button>
        )}
      </div>
    </form>
  );
}
