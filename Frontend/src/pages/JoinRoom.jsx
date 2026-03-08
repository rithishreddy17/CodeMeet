import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Search, Loader2, ArrowRight, Sparkles } from 'lucide-react';
import AuthHeader from '../components/layout/AuthHeader';
import { API_URL } from '../config/api';

const JoinRoom = () => {
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    const code = roomCode.trim().toLowerCase();
    if (!code) {
      toast.error('Please enter a room code');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      // If no token → force login first
      if (!token) {
        toast.info('Please login to join');
        navigate('/login', { state: { redirectTo: `/room/${roomCode.trim()}` } });
        return;
      }

        // attempt to join directly; the server will respond 404 if the room
      // doesn't exist and 403 for other join failures.
      const res = await axios.post(
        `${API_URL}/api/rooms/${code}/join`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        navigate(`/room/${code}`);
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        toast.error('No room exists with that code');
      } else if (status === 403) {
        toast.error(err.response?.data?.message || 'Cannot join room');
      } else if (status === 401) {
        toast.error('Please login to join');
      } else {
        toast.error(err.response?.data?.message || 'Invalid room code or cannot join');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <AuthHeader />

      <div className="max-w-5xl mx-auto px-6 md:px-8 pt-12 pb-14 space-y-8 min-content-height fade-in">
        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 md:p-8 shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-purple-300 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mb-4">
                <Sparkles size={14} />
                Live Collaboration
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-white">Join a Room</h1>
              <p className="text-gray-300 mt-3 max-w-2xl">
                Enter your invite code to hop into an active session and start coding in sync with your team.
              </p>
            </div>

            <div className="hidden md:flex w-24 h-24 rounded-2xl bg-linear-to-br from-purple-600/40 to-indigo-700/30 border border-purple-400/30 items-center justify-center shadow-lg shadow-purple-900/30">
              <Search className="text-purple-200" size={34} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 bg-gray-800/50 border border-gray-700 rounded-2xl p-6 md:p-7 shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-2">Room Access</h2>
            <p className="text-sm text-gray-400 mb-6">Room codes are case-insensitive and usually 6 to 8 characters.</p>

            <form onSubmit={handleJoin} className="space-y-5">
              <div className="relative">
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="Enter room code (e.g. ABC123)"
                  className="w-full px-5 py-4 bg-gray-900/70 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/40 text-lg text-center uppercase tracking-[0.18em]"
                  maxLength={8}
                  required
                />
                <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
              </div>

              <button
                type="submit"
                disabled={loading || !roomCode.trim()}
                className="w-full py-4 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all shadow-lg shadow-purple-900/40 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin text-purple-100" size={20} />
                    Joining room...
                  </>
                ) : (
                  <>
                    Join Room
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-gray-800/50 border border-gray-700 rounded-2xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Quick Checklist</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex gap-2">
                <span className="text-purple-300">01</span>
                <span>Ask your host for the latest room code.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-purple-300">02</span>
                <span>Sign in first to keep your session synced.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-purple-300">03</span>
                <span>Use uppercase letters if sharing codes verbally.</span>
              </li>
            </ul>

            <div className="mt-6 p-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-sm text-indigo-100">
              Need help? Ask the host to resend the invite from the active room.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinRoom;