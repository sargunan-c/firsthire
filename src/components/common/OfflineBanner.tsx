import { CloudOff, RefreshCw } from 'lucide-react';

interface OfflineBannerProps {
  isOffline: boolean;
  pendingSyncCount: number;
}

export function OfflineBanner({ isOffline, pendingSyncCount }: OfflineBannerProps) {
  if (!isOffline && pendingSyncCount === 0) {
    return null;
  }

  if (isOffline) {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="offline-banner"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950"
      >
        <div className="flex items-center gap-2">
          <CloudOff className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            <strong className="font-semibold">You are offline.</strong> Browsing cached jobs. Saved
            changes will sync automatically when you reconnect.
          </span>
        </div>
        {pendingSyncCount > 0 && (
          <span className="rounded-full bg-amber-200/70 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            {pendingSyncCount} queued {pendingSyncCount === 1 ? 'action' : 'actions'}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="syncing-banner"
      className="flex items-center gap-2 border-b border-brand-200 bg-brand-50 px-4 py-2 text-sm text-brand-700"
    >
      <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
      <span>
        Syncing {pendingSyncCount} queued offline {pendingSyncCount === 1 ? 'action' : 'actions'}...
      </span>
    </div>
  );
}
