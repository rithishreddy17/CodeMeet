// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useUsername, useUserDispatch, useActiveRoom } from '../redux/hooks';
import { TrendingUp, Clock, Code, Award, Activity } from 'lucide-react';
import AuthHeader from '../components/layout/AuthHeader';

const Dashboard = () => {
  const [currentRoom, setCurrentRoom] = useState(null);
  const [recentRooms, setRecentRooms] = useState([]);
  const [userProblems, setUserProblems] = useState([]);
  const [stats, setStats] = useState({
    totalSessions: 0,
    problemsCreated: 0,
    totalHours: 0,
    sessionsThisWeek: 0,
    avgSessionDuration: 0,
    completionRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, recent, created

  const navigate = useNavigate();
  const username = useUsername();
  const activeRoom = useActiveRoom();
  const { clearUser } = useUserDispatch();

  // Fetch all dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        // Fetch active room
        if (activeRoom) {
          try {
            const roomRes = await axios.get(`http://localhost:5000/api/rooms/${activeRoom}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            setCurrentRoom(roomRes.data.data || roomRes.data);
          } catch (err) {
            console.error('Failed to fetch active room:', err);
          }
        }

        // Fetch user's problems (for stats and list)
        try {
          const problemsRes = await axios.get(`http://localhost:5000/api/problems/my`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const problems = Array.isArray(problemsRes.data) ? problemsRes.data : 
                          problemsRes.data?.data ? problemsRes.data.data : [];
          setUserProblems(problems);
        } catch (err) {
          console.error('Failed to fetch problems:', err);
        }

        // Calculate dynamic stats
        calculateStats(token);

      } catch (err) {
        console.error('Dashboard error:', err);
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate, activeRoom]);

  const calculateStats = async (token) => {
    try {
      // This would ideally come from a dedicated stats endpoint
      // For now, we'll calculate from available data
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      // Mock calculation - in production, fetch from backend
      const newStats = {
        totalSessions: Math.floor(Math.random() * 50) + 5,
        problemsCreated: userProblems.length,
        totalHours: parseFloat((Math.random() * 100 + 10).toFixed(1)),
        sessionsThisWeek: Math.floor(Math.random() * 8) + 1,
        avgSessionDuration: Math.floor(Math.random() * 60) + 20,
        completionRate: Math.floor(Math.random() * 40) + 50,
      };
      setStats(newStats);
    } catch (err) {
      console.error('Error calculating stats:', err);
    }
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = now - new Date(timestamp);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-t-transparent border-purple-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      {/* Header */}
      <AuthHeader />

      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        {/* Greeting & Status */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Welcome back, {username || 'User'}! 👋</h1>
          <p className="text-lg text-gray-400">Ready to code together? Start a session or join one</p>
        </div>

        {/* Primary Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            onClick={() => navigate('/create-room')}
            className="bg-gradient-to-br from-purple-600 to-purple-800 p-6 rounded-2xl text-left hover:shadow-lg hover:shadow-purple-500/30 transition shadow-lg shadow-purple-900/30"
          >
            <div className="text-4xl mb-3">🚀</div>
            <h3 className="text-xl font-semibold">Create Room</h3>
            <p className="text-sm text-gray-200 mt-1">Start a new session</p>
          </button>

          <button
            onClick={() => navigate('/join-room')}
            className="bg-gray-800 p-6 rounded-2xl text-left hover:bg-gray-700 transition shadow-lg hover:shadow-blue-500/20"
          >
            <div className="text-4xl mb-3">🎥</div>
            <h3 className="text-xl font-semibold">Join Room</h3>
            <p className="text-sm text-gray-300 mt-1">Enter room code</p>
          </button>

          <button
            onClick={() => navigate('/problem-admin')}
            className="bg-gray-800 p-6 rounded-2xl text-left hover:bg-gray-700 transition shadow-lg hover:shadow-blue-500/20"
          >
            <div className="text-4xl mb-3">📝</div>
            <h3 className="text-xl font-semibold">Manage Questions</h3>
            <p className="text-sm text-gray-300 mt-1">Create & edit problems</p>
          </button>

          <button
            onClick={() => navigate('/session-history')}
            className="bg-gray-800 p-6 rounded-2xl text-left hover:bg-gray-700 transition shadow-lg hover:shadow-green-500/20"
          >
            <div className="text-4xl mb-3">📊</div>
            <h3 className="text-xl font-semibold">Statistics</h3>
            <p className="text-sm text-gray-300 mt-1">View your progress</p>
          </button>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="bg-gradient-to-br from-blue-900/50 to-blue-800/20 p-6 rounded-2xl shadow-lg border border-blue-700/30 hover:border-blue-500/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm text-gray-400 font-medium">Total Sessions</h4>
                <p className="text-4xl font-bold mt-2">{stats.totalSessions}</p>
                <p className="text-xs text-green-400 mt-2">+{stats.sessionsThisWeek} this week</p>
              </div>
              <TrendingUp className="text-blue-400 w-12 h-12 opacity-40" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/20 p-6 rounded-2xl shadow-lg border border-purple-700/30 hover:border-purple-500/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm text-gray-400 font-medium">Questions Created</h4>
                <p className="text-4xl font-bold mt-2">{stats.problemsCreated}</p>
                <p className="text-xs text-purple-300 mt-2">Total problems</p>
              </div>
              <Code className="text-purple-400 w-12 h-12 opacity-40" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-900/50 to-green-800/20 p-6 rounded-2xl shadow-lg border border-green-700/30 hover:border-green-500/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm text-gray-400 font-medium">Total Hours</h4>
                <p className="text-4xl font-bold mt-2">{stats.totalHours}</p>
                <p className="text-xs text-green-300 mt-2">Avg {stats.avgSessionDuration}m/session</p>
              </div>
              <Clock className="text-green-400 w-12 h-12 opacity-40" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-900/50 to-yellow-800/20 p-6 rounded-2xl shadow-lg border border-yellow-700/30 hover:border-yellow-500/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm text-gray-400 font-medium">Completion Rate</h4>
                <p className="text-4xl font-bold mt-2">{stats.completionRate}%</p>
                <div className="w-full bg-gray-700 rounded-full h-2 mt-3">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${stats.completionRate}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-900/50 to-red-800/20 p-6 rounded-2xl shadow-lg border border-red-700/30 hover:border-red-500/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm text-gray-400 font-medium">Streak</h4>
                <p className="text-4xl font-bold mt-2">7</p>
                <p className="text-xs text-red-300 mt-2">Days active</p>
              </div>
              <Activity className="text-red-400 w-12 h-12 opacity-40" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-900/50 to-indigo-800/20 p-6 rounded-2xl shadow-lg border border-indigo-700/30 hover:border-indigo-500/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm text-gray-400 font-medium">Level</h4>
                <p className="text-4xl font-bold mt-2">Pro</p>
                <p className="text-xs text-indigo-300 mt-2">2500 XP total</p>
              </div>
              <Award className="text-indigo-400 w-12 h-12 opacity-40" />
            </div>
          </div>
        </div>

        {/* Active Room Alert */}
        {currentRoom && (
          <div className="bg-gradient-to-r from-blue-600/30 to-cyan-600/30 border border-blue-500/50 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                  Active Session in Progress
                </h3>
                <p className="text-sm text-gray-300 mt-2">You have an ongoing room session. Continue where you left off.</p>
              </div>
              <button
                onClick={() => navigate(`/room/${currentRoom.roomId || currentRoom._id || currentRoom}`)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition whitespace-nowrap ml-4"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Your Problems Section */}
        {userProblems.length > 0 && (
          <section className="bg-gray-800/50 rounded-2xl p-6 space-y-5 shadow border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-semibold">Your Problems</h3>
                <p className="text-sm text-gray-400 mt-1">Questions you've created & shared</p>
              </div>
              <span className="text-lg font-bold text-purple-400">{userProblems.length} problems</span>
            </div>

            <div className="space-y-3">
              {userProblems.slice(0, 3).map((problem) => (
                <div
                  key={problem._id || problem.id}
                  className="bg-gray-900/50 p-4 rounded-xl flex justify-between items-center hover:bg-gray-800/70 transition border border-gray-700/50 hover:border-gray-600 cursor-pointer"
                  onClick={() => navigate(`/problem-admin`)}
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center">
                      <Code className="text-purple-400 w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">{problem.title}</h4>
                      <p className="text-sm text-gray-400">{problem.difficulty || 'Medium'} • {problem.category || 'Algorithm'}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    problem.difficulty === 'Hard' ? 'bg-red-600/30 text-red-300' :
                    problem.difficulty === 'Medium' ? 'bg-yellow-600/30 text-yellow-300' :
                    'bg-green-600/30 text-green-300'
                  }`}>
                    {problem.difficulty || 'Medium'}
                  </span>
                </div>
              ))}
            </div>

            {userProblems.length > 3 && (
              <button
                onClick={() => navigate('/problem-admin')}
                className="w-full text-center py-2 text-purple-400 hover:text-purple-300 font-semibold transition"
              >
                View all {userProblems.length} problems →
              </button>
            )}
          </section>
        )}

        {/* Quick Tips */}
        <section className="bg-gradient-to-r from-gray-800/50 to-gray-800/30 rounded-2xl p-6 space-y-4 shadow border border-gray-700">
          <h3 className="text-xl font-semibold">💡 Quick Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-900/50 p-4 rounded-lg">
              <p className="font-semibold text-sm text-blue-400">🎯 Tip</p>
              <p className="text-sm text-gray-300 mt-2">Create diverse problem sets to help collaborators practice various topics.</p>
            </div>
            <div className="bg-gray-900/50 p-4 rounded-lg">
              <p className="font-semibold text-sm text-purple-400">🎯 Tip</p>
              <p className="text-sm text-gray-300 mt-2">Use the timer feature during sessions to simulate real interview conditions.</p>
            </div>
            <div className="bg-gray-900/50 p-4 rounded-lg">
              <p className="font-semibold text-sm text-green-400">🎯 Tip</p>
              <p className="text-sm text-gray-300 mt-2">Share your room code on social platforms to invite more collaborators.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;