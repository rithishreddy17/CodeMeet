/**
 * src/hooks/useCollabEditor.js
 *
 * Frontend install (run inside Frontend/):
 *   npm install sharedb-client @teamwork/websocket-json-stream reconnecting-websocket
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import { COLLAB_WS_URL } from '../config/api';

const COLLAB_URL = COLLAB_WS_URL;

// ─── Build a Monaco content-widget for a remote cursor ───────────────────────
const buildCursorWidget = ({ id, name, color, lineNumber, column, monaco }) => {
  const root = document.createElement('div');
  root.style.cssText = 'position:relative;pointer-events:none;z-index:9999;width:0;height:0;overflow:visible;';

  const caret = document.createElement('div');
  caret.style.cssText = `
    position: absolute;
    top: -2px;
    left: -1px;
    width: 2px;
    height: 1.5em;
    background: ${color};
    border-radius: 1px;
    pointer-events: none;
  `;

  const label = document.createElement('div');
  label.textContent = name;
  label.style.cssText = `
    position: absolute;
    top: -22px;
    left: -1px;
    background: ${color};
    color: #fff;
    padding: 1px 6px 2px;
    border-radius: 4px 4px 4px 0;
    font-size: 11px;
    font-weight: 700;
    font-family: ui-monospace,'Fira Code',monospace;
    white-space: nowrap;
    pointer-events: none;
    line-height: 16px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.45);
    user-select: none;
  `;

  root.appendChild(caret);
  root.appendChild(label);

  return {
    getId:       () => `remote-cursor-${id}`,
    getDomNode:  () => root,
    getPosition: () => ({
      position:   { lineNumber, column },
      preference: [monaco.editor.ContentWidgetPositionPreference.EXACT],
    }),
  };
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useCollabEditor = ({ roomId, username }) => {
  const [status, setStatus] = useState('connecting');
  const [users,  setUsers]  = useState([]);

  const wsRef            = useRef(null);
  const connectionRef    = useRef(null);
  const docRef           = useRef(null);
  const editorRef        = useRef(null);
  const monacoRef        = useRef(null);
  const myClientIdRef    = useRef(null);
  const myColorRef       = useRef('#06b6d4');
  const suppressRef      = useRef(false);
  const prevContentRef   = useRef('');

  // widgetMap: clientId → widget currently added to editor
  const widgetMapRef     = useRef({});
  // selectionDecorations: clientId → decorationId[]
  const selDecRef        = useRef({});

  // ── Remove a single remote cursor ──────────────────────────────────────────
  const removeCursor = useCallback((clientId) => {
    const editor = editorRef.current;
    if (!editor) return;
    const w = widgetMapRef.current[clientId];
    if (w) { try { editor.removeContentWidget(w); } catch {} delete widgetMapRef.current[clientId]; }
    const d = selDecRef.current[clientId];
    if (d?.length) { editor.deltaDecorations(d, []); delete selDecRef.current[clientId]; }
  }, []);

  // ── Draw / update a single remote cursor ───────────────────────────────────
  const drawCursor = useCallback((clientId, name, color, cursor) => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco || !cursor) return;

    const { lineNumber, column, endLine, endCol } = cursor;

    // Rebuild widget (most reliable way to move it in Monaco)
    const old = widgetMapRef.current[clientId];
    if (old) { try { editor.removeContentWidget(old); } catch {} }
    const widget = buildCursorWidget({ id: clientId, name, color, lineNumber, column, monaco });
    editor.addContentWidget(widget);
    widgetMapRef.current[clientId] = widget;

    // Selection decoration
    const oldDec = selDecRef.current[clientId] || [];
    const hasSelection = endLine !== undefined && (endLine !== lineNumber || endCol !== column);

    if (hasSelection) {
      let sL = lineNumber, sC = column, eL = endLine, eC = endCol;
      if (eL < sL || (eL === sL && eC < sC)) { [sL, sC, eL, eC] = [eL, eC, sL, sC]; }

      const styleId = `collab-sel-${clientId}`;
      if (!document.getElementById(styleId)) {
        const s = document.createElement('style');
        s.id = styleId;
        s.textContent = `.collab-sel-${clientId}{background:${color}38!important;border-radius:2px;}`;
        document.head.appendChild(s);
      }

      selDecRef.current[clientId] = editor.deltaDecorations(oldDec, [{
        range: new monaco.Range(sL, sC, eL, eC),
        options: {
          inlineClassName: `collab-sel-${clientId}`,
          stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
        },
      }]);
    } else {
      editor.deltaDecorations(oldDec, []);
      selDecRef.current[clientId] = [];
    }
  }, []);

  // ── Re-apply cursors after editor remount ────────────────────────────────
  const redrawAllCursors = useCallback((userList) => {
    userList.forEach((u) => {
      if (u.clientId && u.clientId !== myClientIdRef.current && u.cursor) {
        drawCursor(u.clientId, u.name, u.color, u.cursor);
      }
    });
  }, [drawCursor]);

  // ── Handle awareness broadcast from server ─────────────────────────────────
  const handleAwareness = useCallback((userList) => {
    setUsers(userList);
    const myId    = myClientIdRef.current;
    const activeIds = new Set(userList.map((u) => u.clientId));

    // Remove departed cursors
    Object.keys(widgetMapRef.current).forEach((id) => {
      if (!activeIds.has(id) || id === myId) removeCursor(id);
    });

    // Draw / update remote cursors
    userList.forEach((u) => {
      if (!u.clientId || u.clientId === myId) return;
      if (u.cursor) drawCursor(u.clientId, u.name, u.color, u.cursor);
      else          removeCursor(u.clientId);
    });
  }, [drawCursor, removeCursor]);

  // ── Connect ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!roomId || !username) return;

    // ── Dynamic import of sharedb-client (avoids ESM named-export issues) ────
    // sharedb-client ships as CommonJS; Vite bundles it fine via dynamic import.
    let cancelled = false;

    const connect = async () => {
      // Import sharedb-client — works whether bundled as CJS or ESM
      let ShareDB;
      try {
        const mod = await import('sharedb-client');
        // Handle both `export default` and CJS-wrapped default
        ShareDB = mod.default ?? mod;
      } catch (e) {
        console.error('[Collab] Failed to import sharedb-client:', e);
        setStatus('error');
        return;
      }

      if (cancelled) return;

      // Plain WebSocket — no reconnecting wrapper needed; ShareDB reconnects internally
      const url = `${COLLAB_URL}?room=${encodeURIComponent(roomId)}&name=${encodeURIComponent(username)}`;
      console.log('[Collab] Connecting to:', url);
      const ws  = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen  = () => { console.log('[Collab] WebSocket connected'); setStatus('connected'); };
      ws.onclose = () => { console.log('[Collab] WebSocket closed'); if (!cancelled) setStatus('connecting'); };
      ws.onerror = (err) => { console.error('[Collab] WebSocket error:', err); if (!cancelled) setStatus('error'); };

      // ── Intercept messages: peel off our custom type:init / type:awareness ──
      // ShareDB messages are JSON objects with an `a` field.
      // Our custom messages have a `type` field — easy to separate.
      const originalOnMessage = ws.onmessage; // null at this point

      // We need to intercept BEFORE ShareDB attaches its own listener.
      // Strategy: wrap addEventListener so we get first shot at each message.
      const realAddEventListener = ws.addEventListener.bind(ws);
      ws.addEventListener = (event, handler, opts) => {
        if (event === 'message') {
          // Wrap the handler to pre-filter our custom messages
          const wrapped = (e) => {
            try {
              const msg = JSON.parse(e.data);
              if (msg.type === 'init') {
                myClientIdRef.current = msg.clientId;
                myColorRef.current    = msg.color;
                return; // don't pass to ShareDB
              }
              if (msg.type === 'awareness') {
                handleAwareness(msg.users);
                return; // don't pass to ShareDB
              }
            } catch {}
            handler(e); // pass ShareDB protocol messages through
          };
          realAddEventListener(event, wrapped, opts);
        } else {
          realAddEventListener(event, handler, opts);
        }
      };

      // ── Create ShareDB connection ─────────────────────────────────────────
      let connection;
      try {
        connection = new ShareDB.Connection(ws);
      } catch (e) {
        console.error('[Collab] ShareDB.Connection failed:', e);
        setStatus('error');
        return;
      }
      connectionRef.current = connection;

      // ── Subscribe to the shared document ──────────────────────────────────
      const doc = connection.get('rooms', roomId);
      docRef.current = doc;

      doc.subscribe((err) => {
        if (cancelled) return;
        if (err) { console.error('[Collab] subscribe:', err); setStatus('error'); return; }

        if (!doc.type) {
          // First user — create the document
          doc.create({ content: '', language: 'cpp' }, (err2) => {
            if (err2 && err2.code !== 4015) console.error('[Collab] create:', err2);
            syncDocToEditor(doc);
          });
        } else {
          syncDocToEditor(doc);
        }
      });

      // Remote operation received — sync to editor
      doc.on('op', (_op, source) => {
        if (source === 'local') return;
        syncDocToEditor(doc);
      });

      doc.on('error', (e) => console.error('[Collab] doc error:', e));
    };

    connect();

    return () => {
      cancelled = true;
      // Clean up all cursor widgets
      Object.keys(widgetMapRef.current).forEach(removeCursor);
      widgetMapRef.current = {};
      selDecRef.current    = {};
      try { docRef.current?.destroy(); }        catch {}
      try { connectionRef.current?.close(); }   catch {}
      try { wsRef.current?.close(); }           catch {}
    };
  }, [roomId, username, handleAwareness, removeCursor]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Sync ShareDB doc → Monaco editor ───────────────────────────────────────
  const syncDocToEditor = (doc) => {
    const editor = editorRef.current;
    if (!editor || !doc?.data) return;
    const remote = doc.data.content ?? '';
    const local  = editor.getValue();
    if (remote === local) return;

    suppressRef.current = true;
    const pos = editor.getPosition();
    const sel = editor.getSelection();
    editor.setValue(remote);
    prevContentRef.current = remote;
    if (pos) editor.setPosition(pos);
    if (sel) editor.setSelection(sel);
    suppressRef.current = false;
  };

  // ── Send cursor to server ───────────────────────────────────────────────────
  const sendCursor = useCallback((cursor) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: 'cursor', cursor }));
  }, []);

  // ── Submit a json0 op to ShareDB ────────────────────────────────────────────
  const submitOp = useCallback((ops) => {
    const doc = docRef.current;
    if (!doc?.type || !ops?.length) return;
    doc.submitOp(ops, { source: 'local' }, (err) => {
      if (err) console.error('[Collab] submitOp:', err);
    });
  }, []);

  // ── onMount — called by <Editor onMount={...}> ──────────────────────────────
  const onMount = useCallback((editor, monaco) => {
    editorRef.current    = editor;
    monacoRef.current    = monaco;
    prevContentRef.current = editor.getValue();

    // Sync current doc state into the freshly-mounted editor
    if (docRef.current?.data) syncDocToEditor(docRef.current);

    // Redraw any cursors that arrived before the editor was ready
    if (users.length) redrawAllCursors(users);

    // ── Listen for content changes ──────────────────────────────────────────
    editor.onDidChangeModelContent((event) => {
      if (suppressRef.current) return;

      const newContent = editor.getValue();
      const ops = [];

      // Build json0 ops from Monaco's change list
      // We must process changes in reverse order to keep offsets valid
      const changes = [...event.changes].sort((a, b) => b.rangeOffset - a.rangeOffset);

      for (const change of changes) {
        const { rangeOffset, rangeLength, text } = change;
        if (rangeLength > 0) {
          ops.push({ p: ['content', rangeOffset], sd: prevContentRef.current.slice(rangeOffset, rangeOffset + rangeLength) });
        }
        if (text) {
          ops.push({ p: ['content', rangeOffset], si: text });
        }
      }

      prevContentRef.current = newContent;
      if (ops.length) submitOp(ops);
    });

    // ── Listen for cursor / selection changes ───────────────────────────────
    editor.onDidChangeCursorSelection((e) => {
      if (suppressRef.current) return;
      const { startLineNumber, startColumn, endLineNumber, endColumn } = e.selection;
      sendCursor({
        lineNumber: startLineNumber,
        column:     startColumn,
        endLine:    endLineNumber,
        endCol:     endColumn,
      });
    });
  }, [submitOp, sendCursor, redrawAllCursors, users]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Language change op ──────────────────────────────────────────────────────
  const onLanguageChange = useCallback((lang) => {
    const doc = docRef.current;
    if (!doc?.type) return;
    submitOp([{ p: ['language'], od: doc.data?.language ?? 'cpp', oi: lang }]);
  }, [submitOp]);

  return {
    onMount,
    onLanguageChange,
    status,
    users,
    myColor: myColorRef.current,
  };
};