/**
 * Backend/src/yjsServer.js
 *
 * Self-contained Yjs WebSocket server — no y-websocket/bin/utils import.
 * Uses only `ws` and `yjs` which are both ESM-safe.
 *
 * Deps (install in Backend/):
 *   npm install ws yjs lib0
 */

import http               from 'http';
import { WebSocketServer } from 'ws';
import * as Y              from 'yjs';
import * as syncProtocol   from 'y-protocols/sync.js';
import * as awarenessProtocol from 'y-protocols/awareness.js';
import * as encoding       from 'lib0/encoding.js';
import * as decoding       from 'lib0/decoding.js';
import * as map            from 'lib0/map.js';

const YJS_PORT = process.env.YJS_PORT || 1234;

// ── Message types (matches y-websocket protocol) ──────────────────────────────
const messageSync      = 0;
const messageAwareness = 1;

// ── In-memory store: roomName → { doc, awareness, conns }  ───────────────────
const rooms = new Map();

const getRoom = (roomName) => {
  if (rooms.has(roomName)) return rooms.get(roomName);

  const doc        = new Y.Doc();
  const awareness  = new awarenessProtocol.Awareness(doc);
  const conns      = new Map();   // ws → Set<awarenessClientId>

  awareness.on('update', ({ added, updated, removed }) => {
    const changedClients = [...added, ...updated, ...removed];
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, messageAwareness);
    encoding.writeVarUint8Array(
      encoder,
      awarenessProtocol.encodeAwarenessUpdate(awareness, changedClients)
    );
    const buf = encoding.toUint8Array(encoder);
    conns.forEach((_, ws) => { if (ws.readyState === ws.OPEN) ws.send(buf); });
  });

  const room = { doc, awareness, conns };
  rooms.set(roomName, room);
  return room;
};

const closeConn = (room, ws) => {
  if (room.conns.has(ws)) {
    const controlledIds = room.conns.get(ws);
    room.conns.delete(ws);
    awarenessProtocol.removeAwarenessStates(room.awareness, [...controlledIds], null);
  }
  // GC: if no clients remain, destroy the doc and remove the room
  if (room.conns.size === 0) {
    room.doc.destroy();
    // find and remove this room from the map
    for (const [name, r] of rooms) {
      if (r === room) { rooms.delete(name); break; }
    }
  }
};

const send = (ws, message) => {
  if (ws.readyState === ws.OPEN) {
    try { ws.send(message); } catch {}
  }
};

const setupConnection = (ws, roomName) => {
  const room = getRoom(roomName);
  room.conns.set(ws, new Set());

  ws.binaryType = 'arraybuffer';

  // Send full sync step 1
  const encoder = encoding.createEncoder();
  encoding.writeVarUint(encoder, messageSync);
  syncProtocol.writeSyncStep1(encoder, room.doc);
  send(ws, encoding.toUint8Array(encoder));

  // Send current awareness states
  const awarenessStates = room.awareness.getStates();
  if (awarenessStates.size > 0) {
    const enc2 = encoding.createEncoder();
    encoding.writeVarUint(enc2, messageAwareness);
    encoding.writeVarUint8Array(
      enc2,
      awarenessProtocol.encodeAwarenessUpdate(room.awareness, [...awarenessStates.keys()])
    );
    send(ws, encoding.toUint8Array(enc2));
  }

  ws.on('message', (rawData) => {
    const data    = rawData instanceof ArrayBuffer ? new Uint8Array(rawData) : rawData;
    const decoder = decoding.createDecoder(data);
    const encoder = encoding.createEncoder();
    const msgType = decoding.readVarUint(decoder);

    if (msgType === messageSync) {
      encoding.writeVarUint(encoder, messageSync);
      const syncMsgType = syncProtocol.readSyncMessage(decoder, encoder, room.doc, null);

      // If we produced output (sync step 2 or update), broadcast it
      if (encoding.length(encoder) > 1) {
        send(ws, encoding.toUint8Array(encoder));
      }

      // Also broadcast doc updates to all other clients
      if (syncMsgType === syncProtocol.messageYjsSyncStep2 || syncMsgType === syncProtocol.messageYjsUpdate) {
        const broadcastEncoder = encoding.createEncoder();
        encoding.writeVarUint(broadcastEncoder, messageSync);
        syncProtocol.writeUpdate(broadcastEncoder, data.slice(1));  // re-broadcast raw update
        const broadcastMsg = encoding.toUint8Array(broadcastEncoder);
        room.conns.forEach((_, peer) => {
          if (peer !== ws) send(peer, broadcastMsg);
        });
      }
    } else if (msgType === messageAwareness) {
      const update = decoding.readVarUint8Array(decoder);
      awarenessProtocol.applyAwarenessUpdate(room.awareness, update, ws);

      // Track which client IDs this connection owns
      const decoder2   = decoding.createDecoder(update);
      const clientCount = decoding.readVarUint(decoder2);
      const controlled  = room.conns.get(ws) || new Set();
      for (let i = 0; i < clientCount; i++) {
        controlled.add(decoding.readVarUint(decoder2));
        decoding.readVarUint(decoder2);  // skip clock
        decoding.readVarString(decoder2); // skip state JSON
      }
      room.conns.set(ws, controlled);

      // Broadcast awareness to all other peers
      const broadcastEnc = encoding.createEncoder();
      encoding.writeVarUint(broadcastEnc, messageAwareness);
      encoding.writeVarUint8Array(broadcastEnc, update);
      const broadcastMsg = encoding.toUint8Array(broadcastEnc);
      room.conns.forEach((_, peer) => {
        if (peer !== ws) send(peer, broadcastMsg);
      });
    }
  });

  ws.on('close', () => closeConn(room, ws));
  ws.on('error', (err) => { console.error('[Yjs WS error]', err); closeConn(room, ws); });
};

// ── HTTP + WS server ──────────────────────────────────────────────────────────

const startYjsServer = () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/health') { res.writeHead(200); res.end('yjs ok'); return; }
    res.writeHead(404); res.end();
  });

  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws, req) => {
    // URL path is the room name, e.g. /codetogether-room-abc123
    const roomName = req.url?.slice(1) || 'default';
    console.log(`[Yjs] client joined room: ${roomName}`);
    setupConnection(ws, roomName);
  });

  server.listen(YJS_PORT, () => {
    console.log(`✅  Yjs WebSocket server → ws://localhost:${YJS_PORT}`);
  });

  return server;
};

export default startYjsServer;