import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Search, FileText } from 'lucide-react';
import AuthHeader from '../components/layout/AuthHeader';
import { API_URL } from '../config/api';
import { StatsHeader, ProblemForm, ProblemListItem } from '../components/problemAdmin';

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
      <StatsHeader
        totalProblems={totalProblems}
        easyCount={easyCount}
        mediumCount={mediumCount}
        hardCount={hardCount}
        openCreateForm={openCreateForm}
      />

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
        <ProblemForm
          showForm={showForm}
          setShowForm={setShowForm}
          editingProblem={editingProblem}
          form={form}
          handleChange={handleChange}
          handleExampleChange={handleExampleChange}
          addExample={addExample}
          removeExample={removeExample}
          handleSubmit={handleSubmit}
        />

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
              <ProblemListItem
                key={problem._id}
                problem={problem}
                openEditForm={openEditForm}
                handleDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemAdmin;