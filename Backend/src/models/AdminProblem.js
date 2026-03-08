import mongoose from 'mongoose';

const adminProblemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true
  },
  constraints: String,
  tags: [String],
  testCases: [{
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: String // Optional explanation for examples
  }],
  starterCode: {
    javascript: { type: String, default: '' },
    python: { type: String, default: '' },
    java: { type: String, default: '' },
    cpp: { type: String, default: '' },
    c: { type: String, default: '' },
    csharp: { type: String, default: '' },
    go: { type: String, default: '' },
    rust: { type: String, default: '' }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

export default mongoose.model('AdminProblem', adminProblemSchema);
