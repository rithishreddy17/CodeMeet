import axios from 'axios';
import AdminProblem from '../models/AdminProblem.js';
import PracticeProblemSubmission from '../models/PracticeProblemSubmission.js';
import Submission from '../models/Submission.js';

const JUDGE0_PUBLIC = process.env.JUDGE0_PUBLIC || 'https://ce.judge0.com';

const languageIds = {
  javascript: 63,
  python: 71,
  java: 62,
  cpp: 54,
  c: 50,
  csharp: 51,
  go: 60,
  rust: 73
};

// Helper functions for base64 encoding/decoding
const encodeBase64 = (str) => Buffer.from(str || '').toString('base64');
const decodeBase64 = (str) => Buffer.from(str || '', 'base64').toString('utf-8');

// Execute code against a single test case (for "Run" button)
export const executePracticeCode = async (req, res) => {
  try {
    const { code, language, problemId, testCaseIndex } = req.body;

    console.log('\n─────────────────────────────');
    console.log('🏃 Execute Practice Code Request');
    console.log('─────────────────────────────');

    // Validate inputs
    if (!code || !language || !problemId || testCaseIndex === undefined) {
      console.log('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Code, language, problemId, and testCaseIndex are required'
      });
    }

    // Get problem with test cases
    const problem = await AdminProblem.findById(problemId);
    if (!problem) {
      console.log('❌ Practice problem not found');
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    // Get the specific test case
    const testCase = problem.testCases[testCaseIndex];
    if (!testCase) {
      console.log('❌ Test case not found at index:', testCaseIndex);
      return res.status(404).json({
        success: false,
        message: 'Test case not found'
      });
    }

    const languageId = languageIds[language.toLowerCase()];
    if (!languageId) {
      console.log(`❌ Unsupported language: ${language}`);
      return res.status(400).json({
        success: false,
        message: 'Unsupported language'
      });
    }

    console.log(`→ Language: ${language} (ID: ${languageId})`);
    console.log(`→ Test Case Index: ${testCaseIndex}`);
    console.log(`→ Input:\n${testCase.input}`);
    console.log(`→ Expected:\n${testCase.output}`);

    // Submit to Judge0 public API
    const response = await axios.post(
      `${JUDGE0_PUBLIC}/submissions/?base64_encoded=true&wait=true`,
      {
        source_code: encodeBase64(code),
        language_id: languageId,
        stdin: encodeBase64(testCase.input),
        base64_encoded: true,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const result = response.data;

    console.log('Judge0 Status:', result.status.description);
    console.log('Raw stdout:', result.stdout);
    console.log('Raw stderr:', result.stderr);

    // Check for compilation or runtime errors
    if (result.status.id > 3) {
      let errorDetails = result.status.description;

      if (result.compile_output) {
        const compileError = decodeBase64(result.compile_output);
        errorDetails += `\n\nCompile Error:\n${compileError}`;
        console.log('❌ Compile Error:', compileError);
      }

      if (result.stderr) {
        const stderrOutput = decodeBase64(result.stderr);
        errorDetails += `\n\nRuntime Error:\n${stderrOutput}`;
        console.log('❌ Runtime Error:', stderrOutput);
      }

      console.log('─────────────────────────────\n');
      return res.json({
        success: false,
        error: errorDetails,
        output: '',
        testCaseIndex
      });
    }

    // Get output
    const output = decodeBase64(result.stdout).trim();
    const expectedOutput = testCase.output.trim();
    
    console.log('Actual Output:', output);
    console.log('Expected Output:', expectedOutput);
    
    const passed = output === expectedOutput;
    console.log(passed ? '✅ PASSED' : '❌ WRONG ANSWER');
    console.log('─────────────────────────────\n');

    res.json({
      success: true,
      passed,
      output,
      expectedOutput,
      testCaseIndex,
      executionTime: result.time,
      memory: result.memory
    });

  } catch (error) {
    console.error('❌ Execute practice code error:', error.message);
    if (error.response) {
      console.error('Judge0 error details:', error.response.data);
    }
    console.log('─────────────────────────────\n');
    
    res.status(500).json({
      success: false,
      message: 'Code execution failed - Judge0 may be down or rate-limited',
      error: error.message
    });
  }
};

// Submit code against all test cases (for "Submit" button)
export const submitPracticeProblem = async (req, res) => {
  try {
    const { code, language, problemId } = req.body;

    console.log('\n─────────────────────────────');
    console.log('📝 Submit Practice Problem Request');
    console.log('─────────────────────────────');

    // Validate inputs
    if (!code || !language || !problemId) {
      console.log('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Code, language, and problemId are required'
      });
    }

    // Get problem with test cases
    const problem = await AdminProblem.findById(problemId);
    if (!problem) {
      console.log('❌ Practice problem not found');
      return res.status(404).json({
        success: false,
        message: 'Practice problem not found'
      });
    }

    const languageId = languageIds[language.toLowerCase()];
    if (!languageId) {
      console.log(`❌ Unsupported language: ${language}`);
      return res.status(400).json({
        success: false,
        message: 'Unsupported language'
      });
    }

    console.log(`→ Language: ${language} (ID: ${languageId})`);
    console.log(`→ Total Test Cases: ${problem.testCases.length}`);

    // Check if user has already accepted this problem
    const existingAcceptedSubmission = await PracticeProblemSubmission.findOne({
      userId: req.user.id,
      problemId,
      status: 'AC'
    });

    // Run against all test cases
    let passed = 0;
    let failedTestCaseIndex = -1;
    let actualOutput = '';
    let executionError = '';

    for (let i = 0; i < problem.testCases.length; i++) {
      const testCase = problem.testCases[i];

      console.log(`\n🧪 Running Test Case ${i + 1}`);
      console.log(`Input:\n${testCase.input}`);
      console.log(`Expected:\n${testCase.output}`);

      try {
        const response = await axios.post(
          `${JUDGE0_PUBLIC}/submissions/?base64_encoded=true&wait=true`,
          {
            source_code: encodeBase64(code),
            language_id: languageId,
            stdin: encodeBase64(testCase.input),
            base64_encoded: true,
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        const result = response.data;

        console.log('Judge0 Status:', result.status.description);
        console.log('Raw stdout:', result.stdout);
        console.log('Raw stderr:', result.stderr);

        // Check for compilation or runtime errors
        if (result.status.id > 3) {
          executionError = result.status.description;

          if (result.compile_output) {
            const compileError = decodeBase64(result.compile_output);
            executionError += `\n\nCompile Error:\n${compileError}`;
            console.log('❌ Compile Error:', compileError);
          }

          if (result.stderr) {
            const stderrOutput = decodeBase64(result.stderr);
            executionError += `\n\nRuntime Error:\n${stderrOutput}`;
            console.log('❌ Runtime Error:', stderrOutput);
          }

          failedTestCaseIndex = i;
          console.log('❌ FAILED');
          break;
        }

        const output = decodeBase64(result.stdout).trim();
        const expectedOutput = testCase.output.trim();

        console.log('Actual Output:', output);
        console.log('Expected Output:', expectedOutput);

        if (output === expectedOutput) {
          passed++;
          console.log('✅ PASSED');
        } else {
          failedTestCaseIndex = i;
          actualOutput = output;
          console.log('❌ WRONG ANSWER');
          break;
        }
      } catch (err) {
        console.error(`❌ Test case ${i} execution error:`, err.message);
        if (err.response) {
          console.error('Judge0 error details:', err.response.data);
        }
        executionError = 'Execution failed - Judge0 may be down or rate-limited';
        failedTestCaseIndex = i;
        break;
      }
    }

    // Determine status
    const status = passed === problem.testCases.length ? 'AC' : 
                   executionError ? 'RE' : 'WA';

    console.log(`\n🏁 Final Verdict: ${status}`);
    console.log(`Passed: ${passed}/${problem.testCases.length}`);

    // Prepare submission data
    const submissionData = {
      userId: req.user.id,
      problemId,
      code,
      language,
      status,
      passedTestCases: passed,
      totalTestCases: problem.testCases.length
    };

    // Add failure details if not AC
    if (status !== 'AC' && failedTestCaseIndex >= 0) {
      const failedTestCase = problem.testCases[failedTestCaseIndex];
      submissionData.failedTestCaseIndex = failedTestCaseIndex;
      submissionData.failedTestCaseInput = failedTestCase.input;
      submissionData.failedTestCaseExpected = failedTestCase.output;
      submissionData.failedTestCaseGot = executionError || actualOutput;
      if (executionError) {
        submissionData.errorMessage = executionError;
      }
    }

    // 1. ALWAYS save to Submission model (tracks ALL attempts)
    const newSubmission = await Submission.create(submissionData);
    console.log('✅ Submission saved to history');

    // 2. Update PracticeProblemSubmission ONLY if:
    //    - New status is 'AC', OR
    //    - There's no existing 'AC' submission
    if (status === 'AC' || !existingAcceptedSubmission) {
      await PracticeProblemSubmission.findOneAndUpdate(
        { userId: req.user.id, problemId },
        submissionData,
        { upsert: true, new: true }
      );
      console.log('✅ Best submission updated');
    } else {
      console.log('ℹ️  Problem already accepted - not overwriting best submission');
    }
    
    console.log('─────────────────────────────\n');

    // Prepare response - show actual execution results
    const response = {
      success: true,
      status: status === 'AC' ? 'Accepted' : status === 'RE' ? 'Runtime Error' : 'Wrong Answer',
      passedTestCases: passed,
      totalTestCases: problem.testCases.length,
      alreadyAccepted: existingAcceptedSubmission ? true : false
    };

    if (status !== 'AC' && failedTestCaseIndex >= 0) {
      const failedTestCase = problem.testCases[failedTestCaseIndex];
      response.failedTestCase = {
        index: failedTestCaseIndex,
        input: failedTestCase.input,
        expected: failedTestCase.output,
        got: executionError || actualOutput
      };
    }

    res.json(response);

  } catch (error) {
    console.error('❌ Submit practice problem error:', error.message);
    if (error.response) {
      console.error('Judge0 error details:', error.response.data);
    }
    console.log('─────────────────────────────\n');
    
    res.status(500).json({
      success: false,
      message: 'Code submission failed - Judge0 may be down or rate-limited',
      error: error.message
    });
  }
};

// Get user's solved problems (for showing checkmarks on Practice page)
export const getUserSolvedProblems = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all accepted (AC) submissions for this user
    const solvedSubmissions = await PracticeProblemSubmission.find({
      userId,
      status: 'AC'
    }).select('problemId');

    // Extract problem IDs
    const solvedProblemIds = solvedSubmissions.map(sub => sub.problemId.toString());

    res.json({
      success: true,
      solvedProblems: solvedProblemIds
    });
  } catch (error) {
    console.error('❌ Get user solved problems error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch solved problems',
      error: error.message
    });
  }
};

// Get user's submission history for a specific problem
export const getUserSubmissions = async (req, res) => {
  try {
    const userId = req.user.id;
    const { problemId } = req.params;

    const submissions = await Submission.find({ userId, problemId })
      .sort({ createdAt: -1 })
      .select('-code') // Exclude code from list view for performance
      .limit(50); // Limit to last 50 submissions

    res.json({
      success: true,
      submissions,
      total: submissions.length
    });
  } catch (error) {
    console.error('❌ Get user submissions error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submissions',
      error: error.message
    });
  }
};

// Get a specific submission with full code
export const getSubmissionById = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const userId = req.user.id;

    const submission = await Submission.findOne({
      _id: submissionId,
      userId // Ensure user can only view their own submissions
    }).populate('problemId', 'title difficulty');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    res.json({
      success: true,
      submission
    });
  } catch (error) {
    console.error('❌ Get submission by ID error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submission',
      error: error.message
    });
  }
};

// Get submission statistics for a specific problem (acceptance rate, etc.)
export const getProblemStats = async (req, res) => {
  try {
    const { problemId } = req.params;

    // Get all submissions for this problem
    const allSubmissions = await Submission.find({ problemId });
    const totalSubmissions = allSubmissions.length;

    if (totalSubmissions === 0) {
      return res.json({
        success: true,
        stats: {
          totalSubmissions: 0,
          acceptedSubmissions: 0,
          wrongSubmissions: 0,
          runtimeErrors: 0,
          acceptanceRate: 0,
          uniqueUsers: 0
        }
      });
    }

    // Calculate stats
    const acceptedSubmissions = allSubmissions.filter(s => s.status === 'AC').length;
    const wrongSubmissions = allSubmissions.filter(s => s.status === 'WA').length;
    const runtimeErrors = allSubmissions.filter(s => s.status === 'RE' || s.status === 'TLE' || s.status === 'CE').length;
    const acceptanceRate = Math.round((acceptedSubmissions / totalSubmissions) * 100);

    // Get unique users who attempted this problem
    const uniqueUsers = new Set(allSubmissions.map(s => s.userId.toString())).size;

    // Get language distribution
    const languageStats = {};
    allSubmissions.forEach(s => {
      languageStats[s.language] = (languageStats[s.language] || 0) + 1;
    });

    res.json({
      success: true,
      stats: {
        totalSubmissions,
        acceptedSubmissions,
        wrongSubmissions,
        runtimeErrors,
        acceptanceRate,
        uniqueUsers,
        languageStats
      }
    });
  } catch (error) {
    console.error('❌ Get problem stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch problem statistics',
      error: error.message
    });
  }
};

// Get all problems with their acceptance rates (for practice page)
export const getProblemsWithStats = async (req, res) => {
  try {
    const problems = await AdminProblem.find()
      .select('title description difficulty tags createdAt')
      .sort({ createdAt: -1 });

    // Get stats for each problem
    const problemsWithStats = await Promise.all(
      problems.map(async (problem) => {
        const submissions = await Submission.find({ problemId: problem._id });
        const totalSubmissions = submissions.length;
        const acceptedSubmissions = submissions.filter(s => s.status === 'AC').length;
        const acceptanceRate = totalSubmissions > 0 
          ? Math.round((acceptedSubmissions / totalSubmissions) * 100) 
          : 0;

        // Check if current user solved it
        let userSolved = false;
        if (req.user) {
          const userAccepted = await PracticeProblemSubmission.findOne({
            userId: req.user.id,
            problemId: problem._id,
            status: 'AC'
          });
          userSolved = !!userAccepted;
        }

        return {
          ...problem.toObject(),
          stats: {
            totalSubmissions,
            acceptedSubmissions,
            acceptanceRate
          },
          userSolved
        };
      })
    );

    res.json({
      success: true,
      problems: problemsWithStats
    });
  } catch (error) {
    console.error('❌ Get problems with stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch problems with statistics',
      error: error.message
    });
  }
};

// Admin: Get comprehensive submission statistics
export const getAdminSubmissionStats = async (req, res) => {
  try {
    // Total submissions
    const totalSubmissions = await Submission.countDocuments();
    
    // Submissions by status
    const acceptedCount = await Submission.countDocuments({ status: 'AC' });
    const wrongAnswerCount = await Submission.countDocuments({ status: 'WA' });
    const runtimeErrorCount = await Submission.countDocuments({ status: 'RE' });
    const tleCount = await Submission.countDocuments({ status: 'TLE' });
    const ceCount = await Submission.countDocuments({ status: 'CE' });

    // Overall acceptance rate
    const overallAcceptanceRate = totalSubmissions > 0 
      ? Math.round((acceptedCount / totalSubmissions) * 100) 
      : 0;

    // Unique users who submitted
    const uniqueSubmitters = await Submission.distinct('userId');
    const totalSubmitters = uniqueSubmitters.length;

    // Submissions by language
    const languageDistribution = await Submission.aggregate([
      {
        $group: {
          _id: '$language',
          count: { $sum: 1 },
          accepted: {
            $sum: { $cond: [{ $eq: ['$status', 'AC'] }, 1, 0] }
          }
        }
      },
      {
        $project: {
          language: '$_id',
          count: 1,
          accepted: 1,
          acceptanceRate: {
            $round: [{ $multiply: [{ $divide: ['$accepted', '$count'] }, 100] }, 0]
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Recent submissions (last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentSubmissions = await Submission.countDocuments({
      createdAt: { $gte: oneDayAgo }
    });

    // Most active users (top 10, excluding admins)
    const topUsers = await Submission.aggregate([
      {
        $group: {
          _id: '$userId',
          totalSubmissions: { $sum: 1 },
          accepted: { $sum: { $cond: [{ $eq: ['$status', 'AC'] }, 1, 0] } }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $match: {
          'user.role': { $ne: 'admin' }
        }
      },
      {
        $project: {
          username: '$user.username',
          name: '$user.name',
          totalSubmissions: 1,
          accepted: 1,
          acceptanceRate: {
            $round: [{ $multiply: [{ $divide: ['$accepted', '$totalSubmissions'] }, 100] }, 0]
          }
        }
      },
      { $sort: { totalSubmissions: -1 } },
      { $limit: 10 }
    ]);

    // Submissions over time (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const submissionsOverTime = await Submission.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 },
          accepted: { $sum: { $cond: [{ $eq: ['$status', 'AC'] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        overview: {
          totalSubmissions,
          acceptedCount,
          wrongAnswerCount,
          runtimeErrorCount,
          tleCount,
          ceCount,
          overallAcceptanceRate,
          totalSubmitters,
          recentSubmissions
        },
        languageDistribution,
        topUsers,
        submissionsOverTime
      }
    });
  } catch (error) {
    console.error('❌ Get admin submission stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin statistics',
      error: error.message
    });
  }
};
