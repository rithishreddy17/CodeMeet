import { useNavigate } from 'react-router-dom';
import { X, Award, CheckCircle, XCircle } from 'lucide-react';

const ResultSidebar = ({ submissionResult, setShowResultSidebar }) => {
  const navigate = useNavigate();

  return (
    <div className="w-80 bg-slate-900 border-l border-slate-800 overflow-y-auto animate-in slide-in-from-right duration-300">
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Submission Result</h3>
          <button
            onClick={() => setShowResultSidebar(false)}
            className="p-1 hover:bg-slate-800 rounded transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Accepted Status */}
        {submissionResult.status === 'Accepted' && (
          <>
            <div className="mb-5 p-6 bg-gradient-to-br from-green-900/30 to-emerald-900/20 border-2 border-green-500 rounded-xl">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                  <Award className="w-10 h-10 text-green-400" />
                </div>
                <div>
                  <p className="text-green-400 font-bold text-2xl">Accepted!</p>
                  <p className="text-green-300 text-sm mt-1">All test cases passed 🎉</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {/* Test Cases Stats */}
              <div className="bg-slate-950 border border-green-800/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Test Cases</span>
                  <span className="text-green-400 font-bold">{submissionResult.totalTestCases}/{submissionResult.totalTestCases}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-green-500 h-full transition-all duration-500" style={{ width: '100%' }} />
                </div>
              </div>

              {/* Success Message */}
              <div className="bg-slate-950 border border-green-800/50 rounded-lg p-4">
                <p className="text-sm text-slate-300">
                  <CheckCircle className="inline w-4 h-4 text-green-400 mr-1" />
                  Your solution has been accepted and saved to your profile.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => navigate('/practice')}
                  className="w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                >
                  Back to Practice
                </button>
                <button
                  onClick={() => setShowResultSidebar(false)}
                  className="w-full px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </>
        )}

        {/* Failed Status */}
        {submissionResult.status !== 'Accepted' && (
          <>
            <div className="mb-5 p-4 bg-red-900/20 border border-red-800 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-400 font-bold">{submissionResult.status}</span>
              </div>
              <p className="text-sm text-slate-300">
                Passed {submissionResult.passedTestCases} / {submissionResult.totalTestCases} test cases
              </p>
            </div>

            {/* Already Accepted Note */}
            {submissionResult.alreadyAccepted && (
              <div className="mb-5 p-4 bg-green-900/20 border border-green-700/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-green-400">Problem Already Accepted</p>
                    <p className="text-xs text-slate-400 mt-1">
                      You previously solved this problem. Your accepted status is preserved.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Progress Bar */}
            <div className="mb-5">
              <div className="flex justify-between text-sm text-slate-400 mb-2">
                <span>Progress</span>
                <span>{Math.round((submissionResult.passedTestCases / submissionResult.totalTestCases) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <div 
                  className="bg-red-500 h-full transition-all duration-300"
                  style={{ width: `${(submissionResult.passedTestCases / submissionResult.totalTestCases) * 100}%` }}
                />
              </div>
            </div>

            {/* Failed Test Case */}
            {submissionResult.failedTestCase && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-white">Failed Test Case #{submissionResult.failedTestCase.index + 1}</h4>
                
                <div className="bg-slate-950 border border-slate-700 rounded-lg p-3 space-y-3">
                  <div>
                    <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Input</p>
                    <pre className="text-green-400 text-sm font-mono overflow-x-auto">
{submissionResult.failedTestCase.input}
                    </pre>
                  </div>
                  
                  <div>
                    <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Expected Output</p>
                    <pre className="text-blue-400 text-sm font-mono overflow-x-auto">
{submissionResult.failedTestCase.expected}
                    </pre>
                  </div>
                  
                  <div>
                    <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Your Output</p>
                    <pre className="text-red-400 text-sm font-mono overflow-x-auto">
{submissionResult.failedTestCase.got}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ResultSidebar;
