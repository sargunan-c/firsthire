import { Wifi, WifiOff, Loader2 } from 'lucide-react';
import type { ConnectionStatus } from '@/types/websocket';

interface ConnectionStatusBadgeProps {
  status: ConnectionStatus;
  isOffline: boolean;
}

export function ConnectionStatusBadge({ status, isOffline }: ConnectionStatusBadgeProps) {
  const effectiveStatus: ConnectionStatus = isOffline ? 'disconnected' : status;

  const config = {
    connected: {
      label: 'Live feed connected',
      shortLabel: 'Live',
      dotClass: 'bg-emerald-500',
      pillClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      Icon: Wifi,
    },
    connecting: {
      label: 'Connecting to live feed',
      shortLabel: 'Connecting',
      dotClass: 'bg-amber-500',
      pillClass: 'border-amber-200 bg-amber-50 text-amber-800',
      Icon: Loader2,
    },
    disconnected: {
      label: isOffline ? 'Offline mode' : 'Live feed disconnected',
      shortLabel: isOffline ? 'Offline' : 'Reconnecting',
      dotClass: 'bg-slate-400',
      pillClass: 'border-slate-200 bg-slate-100 text-slate-700',
      Icon: WifiOff,
    },
  }[effectiveStatus];

  const { Icon } = config;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={config.label}
      data-testid="connection-status"
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.pillClass}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${config.dotClass} ${
          effectiveStatus === 'connected' ? 'animate-pulse' : ''
        }`}
        aria-hidden="true"
      />
      <Icon
        className={`h-3.5 w-3.5 ${effectiveStatus === 'connecting' ? 'animate-spin' : ''}`}
        aria-hidden="true"
      />
      <span>{config.shortLabel}</span>
    </div>
  );
}
