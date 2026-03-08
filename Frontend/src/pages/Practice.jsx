import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { BookOpen, Search, ChevronRight, Loader2, CheckCircle, Trophy, Target, Code2, Filter, TrendingUp, Users } from 'lucide-react';
import AuthHeader from '../components/layout/AuthHeader';
import { API_ENDPOINTS, API_URL } from '../config/api';

const Practice = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');

  useEffect(() => {
    fetchProblems();
    fetchSolvedProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Use the new endpoint that includes stats
      const response = await axios.get(`${API_URL}/api/code/practice/problems-with-stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        // Sort by creation date - oldest first (new problems at bottom)
        const sortedProblems = response.data.problems.sort((a, b) => 
          new Date(a.createdAt) - new Date(b.createdAt)
        );
        setProblems(sortedProblems);
      }
    } catch (error) {
      console.error('Fetch problems error:', error);
      toast.error('Failed to fetch practice problems');
    } finally {
      setLoading(false);
    }
  };

  const fetchSolvedProblems = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(API_ENDPOINTS.CODE_SOLVED, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSolvedProblems(response.data.solvedProblems);
      }
    } catch (error) {
      console.error('Fetch solved problems error:', error);
      // Don't show error toast, it's not critical
    }
  };

  const filteredProblems = problems.filter(problem => {
    const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         problem.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (problem.tags && problem.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
    
    const matchesDifficulty = difficultyFilter === 'All' || problem.difficulty === difficultyFilter;
    
    return matchesSearch && matchesDifficulty;
  });

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'Hard': return 'text-red-400 bg-red-500/10 border-red-500/30';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const getDifficultyIcon = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return '🟢';
      case 'Medium': return '🟡';
      case 'Hard': return '🔴';
      default: return '⚪';
    }
  };

  const stats = {
    total: problems.length,
    solved: solvedProblems.length,
    easy: problems.filter(p => p.difficulty === 'Easy').length,
    medium: problems.filter(p => p.difficulty === 'Medium').length,
    hard: problems.filter(p => p.difficulty === 'Hard').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a12]">
        <AuthHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Skeleton header stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="bg-gray-900/50 border border-gray-800 rounded-xl px-5 py-3 animate-pulse">
                <div className="h-5 bg-gray-800 rounded w-2/3 mb-2"></div>
                <div className="h-7 bg-gray-800 rounded w-1/2"></div>
              </div>
            ))}
          </div>
          {/* Skeleton problems list */}
          <div className="bg-gray-900/30 border border-gray-800 rounded-xl p-6">
            <div className="h-10 bg-gray-800 rounded w-1/4 mb-5 animate-pulse"></div>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-20 bg-gray-900 border border-gray-800 rounded-lg animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      <AuthHeader />
      
      {/* Hero Header Section */}
      <div className="relative bg-linear-to-br from-purple-900/30 via-blue-900/20 to-pink-900/20 border-b border-slate-800/50 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-size-[32px_32px]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl">
              <Code2 className="w-8 h-8 text-purple-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Practice Arena</h1>
              <p className="text-slate-400 text-base">Master coding challenges and level up your skills</p>
            </div>
          </div>

          {/* Stats Cards - Enhanced */}
          <div className="flex flex-wrap gap-3">
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
              <Target className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-slate-400">Total:</span>
              <span className="text-lg font-bold text-white">{stats.total}</span>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
              <Trophy className="w-5 h-5 text-green-400" />
              <span className="text-sm text-slate-400">Solved:</span>
              <span className="text-lg font-bold text-green-400">{stats.solved}</span>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
              <span className="text-base">🟢</span>
              <span className="text-sm text-slate-400">Easy:</span>
              <span className="text-lg font-bold text-white">{stats.easy}</span>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
              <span className="text-base">🟡</span>
              <span className="text-sm text-slate-400">Medium:</span>
              <span className="text-lg font-bold text-white">{stats.medium}</span>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
              <span className="text-base">🔴</span>
              <span className="text-sm text-slate-400">Hard:</span>
              <span className="text-lg font-bold text-white">{stats.hard}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Bar */}
        <div className="mb-6 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search problems..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl text-white text-base placeholder-slate-500 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all"
            />
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-slate-400" />
            <div className="flex flex-wrap gap-2.5">
              {['All', 'Easy', 'Medium', 'Hard'].map((difficulty) => (
                <button
                  key={difficulty}
                  onClick={() => setDifficultyFilter(difficulty)}
                  className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                    difficultyFilter === difficulty
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
                      : 'bg-slate-900/50 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-800'
                  }`}
                >
                  {difficulty === 'Easy' && '🟢 '}
                  {difficulty === 'Medium' && '🟡 '}
                  {difficulty === 'Hard' && '🔴 '}
                  {difficulty}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Count */}
        {filteredProblems.length > 0 && (
          <div className="mb-5 text-sm text-slate-400">
            Showing <span className="text-white font-semibold">{filteredProblems.length}</span> problem{filteredProblems.length !== 1 ? 's' : ''}
          </div>
        )}

        {/* Problems List */}
        {filteredProblems.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-block p-5 bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl mb-5">
              <BookOpen className="w-14 h-14 text-slate-600 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">No problems found</h3>
            <p className="text-slate-400 text-base mb-5">
              {searchQuery 
                ? `No results for "${searchQuery}". Try a different search term.`
                : 'Try adjusting your filters to see more problems.'}
            </p>
            {(searchQuery || difficultyFilter !== 'All') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setDifficultyFilter('All');
                }}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-base rounded-xl font-medium transition-all"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredProblems.map((problem, index) => {
              const isSolved = problem.userSolved || solvedProblems.includes(problem._id);
              const stats = problem.stats || { acceptanceRate: 0, totalSubmissions: 0 };
              
              return (
                <div
                  key={problem._id}
                  onClick={() => navigate(`/practice/${problem._id}`)}
                  className="flex items-center gap-5 px-5 py-4 bg-slate-900/40 hover:bg-slate-800/50 
                    border border-slate-800/50 hover:border-slate-700 rounded-lg cursor-pointer 
                    transition-all group"
                >
                  {/* Number */}
                  <span className="text-slate-500 text-sm font-mono w-10">
                    #{index + 1}
                  </span>

                  {/* Status */}
                  {isSolved ? (
                    <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-slate-600 shrink-0" />
                  )}

                  {/* Title & Description */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-white font-medium text-base group-hover:text-purple-400 transition-colors truncate">
                        {problem.title}
                      </h3>
                      {isSolved && (
                        <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30 shrink-0">
                          Solved
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm line-clamp-1">
                      {problem.description.substring(0, 100)}...
                    </p>
                    
                    {/* Tags */}
                    {problem.tags && problem.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {problem.tags.slice(0, 3).map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-slate-800 text-slate-300 text-xs rounded border border-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                        {problem.tags.length > 3 && (
                          <span className="px-2 py-0.5 text-slate-500 text-xs">
                            +{problem.tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 shrink-0">
                    {/* Acceptance Rate */}
                    <div className="text-center">
                      <div className="flex items-center gap-1.5 mb-1">
                        <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                        <span className={`text-sm font-semibold ${
                          stats.acceptanceRate >= 50 ? 'text-green-400' :
                          stats.acceptanceRate >= 30 ? 'text-yellow-400' :
                          'text-red-400'
                        }`}>
                          {stats.acceptanceRate}%
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">Accepted</span>
                    </div>

                    {/* Total Submissions */}
                    <div className="text-center">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-300">
                          {stats.totalSubmissions}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">Attempts</span>
                    </div>

                    {/* Difficulty */}
                    <span className={`px-3.5 py-1.5 rounded-lg border text-sm font-medium shrink-0 ${getDifficultyColor(problem.difficulty)}`}>
                      {getDifficultyIcon(problem.difficulty)} {problem.difficulty}
                    </span>

                    {/* Arrow */}
                    <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all shrink-0" />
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

export default Practice;
