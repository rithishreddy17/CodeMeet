// models/Room.js
import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    trim: true,
    maxlength: 100
  },
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],

  // CHANGED: now array of problems
  problems: [{
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem'
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'completed'],
      default: 'pending'
    },
    order: {
      type: Number,
      default: 0
    }
  }],

  // Currently active problem index (easier to manage current one)
  activeProblemIndex: {
    type: Number,
    default: 0
  },

  status: {
    type: String,
    enum: ['active', 'ended', 'archived'],
    default: 'active'
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

export default mongoose.model('Room', roomSchema);