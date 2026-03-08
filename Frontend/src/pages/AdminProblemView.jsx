import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Loader2, BookOpen, Tags, Gauge, Edit2, Code2, Lock, Unlock } from 'lucide-react';
import AdminHeader from '../components/layout/AdminHeader';
import { API_ENDPOINTS } from '../config/api';

const AdminProblemView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_ENDPOINTS.ADMIN_PROBLEMS}/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProblem(response.data);
      } catch (err) {
        toast.error('Failed to load problem');
        navigate('/admin-problems');
      } finally {
        setLoading(false);
      }
    };

    fetchProblem();
  }, [id, navigate]);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-700/40 text-green-300 border border-green-500/30';
      case 'Medium': return 'bg-yellow-700/40 text-yellow-300 border border-yellow-500/30';
      case 'Hard': return 'bg-red-700/40 text-red-300 border border-red-500/30';
      default: return 'bg-gray-700/40 text-gray-300 border border-gray-500/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <AdminHeader />
        <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-6">
          {/* Skeleton back button */}
          <div className="h-6 bg-gray-800 rounded w-40 animate-pulse"></div>
          {/* Skeleton header */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-7 md:p-9 animate-pulse">
            <div className="h-8 bg-gray-700 rounded w-2/3 mb-4"></div>
            <div className="h-4 bg-gray-700 rounded w-1/3"></div>
          </div>
          {/* Skeleton content */}
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 animate-pulse">
                <div className="h-6 bg-gray-700 rounded w-1/4 mb-3"></div>
                <div className="h-20 bg-gray-700 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-slate-300">
        <h2 className="text-2xl mb-4 text-white">Problem not found</h2>
        <Link to="/admin-problems" className="text-slate-300 hover:text-white">
          ← Back to Problems
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <AdminHeader />

      <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-6 min-content-height fade-in">
        <div className="flex items-center justify-between">
          <Link
            to="/admin-problems"
            className="inline-flex items-center gap-2 text-gray-300 hover:text-white text-lg"
          >
            <ArrowLeft size={20} />
            Back to Problems
          </Link>

          <Link
            to={`/admin-problems/${problem._id}/edit`}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors shadow-lg"
          >
            <Edit2 size={18} />
            Edit Problem
          </Link>
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-7 md:p-9 shadow-xl">
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
            <div>
              <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-purple-300 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mb-4">
                <BookOpen size={14} />
                Problem Detail
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-white">{problem.title}</h1>
            </div>

            <span className={`px-5 py-2 rounded-full text-sm font-medium ${getDifficultyColor(problem.difficulty)}`}>
              {problem.difficulty}
            </span>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-gray-900/70 border border-gray-700 rounded-xl p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-gray-400 flex items-center gap-2">
                <Gauge size={14} /> Difficulty
              </p>
              <p className="text-lg font-semibold text-white mt-2">{problem.difficulty}</p>
            </div>
            <div className="bg-gray-900/70 border border-gray-700 rounded-xl p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-gray-400 flex items-center gap-2">
                <Code2 size={14} /> Test Cases
              </p>
              <p className="text-lg font-semibold text-white mt-2">{problem.testCases?.length || 0}</p>
            </div>
            <div className="bg-gray-900/70 border border-gray-700 rounded-xl p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-gray-400 flex items-center gap-2">
                <Tags size={14} /> Tags
              </p>
              {problem.tags?.length > 0 ? (
                <div className="flex flex-wrap gap-2 mt-3">
                  {problem.tags.map(tag => (
                    <span key={tag} className="text-xs bg-gray-800/80 text-gray-300 px-2 py-1 rounded-full border border-gray-700">
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 mt-2">No tags</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="mt-8 bg-gray-900/50 border border-gray-700 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Description</h2>
            <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
              {problem.description}
            </div>
          </div>

          {/* Constraints */}
          {problem.constraints && problem.constraints.length > 0 && (
            <div className="mt-6 bg-gray-900/50 border border-gray-700 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Constraints</h2>
              <ul className="space-y-2">
                {problem.constraints.map((constraint, index) => (
                  <li key={index} className="text-gray-300 flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>{constraint}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Examples */}
          {problem.examples && problem.examples.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold text-white mb-6">Examples</h2>
              <div className="space-y-6">
                {problem.examples.map((ex, idx) => (
                  <div key={idx} className="bg-gray-900/60 border border-gray-700 rounded-xl p-6">
                    <h4 className="text-lg font-medium text-white mb-4">Example {idx + 1}</h4>

                    <div className="grid md:grid-cols-2 gap-6 mb-4">
                      <div>
                        <label className="block text-sm text-gray-400 mb-2">Input</label>
                        <pre className="bg-gray-950 p-4 rounded-lg text-gray-300 overflow-x-auto border border-gray-800">
                          {ex.input}
                        </pre>
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-2">Output</label>
                        <pre className="bg-gray-950 p-4 rounded-lg text-gray-300 overflow-x-auto border border-gray-800">
                          {ex.output}
                        </pre>
                      </div>
                    </div>

                    {ex.explanation && (
                      <div>
                        <label className="block text-sm text-gray-400 mb-2">Explanation</label>
                        <div className="text-gray-300 bg-gray-950/70 p-4 rounded-lg border border-gray-800">
                          {ex.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Test Cases */}
          {problem.testCases && problem.testCases.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold text-white mb-6">Test Cases</h2>
              <div className="space-y-4">
                {problem.testCases.map((testCase, idx) => (
                  <div key={idx} className="bg-gray-900/60 border border-gray-700 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-medium text-white">Test Case {idx + 1}</h4>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full ${
                        testCase.hidden
                          ? 'bg-orange-700/40 text-orange-300 border border-orange-500/30'
                          : 'bg-green-700/40 text-green-300 border border-green-500/30'
                      }`}>
                        {testCase.hidden ? <Lock size={12} /> : <Unlock size={12} />}
                        {testCase.hidden ? 'Hidden' : 'Public'}
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm text-gray-400 mb-2">Input</label>
                        <pre className="bg-gray-950 p-4 rounded-lg text-gray-300 overflow-x-auto border border-gray-800">
                          {testCase.input}
                        </pre>
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-2">Expected Output</label>
                        <pre className="bg-gray-950 p-4 rounded-lg text-gray-300 overflow-x-auto border border-gray-800">
                          {testCase.expectedOutput}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Starter Code */}
          {problem.starterCode && typeof problem.starterCode === 'object' && Object.keys(problem.starterCode).length > 0 && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold text-white mb-6">Starter Code</h2>
              <div className="space-y-4">
                {Object.entries(problem.starterCode).map(([language, code]) => (
                  <div key={language} className="bg-gray-900/60 border border-gray-700 rounded-xl p-6">
                    <label className="block text-sm text-gray-400 mb-3 uppercase tracking-wider">
                      {language === 'javascript' ? 'JavaScript' :
                       language === 'python' ? 'Python' :
                       language === 'java' ? 'Java' :
                       language === 'cpp' ? 'C++' :
                       language === 'c' ? 'C' :
                       language === 'csharp' ? 'C#' :
                       language === 'go' ? 'Go' :
                       language === 'rust' ? 'Rust' : language}
                    </label>
                    <pre className="bg-gray-950 p-4 rounded-lg text-gray-300 overflow-x-auto border border-gray-800 font-mono text-sm">
                      {code || '// No starter code provided'}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminProblemView;
