// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useUsername, useUserDispatch, useActiveRoom } from '../redux/hooks';

const Dashboard = () => {
  const [sessions] = useState([
    { id: 1, title: 'Two Sum Problem', timeAgo: '2 hours ago', participants: 3, duration: '45 min', status: 'Completed' },
    // You can later fetch real data here
  ]);

  const [currentRoom, setCurrentRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const username = useUsername();
  const activeRoom = useActiveRoom();
  const { clearUser } = useUserDispatch();

  useEffect(() => {
    const fetchCurrentRoom = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        if (activeRoom) {
          const res = await axios.get(`http://localhost:5000/api/rooms/${activeRoom}`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          // Adjust based on your actual API response shape
          setCurrentRoom(res.data.data || res.data);
        }
      } catch (err) {
        console.error('Failed to fetch current room:', err);
        toast.error('Could not load active room');
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentRoom();
  }, [navigate, activeRoom]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    clearUser();
    toast.success('Logged out');
    navigate('/login');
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
      <header className="flex justify-between items-center px-6 py-5 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center space-x-3">
          <span className="text-purple-500 text-3xl">{'</>'}</span>
          <h1 className="text-2xl font-bold">CodeSync</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {username?.slice(0, 1).toUpperCase() || 'U'}
          </div>
          <span className="text-lg">{username || 'User'}</span>
          <button
            onClick={handleLogout}
            className="text-gray-400 hover:text-white text-lg transition"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-10">
        {/* Greeting */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Welcome back, {username || 'User'}!</h1>
          <p className="text-lg text-gray-400">Ready to start your next coding session?</p>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            onClick={() => navigate('/create-room')}
            className="bg-purple-600 p-6 rounded-2xl text-left hover:opacity-90 transition shadow-lg shadow-purple-900/30"
          >
            <div className="text-4xl mb-3">+</div>
            <h3 className="text-xl font-semibold">Create Room</h3>
            <p className="text-sm text-gray-200 mt-1">Start a new session</p>
          </button>

          <button
            onClick={() => navigate('/join-room')}
            className="bg-gray-800 p-6 rounded-2xl text-left hover:bg-gray-700 transition shadow-lg"
          >
            <div className="text-4xl mb-3 text-blue-400">🎥</div>
            <h3 className="text-xl font-semibold">Join Room</h3>
            <p className="text-sm text-gray-300 mt-1">Enter room code</p>
          </button>

          <button
            onClick={() => navigate('/problem-admin')}
            className="bg-gray-800 p-6 rounded-2xl text-left hover:bg-gray-700 transition shadow-lg"
          >
            <div className="text-4xl mb-3 text-blue-400">{'</>'}</div>
            <h3 className="text-xl font-semibold">Manage Questions</h3>
            <p className="text-sm text-gray-300 mt-1">Create & edit problems</p>
          </button>

          <button
            onClick={() => navigate('/session-history')}
            className="bg-gray-800 p-6 rounded-2xl text-left hover:bg-gray-700 transition shadow-lg"
          >
            <div className="text-4xl mb-3 text-green-400">⏰</div>
            <h3 className="text-xl font-semibold">Session History</h3>
            <p className="text-sm text-gray-300 mt-1">View past sessions</p>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'Total Sessions', value: '24', icon: '🎥', color: 'blue' },
            { label: 'Questions Created', value: '12', icon: '</>', color: 'blue' },
            { label: 'Total Hours', value: '18.5', icon: '⏰', color: 'green' },
            { label: 'Avg. Session', value: '46m', icon: '∿', color: 'pink' },
          ].map((stat, i) => (
            <div key={i} className="bg-gray-800 p-5 rounded-2xl shadow">
              <h4 className="text-sm text-gray-400">{stat.label}</h4>
              <div className="flex items-center justify-between mt-2">
                <p className="text-3xl font-bold">{stat.value}</p>
                <span className={`text-${stat.color}-500 text-2xl`}>{stat.icon}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Sessions */}
        <section className="bg-gray-800 rounded-2xl p-6 space-y-5 shadow">
          <h3 className="text-xl font-semibold">Recent Sessions</h3>
          <p className="text-sm text-gray-400 -mt-2">Your latest coding interviews</p>

          <div className="space-y-4">
            {sessions.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recent sessions yet.</p>
            ) : (
              sessions.map((session) => (
                <div
                  key={session.id}
                  className="bg-gray-900 p-4 rounded-xl flex justify-between items-center hover:bg-gray-800/70 transition"
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-purple-500 text-3xl">□</span>
                    <div>
                      <h4 className="font-semibold text-lg">{session.title}</h4>
                      <p className="text-sm text-gray-400 mt-0.5">
                        {session.timeAgo} · {session.participants} participants · {session.duration}
                      </p>
                    </div>
                  </div>
                  <span className="bg-green-600/80 text-white px-4 py-1 rounded-full text-sm font-medium">
                    {session.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Active Room Section */}
        {currentRoom && (
          <section className="bg-gray-800 rounded-2xl p-6 shadow mt-8">
            <h3 className="text-xl font-semibold mb-3">Current Active Room</h3>
            <p className="text-gray-400 mb-5">You have an ongoing session</p>
            <button
              onClick={() => navigate(`/room/${currentRoom.roomId || currentRoom._id || currentRoom}`)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl font-semibold transition flex items-center justify-center gap-2"
            >
              Join Active Room
            </button>
          </section>
        )}
      </div>
    </div>
  );
};

export default Dashboard;