import type { Job } from '@/types/job';
import type { ConnectionStatus } from '@/types/websocket';

function resolveWebSocketUrl(): string {
  const explicitWsUrl = import.meta.env.VITE_WS_URL as string | undefined;
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

  let url = explicitWsUrl?.trim();
  if (!url && apiUrl?.trim()) {
    const normalizedApi = apiUrl.trim().replace(/\/+$/, '');
    url = `${normalizedApi.replace(/^http/, 'ws')}/ws/jobs`;
  }
  if (!url) {
    url = 'ws://localhost:4000/ws/jobs';
  }

  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    url.startsWith('ws://') &&
    !url.includes('localhost') &&
    !url.includes('127.0.0.1')
  ) {
    url = url.replace(/^ws:\/\//, 'wss://');
  }

  return url;
}

const DEFAULT_WS_URL = resolveWebSocketUrl();

export function isValidJobPayload(candidate: unknown): candidate is Job {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    typeof obj.title === 'string' &&
    obj.title.length > 0 &&
    typeof obj.company === 'string' &&
    obj.company.length > 0 &&
    typeof obj.location === 'string' &&
    typeof obj.employmentType === 'string' &&
    typeof obj.experienceLevel === 'string' &&
    typeof obj.salaryMin === 'number' &&
    typeof obj.salaryMax === 'number' &&
    typeof obj.currency === 'string' &&
    Array.isArray(obj.skills) &&
    typeof obj.postedAt === 'string' &&
    typeof obj.workplaceType === 'string'
  );
}

export interface JobsSocketCallbacks {
  onStatusChange: (status: ConnectionStatus) => void;
  onNewJob: (job: Job) => void;
  onError?: (errorMessage: string) => void;
}

export class JobsWebSocketClient {
  private readonly url: string;
  private readonly callbacks: JobsSocketCallbacks;
  private socket: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private manuallyClosed = false;

  constructor(callbacks: JobsSocketCallbacks, url = DEFAULT_WS_URL) {
    this.callbacks = callbacks;
    this.url = url;
  }

  connect(): void {
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.callbacks.onStatusChange('disconnected');
      return;
    }

    this.manuallyClosed = false;
    this.callbacks.onStatusChange('connecting');

    try {
      const ws = new WebSocket(this.url);
      this.socket = ws;

      ws.onopen = () => {
        this.reconnectAttempt = 0;
        this.callbacks.onStatusChange('connected');
      };

      ws.onmessage = (event) => {
        this.handleMessage(event.data);
      };

      ws.onerror = () => {
        this.callbacks.onError?.('WebSocket connection error');
      };

      ws.onclose = () => {
        this.socket = null;
        this.callbacks.onStatusChange('disconnected');
        if (!this.manuallyClosed) {
          this.scheduleReconnect();
        }
      };
    } catch {
      this.callbacks.onStatusChange('disconnected');
      this.scheduleReconnect();
    }
  }

  disconnect(): void {
    this.manuallyClosed = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.socket) {
      this.socket.onopen = null;
      this.socket.onmessage = null;
      this.socket.onerror = null;
      this.socket.onclose = null;
      this.socket.close();
      this.socket = null;
    }
    this.callbacks.onStatusChange('disconnected');
  }

  private handleMessage(rawData: unknown): void {
    if (typeof rawData !== 'string') return;
    try {
      const parsed = JSON.parse(rawData) as { type?: unknown; payload?: unknown };
      if (!parsed || typeof parsed !== 'object') return;

      if (parsed.type === 'NEW_JOB') {
        if (isValidJobPayload(parsed.payload)) {
          this.callbacks.onNewJob(parsed.payload);
        } else {
          this.callbacks.onError?.('Ignored malformed NEW_JOB payload');
        }
      }
    } catch {
      this.callbacks.onError?.('Ignored malformed WebSocket JSON message');
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer || this.manuallyClosed) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    const baseDelay = Math.min(30000, 1000 * Math.pow(2, this.reconnectAttempt));
    const jitter = Math.floor(Math.random() * 500);
    this.reconnectAttempt += 1;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, baseDelay + jitter);
  }
}
