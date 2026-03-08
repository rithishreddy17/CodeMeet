import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Loader2, Eye, Search, FileText, Layers, CheckCircle2, Target } from 'lucide-react';
import AuthHeader from '../components/layout/AuthHeader';
import { API_URL } from '../config/api';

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
      const res = await axios.get(`${API_URL}/api/problems/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data || [];
      // Sort by creation date - oldest first (new problems at bottom)
      const sortedData = data.sort((a, b) => 
        new Date(a.createdAt) - new Date(b.createdAt)
      );
      setProblems(sortedData);
      setFilteredProblems(sortedData);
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
          `${API_URL}/api/problems/${editingProblem._id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Problem updated!');
        const updatedProblem = res.data.data || res.data;
        setProblems(problems.map(p => 
          p._id === editingProblem._id ? updatedProblem : p
        ));
      } else {
        res = await axios.post(
          `${API_URL}/api/problems`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Problem created!');
        const newProblem = res.data.data || res.data;
        setProblems([newProblem, ...problems]);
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
      await axios.delete(`${API_URL}/api/problems/${id}`, {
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
      <div className="min-h-screen bg-[#0a0a12]">
        <AuthHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Skeleton header stats */}
          <div className="flex flex-wrap gap-3 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-xl px-5 py-3 animate-pulse" style={{width: '150px'}}>
                <div className="h-5 bg-slate-800 rounded w-2/3 mb-2"></div>
                <div className="h-7 bg-slate-800 rounded w-1/2"></div>
              </div>
            ))}
          </div>
          {/* Skeleton problems list */}
          <div className="space-y-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-20 bg-slate-900/40 border border-slate-800 rounded-lg animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      <AuthHeader />

      {/* Hero Header Section */}
      <div className="relative bg-linear-to-br from-purple-900/30 via-blue-900/20 to-pink-900/20 border-b border-slate-800/50 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-size-[32px_32px]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl">
                <FileText className="w-8 h-8 text-purple-400" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white">Problem Library</h1>
                <p className="text-slate-400 text-base">Create, search, and maintain your interview problem set.</p>
              </div>
            </div>

            <button
              onClick={openCreateForm}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl shadow-lg transition-all"
            >
              <Plus size={22} />
              Create Problem
            </button>
          </div>

          {/* Stats Cards */}
          <div className="flex flex-wrap gap-3">
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
              <FileText className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-slate-400">Total:</span>
              <span className="text-lg font-bold text-white">{totalProblems}</span>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <span className="text-sm text-slate-400">Easy:</span>
              <span className="text-lg font-bold text-white">{easyCount}</span>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
              <Layers className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-slate-400">Medium:</span>
              <span className="text-lg font-bold text-white">{mediumCount}</span>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
              <Target className="w-5 h-5 text-red-400" />
              <span className="text-sm text-slate-400">Hard:</span>
              <span className="text-lg font-bold text-white">{hardCount}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-content-height fade-in">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, tag, or difficulty..."
              className="w-full pl-12 pr-4 py-3.5 bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl text-white text-base placeholder-slate-500 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all"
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
          <div className="text-center py-20">
            <div className="inline-block p-5 bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl mb-5">
              <FileText className="w-14 h-14 text-slate-600 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">
              {searchQuery ? 'No problems match your search' : "You haven't created any problems yet"}
            </h3>
            <p className="text-slate-400 text-base mb-5">
              {searchQuery ? 'Try a different search term or clear the search.' : 'Create your first problem to get started with your interview library.'}
            </p>
            {searchQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-base rounded-xl font-medium transition-all"
              >
                Clear Search
              </button>
            ) : (
              <button
                onClick={openCreateForm}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-base rounded-xl font-medium transition-all"
              >
                Create First Problem
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredProblems.map((problem) => (
              <div
                key={problem._id}
                className="flex items-center gap-5 px-5 py-4 bg-slate-900/40 hover:bg-slate-800/50 border border-slate-800/50 hover:border-slate-700 rounded-lg cursor-pointer transition-all group"
              >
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemAdmin;