import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Loader2, Eye, Search, FileText, Layers, CheckCircle2 } from 'lucide-react';
import AuthHeader from '../components/layout/AuthHeader';

const ProblemAdmin = () => {
  const [problems, setProblems] = useState([]);
  const [filteredProblems, setFilteredProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    difficulty: 'Easy',
    tags: '',
    examples: [{ input: '', output: '', explanation: '' }],
    constraints: ''
  });

  // Fetch problems once on mount
  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/problems/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data.data || [];
      setProblems(data);
      setFilteredProblems(data);
    } catch (err) {
      toast.error('Failed to load problems');
    } finally {
      setLoading(false);
    }
  };

  // Search/filter logic
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredProblems(problems);
      return;
    }

    const query = searchQuery.toLowerCase().trim();

    const filtered = problems.filter((problem) => {
      const titleMatch = problem.title.toLowerCase().includes(query);
      const tagMatch = problem.tags?.some(tag => 
        tag.toLowerCase().includes(query)
      );
      const difficultyMatch = problem.difficulty.toLowerCase().includes(query);

      return titleMatch || tagMatch || difficultyMatch;
    });

    setFilteredProblems(filtered);
  }, [searchQuery, problems]);

  const openCreateForm = () => {
    setEditingProblem(null);
    setForm({
      title: '',
      description: '',
      difficulty: 'Easy',
      tags: '',
      examples: [{ input: '', output: '', explanation: '' }],
      constraints: ''
    });
    setShowForm(true);
  };

  const openEditForm = (problem) => {
    setEditingProblem(problem);
    setForm({
      title: problem.title,
      description: problem.description,
      difficulty: problem.difficulty,
      tags: problem.tags?.join(', ') || '',
      examples: problem.examples?.length ? problem.examples : [{ input: '', output: '', explanation: '' }],
      constraints: problem.constraints || ''
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleExampleChange = (index, field, value) => {
    const newExamples = [...form.examples];
    newExamples[index][field] = value;
    setForm({ ...form, examples: newExamples });
  };

  const addExample = () => {
    setForm({
      ...form,
      examples: [...form.examples, { input: '', output: '', explanation: '' }]
    });
  };

  const removeExample = (index) => {
    setForm({
      ...form,
      examples: form.examples.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean)
    };

    try {
      const token = localStorage.getItem('token');
      let res;

      if (editingProblem) {
        res = await axios.put(
          `http://localhost:5000/api/problems/${editingProblem._id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Problem updated!');
        setProblems(problems.map(p => 
          p._id === editingProblem._id ? res.data.data : p
        ));
      } else {
        res = await axios.post(
          'http://localhost:5000/api/problems',
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Problem created!');
        setProblems([res.data.data, ...problems]);
      }

      setShowForm(false);
      setEditingProblem(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this problem permanently?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/problems/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProblems(problems.filter(p => p._id !== id));
      toast.success('Problem deleted');
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const totalProblems = problems.length;
  const easyCount = problems.filter((problem) => problem.difficulty === 'Easy').length;
  const mediumCount = problems.filter((problem) => problem.difficulty === 'Medium').length;
  const hardCount = problems.filter((problem) => problem.difficulty === 'Hard').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-t-transparent border-purple-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <AuthHeader />

      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 md:p-8 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">Problem Library</h1>
              <p className="text-gray-400 mt-2">Create, search, and maintain your interview problem set.</p>
            </div>

            <button
              onClick={openCreateForm}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-purple-900/40 transition-all"
            >
              <Plus size={20} />
              Create Problem
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-linear-to-br from-purple-900/40 to-purple-800/15 border border-purple-700/30 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-purple-300">Total</p>
                <p className="text-3xl font-bold text-white mt-2">{totalProblems}</p>
              </div>
              <FileText className="w-9 h-9 text-purple-300/80" />
            </div>
          </div>

          <div className="bg-linear-to-br from-green-900/40 to-green-800/15 border border-green-700/30 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-green-300">Easy</p>
                <p className="text-3xl font-bold text-white mt-2">{easyCount}</p>
              </div>
              <CheckCircle2 className="w-9 h-9 text-green-300/80" />
            </div>
          </div>

          <div className="bg-linear-to-br from-yellow-900/40 to-yellow-800/15 border border-yellow-700/30 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-yellow-300">Medium</p>
                <p className="text-3xl font-bold text-white mt-2">{mediumCount}</p>
              </div>
              <Layers className="w-9 h-9 text-yellow-300/80" />
            </div>
          </div>

          <div className="bg-linear-to-br from-red-900/40 to-red-800/15 border border-red-700/30 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-red-300">Hard</p>
                <p className="text-3xl font-bold text-white mt-2">{hardCount}</p>
              </div>
              <FileText className="w-9 h-9 text-red-300/80" />
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5 md:p-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, tag, or difficulty..."
              className="w-full pl-10 pr-4 py-3 bg-gray-900/70 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/40 transition-all"
            />
          </div>
        </div>

        {/* Create / Edit Form */}
        {showForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-gray-800 border border-gray-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="p-6 md:p-8">
                <div className="mb-6 pb-5 border-b border-gray-700">
                  <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-purple-300 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mb-3">
                    {editingProblem ? 'Edit Mode' : 'New Problem'}
                  </p>
                  <h2 className="text-2xl font-bold text-white">
                    {editingProblem ? 'Edit Problem' : 'Create New Problem'}
                  </h2>
                  <p className="text-sm text-gray-400 mt-2">
                    {editingProblem
                      ? 'Update details, examples, and constraints for this question.'
                      : 'Add a complete coding problem with examples for your interview library.'}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="bg-gray-900/40 border border-gray-700 rounded-xl p-5 space-y-5">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
                    <input
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                      required
                    />

                    <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={6}
                      className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>

                  <div className="bg-gray-900/40 border border-gray-700 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Difficulty</label>
                      <select
                        name="difficulty"
                        value={form.difficulty}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Tags (comma separated)</label>
                      <input
                        type="text"
                        name="tags"
                        value={form.tags}
                        onChange={handleChange}
                        placeholder="array, two-pointer, sorting"
                        className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  <div className="bg-gray-900/40 border border-gray-700 rounded-xl p-5">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Constraints (optional)</label>
                    <textarea
                      name="constraints"
                      value={form.constraints}
                      onChange={handleChange}
                      rows={2}
                      placeholder="2 <= nums.length <= 10^4"
                      className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div className="bg-gray-900/40 border border-gray-700 rounded-xl p-5">
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <label className="block text-sm font-medium text-slate-300">Examples</label>
                        <p className="text-xs text-gray-400 mt-1">Provide sample inputs and outputs to clarify expected behavior.</p>
                      </div>
                      <button
                        type="button"
                        onClick={addExample}
                        className="text-slate-300 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg border border-gray-600 hover:border-gray-500"
                      >
                        + Add Example
                      </button>
                    </div>

                    {form.examples.map((ex, idx) => (
                      <div key={idx} className="bg-gray-900/70 border border-gray-700 rounded-lg p-5 mb-4">
                        <div className="flex justify-between mb-4">
                          <h4 className="text-sm font-medium text-slate-400">Example {idx + 1}</h4>
                          {form.examples.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeExample(idx)}
                              className="text-red-400 hover:text-red-300 text-sm px-2 py-1 rounded-md hover:bg-red-500/10"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs text-slate-400 mb-1.5">Input</label>
                            <textarea
                              value={ex.input}
                              onChange={(e) => handleExampleChange(idx, 'input', e.target.value)}
                              rows={3}
                              className="w-full px-3 py-2 bg-gray-800/70 border border-gray-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1.5">Output</label>
                            <textarea
                              value={ex.output}
                              onChange={(e) => handleExampleChange(idx, 'output', e.target.value)}
                              rows={3}
                              className="w-full px-3 py-2 bg-gray-800/70 border border-gray-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>

                        <div className="mt-4">
                          <label className="block text-xs text-slate-400 mb-1.5">Explanation (optional)</label>
                          <textarea
                            value={ex.explanation}
                            onChange={(e) => handleExampleChange(idx, 'explanation', e.target.value)}
                            rows={2}
                            className="w-full px-3 py-2 bg-gray-800/70 border border-gray-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-4 mt-8">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-lg transition-all shadow-lg shadow-purple-900/30"
                    >
                      {editingProblem ? 'Update Problem' : 'Create Problem'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Problem List */}
        {filteredProblems.length === 0 ? (
          <div className="text-center py-20 text-gray-400 bg-gray-800/40 border border-gray-700 rounded-2xl">
            {searchQuery ? (
              <>
                <p className="text-xl mb-2 text-white">No problems match your search</p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-gray-300 hover:text-white"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="text-xl mb-4 text-white">You haven't created any problems yet</p>
                <button
                  onClick={openCreateForm}
                  className="text-purple-300 hover:text-white font-medium"
                >
                  Create your first problem →
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredProblems.map((problem) => (
              <div
                key={problem._id}
                className="bg-gray-800/80 border border-gray-700 rounded-2xl p-6 hover:border-purple-500/50 transition-all group shadow-lg"
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white group-hover:text-purple-200 transition-colors">
                      {problem.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        problem.difficulty === 'Easy' ? 'bg-green-600/30 text-green-400' :
                        problem.difficulty === 'Medium' ? 'bg-yellow-600/30 text-yellow-400' :
                        'bg-red-600/30 text-red-400'
                      }`}>
                        {problem.difficulty}
                      </span>
                      {problem.tags?.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
                          {problem.tags.map(tag => (
                            <span key={tag} className="text-xs bg-gray-900/70 text-gray-300 px-2.5 py-1 rounded-full border border-gray-700">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Link
                      to={`/problems/${problem._id}`}
                      className="text-gray-300 hover:text-white transition-colors"
                      title="View details"
                    >
                      <Eye size={20} />
                    </Link>
                    <button
                      onClick={() => openEditForm(problem)}
                      className="text-gray-300 hover:text-white transition-colors"
                      title="Edit"
                    >
                      <Edit size={20} />
                    </button>
                    <button
                      onClick={() => handleDelete(problem._id)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <p className="text-gray-300 line-clamp-3 text-sm md:text-base">
                  {problem.description.substring(0, 300)}{problem.description.length > 300 ? '...' : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemAdmin;