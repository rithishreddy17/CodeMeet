import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import startYjsServer from './yjsServer.js';

import authRoutes from './routes/auth.routes.js';
import problemRoutes from './routes/problem.routes.js';
import roomRoutes from './routes/room.routes.js';
import codeRouter from './routes/code.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", /* add your prod domain */],
    methods: ["GET", "POST"],
    credentials: true
  }
});

const rooms = new Map(); // roomId → Set<socket.id>   (for tracking participants)

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // ── WebRTC Signaling ──
  socket.on('join-room-webrtc', ({ roomId, username }) => {
    socket.join(roomId);
    socket.username = username;

    if (!rooms.has(roomId)) rooms.set(roomId, new Set());
    rooms.get(roomId).add(socket.id);

    // Tell new user about existing peers
    const existingPeers = [...rooms.get(roomId)]
      .filter(id => id !== socket.id)
      .map(id => ({ socketId: id, username: io.sockets.sockets.get(id)?.username }));

    socket.emit('existing-peers', { peers: existingPeers });

    // Tell others a new user joined (they will initiate offer)
    socket.to(roomId).emit('new-peer-joined', {
      socketId: socket.id,
      username,
    });

    console.log(`${username} joined WebRTC room ${roomId}`);
  });

  socket.on('mic-toggle', ({ roomId, enabled }) => {
  socket.to(roomId).emit('peer-mic-toggle', {
    socketId: socket.id,
    enabled,
  });
});

  socket.on('video-toggle', ({ roomId, enabled }) => {
  socket.to(roomId).emit('peer-video-toggle', {
    socketId: socket.id,
    enabled
  });
});

  // Forward offer
  socket.on('offer', ({ toSocketId, offer }) => {
    io.to(toSocketId).emit('offer', { fromSocketId: socket.id, offer });
  });

  // Forward answer
  socket.on('answer', ({ toSocketId, answer }) => {
    io.to(toSocketId).emit('answer', { fromSocketId: socket.id, answer });
  });

  // Forward ICE candidate
  socket.on('ice-candidate', ({ toSocketId, candidate }) => {
    io.to(toSocketId).emit('ice-candidate', { fromSocketId: socket.id, candidate });
  });

  // ── Existing non-WebRTC events ──
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
  });

  socket.on('output-updated', (data) => socket.to(data.roomId).emit('output-updated', data));
  socket.on('problem-accepted', (data) => socket.to(data.roomId).emit('problem-accepted', data));
  socket.on('problem-switched', (data) => socket.to(data.roomId).emit('problem-switched', data));
  socket.on('language-changed', (data) => socket.to(data.roomId).emit('language-changed', data));

  socket.on('chat-message', ({ roomId, message }) => {
    io.to(roomId).emit('chat-message', message);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    for (const [roomId, users] of rooms.entries()) {
      if (users.has(socket.id)) {
        users.delete(socket.id);
        socket.to(roomId).emit('peer-left', { socketId: socket.id });
        if (users.size === 0) rooms.delete(roomId);
      }
    }
  });
});

app.use(cors());
app.use(express.json());

// Attach io instance to request for use in controllers
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes ...
app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/code', codeRouter);

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/codemeet')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

startYjsServer();   