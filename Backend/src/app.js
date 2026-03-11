/**
 * Backend/src/server.js
 */

import express         from 'express';
import cors            from 'cors';
import { createServer } from 'http';
import { Server }      from 'socket.io';
import mongoose        from 'mongoose';
import dotenv          from 'dotenv';
import { setupCollabServer } from './collabServer.js';

import authRoutes    from './routes/auth.routes.js';
import problemRoutes from './routes/problem.routes.js';
import adminProblemRoutes from './routes/adminProblem.routes.js';
import roomRoutes    from './routes/room.routes.js';
import codeRouter    from './routes/code.js';
import statsRoutes   from './routes/statsRoutes.js';

dotenv.config();

const app        = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin:      [process.env.CORS_ORIGIN || 'http://localhost:5173'],
    methods:     ['GET', 'POST', 'PATCH', 'DELETE'],
    credentials: true,
  },
  // Remove explicit path and transports to let Socket.IO handle defaults
  allowEIO3: true,
});

// roomId -> Map<socketId, { username }>
const rooms = new Map();
const getRoom = (roomId) => {
  if (!rooms.has(roomId)) rooms.set(roomId, new Map());
  return rooms.get(roomId);
};

io.on('connection', (socket) => {
  console.log(`[+] ${socket.id}`);

  socket.on('join-room', (roomId) => socket.join(roomId));

  // WebRTC join - send existing peers BEFORE adding self so no self-connection
  socket.on('join-room-webrtc', ({ roomId, username, userId }) => {
    socket.join(roomId);
    socket.data.roomId   = roomId;
    socket.data.username = username;
    socket.data.userId   = userId;          

    const room = getRoom(roomId);

    // Send existing peers to the newcomer
    const existingPeers = [...room.entries()].map(([sid, info]) => ({
      socketId: sid,
      username: info.username,
      userId:   info.userId,
    }));
    
    console.log(`[WebRTC] ${username} joining ${roomId}, existing peers:`, existingPeers.map(p => p.username));
    
    socket.emit('existing-peers', { peers: existingPeers });

    // Add self after sending existing peers
    room.set(socket.id, { username, userId});

    // Notify others
    socket.to(roomId).emit('new-peer-joined', { socketId: socket.id, username, userId });
    console.log(`[WebRTC] ${username} joined ${roomId} (${room.size} total users now)`);
  });

  // Signaling - relay only, no processing
  socket.on('offer',         ({ toSocketId, offer })     => io.to(toSocketId).emit('offer',         { fromSocketId: socket.id, offer }));
  socket.on('answer',        ({ toSocketId, answer })    => io.to(toSocketId).emit('answer',        { fromSocketId: socket.id, answer }));
  socket.on('ice-candidate', ({ toSocketId, candidate }) => io.to(toSocketId).emit('ice-candidate', { fromSocketId: socket.id, candidate }));

  // Media state
  socket.on('video-toggle', ({ roomId, enabled }) => socket.to(roomId).emit('peer-video-toggle', { socketId: socket.id, enabled }));
  socket.on('mic-toggle',   ({ roomId, enabled }) => socket.to(roomId).emit('peer-mic-toggle',   { socketId: socket.id, enabled }));

  // Chat
  socket.on('chat-message', ({ roomId, message }) => io.to(roomId).emit('chat-message', message));

  // Editor/problem relay
  socket.on('output-updated',   (data) => socket.to(data.roomId).emit('output-updated',   data));
  socket.on('problem-accepted', (data) => socket.to(data.roomId).emit('problem-accepted', data));
  socket.on('problem-switched', (data) => socket.to(data.roomId).emit('problem-switched', data));
  socket.on('language-changed', (data) => socket.to(data.roomId).emit('language-changed', data));

  // Host ends meeting - notify everyone including sender
  socket.on('end-meeting', ({ roomId }) => {
    io.to(roomId).emit('meeting-ended');
    rooms.delete(roomId);
  });

  socket.on('disconnect', () => {
    console.log(`[-] ${socket.id}`);
    const roomId = socket.data?.roomId;
    if (!roomId) return;
    const room = rooms.get(roomId);
    if (!room) return;
    room.delete(socket.id);
    socket.to(roomId).emit('peer-left', { socketId: socket.id });
    if (room.size === 0) rooms.delete(roomId);
  });
});

// Configure CORS to match frontend origin
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));
app.use(express.json());
app.use((req, _, next) => { req.io = io; next(); });

app.use('/api/auth',          authRoutes);
app.use('/api/problems',      problemRoutes);
app.use('/api/admin-problems', adminProblemRoutes);
app.use('/api/rooms',         roomRoutes);
app.use('/api/code',          codeRouter);
app.use('/api/stats',         statsRoutes);

// Mongoose connection options to prevent timeouts
const mongooseOptions = {
  serverSelectionTimeoutMS: 10000, // 10 seconds timeout for initial connection
  socketTimeoutMS: 45000,          // 45 seconds for operations
  maxPoolSize: 10,
  minPoolSize: 2,
};

// Validate MONGO_URI exists
if (!process.env.MONGO_URI) {
  console.error('❌ FATAL: MONGO_URI environment variable is not set!');
  console.error('   Please set MONGO_URI in your environment variables.');
  process.exit(1);
}

// Connect to MongoDB before starting the server
const startServer = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, mongooseOptions);
    console.log('✅ MongoDB connected successfully');
    console.log(`   Database: ${mongoose.connection.name}`);
    
    // Setup ShareDB on the same HTTP server
    setupCollabServer(httpServer);
    
    const PORT = process.env.PORT || 5000;
    httpServer.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`   - Express API: http://localhost:${PORT}`);
      console.log(`   - Socket.IO: ws://localhost:${PORT}`);
      console.log(`   - ShareDB: ws://localhost:${PORT}/sharedb`);
    });
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.error('   Check your MONGO_URI and network connectivity');
    process.exit(1);
  }
};

// Handle MongoDB connection errors after initial connection
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected');
});

// Start the server
startServer();