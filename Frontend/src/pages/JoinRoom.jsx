import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Search, Loader2 } from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';

const JoinRoom = () => {
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!roomCode.trim()) {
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

      // Call join endpoint
      const res = await axios.post(
        `http://localhost:5000/api/rooms/${roomCode.trim()}/join`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        navigate(`/room/${roomCode.trim()}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid room code or cannot join');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f1a]">
      <MainHeader />

      <div className="pt-24 px-6 md:px-12 max-w-lg mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-cyan-400 text-center mb-3">
          Join a Room
        </h1>
        <p className="text-slate-400 text-center mb-10">
          Enter the room code shared by the host
        </p>

        <form onSubmit={handleJoin} className="space-y-6">
          <div className="relative">
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter room code (e.g. ABC123)"
              className="w-full px-5 py-4 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 text-lg text-center uppercase tracking-wider"
              maxLength={8}
              required
            />
            <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
          </div>

          <button
            type="submit"
            disabled={loading || !roomCode.trim()}
            className="w-full py-4 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Joining...
              </>
            ) : (
              'Join Room'
            )}
          </button>
        </form>

        <p className="text-center text-slate-500 mt-8 text-sm">
          Need help? Ask the host for the room code
        </p>
      </div>
    </div>
  );
};

export default JoinRoom;