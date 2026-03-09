import ReactMarkdown from 'react-markdown';
import { CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react';

const ProblemPanel = ({ 
  currentProblem, 
  isAccepted, 
  firstExample,
  room,
  totalProblems,
  currentIndex,
  isHost,
  switchProblem,
  acceptedProblems
}) => {
  return (
    <div className="w-full md:w-72 lg:w-80 bg-slate-900 border-r border-slate-800 flex flex-col">
      <div className="flex-1 p-5 overflow-y-auto">
        <h2 className="text-xl font-bold text-cyan-400 mb-5">Current Problem</h2>
        {currentProblem ? (
          <div className="space-y-5 text-sm">
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-semibold text-white mb-2">{currentProblem.title}</h3>
              {isAccepted && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-700/70 text-green-100 text-xs font-medium rounded-full">
                  <CheckCircle size={14} /> Accepted
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium
                ${currentProblem.difficulty === 'Easy'   ? 'bg-green-700/40 text-green-300'  : ''}
                ${currentProblem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300' : ''}
                ${currentProblem.difficulty === 'Hard'   ? 'bg-red-700/40 text-red-300'       : ''}`}>
                {currentProblem.difficulty}
              </span>
              {currentProblem.tags?.map((tag) => (
                <span key={tag} className="text-xs bg-cyan-900/40 text-cyan-300 px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
            <div className="text-slate-300 prose prose-invert prose-sm max-w-none leading-relaxed">
              <ReactMarkdown>{currentProblem.description}</ReactMarkdown>
            </div>
            {currentProblem.constraints && (
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-2">Constraints</h4>
                <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto border border-slate-700">{currentProblem.constraints}</pre>
              </div>
            )}
          </div>
        ) : (
          <p className="text-slate-400 text-sm">No problem assigned yet</p>
        )}

        {firstExample && (
          <div className="mt-7">
            <h4 className="text-base font-semibold text-cyan-300 mb-3">Example 1</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Input</label>
                <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">{firstExample.input}</pre>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Output</label>
                <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">{firstExample.output}</pre>
              </div>
              {firstExample.explanation && (
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Explanation</label>
                  <div className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs border border-slate-700">{firstExample.explanation}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Problem switcher */}
      <div className="border-t border-slate-700 p-5 bg-slate-950">
        <h3 className="text-lg font-semibold text-white mb-4">Problems in Session</h3>
        {totalProblems > 0 && (
          <p className="text-sm text-cyan-300 mb-4 text-center font-medium">
            Question {currentIndex + 1} / {totalProblems}
          </p>
        )}
        {isHost && totalProblems > 1 && (
          <div className="flex gap-3 mb-5">
            <button onClick={() => switchProblem(currentIndex - 1)} disabled={currentIndex === 0}
              className="flex-1 py-2.5 px-4 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded-lg flex items-center justify-center gap-2 text-sm transition-colors">
              <ArrowLeft size={16} /> Prev
            </button>
            <button onClick={() => switchProblem(currentIndex + 1)} disabled={currentIndex === totalProblems - 1}
              className="flex-1 py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg flex items-center justify-center gap-2 text-sm transition-colors">
              Next <ArrowRight size={16} />
            </button>
          </div>
        )}
        {totalProblems > 0 && (
          <div className="space-y-2 max-h-52 overflow-y-auto pr-2">
            {room.problems.map((p, idx) => {
              const pid   = p.problem._id;
              const isCur = idx === currentIndex;
              const isAcc = acceptedProblems.has(pid.toString());
              return (
                <div key={pid} className={`p-3.5 rounded-lg border text-sm transition-colors
                  ${isCur ? 'bg-cyan-900/30 border-cyan-500' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'}`}>
                  <p className="font-medium text-white truncate">{p.problem.title}</p>
                  <div className="flex items-center justify-between mt-1 text-xs">
                    <span className="text-slate-400">{p.problem.difficulty}</span>
                    <span className={`flex items-center gap-1
                      ${isCur && !isAcc ? 'text-cyan-400 font-medium' : ''}
                      ${isAcc           ? 'text-green-400 font-medium' : ''}
                      ${!isCur && !isAcc ? 'text-slate-500' : ''}`}>
                      {isAcc && <CheckCircle size={14} />}
                      {isCur && !isAcc ? 'Active' : isAcc ? 'Accepted' : 'Pending'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemPanel;
