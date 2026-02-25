import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowRight, Plus, Loader2 } from 'lucide-react';
import MainHeader from '../components/layout/Header';

const Dashboard = () => {
  const [currentRoom, setCurrentRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
  const fetchCurrentRoom = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const user = JSON.parse(localStorage.getItem('user') || '{}');
      console.log('User from localStorage:', user);

      // activeRoom is the room _id (string)
      if (user?.activeRoom) {
        const roomId = user.activeRoom; // it's already the id!

        const res = await axios.get(`http://localhost:5000/api/rooms/${roomId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Fetched room:', res.data);
        console.log('Fetched room ID:', res.data);
        setCurrentRoom(res.data.data.roomId);
      }
    } catch (err) {
      console.error('Failed to fetch current room:', err);
    } finally {
      setLoading(false);
    }
  };

  fetchCurrentRoom();
}, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f1a]">
      <MainHeader />
      <div className="pt-20 px-6 md:px-12 lg:px-16 pb-16 max-w-7xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-cyan-400 mb-12 text-center md:text-left">
          Welcome to Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card 1: Current Room or Create Room */}
          {currentRoom ? (
            <div className="bg-gradient-to-br from-cyan-900/40 to-blue-900/30 border border-cyan-600/60 rounded-2xl p-8 shadow-xl hover:shadow-cyan-500/30 transition-all duration-300">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                You're in a Room
              </h2>

              <p className="text-slate-300 mb-2">
                Room Code: <span className="font-mono font-semibold text-cyan-400">{currentRoom.roomId}</span>
              </p>

              {currentRoom.name && (
                <p className="text-slate-400 mb-6">
                  <span className="font-medium text-white">Name:</span> {currentRoom.name}
                </p>
              )}

              {/* The extra button you wanted – appears only when in active room */}
              <button
                onClick={() => navigate(`/room/${currentRoom.roomId}`)}
                className="w-full py-4 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-semibold rounded-xl transition-all shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-3 text-lg"
              >
                Go to Current Room
                <ArrowRight size={20} />
              </button>
            </div>
          ) : (
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-8 hover:border-cyan-600/50 transition-all duration-300">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                Create New Room
              </h2>
              <p className="text-slate-400 mb-6">
                Start a new collaborative coding session with your team or friends
              </p>
              <Link
                to="/create-room"
                className="w-full py-4 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-medium rounded-xl transition-all shadow-md shadow-cyan-500/20 flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                Create Room
              </Link>
            </div>
          )}

          {/* Card 2: Join Room */}
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-8 hover:border-cyan-600/50 transition-all duration-300">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              Join Existing Room
            </h2>
            <p className="text-slate-400 mb-6">
              Enter a room code to join an ongoing coding session
            </p>
            <Link
              to="/join-room"
              className="w-full py-4 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-medium rounded-xl transition-all shadow-md shadow-cyan-500/20 flex items-center justify-center gap-2"
            >
              Join Room
              <ArrowRight size={18} />
            </Link>
          </div>

          {/* Card 3: My Problems */}
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-8 hover:border-cyan-600/50 transition-all duration-300">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              My Problems
            </h2>
            <p className="text-slate-400 mb-6">
              Create, manage, and reuse your coding problems and test cases
            </p>
            <Link
              to="/problem-admin"
              className="w-full py-4 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-medium rounded-xl transition-all shadow-md shadow-cyan-500/20 flex items-center justify-center gap-2"
            >
              Manage Problems
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        {/* Optional footer note */}
        <div className="mt-12 text-center text-slate-500 text-sm">
          <p>More features coming soon — stay tuned!</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;