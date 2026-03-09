/**
 * Backend/src/collabServer.js
 *
 * Install: npm install sharedb @teamwork/websocket-json-stream ws
 *
 * Sets up ShareDB WebSocket server on an existing HTTP server
 */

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

/**
 * Setup ShareDB WebSocket server on existing HTTP server
 * @param {http.Server} httpServer - Existing HTTP server to attach to
 */
export function setupCollabServer(httpServer) {
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: '/sharedb'  // Use specific path to avoid conflicts with Socket.IO
  });

  wss.on('connection', (ws, req) => {
    const url      = new URL(req.url, 'http://localhost');
    const room     = url.searchParams.get('room') || 'default';
    const name     = url.searchParams.get('name') || 'User';
    const clientId = Math.random().toString(36).slice(2);
    const color    = nextColor();

    console.log(`[ShareDB] Client connected: ${name} (${clientId}) → room: ${room}`);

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

    // Intercept messages BEFORE ShareDB sees them
    const originalOn = ws.on.bind(ws);
    const originalAddListener = ws.addListener.bind(ws);
    const messageHandlers = [];

    // Override ws.on and ws.addListener to intercept message handlers
    ws.on = ws.addListener = (event, handler) => {
      if (event === 'message') {
        // Wrap the handler to filter our custom messages
        const wrappedHandler = (data) => {
          try {
            const msg = JSON.parse(data.toString());
            // Filter out our custom messages - don't pass to ShareDB
            if (msg.type === 'cursor' || msg.type === 'awareness' || msg.type === 'init') {
              // Handle cursor updates separately
              if (msg.type === 'cursor') {
                const user = awareness.get(room)?.get(clientId);
                if (user) { user.cursor = msg.cursor; broadcastAwareness(null); }
              }
              return; // Don't pass to ShareDB
            }
          } catch (e) {
            // Not JSON or parse error - let ShareDB handle it
          }
          // Pass ShareDB protocol messages through
          handler(data);
        };
        messageHandlers.push(wrappedHandler);
        return originalOn('message', wrappedHandler);
      }
      return originalOn(event, handler);
    };

    // ShareDB handles all OT document sync over this socket (filtered)
    const stream = new WebSocketJSONStream(ws);
    
    // Add error handler to stream to prevent crashes
    stream.on('error', (err) => {
      console.error('[ShareDB] Stream error:', err.message);
    });
    
    backend.listen(stream);

    ws.on('close', () => {
      console.log(`[ShareDB] Client disconnected: ${name} (${clientId}) from room: ${room}`);
      awareness.get(room)?.delete(clientId);
      if (awareness.get(room)?.size === 0) awareness.delete(room);
      broadcastAwareness(null);
    });

    ws.on('error', (err) => {
      console.error('[ShareDB] WebSocket error:', err.message);
      ws.close();
    });
  });

  console.log('✅  ShareDB WebSocket server attached on path /sharedb');
  return wss;
}