import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Loader2, BookOpen, Tags, Gauge } from 'lucide-react';
import AuthHeader from '../components/layout/AuthHeader';
import { API_URL } from '../config/api';

const ProblemView = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/api/problems/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProblem(res.data);
      } catch (err) {
        toast.error('Failed to load problem');
      } finally {
        setLoading(false);
      }
    };

    fetchProblem();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <AuthHeader />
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
        <Link to="/problem-admin" className="text-slate-300 hover:text-white">
          ← Back to My Problems
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <AuthHeader />

      <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-6 min-content-height fade-in">
        <Link
          to="/problem-admin"
          className="inline-flex items-center gap-2 text-gray-300 hover:text-white text-lg"
        >
          <ArrowLeft size={20} />
          Back to My Problems
        </Link>

        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-7 md:p-9 shadow-xl">
          <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
            <div>
              <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-purple-300 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mb-4">
                <BookOpen size={14} />
                Problem Detail
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-white">{problem.title}</h1>
            </div>

            <span className={`px-5 py-2 rounded-full text-sm font-medium ${
              problem.difficulty === 'Easy' ? 'bg-green-700/40 text-green-300 border border-green-500/30' :
              problem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300 border border-yellow-500/30' :
              'bg-red-700/40 text-red-300 border border-red-500/30'
            }`}>
              {problem.difficulty}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-gray-900/70 border border-gray-700 rounded-xl p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-gray-400 flex items-center gap-2"><Gauge size={14} /> Difficulty</p>
              <p className="text-lg font-semibold text-white mt-2">{problem.difficulty}</p>
            </div>
            <div className="bg-gray-900/70 border border-gray-700 rounded-xl p-4 md:col-span-2">
              <p className="text-xs uppercase tracking-[0.12em] text-gray-400 flex items-center gap-2"><Tags size={14} /> Tags</p>
              {problem.tags?.length > 0 ? (
                <div className="flex flex-wrap gap-2 mt-3">
                  {problem.tags.map(tag => (
                    <span key={tag} className="text-sm bg-gray-800/80 text-gray-300 px-3 py-1 rounded-full border border-gray-700">
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 mt-2">No tags</p>
              )}
            </div>
          </div>

          <div className="mt-8 bg-gray-900/50 border border-gray-700 rounded-xl p-6 mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Description</h2>
            <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
              {problem.description}
            </div>
          </div>

          {problem.constraints && (
            <div className="mb-8 bg-gray-900/50 border border-gray-700 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Constraints</h2>
              <div className="bg-gray-950/80 p-5 rounded-xl border border-gray-700 text-gray-300 whitespace-pre-wrap">
                {problem.constraints}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-xl font-semibold text-white mb-6">Examples</h2>
            {problem.examples?.length > 0 ? (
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
            ) : (
              <p className="text-gray-400">No examples provided</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemView;