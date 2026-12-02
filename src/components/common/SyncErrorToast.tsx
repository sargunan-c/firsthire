import { AlertCircle, X } from 'lucide-react';

interface SyncErrorToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function SyncErrorToast({ message, onDismiss }: SyncErrorToastProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      data-testid="sync-error-toast"
      className="fixed bottom-4 right-4 z-50 flex max-w-md items-start gap-3 rounded-lg border border-red-200 bg-white p-4 text-sm text-navy-900 shadow-lg"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
      <p className="flex-1 text-slate-700">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss error notification"
        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
