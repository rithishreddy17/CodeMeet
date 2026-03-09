// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useUsername, useUserDispatch, useActiveRoom } from '../redux/hooks';
import { TrendingUp, Code, Award, Users, UserPlus } from 'lucide-react';
import AuthHeader from '../components/layout/AuthHeader';
import ActivityCalendar from '../components/ActivityCalendar';
import RecentSubmissions from '../components/dashboard/RecentSubmissions';
import RecentRooms from '../components/dashboard/RecentRooms';
import SubmissionAnalytics from '../components/dashboard/SubmissionAnalytics';
import StatsCard from '../components/dashboard/StatsCard';
import ActiveRoomAlert from '../components/dashboard/ActiveRoomAlert';
import { API_URL } from '../config/api';

const Dashboard = () => {
  const [currentRoom, setCurrentRoom] = useState(null);
  const [recentRooms, setRecentRooms] = useState([]);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [streak, setStreak] = useState(null);
  const [userProblems, setUserProblems] = useState([]);
  const [stats, setStats] = useState({
    problemsCreated: 0,
    practiceSolved: 0,
    totalPracticeProblems: 0,
    sessionsCreated: 0,
    rank: null,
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
            const roomRes = await axios.get(`${API_URL}/api/rooms/${activeRoom}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            setCurrentRoom(roomRes.data.data || roomRes.data);
          } catch (err) {
            console.error('Failed to fetch active room:', err);
          }
        }

        // Fetch user's problems (for stats and list)
        try {
          const problemsRes = await axios.get(`${API_URL}/api/problems/my`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const problems = Array.isArray(problemsRes.data) ? problemsRes.data : 
                          problemsRes.data?.data ? problemsRes.data.data : [];
          setUserProblems(problems);
        } catch (err) {
          console.error('Failed to fetch problems:', err);
        }

        // Fetch recent activity
        try {
          const activityRes = await axios.get(`${API_URL}/api/stats/user/recent-activity`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (activityRes.data.success) {
            setRecentSubmissions(activityRes.data.recentSubmissions || []);
            setRecentRooms(activityRes.data.recentRooms || []);
          }
        } catch (err) {
          console.error('Failed to fetch recent activity:', err);
        }

        // Fetch analytics
        try {
          const analyticsRes = await axios.get(`${API_URL}/api/stats/user/analytics`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (analyticsRes.data.success) {
            setAnalytics(analyticsRes.data.analytics);
          }
        } catch (err) {
          console.error('Failed to fetch analytics:', err);
        }

        // Fetch streak data
        try {
          const streakRes = await axios.get(`${API_URL}/api/stats/user/streak`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (streakRes.data.success) {
            setStreak(streakRes.data.streak);
          }
        } catch (err) {
          console.error('Failed to fetch streak data:', err);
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
      // Fetch actual stats from backend
      const statsRes = await axios.get(`${API_URL}/api/stats/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
      // Fallback to empty stats
      setStats({
        problemsCreated: 0,
        practiceSolved: 0,
        totalPracticeProblems: 0,
        sessionsCreated: 0,
        rank: null,
      });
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
      <div className="min-h-screen bg-gray-900">
        <AuthHeader />
        <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
          {/* Skeleton for stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 animate-pulse">
                <div className="h-4 bg-gray-700 rounded w-2/3 mb-3"></div>
                <div className="h-8 bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
          {/* Skeleton for content sections */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-1/4 mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      {/* Header */}
      <AuthHeader />

      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8 min-content-height fade-in">
        {/* Greeting & Status */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Welcome back, {username || 'User'}! 👋</h1>
          <p className="text-lg text-gray-400">Ready to code together? Start a session or join one</p>
        </div>

        {/* Primary Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            onClick={() => navigate('/create-room')}
            className="bg-linear-to-br from-purple-600 to-purple-800 p-6 rounded-2xl text-left hover:shadow-lg hover:shadow-purple-500/30 transition shadow-lg shadow-purple-900/30"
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
            onClick={() => navigate('/practice')}
            className="bg-gray-800 p-6 rounded-2xl text-left hover:bg-gray-700 transition shadow-lg hover:shadow-blue-500/20"
          >
            <div className="text-4xl mb-3">💻</div>
            <h3 className="text-xl font-semibold">Practice</h3>
            <p className="text-sm text-gray-300 mt-1">Solve coding problems</p>
          </button>

          <button
            onClick={() => navigate('/problem-admin')}
            className="bg-gray-800 p-6 rounded-2xl text-left hover:bg-gray-700 transition shadow-lg hover:shadow-blue-500/20"
          >
            <div className="text-4xl mb-3">📝</div>
            <h3 className="text-xl font-semibold">Manage Questions</h3>
            <p className="text-sm text-gray-300 mt-1">Create & edit problems</p>
          </button>
        </div>

        {/* Dynamic Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatsCard
            title="Practice Problems"
            value={`${stats.practiceSolved} / ${stats.totalPracticeProblems}`}
            subtitle={stats.totalPracticeProblems > 0 
              ? `${Math.round((stats.practiceSolved / stats.totalPracticeProblems) * 100)}% completed`
              : 'No problems available'}
            icon={Award}
            gradientFrom="purple-900/50"
            gradientTo="purple-800/20"
            borderColor="border-purple-700/30 hover:border-purple-500/50"
            iconColor="text-purple-400"
          />
          
          <StatsCard
            title="Questions Created"
            value={stats.problemsCreated}
            subtitle={stats.problemsCreated > 0 ? 'For collaborative sessions' : 'Create your first problem'}
            icon={Code}
            gradientFrom="blue-900/50"
            gradientTo="blue-800/20"
            borderColor="border-blue-700/30 hover:border-blue-500/50"
            iconColor="text-blue-400"
          />
          
          <StatsCard
            title="Sessions Created"
            value={stats.sessionsCreated}
            subtitle={stats.sessionsCreated > 0 ? 'Rooms you hosted' : 'Create your first session'}
            icon={UserPlus}
            gradientFrom="cyan-900/50"
            gradientTo="cyan-800/20"
            borderColor="border-cyan-700/30 hover:border-cyan-500/50"
            iconColor="text-cyan-400"
          />
          
          <StatsCard
            title="Global Rank"
            value={stats.rank ? `#${stats.rank}` : 'Unranked'}
            subtitle={stats.rank ? 'Based on problems solved' : 'Solve problems to get ranked'}
            icon={TrendingUp}
            gradientFrom="green-900/50"
            gradientTo="green-800/20"
            borderColor="border-green-700/30 hover:border-green-500/50"
            iconColor="text-green-400"
          />
        </div>

        {/* Active Room Alert */}
        <ActiveRoomAlert currentRoom={currentRoom} />

        {/* Activity Streak Calendar */}
        {streak && (
          <ActivityCalendar 
            calendar={streak.calendar}
            currentStreak={streak.currentStreak}
            longestStreak={streak.longestStreak}
          />
        )}

        {/* Recent Activity Section */}
        {(recentSubmissions.length > 0 || recentRooms.length > 0) && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <RecentSubmissions submissions={recentSubmissions} getTimeAgo={getTimeAgo} />
            <RecentRooms rooms={recentRooms} getTimeAgo={getTimeAgo} />
          </section>
        )}

        {/* Submission Analytics */}
        <SubmissionAnalytics analytics={analytics} />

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
        <section className="bg-linear-to-r from-gray-800/50 to-gray-800/30 rounded-2xl p-6 space-y-4 shadow border border-gray-700">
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