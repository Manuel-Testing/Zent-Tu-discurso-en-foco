import { History, RotateCcw, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DeckCheckpoint } from '../types';

interface CheckpointsModalProps {
  open: boolean;
  productTitle: string;
  checkpoints: DeckCheckpoint[];
  onClose: () => void;
  onSave: (label: string) => void;
  onRestore: (checkpointId: string) => void;
  onDelete: (checkpointId: string) => void;
}

export const MAX_CHECKPOINTS = 5;

/** Historial de versiones: puntos de control del deck con restaurar/eliminar. */
export function CheckpointsModal({
  open,
  productTitle,
  checkpoints,
  onClose,
  onSave,
  onRestore,
  onDelete,
}: CheckpointsModalProps) {
  const [label, setLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setLabel('');
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = () => {
    const name = label.trim();
    if (!name) {
      setError('Escribe un nombre para el punto de control (ej. «Reunión del jueves»).');
      return;
    }
    onSave(name);
    setLabel('');
    setError(null);
  };

  return (
    <div className="no-print fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/40 dark:bg-black/60 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Historial de versiones"
        className="relative w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-700 zent-panel-deep zent-fade-in p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="h-5 w-5 text-blue-700 dark:text-blue-400" />
              Historial de versiones
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Puntos de control de «{productTitle}». Al restaurar, tu estado actual se guarda
              automáticamente como respaldo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            id="checkpoint-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
            }}
            placeholder="Ej. Versión reunión del jueves"
            maxLength={60}
            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSave}
            disabled={checkpoints.length >= MAX_CHECKPOINTS}
            className="rounded-lg zent-btn-primary px-4 py-2 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Guardar punto de control
          </button>
        </div>
        {checkpoints.length >= MAX_CHECKPOINTS && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Llegaste al máximo de {MAX_CHECKPOINTS} puntos de control por deck. Elimina uno para
            poder guardar otro.
          </p>
        )}
        {error && (
          <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
        )}

        {checkpoints.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Todavía no hay puntos de control. Guarda uno antes de tu próxima reunión importante.
          </div>
        ) : (
          <ul className="space-y-2 max-h-[46vh] overflow-y-auto pr-1">
            {checkpoints.map((chk) => (
              <li
                key={chk.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {chk.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {new Date(chk.createdAt).toLocaleString('es-VE', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRestore(chk.id)}
                    aria-label={`Restaurar ${chk.label}`}
                    title="Restaurar esta versión"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(chk.id)}
                    aria-label={`Eliminar ${chk.label}`}
                    title="Eliminar punto de control"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-400 hover:text-red-600 hover:border-red-200 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
