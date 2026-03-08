import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Users, BookOpen, TrendingUp, Trophy, Award, Loader2, Video, CheckCircle, XCircle, Clock, Search, Filter, Plus, TrendingDown, Activity, BarChart3, PieChart } from 'lucide-react';
import AdminHeader from '../components/layout/AdminHeader';
import { API_URL } from '../config/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [submissionStats, setSubmissionStats] = useState(null); // New state for submission stats
  const [users, setUsers] = useState([]);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [popularProblems, setPopularProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [submissionFilter, setSubmissionFilter] = useState('all');

  useEffect(() => {
    fetchAdminStats();
    fetchSubmissionStats(); // Fetch submission stats
  }, []);

  const fetchSubmissionStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/code/practice/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSubmissionStats(response.data.stats);
        console.log('Submission Stats:', response.data.stats);
      }
    } catch (error) {
      console.error('Fetch submission stats error:', error);
      toast.error('Failed to fetch submission statistics');
    }
  };

  const fetchAdminStats = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get(`${API_URL}/api/stats/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setStats(response.data.stats);
        setUsers(response.data.users);
        setRecentSubmissions(response.data.recentSubmissions || []);
        setPopularProblems(response.data.popularProblems || []);
      }
    } catch (error) {
      console.error('Fetch admin stats error:', error);
      if (error.response?.status === 403) {
        toast.error('Access denied. Admin only.');
        navigate('/dashboard');
      } else {
        toast.error('Failed to fetch admin statistics');
      }
    } finally {
      setLoading(false);
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter submissions based on status
  const filteredSubmissions = submissionFilter === 'all' 
    ? recentSubmissions 
    : recentSubmissions.filter(sub => sub.status === submissionFilter);

  // Calculate submission breakdown
  const submissionBreakdown = {
    AC: recentSubmissions.filter(s => s.status === 'AC').length,
    WA: recentSubmissions.filter(s => s.status === 'WA').length,
    Other: recentSubmissions.filter(s => !['AC', 'WA'].includes(s.status)).length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950">
        <AdminHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Skeleton Navigation */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-2 animate-pulse">
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-12 bg-gray-800 rounded-lg w-32"></div>
              ))}
            </div>
          </div>
          {/* Skeleton Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-gray-900 border border-gray-800 rounded-lg p-6 animate-pulse">
                <div className="h-4 bg-gray-800 rounded w-2/3 mb-3"></div>
                <div className="h-8 bg-gray-800 rounded w-1/2"></div>
              </div>
            ))}
          </div>
          {/* Skeleton Content */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-6 bg-gray-800 rounded w-1/4 mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-16 bg-gray-800 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show loading skeleton while submission stats are loading
  if (!submissionStats && (activeSection === 'overview' || activeSection === 'problems' || activeSection === 'activity')) {
    return (
      <div className="min-h-screen bg-gray-950">
        <AdminHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-2 animate-pulse">
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-12 bg-gray-800 rounded-lg w-32"></div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-gray-900 border border-gray-800 rounded-lg p-6 animate-pulse">
                <div className="h-4 bg-gray-800 rounded w-2/3 mb-3"></div>
                <div className="h-8 bg-gray-800 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <AdminHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 min-content-height fade-in">
        
        {/* Section Navigation */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-2">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveSection('overview')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeSection === 'overview'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              📊 Overview
            </button>
            <button
              onClick={() => setActiveSection('problems')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeSection === 'problems'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              📚 Problems
            </button>
            <button
              onClick={() => setActiveSection('activity')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeSection === 'activity'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              📈 Activity
            </button>
            <button
              onClick={() => setActiveSection('submissions')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeSection === 'submissions'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              📝 Submissions
            </button>
            <button
              onClick={() => setActiveSection('users')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeSection === 'users'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              👥 Users
            </button>
          </div>
        </div>

        {/* Overview Section */}
        {activeSection === 'overview' && (
          <section>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Platform Overview</h2>
                <p className="text-gray-400 text-sm mt-1">Key metrics and statistics</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => navigate('/admin/problems')}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Problem
                </button>
              </div>
            </div>
            
            {stats && submissionStats && (
              <>
                {/* Main Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
                  <div className="bg-linear-to-br from-blue-900/40 to-blue-800/20 border border-blue-700/50 rounded-lg p-6 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-400 text-sm font-medium">Total Users</p>
                        <p className="text-3xl font-bold text-white mt-1">{stats.totalUsers || 0}</p>
                        <p className="text-xs text-blue-300 mt-1 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          Active platform
                        </p>
                      </div>
                      <Users className="w-10 h-10 text-blue-400 opacity-50" />
                    </div>
                  </div>

                  <div className="bg-linear-to-br from-purple-900/40 to-purple-800/20 border border-purple-700/50 rounded-lg p-6 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-400 text-sm font-medium">Practice Problems</p>
                        <p className="text-3xl font-bold text-white mt-1">{stats.totalProblems || 0}</p>
                        <p className="text-xs text-purple-300 mt-1 flex items-center gap-1">
                          <Activity className="w-3 h-3" />
                          Available
                        </p>
                      </div>
                      <BookOpen className="w-10 h-10 text-purple-400 opacity-50" />
                    </div>
                  </div>

                  <div className="bg-linear-to-br from-cyan-900/40 to-cyan-800/20 border border-cyan-700/50 rounded-lg p-6 hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-cyan-400 text-sm font-medium">Total Submissions</p>
                        <p className="text-3xl font-bold text-white mt-1">{submissionStats.overview.totalSubmissions || 0}</p>
                        <p className="text-xs text-cyan-300 mt-1 flex items-center gap-1">
                          <BarChart3 className="w-3 h-3" />
                          All attempts
                        </p>
                      </div>
                      <TrendingUp className="w-10 h-10 text-cyan-400 opacity-50" />
                    </div>
                  </div>

                  <div className="bg-linear-to-br from-green-900/40 to-green-800/20 border border-green-700/50 rounded-lg p-6 hover:shadow-lg hover:shadow-green-500/20 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-400 text-sm font-medium">Accepted</p>
                        <p className="text-3xl font-bold text-white mt-1">{submissionStats.overview.acceptedCount || 0}</p>
                        <p className="text-xs text-green-300 mt-1 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Successful
                        </p>
                      </div>
                      <Award className="w-10 h-10 text-green-400 opacity-50" />
                    </div>
                  </div>

                  <div className="bg-linear-to-br from-yellow-900/40 to-yellow-800/20 border border-yellow-700/50 rounded-lg p-6 hover:shadow-lg hover:shadow-yellow-500/20 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-yellow-400 text-sm font-medium">Success Rate</p>
                        <p className="text-3xl font-bold text-white mt-1">{submissionStats.overview.overallAcceptanceRate || 0}%</p>
                        <p className="text-xs text-yellow-300 mt-1 flex items-center gap-1">
                          <PieChart className="w-3 h-3" />
                          Platform avg
                        </p>
                      </div>
                      <Trophy className="w-10 h-10 text-yellow-400 opacity-50" />
                    </div>
                  </div>

                  <div className="bg-linear-to-br from-orange-900/40 to-orange-800/20 border border-orange-700/50 rounded-lg p-6 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-400 text-sm font-medium">Total Rooms</p>
                        <p className="text-3xl font-bold text-white mt-1">{stats.totalRooms || 0}</p>
                        <p className="text-xs text-orange-300 mt-1 flex items-center gap-1">
                          <Video className="w-3 h-3" />
                          Sessions
                        </p>
                      </div>
                      <Video className="w-10 h-10 text-orange-400 opacity-50" />
                    </div>
                  </div>
                </div>

                {/* Submission Status Breakdown */}
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-purple-400" />
                    Submissions Breakdown
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-900/20 border border-green-700/30 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-green-400 font-medium">Accepted</span>
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      </div>
                      <p className="text-2xl font-bold text-white">{submissionStats.overview.acceptedCount || 0}</p>
                      <div className="mt-2 bg-gray-800 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-green-500 h-full transition-all duration-500"
                          style={{ width: `${submissionStats.overview.overallAcceptanceRate || 0}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="bg-red-900/20 border border-red-700/30 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-red-400 font-medium">Wrong Answer</span>
                        <XCircle className="w-5 h-5 text-red-400" />
                      </div>
                      <p className="text-2xl font-bold text-white">{submissionStats.overview.wrongAnswerCount || 0}</p>
                      <div className="mt-2 bg-gray-800 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-red-500 h-full transition-all duration-500"
                          style={{ width: `${submissionStats.overview.totalSubmissions > 0 ? Math.round((submissionStats.overview.wrongAnswerCount / submissionStats.overview.totalSubmissions) * 100) : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-yellow-400 font-medium">Runtime Errors</span>
                        <Clock className="w-5 h-5 text-yellow-400" />
                      </div>
                      <p className="text-2xl font-bold text-white">{submissionStats.overview.runtimeErrorCount || 0}</p>
                      <div className="mt-2 bg-gray-800 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-yellow-500 h-full transition-all duration-500"
                          style={{ width: `${submissionStats.overview.totalSubmissions > 0 ? Math.round((submissionStats.overview.runtimeErrorCount / submissionStats.overview.totalSubmissions) * 100) : 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {/* Problems Section */}
        {activeSection === 'problems' && stats && submissionStats && (
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Problem Distribution</h2>
              <p className="text-gray-400 text-sm mt-1">Breakdown by difficulty level with percentages</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-linear-to-br from-green-900/30 to-green-800/10 border border-green-700/40 rounded-lg p-6 hover:shadow-lg hover:shadow-green-500/20 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-green-400 text-sm font-medium uppercase tracking-wide">Easy Problems</p>
                    <p className="text-4xl font-bold text-white mt-2">{stats.easyProblems}</p>
                  </div>
                  <div className="text-right">
                    <div className="bg-green-500/20 rounded-full p-3">
                      <BookOpen className="w-8 h-8 text-green-400" />
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                    <span>of total problems</span>
                    <span className="text-green-400 font-semibold">
                      {stats.totalProblems > 0 ? Math.round((stats.easyProblems / stats.totalProblems) * 100) : 0}%
                    </span>
                  </div>
                  <div className="bg-gray-800 rounded-full h-3 overflow-hidden">
                    <div 
                      className="bg-linear-to-r from-green-600 to-green-400 h-full transition-all duration-700 ease-out"
                      style={{ width: `${stats.totalProblems > 0 ? Math.round((stats.easyProblems / stats.totalProblems) * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="bg-linear-to-br from-yellow-900/30 to-yellow-800/10 border border-yellow-700/40 rounded-lg p-6 hover:shadow-lg hover:shadow-yellow-500/20 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-yellow-400 text-sm font-medium uppercase tracking-wide">Medium Problems</p>
                    <p className="text-4xl font-bold text-white mt-2">{stats.mediumProblems}</p>
                  </div>
                  <div className="text-right">
                    <div className="bg-yellow-500/20 rounded-full p-3">
                      <BookOpen className="w-8 h-8 text-yellow-400" />
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                    <span>of total problems</span>
                    <span className="text-yellow-400 font-semibold">
                      {stats.totalProblems > 0 ? Math.round((stats.mediumProblems / stats.totalProblems) * 100) : 0}%
                    </span>
                  </div>
                  <div className="bg-gray-800 rounded-full h-3 overflow-hidden">
                    <div 
                      className="bg-linear-to-r from-yellow-600 to-yellow-400 h-full transition-all duration-700 ease-out"
                      style={{ width: `${stats.totalProblems > 0 ? Math.round((stats.mediumProblems / stats.totalProblems) * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="bg-linear-to-br from-red-900/30 to-red-800/10 border border-red-700/40 rounded-lg p-6 hover:shadow-lg hover:shadow-red-500/20 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-red-400 text-sm font-medium uppercase tracking-wide">Hard Problems</p>
                    <p className="text-4xl font-bold text-white mt-2">{stats.hardProblems}</p>
                  </div>
                  <div className="text-right">
                    <div className="bg-red-500/20 rounded-full p-3">
                      <BookOpen className="w-8 h-8 text-red-400" />
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                    <span>of total problems</span>
                    <span className="text-red-400 font-semibold">
                      {stats.totalProblems > 0 ? Math.round((stats.hardProblems / stats.totalProblems) * 100) : 0}%
                    </span>
                  </div>
                  <div className="bg-gray-800 rounded-full h-3 overflow-hidden">
                    <div 
                      className="bg-linear-to-r from-red-600 to-red-400 h-full transition-all duration-700 ease-out"
                      style={{ width: `${stats.totalProblems > 0 ? Math.round((stats.hardProblems / stats.totalProblems) * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Problem Stats */}
            <div className="mt-6 bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Problem Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <div className="bg-purple-500/20 rounded-full p-2">
                    <BarChart3 className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Avg Solve Rate</p>
                    <p className="text-lg font-bold text-white">{submissionStats.overview.overallAcceptanceRate || 0}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-cyan-500/20 rounded-full p-2">
                    <Activity className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Total Attempts</p>
                    <p className="text-lg font-bold text-white">{submissionStats.overview.totalSubmissions || 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-green-500/20 rounded-full p-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Successful Solves</p>
                    <p className="text-lg font-bold text-white">{submissionStats.overview.acceptedCount || 0}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Activity Section */}
        {activeSection === 'activity' && submissionStats && (
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Activity & Engagement</h2>
              <p className="text-gray-400 text-sm mt-1">Recent submissions and popular problems</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Submissions */}
              <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-800 bg-gray-800/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Activity className="w-5 h-5 text-purple-400" />
                        Recent Submissions
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">Latest activity feed</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSubmissionFilter('all')}
                        className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                          submissionFilter === 'all' 
                            ? 'bg-purple-600 text-white' 
                            : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                        }`}
                      >
                        All ({submissionStats.overview.totalSubmissions || 0})
                      </button>
                      <button
                        onClick={() => setSubmissionFilter('AC')}
                        className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                          submissionFilter === 'AC' 
                            ? 'bg-green-600 text-white' 
                            : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                        }`}
                      >
                        AC ({submissionStats.overview.acceptedCount || 0})
                      </button>
                      <button
                        onClick={() => setSubmissionFilter('WA')}
                        className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                          submissionFilter === 'WA' 
                            ? 'bg-red-600 text-white' 
                            : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                        }`}
                      >
                        WA ({submissionStats.overview.wrongAnswerCount || 0})
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                  {filteredSubmissions.length > 0 ? (
                    filteredSubmissions.map((sub, idx) => (
                      <div key={idx} className="bg-gray-800/50 p-4 rounded-lg hover:bg-gray-800/70 transition-all duration-200 border border-gray-700/50">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-white font-medium flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400" />
                            {sub.username}
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 ${
                            sub.status === 'AC' ? 'bg-green-600/20 text-green-400 border border-green-600/30' :
                            sub.status === 'WA' ? 'bg-red-600/20 text-red-400 border border-red-600/30' :
                            'bg-yellow-600/20 text-yellow-400 border border-yellow-600/30'
                          }`}>
                            {sub.status === 'AC' && <CheckCircle className="w-3 h-3" />}
                            {sub.status === 'WA' && <XCircle className="w-3 h-3" />}
                            {sub.status === 'AC' ? 'Accepted' : sub.status === 'WA' ? 'Wrong Answer' : 'Runtime Error'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <BookOpen className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-300">{sub.problemTitle}</span>
                          <span className={`px-2 py-0.5 rounded text-xs ${
                            sub.difficulty === 'Easy' ? 'bg-green-600/20 text-green-400' :
                            sub.difficulty === 'Medium' ? 'bg-yellow-600/20 text-yellow-400' :
                            'bg-red-600/20 text-red-400'
                          }`}>
                            {sub.difficulty}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(sub.timestamp).toLocaleString()}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 text-center py-12">
                      <Filter className="w-12 h-12 mx-auto mb-2 opacity-30" />
                      <p>No {submissionFilter === 'all' ? '' : submissionFilter} submissions found</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Most Popular Problems */}
              <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-800 bg-gray-800/30">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    Most Solved Problems
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">Top 5 popular challenges</p>
                </div>
                <div className="p-4 space-y-3">
                  {popularProblems.length > 0 ? (
                    popularProblems.map((problem, idx) => (
                      <div key={idx} className="bg-gray-800/50 p-4 rounded-lg flex items-center justify-between hover:bg-gray-800/70 transition-all duration-200 border border-gray-700/50">
                        <div className="flex items-center gap-3 flex-1">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                            idx === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                            idx === 1 ? 'bg-gray-400/20 text-gray-300' :
                            idx === 2 ? 'bg-amber-600/20 text-amber-500' :
                            'bg-gray-700 text-gray-400'
                          }`}>
                            {idx + 1}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-white font-medium">{problem.title}</span>
                              <span className={`px-2 py-0.5 rounded text-xs ${
                                problem.difficulty === 'Easy' ? 'bg-green-600/20 text-green-400' :
                                problem.difficulty === 'Medium' ? 'bg-yellow-600/20 text-yellow-400' :
                                'bg-red-600/20 text-red-400'
                              }`}>
                                {problem.difficulty}
                              </span>
                            </div>
                            <div className="text-sm text-gray-400 flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              Solved by <span className="text-green-400 font-semibold">{problem.solvedCount}</span> user{problem.solvedCount !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>
                        <Trophy className="w-8 h-8 text-yellow-500 opacity-50" />
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 text-center py-12">
                      <Trophy className="w-12 h-12 mx-auto mb-2 opacity-30" />
                      <p>No solved problems yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Submissions Section */}
        {activeSection === 'submissions' && submissionStats && (
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Submission Statistics</h2>
              <p className="text-gray-400 text-sm mt-1">Detailed analytics about code submissions</p>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/10 border border-blue-700/40 rounded-lg p-5 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-400 text-xs font-medium uppercase tracking-wide">Total Submissions</p>
                    <p className="text-3xl font-bold text-white mt-2">{submissionStats.overview.totalSubmissions}</p>
                    <p className="text-xs text-blue-300 mt-1">All attempts</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-blue-400 opacity-50" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-900/30 to-green-800/10 border border-green-700/40 rounded-lg p-5 hover:shadow-lg hover:shadow-green-500/20 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-400 text-xs font-medium uppercase tracking-wide">Accepted</p>
                    <p className="text-3xl font-bold text-white mt-2">{submissionStats.overview.acceptedCount}</p>
                    <p className="text-xs text-green-300 mt-1">Successful</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-400 opacity-50" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-900/30 to-red-800/10 border border-red-700/40 rounded-lg p-5 hover:shadow-lg hover:shadow-red-500/20 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-400 text-xs font-medium uppercase tracking-wide">Wrong Answer</p>
                    <p className="text-3xl font-bold text-white mt-2">{submissionStats.overview.wrongAnswerCount}</p>
                    <p className="text-xs text-red-300 mt-1">Failed tests</p>
                  </div>
                  <XCircle className="w-8 h-8 text-red-400 opacity-50" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-900/30 to-yellow-800/10 border border-yellow-700/40 rounded-lg p-5 hover:shadow-lg hover:shadow-yellow-500/20 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-400 text-xs font-medium uppercase tracking-wide">Runtime Errors</p>
                    <p className="text-3xl font-bold text-white mt-2">{submissionStats.overview.runtimeErrorCount}</p>
                    <p className="text-xs text-yellow-300 mt-1">Errors/TLE</p>
                  </div>
                  <Clock className="w-8 h-8 text-yellow-400 opacity-50" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/10 border border-purple-700/40 rounded-lg p-5 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-400 text-xs font-medium uppercase tracking-wide">Success Rate</p>
                    <p className="text-3xl font-bold text-white mt-2">{submissionStats.overview.overallAcceptanceRate}%</p>
                    <p className="text-xs text-purple-300 mt-1">Platform avg</p>
                  </div>
                  <Trophy className="w-8 h-8 text-purple-400 opacity-50" />
                </div>
              </div>
            </div>

            {/* Language Distribution */}
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-400" />
                Language Distribution & Acceptance Rates
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {submissionStats.languageDistribution.map((lang) => (
                  <div key={lang._id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-purple-500/50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-white font-medium capitalize">{lang.language}</span>
                      <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-400">
                        {lang.acceptanceRate}%
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Total</span>
                        <span className="text-white font-semibold">{lang.count}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Accepted</span>
                        <span className="text-green-400 font-semibold">{lang.accepted}</span>
                      </div>
                      <div className="bg-gray-700 rounded-full h-2 overflow-hidden mt-2">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-500"
                          style={{ width: `${lang.acceptanceRate}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Contributors */}
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Top 10 Most Active Users
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Rank</th>
                      <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">User</th>
                      <th className="text-center py-3 px-4 text-gray-400 font-medium text-sm">Submissions</th>
                      <th className="text-center py-3 px-4 text-gray-400 font-medium text-sm">Accepted</th>
                      <th className="text-center py-3 px-4 text-gray-400 font-medium text-sm">Success Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissionStats.topUsers.map((user, index) => (
                      <tr key={user._id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm
                            ${index === 0 ? 'bg-yellow-500/20 text-yellow-400' : ''}
                            ${index === 1 ? 'bg-gray-400/20 text-gray-300' : ''}
                            ${index === 2 ? 'bg-orange-500/20 text-orange-400' : ''}
                            ${index > 2 ? 'text-gray-500' : ''}
                          `}>
                            {index + 1}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="text-white font-medium">{user.name}</p>
                            <p className="text-gray-400 text-xs">@{user.username}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-white font-semibold">{user.totalSubmissions}</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-green-400 font-semibold">{user.accepted}</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium
                            ${user.acceptanceRate >= 70 ? 'bg-green-500/20 text-green-400' : ''}
                            ${user.acceptanceRate >= 40 && user.acceptanceRate < 70 ? 'bg-yellow-500/20 text-yellow-400' : ''}
                            ${user.acceptanceRate < 40 ? 'bg-red-500/20 text-red-400' : ''}
                          `}>
                            {user.acceptanceRate}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Submissions Timeline */}
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                Submissions Over Last 7 Days
              </h3>
              <div className="space-y-3">
                {submissionStats.submissionsOverTime.map((day) => (
                  <div key={day._id} className="flex items-center gap-4">
                    <div className="w-24 text-sm text-gray-400">{day._id}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white text-sm font-medium">{day.count} submissions</span>
                        <span className="text-green-400 text-xs">({day.accepted} accepted)</span>
                      </div>
                      <div className="bg-gray-800 rounded-full h-3 overflow-hidden">
                        <div className="flex h-full">
                          <div 
                            className="bg-green-500 h-full transition-all duration-500"
                            style={{ width: `${day.count > 0 ? (day.accepted / day.count) * 100 : 0}%` }}
                            title={`${day.accepted} accepted`}
                          ></div>
                          <div 
                            className="bg-red-500 h-full transition-all duration-500"
                            style={{ width: `${day.count > 0 ? ((day.count - day.accepted) / day.count) * 100 : 0}%` }}
                            title={`${day.count - day.accepted} failed`}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Users Section */}
        {activeSection === 'users' && (
          <section>
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">User Leaderboard</h2>
                  <p className="text-gray-400 text-sm mt-1">Ranked by problems solved • {filteredUsers.length} users</p>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                  />
                </div>
              </div>
            </div>
            
            <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-linear-to-r from-gray-800 to-gray-800/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        Rank
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        Username
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        Problems Solved
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        Problems Created
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-800/40 transition-all duration-150">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className={`font-bold ${
                                user.rank === 1 ? 'text-yellow-400' :
                                user.rank === 2 ? 'text-gray-300' :
                                user.rank === 3 ? 'text-amber-600' :
                                'text-gray-400'
                              }`}>
                                #{user.rank}
                              </span>
                              {user.rank === 1 && <Trophy className="w-5 h-5 text-yellow-400 animate-pulse" />}
                              {user.rank === 2 && <Trophy className="w-5 h-5 text-gray-300" />}
                              {user.rank === 3 && <Trophy className="w-5 h-5 text-amber-600" />}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-linear-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                                {user.username.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-white font-medium">{user.username}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-gray-300">{user.name}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-gray-400 text-sm">{user.email}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-400" />
                              <span className="text-green-400 font-bold text-lg">{user.problemsSolved}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Plus className="w-4 h-4 text-purple-400" />
                              <span className="text-purple-400 font-bold text-lg">{user.problemsCreated}</span>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center">
                          <Search className="w-12 h-12 mx-auto mb-3 text-gray-600" />
                          <p className="text-gray-500">No users found matching "{searchTerm}"</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* User Stats Summary */}
            {filteredUsers.length > 0 && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-500/20 rounded-full p-2">
                      <Users className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Total Users</p>
                      <p className="text-xl font-bold text-white">{filteredUsers.length}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-green-500/20 rounded-full p-2">
                      <TrendingUp className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Avg Problems Solved</p>
                      <p className="text-xl font-bold text-white">
                        {filteredUsers.length > 0 ? Math.round(filteredUsers.reduce((sum, u) => sum + u.problemsSolved, 0) / filteredUsers.length) : 0}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-purple-500/20 rounded-full p-2">
                      <BookOpen className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Avg Problems Created</p>
                      <p className="text-xl font-bold text-white">
                        {filteredUsers.length > 0 ? Math.round(filteredUsers.reduce((sum, u) => sum + u.problemsCreated, 0) / filteredUsers.length) : 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
