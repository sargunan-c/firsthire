import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import { generateInitialJobs, createLiveJob } from './data/jobs.js';

const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
const MIN_INTERVAL_MS = Number(process.env.JOB_BROADCAST_MIN_MS || 10000);
const MAX_INTERVAL_MS = Number(process.env.JOB_BROADCAST_MAX_MS || 18000);

const app = express();

app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(',').map((s) => s.trim()),
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  }),
);
app.use(express.json());

const jobsStore = generateInitialJobs(120);
const savedJobIds = new Set();

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'firsthire-ws-backend',
    uptimeSeconds: Math.round(process.uptime()),
    totalJobs: jobsStore.length,
    connectedClients: wss.clients.size,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/jobs', (req, res) => {
  const limit = Math.min(Number(req.query.limit || 120), 200);
  const offset = Math.max(Number(req.query.offset || 0), 0);
  const slice = jobsStore.slice(offset, offset + limit);
  res.json({
    jobs: slice,
    total: jobsStore.length,
    offset,
    limit,
  });
});

app.post('/api/jobs/:id/save', (req, res) => {
  const { id } = req.params;
  if (req.query.simulateError === 'true') {
    res.status(503).json({ error: 'Simulated synchronization failure' });
    return;
  }
  savedJobIds.add(id);
  res.json({ jobId: id, saved: true, syncedAt: new Date().toISOString() });
});

app.delete('/api/jobs/:id/save', (req, res) => {
  const { id } = req.params;
  if (req.query.simulateError === 'true') {
    res.status(503).json({ error: 'Simulated synchronization failure' });
    return;
  }
  savedJobIds.delete(id);
  res.json({ jobId: id, saved: false, syncedAt: new Date().toISOString() });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws/jobs' });

let liveSequence = 1;
let broadcastTimer = null;

function broadcastNewJob() {
  const job = createLiveJob(liveSequence++);
  jobsStore.unshift(job);
  if (jobsStore.length > 200) {
    jobsStore.pop();
  }

  const message = JSON.stringify({
    type: 'NEW_JOB',
    payload: job,
    sentAt: new Date().toISOString(),
  });

  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}

function scheduleNextBroadcast() {
  const delay =
    MIN_INTERVAL_MS + Math.floor(Math.random() * Math.max(1000, MAX_INTERVAL_MS - MIN_INTERVAL_MS));
  broadcastTimer = setTimeout(() => {
    if (wss.clients.size > 0) {
      broadcastNewJob();
    }
    scheduleNextBroadcast();
  }, delay);
}

wss.on('connection', (ws) => {
  ws.send(
    JSON.stringify({
      type: 'HEARTBEAT',
      sentAt: new Date().toISOString(),
    }),
  );

  ws.on('message', (raw) => {
    try {
      const data = JSON.parse(String(raw));
      if (data && data.type === 'PING') {
        ws.send(JSON.stringify({ type: 'HEARTBEAT', sentAt: new Date().toISOString() }));
      }
    } catch {
      // Ignore malformed client messages safely
    }
  });
});

scheduleNextBroadcast();

server.listen(PORT, () => {
  console.log(`[FirstHire Backend] HTTP & WebSocket server listening on port ${PORT}`);
  console.log(`[FirstHire Backend] Health check: /health | WebSocket path: /ws/jobs`);
});

function shutdown() {
  if (broadcastTimer) {
    clearTimeout(broadcastTimer);
  }
  wss.close(() => {
    server.close(() => {
      process.exit(0);
    });
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
