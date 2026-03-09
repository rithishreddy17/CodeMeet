import { Play, Send, Loader2, FileText, Award } from 'lucide-react';

const TestCaseSection = ({ 
  problem, 
  running, 
  submitting, 
  runOutput, 
  runError, 
  submissionResult,
  handleRun,
  handleSubmit 
}) => {
  return (
    <div className="bg-slate-900 p-5 border-t border-slate-800">
      <h4 className="text-cyan-400 font-semibold mb-4 flex items-center gap-2">
        <FileText className="w-4 h-4" />
        Test Case & Execution
      </h4>
      
      <div className="grid grid-cols-3 gap-4 mb-4">
        {/* Input */}
        <div>
          <label className="block text-xs text-slate-400 mb-2 uppercase tracking-wider">Input</label>
          <pre className="bg-slate-950 p-3 rounded-lg text-green-400 text-sm h-28 overflow-auto border border-slate-700 font-mono">
{problem.testCases?.[0]?.input || 'No input'}
          </pre>
        </div>

        {/* Expected Output */}
        <div>
          <label className="block text-xs text-slate-400 mb-2 uppercase tracking-wider">Expected Output</label>
          <pre className="bg-slate-950 p-3 rounded-lg text-blue-400 text-sm h-28 overflow-auto border border-slate-700 font-mono">
{runOutput?.expectedOutput || problem.testCases?.[0]?.output || 'No output'}
          </pre>
        </div>

        {/* Your Output */}
        <div>
          <label className="flex items-center justify-between text-xs text-slate-400 mb-2 uppercase tracking-wider">
            Your Output
            {(running || submitting) && <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />}
          </label>
          <pre className={`bg-slate-950 p-3 rounded-lg text-sm h-28 overflow-auto border font-mono ${
            runError 
              ? 'border-red-500 text-red-400' 
              : runOutput?.passed 
              ? 'border-green-500 text-green-400' 
              : runOutput
              ? 'border-yellow-500 text-yellow-400'
              : 'border-slate-700 text-slate-400'
          }`}>
{runError || runOutput?.output || (submissionResult?.status === 'Accepted' ? '✓ All test cases passed!' : 'Run your code to see output')}
          </pre>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleRun}
          disabled={running || submitting}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          Run Code
        </button>
        
        <button
          onClick={handleSubmit}
          disabled={running || submitting}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          Submit
        </button>
      </div>

      {/* Accepted Message */}
      {submissionResult?.status === 'Accepted' && (
        <div className="mt-4 p-4 bg-gradient-to-r from-green-900/30 to-emerald-900/20 border-2 border-green-500 rounded-xl">
          <div className="flex items-center gap-3">
            <Award className="w-7 h-7 text-green-400" />
            <div>
              <p className="text-green-400 font-bold text-lg">Accepted!</p>
              <p className="text-green-300 text-sm">All test cases passed successfully 🎉</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestCaseSection;
