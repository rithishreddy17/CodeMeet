import mongoose from 'mongoose';

/**
 * Submission Model - Stores ALL practice problem submissions (both correct and wrong)
 * This allows tracking submission history, acceptance rates, and analytics
 */
const submissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdminProblem',
    required: true,
    index: true
  },
  code: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true,
    enum: ['javascript', 'python', 'java', 'cpp', 'c', 'csharp', 'go', 'rust']
  },
  status: {
    type: String,
    enum: ['AC', 'WA', 'RE', 'TLE', 'CE'], // Accepted, Wrong Answer, Runtime Error, Time Limit Exceeded, Compilation Error
    required: true,
    index: true
  },
  passedTestCases: {
    type: Number,
    default: 0
  },
  totalTestCases: {
    type: Number,
    required: true
  },
  // Details about failed test case (if not AC)
  failedTestCaseIndex: {
    type: Number
  },
  failedTestCaseInput: String,
  failedTestCaseExpected: String,
  failedTestCaseGot: String,
  executionTime: {
    type: Number, // in milliseconds
    default: 0
  },
  memoryUsed: {
    type: Number, // in KB
    default: 0
  },
  errorMessage: String
}, {
  timestamps: true
});

// Compound index for faster queries
submissionSchema.index({ userId: 1, problemId: 1 });
submissionSchema.index({ problemId: 1, status: 1 });
submissionSchema.index({ createdAt: -1 });

// Virtual for checking if submission was accepted
submissionSchema.virtual('isAccepted').get(function() {
  return this.status === 'AC';
});

// Method to calculate accuracy percentage
submissionSchema.methods.getAccuracy = function() {
  if (this.totalTestCases === 0) return 0;
  return Math.round((this.passedTestCases / this.totalTestCases) * 100);
};

export default mongoose.model('Submission', submissionSchema);
