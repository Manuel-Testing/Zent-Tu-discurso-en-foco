import { ArrowUpRight, Copy, Download, History, Plus, Sparkles, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { DeckCheckpoint, SavedDeckRecord } from '../types';
import { ProspectoValues } from '../utils/prospecto';
import { CheckpointsModal } from './CheckpointsModal';
import { ConfirmDialog } from './ConfirmDialog';
import { ProspectoModal } from './ProspectoModal';

interface SavedDecksViewProps {
  records: SavedDeckRecord[];
  activeId: string;
  checkpoints: Record<string, DeckCheckpoint[]>;
  onSelectRecord: (record: SavedDeckRecord) => void;
  onDeleteRecord: (id: string) => void;
  onCloneRecord: (id: string) => void;
  onCustomizeRecord: (id: string, values: ProspectoValues) => void;
  onSaveCheckpoint: (recordId: string, label: string) => void;
  onRestoreCheckpoint: (recordId: string, checkpointId: string) => void;
  onDeleteCheckpoint: (recordId: string, checkpointId: string) => void;
  onExportBackup: () => void;
  onRestoreBackupClick: () => void;
  onCreateNew: () => void;
  onImportClick: () => void;
}

export function SavedDecksView({
  records,
  activeId,
  checkpoints,
  onSelectRecord,
  onDeleteRecord,
  onCloneRecord,
  onCustomizeRecord,
  onSaveCheckpoint,
  onRestoreCheckpoint,
  onDeleteCheckpoint,
  onExportBackup,
  onRestoreBackupClick,
  onCreateNew,
  onImportClick,
}: SavedDecksViewProps) {
  const [pendingDelete, setPendingDelete] = useState<SavedDeckRecord | null>(null);
  const [pendingCustomize, setPendingCustomize] = useState<SavedDeckRecord | null>(null);
  const [pendingHistory, setPendingHistory] = useState<SavedDeckRecord | null>(null);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 zent-panel p-6">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Presentaciones guardadas
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Tus presentaciones generadas y editadas se conservan en este navegador para retomarlas antes de cada reunión.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Respaldar todo
          </button>
          <button
            type="button"
            onClick={onRestoreBackupClick}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            <Upload className="h-4 w-4" />
            Restaurar respaldo
          </button>
          <button
            type="button"
            onClick={onImportClick}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            <Upload className="h-4 w-4" />
            Importar archivo
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Nueva presentación
          </button>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 zent-panel p-10 text-center space-y-3">
          <div className="text-base font-semibold text-slate-900 dark:text-white">
            No tienes presentaciones guardadas todavía
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Crea un brief nuevo para armar tus primeras 12 slides, o importa una presentación en
            .json o un guion en .md.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Crear presentación
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {records.map((rec) => {
            const isActive = rec.id === activeId;
            const updatedLabel = new Date(rec.updatedAt).toLocaleDateString('es-VE', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });
            return (
              <div
                key={rec.id}
                className={`rounded-xl border zent-panel zent-hover-lift p-5 flex flex-col justify-between transition-colors ${
                  isActive
                    ? 'border-blue-700 dark:border-blue-500'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {rec.deck.presentation.product}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{rec.deck.presentation.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{updatedLabel}</span>
                    </div>
                    {isActive && (
                      <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                        Activa
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    {rec.deck.presentation.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {rec.deck.presentation.audience}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectRecord(rec)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  >
                    <span>Abrir presentación</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPendingHistory(rec)}
                      aria-label={`Versiones ${rec.deck.presentation.product}`}
                      title="Historial de versiones"
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-colors"
                    >
                      <History className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingCustomize(rec)}
                      aria-label={`Personalizar ${rec.deck.presentation.product}`}
                      title="Personalizar para prospecto"
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onCloneRecord(rec.id)}
                      aria-label={`Duplicar ${rec.deck.presentation.product}`}
                      title="Duplicar presentación"
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(rec)}
                      aria-label={`Eliminar ${rec.deck.presentation.product}`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-400 hover:text-red-600 hover:border-red-200 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Eliminar presentación"
        message={`Se eliminará «${pendingDelete?.deck.presentation.title ?? ''}» de forma permanente. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) onDeleteRecord(pendingDelete.id);
          setPendingDelete(null);
        }}
      />

      <ProspectoModal
        open={pendingCustomize !== null}
        productTitle={pendingCustomize?.deck.presentation.title ?? ''}
        onCancel={() => setPendingCustomize(null)}
        onConfirm={(values: ProspectoValues) => {
          if (pendingCustomize) onCustomizeRecord(pendingCustomize.id, values);
          setPendingCustomize(null);
        }}
      />

      <CheckpointsModal
        open={pendingHistory !== null}
        productTitle={pendingHistory?.deck.presentation.title ?? ''}
        checkpoints={pendingHistory ? checkpoints[pendingHistory.id] ?? [] : []}
        onClose={() => setPendingHistory(null)}
        onSave={(label) => {
          if (pendingHistory) onSaveCheckpoint(pendingHistory.id, label);
        }}
        onRestore={(checkpointId) => {
          if (pendingHistory) onRestoreCheckpoint(pendingHistory.id, checkpointId);
        }}
        onDelete={(checkpointId) => {
          if (pendingHistory) onDeleteCheckpoint(pendingHistory.id, checkpointId);
        }}
      />
    </div>
  );
}
