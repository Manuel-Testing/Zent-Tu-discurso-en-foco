import { AlertCircle, CheckCircle2, X } from 'lucide-react';

interface ToastProps {
  message: string;
  variant?: 'success' | 'error';
  onDismiss: () => void;
}

/** Aviso flotante breve para confirmar acciones (guardar, eliminar, crear). */
export function Toast({ message, variant = 'success', onDismiss }: ToastProps) {
  const isError = variant === 'error';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 flex items-center gap-3 rounded-xl border bg-white dark:bg-slate-900 px-4 py-3 shadow-xl ring-1 ring-black/5 dark:ring-white/10 zent-fade-in ${
        isError
          ? 'border-red-200 dark:border-red-800'
          : 'border-emerald-200 dark:border-emerald-800'
      }`}
    >
      {isError ? (
        <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
      )}
      <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{message}</span>
      <button
        type="button"
        aria-label="Cerrar aviso"
        onClick={onDismiss}
        className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
