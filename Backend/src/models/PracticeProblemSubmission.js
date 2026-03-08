import mongoose from 'mongoose';

const practiceProblemSubmissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdminProblem',
    required: true
  },
  code: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['AC', 'WA', 'RE', 'TLE'],
    required: true
  },
  passedTestCases: {
    type: Number,
    default: 0
  },
  totalTestCases: {
    type: Number,
    required: true
  },
  failedTestCaseIndex: Number,
  failedTestCaseInput: String,
  failedTestCaseExpected: String,
  failedTestCaseGot: String
}, {
  timestamps: true
});

// Compound index to ensure one submission per user-problem pair
practiceProblemSubmissionSchema.index({ userId: 1, problemId: 1 }, { unique: true });

export default mongoose.model('PracticeProblemSubmission', practiceProblemSubmissionSchema);
