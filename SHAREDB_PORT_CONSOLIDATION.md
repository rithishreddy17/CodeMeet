# ShareDB Port Consolidation - Changes Summary

## Overview
Modified the backend to run ShareDB and Express on the same port (5000) instead of using separate ports. This is the cleanest solution for free deployment platforms that typically only expose a single port.

## What Changed

### Backend Changes

#### 1. `Backend/src/collabServer.js`
- **Before**: Created its own HTTP server on port 8080 (COLLAB_PORT)
- **After**: Now exports a `setupCollabServer(httpServer)` function that attaches ShareDB to an existing HTTP server
- ShareDB WebSocket server now uses path `/sharedb` to avoid conflicts with Socket.IO
- No longer creates a separate server or listens on a separate port

#### 2. `Backend/src/app.js`
- **Before**: Imported collabServer.js as a side effect (which started a separate server)
- **After**: Imports `setupCollabServer` function and calls it with the existing `httpServer`
- Enhanced server startup logging to show all services and their endpoints
- All services (Express, Socket.IO, ShareDB) now run on port 5000

### Frontend Changes

#### 3. `Frontend/src/config/api.js`
- **Before**: `COLLAB_WS_URL` defaulted to `ws://localhost:8080`
- **After**: `COLLAB_WS_URL` defaults to `ws://localhost:5000/sharedb`
- Frontend now connects to ShareDB on the same port with `/sharedb` path

### Configuration Changes

#### 4. `Backend/.env.example`
- Removed need for `COLLAB_PORT` environment variable
- Added comment explaining ShareDB now runs on main PORT with /sharedb path
- Kept `YJS_PORT` for future use (though yjsServer is currently unused)

#### 5. `Frontend/.env.example`
- Updated `VITE_COLLAB_WS_URL=ws://localhost:5000/sharedb`

#### 6. `README.md`
- Updated environment variable documentation
- Updated deployment instructions to reflect single port setup
- Updated WebSocket URL examples to include `/sharedb` path

## How It Works

### Port 5000 Now Handles:
1. **HTTP (Express)** - All REST API endpoints (`/api/*`)
2. **WebSocket (Socket.IO)** - Real-time WebRTC signaling, chat, etc.
3. **WebSocket (ShareDB)** - Collaborative editing via path `/sharedb`

### Connection URLs:
- Express API: `http://localhost:5000/api/*`
- Socket.IO: `ws://localhost:5000` (Socket.IO handles its own path)
- ShareDB: `ws://localhost:5000/sharedb?room={roomId}&name={username}`

## Benefits

1. **Simpler Deployment**: Free hosting platforms (Render, Railway) only need to expose one port
2. **Easier Configuration**: No need to manage multiple PORT environment variables
3. **Better Resource Usage**: One HTTP server instead of two
4. **No Port Conflicts**: Fewer ports = fewer potential conflicts
5. **Cleaner Architecture**: All backend services unified

## Testing Locally

1. **Start Backend**:
   ```bash
   cd Backend
   npm run dev
   ```

2. **Verify Output**:
   ```
   MongoDB connected
   ✅  ShareDB WebSocket server attached on path /sharedb
   ✅  Server running on port 5000
      - Express API: http://localhost:5000
      - Socket.IO: ws://localhost:5000
      - ShareDB: ws://localhost:5000/sharedb
   ```

3. **Start Frontend**:
   ```bash
   cd Frontend
   npm run dev
   ```

4. **Test Collaborative Editing**:
   - Open a room
   - Collaborative editor should connect to `ws://localhost:5000/sharedb`
   - Check browser console for connection status

## Deployment Changes

### For Production (Render/Railway):

**Environment Variables** (removed COLLAB_PORT):
```env
MONGO_URI=mongodb+srv://...
JWT_SECRET=...
ADMIN_KEY=...
CORS_ORIGIN=https://your-frontend.vercel.app
PORT=5000
JUDGE0_PUBLIC=https://ce.judge0.com
```

**Frontend Environment** (Vercel):
```env
VITE_API_URL=https://your-backend.onrender.com
VITE_SOCKET_URL=https://your-backend.onrender.com
VITE_COLLAB_WS_URL=wss://your-backend.onrender.com/sharedb
```

Note: Use `wss://` (secure WebSocket) for production, not `ws://`

## Backward Compatibility

⚠️ **Breaking Change**: Existing deployments using separate COLLAB_PORT need to:
1. Update frontend environment variable `VITE_COLLAB_WS_URL`
2. Remove `COLLAB_PORT` from backend environment
3. Redeploy both frontend and backend

## Technical Details

### WebSocket Path Handling
- ShareDB WebSocket server uses `path: '/sharedb'` option
- This means connections to `ws://host:5000/sharedb` route to ShareDB
- Socket.IO handles its own path internally (`/socket.io/`)
- Express handles all other HTTP paths

### No Port Conflicts
The `ws` WebSocketServer with `path: '/sharedb'` only intercepts connections to that specific path, so:
- `/sharedb` → ShareDB
- `/socket.io/*` → Socket.IO  
- Everything else → Express

This allows all three services to coexist on the same HTTP server without conflicts.

## Files Modified

1. ✅ `Backend/src/collabServer.js` - Converted to export setup function
2. ✅ `Backend/src/app.js` - Import and call ShareDB setup
3. ✅ `Frontend/src/config/api.js` - Update default WebSocket URL
4. ✅ `Backend/.env.example` - Remove COLLAB_PORT
5. ✅ `Frontend/.env.example` - Update WebSocket URL
6. ✅ `README.md` - Update documentation

## Verification Checklist

- [x] No compilation errors
- [x] Backend starts successfully on single port
- [x] All three services (Express, Socket.IO, ShareDB) accessible
- [x] Frontend connects to correct ShareDB path
- [x] Environment examples updated
- [x] Documentation updated
- [ ] Test collaborative editing in browser (manual testing required)
- [ ] Test deployment on free platform (Render/Railway)

---

**Date**: March 9, 2026  
**Status**: ✅ Implementation Complete - Ready for Testing
