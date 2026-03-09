import { Link } from 'react-router-dom';
import { Eye, Edit, Trash2 } from 'lucide-react';

const ProblemListItem = ({ problem, openEditForm, handleDelete }) => {
  return (
    <div className="flex items-center gap-5 px-5 py-4 bg-slate-900/40 hover:bg-slate-800/50 border border-slate-800/50 hover:border-slate-700 rounded-lg cursor-pointer transition-all group">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="text-slate-200 group-hover:text-white font-medium text-base">
            {problem.title}
          </h3>
          <span className={`px-2.5 py-1 rounded text-xs font-medium ${
            problem.difficulty === 'Easy' ? 'text-green-400 bg-green-500/10' :
            problem.difficulty === 'Medium' ? 'text-yellow-400 bg-yellow-500/10' :
            'text-red-400 bg-red-500/10'
          }`}>
            {problem.difficulty}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {problem.tags?.length > 0 && (
            <div className="flex gap-1.5">
              {problem.tags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded text-xs"
                >
                  {tag}
                </span>
              ))}
              {problem.tags.length > 3 && (
                <span className="text-xs text-slate-500">
                  +{problem.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <Link
          to={`/problems/${problem._id}`}
          className="text-slate-400 hover:text-white transition-colors"
          title="View details"
          onClick={(e) => e.stopPropagation()}
        >
          <Eye size={20} />
        </Link>
        <button
          onClick={(e) => { e.stopPropagation(); openEditForm(problem); }}
          className="text-slate-400 hover:text-white transition-colors"
          title="Edit"
        >
          <Edit size={20} />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); handleDelete(problem._id); }}
          className="text-red-400 hover:text-red-300 transition-colors"
          title="Delete"
        >
          <Trash2 size={20} />
        </button>
      </div>
    </div>
  );
};

export default ProblemListItem;
