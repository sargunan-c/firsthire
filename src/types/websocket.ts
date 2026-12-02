import type { Job } from './job';

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected';

export interface WebSocketNewJobEvent {
  type: 'NEW_JOB';
  payload: Job;
  sentAt: string;
}

export interface WebSocketHeartbeatEvent {
  type: 'HEARTBEAT';
  sentAt: string;
}

export type WebSocketServerMessage = WebSocketNewJobEvent | WebSocketHeartbeatEvent;
