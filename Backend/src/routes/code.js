// routes/code.js
import express from 'express';
import axios from 'axios';
import authMiddleware from '../middleware/auth.middleware.js';
import Problem from '../models/Problem.js';
import { 
  executePracticeCode, 
  submitPracticeProblem, 
  getUserSolvedProblems,
  getUserSubmissions,
  getSubmissionById,
  getProblemStats,
  getProblemsWithStats,
  getAdminSubmissionStats
} from '../controller/practiceController.js';

const router = express.Router();

// Helper function to base64 encode strings
const encodeBase64 = (str) => Buffer.from(str).toString('base64');

// Helper function to base64 decode strings
const decodeBase64 = (str) => str ? Buffer.from(str, 'base64').toString() : '';

const JUDGE0_PUBLIC = process.env.JUDGE0_PUBLIC || 'https://ce.judge0.com';

// Judge0 language IDs (most common)
const LANGUAGE_IDS = {
  javascript: 63,   // Node.js
  typescript: 74,
  python: 71,
  java: 62,
  cpp: 54,
  csharp: 51,
  go: 60,
  rust: 73,
  ruby: 72,
  php: 68,
};

/**
 * POST /api/code/execute
 * Runs code with sample input (single test)
 */
router.post('/execute', authMiddleware, async (req, res) => {
  console.log('─────────────────────────────');
  console.log('📥 EXECUTE REQUEST RECEIVED');
  console.log('Body:', JSON.stringify(req.body, null, 2));
  console.log('User:', req.user ? req.user._id : 'anonymous');

  const { code, language, input = '', problemId } = req.body;

  if (!code || !language) {
    console.log('❌ Missing code or language');
    return res.status(400).json({ success: false, message: 'Code and language required' });
  }

  const langId = LANGUAGE_IDS[language.toLowerCase()];
  if (!langId) {
    console.log(`❌ Unsupported language: ${language}`);
    return res.status(400).json({ success: false, message: `Unsupported language: ${language}` });
  }

  console.log(`→ Language: ${language} (ID: ${langId})`);
  console.log(`→ Input length: ${input.length} chars`);

  try {
    const payload = {
      source_code: encodeBase64(code),
      language_id: langId,
      stdin: encodeBase64(input),
      base64_encoded: true,
    };

    console.log('→ Sending to Judge0:', JSON.stringify(payload, null, 2));

    const response = await axios.post(
      `${JUDGE0_PUBLIC}/submissions/?base64_encoded=true&wait=true`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const result = response.data;

    console.log('← Judge0 response received');
    console.log('Status ID:', result.status.id);
    console.log('Status description:', result.status.description);
    console.log('Time:', result.time);
    console.log('Memory:', result.memory);

    if (result.status.id > 3) {
      let errorMsg = result.status.description;
      if (result.compile_output) {
        const compileError = Buffer.from(result.compile_output, 'base64').toString();
        errorMsg += `\nCompile output:\n${compileError}`;
        console.log('Compile error:', compileError);
      }
      if (result.stderr) {
        const stderr = Buffer.from(result.stderr, 'base64').toString();
        errorMsg += `\nStderr:\n${stderr}`;
        console.log('Runtime stderr:', stderr);
      }

      console.log('→ Sending error response:', errorMsg);
      return res.json({
        success: false,
        error: errorMsg || 'Execution failed',
      });
    }

    const output = decodeBase64(result.stdout).trim() || '(no output)';
    console.log('→ Output:', output);

    res.json({
      success: true,
      output,
      executionTime: result.time,
      memory: result.memory,
    });
  } catch (err) {
    console.error('Judge0 request failed:', err.message);
    if (err.response) {
      console.error('Judge0 response error:', err.response.data);
    }

    res.status(500).json({
      success: false,
      message: 'Failed to execute code - public Judge0 may be down or rate-limited',
    });
  }
  console.log('─────────────────────────────');
});

/**
 * POST /api/code/submit
 * Checks code against all test cases
 */
router.post('/submit', authMiddleware, async (req, res) => {
  console.log('─────────────────────────────');
  console.log('📥 SUBMIT REQUEST RECEIVED');
  console.log('Body:', JSON.stringify(req.body, null, 2));
  console.log('User:', req.user ? req.user._id : 'anonymous');

  const { code, language, problemId } = req.body;

  if (!code || !language || !problemId) {
    console.log('❌ Missing required fields');
    return res.status(400).json({
      success: false,
      message: 'Code, language, and problemId required',
    });
  }

  const langId = LANGUAGE_IDS[language.toLowerCase()];
  if (!langId) {
    console.log(`❌ Unsupported language: ${language}`);
    return res.status(400).json({
      success: false,
      message: `Unsupported language: ${language}`,
    });
  }

  try {
    // ✅ Fetch problem from database
    const problem = await Problem.findById(problemId);

    if (!problem) {
      console.log('❌ Problem not found');
      return res.status(404).json({
        success: false,
        message: 'Problem not found',
      });
    }

    if (!problem.examples || problem.examples.length === 0) {
      console.log('❌ No example test cases found');
      return res.status(400).json({
        success: false,
        message: 'No test cases available for this problem',
      });
    }

    const testCases = problem.examples.map(example => ({
      input: example.input,
      expected: example.output,
    }));

    console.log(`→ Loaded ${testCases.length} test cases from DB`);
    console.log(`→ Language: ${language} (ID: ${langId})`);

    let passed = 0;
    let errorDetails = '';

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];

      console.log(`\n🧪 Running Test Case ${i + 1}`);
      console.log(`Input:\n${tc.input}`);
      console.log(`Expected:\n${tc.expected}`);

      const response = await axios.post(
        `${JUDGE0_PUBLIC}/submissions/?base64_encoded=true&wait=true`,
        {
          source_code: encodeBase64(code),
          language_id: langId,
          stdin: encodeBase64(tc.input),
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

      // ❌ Compilation / runtime error
      if (result.status.id > 3) {
        errorDetails = result.status.description;

        if (result.compile_output) {
          errorDetails += `\nCompile Error:\n${result.compile_output}`;
        }

        if (result.stderr) {
          errorDetails += `\nRuntime Error:\n${result.stderr}`;
        }

        console.log('❌ Execution Error:', errorDetails);
        break;
      }

      const actualOutput = decodeBase64(result.stdout).trim();
      const expectedOutput = tc.expected.trim();

      console.log('Actual Output:', actualOutput);
      console.log('Expected Output:', expectedOutput);

      if (actualOutput === expectedOutput) {
        console.log('✅ PASSED');
        passed++;
      } else {
        console.log('❌ WRONG ANSWER');
        errorDetails = `Wrong Answer\nExpected: ${expectedOutput}\nGot: ${actualOutput}`;
        break;
      }
    }

    const verdict = passed === testCases.length ? 'Accepted' : 'Wrong Answer';

    console.log(`\n🏁 Final Verdict: ${verdict}`);
    console.log(`Passed: ${passed}/${testCases.length}`);
    console.log('─────────────────────────────');

    res.json({
      success: verdict === 'Accepted',
      verdict,
      passedTestCases: passed,
      totalTestCases: testCases.length,
      message:
        verdict === 'Accepted'
          ? 'All test cases passed!'
          : errorDetails,
    });

  } catch (err) {
    console.error('Submit error:', err.message);
    if (err.response) {
      console.error('Judge0 error details:', err.response.data);
    }

    res.status(500).json({
      success: false,
      message: 'Submission failed - Judge0 may be down or rate-limited',
    });
  }
});

// Practice problem routes
router.post('/practice/execute', authMiddleware, executePracticeCode);
router.post('/practice/submit', authMiddleware, submitPracticeProblem);
router.get('/practice/solved', authMiddleware, getUserSolvedProblems);

// Submission history and stats routes
router.get('/practice/submissions/:problemId', authMiddleware, getUserSubmissions); // Get user's submissions for a problem
router.get('/practice/submission/:submissionId', authMiddleware, getSubmissionById); // Get specific submission with code
router.get('/practice/stats/:problemId', getProblemStats); // Get problem statistics (public)
router.get('/practice/problems-with-stats', authMiddleware, getProblemsWithStats); // Get all problems with stats
router.get('/practice/admin/stats', authMiddleware, getAdminSubmissionStats); // Admin stats

export default router;