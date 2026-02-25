import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Loader2, Eye, Search } from 'lucide-react';
import Header from '../components/layout/Header';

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f0f1a]">
        <Loader2 className="w-12 h-12 text-slate-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Header />

      <div className="pt-20 px-5 md:px-10 lg:px-16 pb-12 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5 mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            My Problems
          </h1>

          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-medium rounded-lg shadow-lg shadow-cyan-500/20 transition-all"
          >
            <Plus size={20} />
            Create Problem
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-8">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, tag, or difficulty..."
            className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all"
          />
        </div>

        {/* Create / Edit Form */}
        {showForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 md:p-8">
                <h2 className="text-2xl font-bold text-white mb-6">
                  {editingProblem ? 'Edit Problem' : 'Create New Problem'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
                    <input
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={6}
                      className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Difficulty</label>
                      <select
                        name="difficulty"
                        value={form.difficulty}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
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
                        className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Constraints (optional)</label>
                    <textarea
                      name="constraints"
                      value={form.constraints}
                      onChange={handleChange}
                      rows={2}
                      placeholder="2 <= nums.length <= 10^4"
                      className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-medium text-slate-300">Examples</label>
                      <button
                        type="button"
                        onClick={addExample}
                        className="text-slate-300 hover:text-white text-sm font-medium"
                      >
                        + Add Example
                      </button>
                    </div>

                    {form.examples.map((ex, idx) => (
                      <div key={idx} className="bg-slate-900/60 border border-slate-700 rounded-lg p-5 mb-4">
                        <div className="flex justify-between mb-4">
                          <h4 className="text-sm font-medium text-slate-400">Example {idx + 1}</h4>
                          {form.examples.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeExample(idx)}
                              className="text-red-400 hover:text-red-300 text-sm"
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
                              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1.5">Output</label>
                            <textarea
                              value={ex.output}
                              onChange={(e) => handleExampleChange(idx, 'output', e.target.value)}
                              rows={3}
                              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                        </div>

                        <div className="mt-4">
                          <label className="block text-xs text-slate-400 mb-1.5">Explanation (optional)</label>
                          <textarea
                            value={ex.explanation}
                            onChange={(e) => handleExampleChange(idx, 'explanation', e.target.value)}
                            rows={2}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-4 mt-8">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-medium rounded-lg transition-all"
                    >
                      {editingProblem ? 'Update Problem' : 'Create Problem'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-all"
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
          <div className="text-center py-20 text-slate-400">
            {searchQuery ? (
              <>
                <p className="text-xl mb-2 text-white">No problems match your search</p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-slate-300 hover:text-white"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="text-xl mb-4 text-white">You haven't created any problems yet</p>
                <button
                  onClick={openCreateForm}
                  className="text-blue-300 hover:text-white font-medium"
                >
                  Create your first problem →
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredProblems.map((problem) => (
              <div
                key={problem._id}
                className="bg-slate-800/80 border border-slate-700 rounded-xl p-6 hover:border-cyan-600/50 transition-all group"
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
                  <div>
                      <h3 className="text-xl font-semibold text-white group-hover:text-slate-300 transition-colors">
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
                            <span key={tag} className="text-xs bg-slate-800/40 text-slate-300 px-2.5 py-1 rounded-full">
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
                      className="text-slate-300 hover:text-white transition-colors"
                      title="View details"
                    >
                      <Eye size={20} />
                    </Link>
                    <button
                      onClick={() => openEditForm(problem)}
                      className="text-slate-300 hover:text-white transition-colors"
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

                <p className="text-slate-300 line-clamp-3 text-sm md:text-base">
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