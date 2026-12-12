import { Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProspectoValues } from '../utils/prospecto';

interface ProspectoModalProps {
  open: boolean;
  productTitle: string;
  onCancel: () => void;
  onConfirm: (values: ProspectoValues) => void;
}

/** Modal para personalizar una copia del deck para un prospecto en segundos. */
export function ProspectoModal({ open, productTitle, onCancel, onConfirm }: ProspectoModalProps) {
  const [empresa, setEmpresa] = useState('');
  const [precio, setPrecio] = useState('');
  const [objecion, setObjecion] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setEmpresa('');
      setPrecio('');
      setObjecion('');
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const handleSubmit = () => {
    if (!empresa.trim() && !precio.trim() && !objecion.trim()) {
      setError('Escribe al menos un dato del prospecto (empresa, precio u objeción).');
      return;
    }
    onConfirm({ empresa, precio, objecion });
  };

  return (
    <div className="no-print fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onCancel}
        className="absolute inset-0 bg-slate-950/40 dark:bg-black/60 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Personalizar para prospecto"
        className="relative w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 zent-panel-deep zent-fade-in p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-blue-700 dark:text-blue-400" />
              Personalizar para prospecto
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Crea en segundos una copia de «{productTitle}» ajustada a tu prospecto.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="prospecto-empresa"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Nombre del prospecto / empresa
            </label>
            <input
              id="prospecto-empresa"
              type="text"
              value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
              placeholder="Ej. Inmobiliaria Horizonte"
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="prospecto-precio"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Precio / inversión <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              id="prospecto-precio"
              type="text"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="Ej. 1.200 USD por usuario / mes"
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="prospecto-objecion"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Objeción principal del prospecto{' '}
              <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              id="prospecto-objecion"
              type="text"
              value={objecion}
              onChange={(e) => setObjecion(e.target.value)}
              placeholder="Ej. Ya usamos un sistema y no queremos cambiar"
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          Los marcadores <code className="font-mono">[EMPRESA]</code>,{' '}
          <code className="font-mono">[PRECIO]</code> y{' '}
          <code className="font-mono">[OBJECION]</code> del brief y las slides se reemplazan
          automáticamente con estos datos. El título del deck se renombra con la empresa.
        </p>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded-lg zent-btn-primary px-4 py-2 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Crear copia personalizada
          </button>
        </div>
      </div>
    </div>
  );
}
