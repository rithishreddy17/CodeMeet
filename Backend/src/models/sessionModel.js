// backend/src/models/sessionModel.js (Session History Model)
import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  problemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem' },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  snapshots: [{ code: String, timestamp: Date }],
}, { timestamps: true });

export default mongoose.model('Session', sessionSchema);