import ReactMarkdown from 'react-markdown';
import { BookOpen, CheckCircle } from 'lucide-react';

const ProblemDetailsPanel = ({ problem, isAccepted }) => {
  return (
    <div className="w-[38%] bg-slate-900 border-r border-slate-800 overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Title, Difficulty, Tags, and Accepted Status */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white">{problem.title}</h3>
            {isAccepted && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-700/70 text-green-100 text-xs font-medium rounded-full">
                <CheckCircle size={14} /> Accepted
              </span>
            )}
          </div>
          
          {/* Difficulty and Tags */}
          <div className="flex flex-wrap gap-2">
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium
              ${problem.difficulty === 'Easy'   ? 'bg-green-700/40 text-green-300'  : ''}
              ${problem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300' : ''}
              ${problem.difficulty === 'Hard'   ? 'bg-red-700/40 text-red-300'       : ''}`}>
              {problem.difficulty}
            </span>
            {problem.tags?.map((tag) => (
              <span key={tag} className="text-xs bg-cyan-900/40 text-cyan-300 px-2.5 py-1 rounded-full">{tag}</span>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-semibold text-white">Description</h2>
          </div>
          <div className="text-slate-300 prose prose-invert prose-sm max-w-none leading-relaxed">
            <ReactMarkdown>{problem.description}</ReactMarkdown>
          </div>
        </div>

        {/* Constraints */}
        {problem.constraints && (
          <div>
            <h4 className="text-sm font-medium text-slate-400 mb-2">Constraints</h4>
            <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto border border-slate-700">{problem.constraints}</pre>
          </div>
        )}

        {/* Example - Show only first one */}
        {problem.testCases && problem.testCases.length > 0 && (
          <div>
            <h4 className="text-base font-semibold text-cyan-300 mb-3">Example 1</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Input</label>
                <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">{problem.testCases[0].input}</pre>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Output</label>
                <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">{problem.testCases[0].output}</pre>
              </div>
              {problem.testCases[0].explanation && (
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Explanation</label>
                  <div className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs border border-slate-700">{problem.testCases[0].explanation}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tags */}
        {problem.tags && problem.tags.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Topics</h3>
            <div className="flex flex-wrap gap-2">
              {problem.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-cyan-600/10 border border-cyan-600/30 text-cyan-400 rounded-lg text-sm font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemDetailsPanel;
