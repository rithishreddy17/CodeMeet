import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes.js';
import problemRoutes from './routes/problem.routes.js';
import roomRoutes from './routes/room.routes.js';
import codeRouter from './routes/code.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173", // change to your frontend url in production
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on('output-updated', (data) => {
    socket.to(data.roomId).emit('output-updated', data);
  });

  socket.on('problem-accepted', (data) => {
    socket.to(data.roomId).emit('problem-accepted', data);
  });

  socket.on('problem-switched', (data) => {
    socket.to(data.roomId).emit('problem-switched', data);
  });

  socket.on('language-changed', (data) => {
    socket.to(data.roomId).emit('language-changed', data);
  });

  socket.on('chat-message', ({ roomId, message }) => {

  io.to(roomId).emit('chat-message', message);
  console.log(`Chat message in room ${roomId}: ${message.text}`);

});

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/code', codeRouter);


// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/codemeet')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});