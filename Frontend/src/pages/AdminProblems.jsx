import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Eye, Search } from 'lucide-react';
import AdminHeader from '../components/layout/AdminHeader';
import { API_ENDPOINTS } from '../config/api';

const AdminProblems = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(API_ENDPOINTS.ADMIN_PROBLEMS, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Sort by creation date - oldest first (new problems at bottom)
      const sortedProblems = response.data.sort((a, b) => 
        new Date(a.createdAt) - new Date(b.createdAt)
      );
      setProblems(sortedProblems);
    } catch (error) {
      console.error('Error fetching problems:', error);
      toast.error('Failed to load problems');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (problemId) => {
    if (!window.confirm('Are you sure you want to delete this problem? This action cannot be undone.')) {
      return;
    }

    setDeleteLoading(problemId);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_ENDPOINTS.ADMIN_PROBLEMS}/${problemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Problem deleted successfully');
      setProblems(problems.filter(p => p._id !== problemId));
    } catch (error) {
      console.error('Error deleting problem:', error);
      toast.error(error.response?.data?.error || 'Failed to delete problem');
    } finally {
      setDeleteLoading(null);
    }
  };

  const filteredProblems = problems.filter(problem => {
    const matchesSearch = problem.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'All' || problem.difficulty === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  });

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'Hard': return 'text-red-400 bg-red-500/10 border-red-500/30';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a12]">
        <AdminHeader />
        <div className="flex items-center justify-center h-[80vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400">Loading problems...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      <AdminHeader />
      
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Practice Problems</h1>
            <p className="text-slate-400">Manage all practice problems for users</p>
          </div>
          <Link
            to="/admin-create-problem"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors font-medium"
          >
            <Plus size={20} />
            Create Problem
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
              <input
                type="text"
                placeholder="Search problems..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
              />
            </div>

            {/* Difficulty Filter */}
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <p className="text-slate-400 text-sm mb-1">Total Problems</p>
            <p className="text-2xl font-bold text-white">{problems.length}</p>
          </div>
          <div className="bg-gray-900/50 border border-green-800/30 rounded-xl p-4">
            <p className="text-green-400 text-sm mb-1">Easy</p>
            <p className="text-2xl font-bold text-white">{problems.filter(p => p.difficulty === 'Easy').length}</p>
          </div>
          <div className="bg-gray-900/50 border border-yellow-800/30 rounded-xl p-4">
            <p className="text-yellow-400 text-sm mb-1">Medium</p>
            <p className="text-2xl font-bold text-white">{problems.filter(p => p.difficulty === 'Medium').length}</p>
          </div>
          <div className="bg-gray-900/50 border border-red-800/30 rounded-xl p-4">
            <p className="text-red-400 text-sm mb-1">Hard</p>
            <p className="text-2xl font-bold text-white">{problems.filter(p => p.difficulty === 'Hard').length}</p>
          </div>
        </div>

        {/* Problems List */}
        {filteredProblems.length === 0 ? (
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-12 text-center">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-white mb-2">No problems found</h3>
            <p className="text-slate-400 mb-6">
              {searchTerm || difficultyFilter !== 'All' 
                ? 'Try adjusting your search or filters' 
                : 'Get started by creating your first practice problem'}
            </p>
            {!searchTerm && difficultyFilter === 'All' && (
              <Link
                to="/admin-create-problem"
                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
              >
                <Plus size={20} />
                Create Problem
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProblems.map((problem) => (
              <div
                key={problem._id}
                className="bg-gray-900/50 border border-gray-800 hover:border-gray-700 rounded-xl p-6 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-3">
                      <h3 className="text-xl font-semibold text-white hover:text-purple-400 transition-colors">
                        {problem.title}
                      </h3>
                      <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getDifficultyColor(problem.difficulty)}`}>
                        {problem.difficulty}
                      </span>
                    </div>
                    
                    <p className="text-slate-400 text-sm mb-3 line-clamp-2">
                      {problem.description.substring(0, 150)}...
                    </p>

                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <span>Test Cases: {problem.testCases?.length || 0}</span>
                      <span>•</span>
                      <span>Created: {new Date(problem.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin-problems/${problem._id}`}
                      className="p-2.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-lg transition-colors"
                      title="View Problem"
                    >
                      <Eye size={18} />
                    </Link>
                    <Link
                      to={`/admin-problems/${problem._id}/edit`}
                      className="p-2.5 bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={18} />
                    </Link>
                    <button
                      onClick={() => handleDelete(problem._id)}
                      disabled={deleteLoading === problem._id}
                      className="p-2.5 bg-red-600/10 hover:bg-red-600/20 text-red-400 rounded-lg transition-colors disabled:opacity-50"
                      title="Delete"
                    >
                      {deleteLoading === problem._id ? (
                        <div className="w-[18px] h-[18px] border-2 border-red-400 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProblems;
