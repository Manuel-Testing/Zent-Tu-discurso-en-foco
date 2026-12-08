import { AlertTriangle, Check, Copy, Download, FileText, Pencil, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PresentationDeck } from '../types';
import { auditDeck, toMarkdownScript, toStrictOutputJson } from '../utils/deckValidation';

interface JsonExportViewProps {
  deck: PresentationDeck;
  allowJargon: boolean;
  onSelectSlide: (order: number) => void;
  onUpdateDeck: (updatedDeck: PresentationDeck) => void;
}

export function JsonExportView({
  deck,
  allowJargon,
  onSelectSlide,
  onUpdateDeck,
}: JsonExportViewProps) {
  const [format, setFormat] = useState<'json' | 'markdown'>('json');
  const [copied, setCopied] = useState(false);
  const [isEditingJson, setIsEditingJson] = useState(false);
  const [jsonDraft, setJsonDraft] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const strictJson = toStrictOutputJson(deck);
  const outputString = format === 'json' ? strictJson : toMarkdownScript(deck);
  const audit = auditDeck(deck, allowJargon);

  useEffect(() => {
    if (!isEditingJson) {
      setJsonDraft(strictJson);
      setJsonError(null);
    }
  }, [strictJson, isEditingJson]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(isEditingJson ? jsonDraft : outputString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const json = isEditingJson ? jsonDraft : strictJson;
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (deck.presentation.product || 'presentacion')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `${slug}-12-slides.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStartEdit = () => {
    setFormat('json');
    setJsonDraft(strictJson);
    setJsonError(null);
    setIsEditingJson(true);
  };

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonDraft) as PresentationDeck;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        !parsed.presentation ||
        !Array.isArray(parsed.slides) ||
        parsed.slides.length === 0
      ) {
        setJsonError('El JSON debe incluir "presentation" y una lista válida en "slides".');
        return;
      }

      onUpdateDeck(parsed);
      setJsonError(null);
      setIsEditingJson(false);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } catch (err: unknown) {
      setJsonError(
        err instanceof Error
          ? `Error de sintaxis JSON: ${err.message}`
          : 'El texto no es un JSON válido.'
      );
    }
  };

  const actionableSlides = audit.slides.filter(
    (s) => s.titleTooLong || s.jargonFound.length > 0 || s.pendingCount > 0
  );

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Code & Export */}
      <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              disabled={isEditingJson}
              onClick={() => setFormat('json')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                format === 'json'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              } disabled:opacity-60`}
            >
              JSON estricto
            </button>
            <button
              type="button"
              disabled={isEditingJson}
              onClick={() => setFormat('markdown')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                format === 'markdown'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              } disabled:opacity-60`}
            >
              Guion Markdown
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isEditingJson ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingJson(false);
                    setJsonError(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleApplyJson}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Check className="h-3.5 w-3.5" />
                  Aplicar cambios
                </button>
              </>
            ) : (
              <>
                {format === 'json' && (
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Editar JSON
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar {format === 'json' ? 'JSON' : 'guion'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  Descargar .json
                </button>
              </>
            )}
          </div>
        </div>

        {jsonError && (
          <div
            role="alert"
            className="border-b border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-5 py-3 text-xs text-red-800 dark:text-red-200"
          >
            {jsonError}
          </div>
        )}

        {savedToast && (
          <div className="border-b border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-5 py-3 text-xs text-emerald-800 dark:text-emerald-200">
            Cambios aplicados correctamente a la presentación.
          </div>
        )}

        {isEditingJson ? (
          <textarea
            value={jsonDraft}
            onChange={(e) => {
              setJsonDraft(e.target.value);
              if (jsonError) setJsonError(null);
            }}
            spellCheck={false}
            aria-label="Editor de JSON de la presentación"
            className="w-full min-h-[580px] p-5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:outline-none resize-y"
          />
        ) : (
          <pre className="p-5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 overflow-auto max-h-[640px]">
            <code>{outputString}</code>
          </pre>
        )}
      </div>

      {/* Right: Rules Audit */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Auditoría de Reglas
            </h2>
            <FileText className="h-4 w-4 text-slate-400" />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
              <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {audit.totalSlides}/12
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Slides</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
              <div
                className={`font-mono text-lg font-bold tabular-nums ${
                  audit.totalPending > 0
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {audit.totalPending}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Pendientes
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
              <div
                className={`font-mono text-lg font-bold tabular-nums ${
                  audit.titleWarnings + audit.jargonWarnings > 0
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {audit.titleWarnings + audit.jargonWarnings}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Alertas</div>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
            {actionableSlides.length === 0 ? (
              <div className="py-4 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                Todas las 12 slides cumplen las reglas y no tienen datos pendientes.
              </div>
            ) : (
              actionableSlides.map((s) => {
                const hasIssue = s.titleTooLong || s.jargonFound.length > 0;
                return (
                  <button
                    key={s.order}
                    type="button"
                    onClick={() => onSelectSlide(s.order)}
                    className="w-full py-2.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800 px-2 rounded transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Slide {String(s.order).padStart(2, '0')}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {s.pendingCount > 0
                          ? `${s.pendingCount} [PENDIENTE]`
                          : `Título: ${s.titleWordCount} palabras`}
                      </div>
                    </div>

                    {hasIssue ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-700 dark:text-red-400">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {s.jargonFound.length > 0 ? 'Jerga' : 'Título largo'}
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                        Revisar dato
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
