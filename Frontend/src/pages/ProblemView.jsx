import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Header from '../components/layout/Header';

const ProblemView = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5000/api/problems/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProblem(res.data.data);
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
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        <Loader2 className="w-12 h-12 text-slate-400 animate-spin" />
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
      <Header />

      <div className="pt-20 px-5 md:px-10 lg:px-16 pb-12 max-w-5xl mx-auto">
        <Link
          to="/problem-admin"
          className="inline-flex items-center gap-2 text-slate-300 hover:text-white mb-8 text-lg"
        >
          <ArrowLeft size={20} />
          Back to My Problems
        </Link>

        <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-7 md:p-10 shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              {problem.title}
            </h1>
            <span className={`px-5 py-2 rounded-full text-sm font-medium ${
              problem.difficulty === 'Easy' ? 'bg-green-700/40 text-green-300' :
              problem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300' :
              'bg-red-700/40 text-red-300'
            }`}>
              {problem.difficulty}
            </span>
          </div>

          {problem.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {problem.tags.map(tag => (
                <span key={tag} className="text-sm bg-slate-800/40 text-slate-300 px-3 py-1 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="prose prose-invert max-w-none mb-10">
            <h2 className="text-2xl font-semibold text-slate-300 mb-4">Description</h2>
            <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">
              {problem.description}
            </div>
          </div>

          {problem.constraints && (
            <div className="mb-10">
              <h2 className="text-2xl font-semibold text-slate-300 mb-4">Constraints</h2>
              <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-700 text-slate-300 whitespace-pre-wrap">
                {problem.constraints}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-2xl font-semibold text-slate-300 mb-6">Examples</h2>
            {problem.examples?.length > 0 ? (
              <div className="space-y-6">
                {problem.examples.map((ex, idx) => (
                  <div key={idx} className="bg-slate-900/60 border border-slate-700 rounded-xl p-6">
                    <h4 className="text-lg font-medium text-white mb-4">Example {idx + 1}</h4>

                    <div className="grid md:grid-cols-2 gap-6 mb-4">
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Input</label>
                        <pre className="bg-slate-950 p-4 rounded-lg text-slate-300 overflow-x-auto">
                          {ex.input}
                        </pre>
                      </div>
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Output</label>
                        <pre className="bg-slate-950 p-4 rounded-lg text-slate-300 overflow-x-auto">
                          {ex.output}
                        </pre>
                      </div>
                    </div>

                    {ex.explanation && (
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Explanation</label>
                        <div className="text-slate-300 bg-slate-950/70 p-4 rounded-lg">
                          {ex.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400">No examples provided</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemView;