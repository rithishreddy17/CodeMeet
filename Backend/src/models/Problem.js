import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema({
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
  examples: [{
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: String
  }],
  constraints: String,
  tags: [String],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  testCases: [{
    input: { type: String, required: true },
    output: { type: String, required: true }
  }],
  isAdminProblem: {
    type: Boolean,
    default: false
  },
  starterCode: {
    javascript: { type: String, default: '' },
    python: { type: String, default: '' },
    java: { type: String, default: '' },
    cpp: { type: String, default: '' },
    c: { type: String, default: '' },
    csharp: { type: String, default: '' },
    go: { type: String, default: '' },
    rust: { type: String, default: '' }
  }
}, {
  timestamps: true
});

export default mongoose.model('Problem', problemSchema);