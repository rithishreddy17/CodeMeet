/**
 * Backend/src/collabServer.js
 *
 * Install: npm install sharedb @teamwork/websocket-json-stream ws
 */

import http                  from 'http';
import { WebSocketServer }   from 'ws';          // ← named export, NOT default
import ShareDB               from 'sharedb';
import WebSocketJSONStream   from '@teamwork/websocket-json-stream';

const backend   = new ShareDB();
const awareness = new Map(); // roomId → Map<clientId, { name, color, cursor }>

const COLORS = [
  '#06b6d4','#f59e0b','#10b981','#f43f5e',
  '#8b5cf6','#3b82f6','#ec4899','#14b8a6',
];
let colorIdx = 0;
const nextColor = () => COLORS[colorIdx++ % COLORS.length];

const server = http.createServer();
const wss    = new WebSocketServer({ server }); // ← WebSocketServer, not WebSocket.Server

wss.on('connection', (ws, req) => {
  const url      = new URL(req.url, 'http://localhost');
  const room     = url.searchParams.get('room') || 'default';
  const name     = url.searchParams.get('name') || 'User';
  const clientId = Math.random().toString(36).slice(2);
  const color    = nextColor();

  if (!awareness.has(room)) awareness.set(room, new Map());
  awareness.get(room).set(clientId, { clientId, name, color, cursor: null });

  ws._room     = room;
  ws._clientId = clientId;

  // Broadcast awareness to entire room (or just one target)
  const broadcastAwareness = (target) => {
    const users = [...(awareness.get(room)?.values() || [])];
    const msg   = JSON.stringify({ type: 'awareness', users });
    if (target) {
      if (target.readyState === 1) target.send(msg); // 1 === OPEN
    } else {
      wss.clients.forEach((c) => {
        if (c.readyState === 1 && c._room === room) c.send(msg);
      });
    }
  };

  // Send self info + full awareness to the new joiner
  ws.send(JSON.stringify({ type: 'init', clientId, color, name }));
  broadcastAwareness(ws);
  broadcastAwareness(null);

  // ShareDB handles all OT document sync over this socket
  const stream     = new WebSocketJSONStream(ws);
  backend.listen(stream);

  // Non-ShareDB messages (cursor awareness only)
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type === 'cursor') {
      const user = awareness.get(room)?.get(clientId);
      if (user) { user.cursor = msg.cursor; broadcastAwareness(null); }
    }
  });

  ws.on('close', () => {
    awareness.get(room)?.delete(clientId);
    if (awareness.get(room)?.size === 0) awareness.delete(room);
    broadcastAwareness(null);
  });

  ws.on('error', () => ws.close());
});

const PORT = process.env.COLLAB_PORT || 8080;
server.listen(PORT, () =>
  console.log(`✅  Collab server (ShareDB) → ws://localhost:${PORT}`)
);

export default server;