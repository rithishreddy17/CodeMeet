import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Loader2, Users, Video, Mic, MicOff, VideoOff, X, LogOut } from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';

// IMPORTANT: You need to get current user from your auth context
// For this example I'm using a placeholder — replace with your real auth logic
const getCurrentUserId = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return user?.id || user?._id;
};

const Room = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentProblem, setCurrentProblem] = useState(null);
  const [activeTab, setActiveTab] = useState('editor');

  // Video/Audio placeholder states
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);

  // Get current user ID from localStorage / auth context
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error('Please login to join room');
          navigate('/login');
          return;
        }

        const res = await axios.get(`http://localhost:5000/api/rooms/${roomId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        setRoom(res.data.data);

        // Set initial active problem
        if (res.data.data.problems?.length > 0) {
          const activeIdx = res.data.data.activeProblemIndex || 0;
          setCurrentProblem(res.data.data.problems[activeIdx]?.problem);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Room not found or access denied');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchRoom();
  }, [roomId, navigate]);

  const isHost = room?.host?._id === currentUserId;

  const toggleVideo = () => setIsVideoOn(prev => !prev);
  const toggleMic = () => setIsMicOn(prev => !prev);

  const handleLeaveOrEnd = async () => {
    if (isHost) {
      // Host is ending the meeting
      const confirmed = window.confirm(
        'Ending the meeting will close it for everyone. This action cannot be undone. Continue?'
      );

      if (!confirmed) return;

      try {
        const token = localStorage.getItem('token');
        await axios.patch(
          `http://localhost:5000/api/rooms/${roomId}/end`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );

        toast.success('Meeting ended for everyone');
        navigate('/dashboard');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to end meeting');
      }
    } else {
      // Normal participant just leaves
      const confirmed = window.confirm('Do you want to leave this room?');

      if (confirmed) {
        // Optional: call leave endpoint if you have one
        navigate('/dashboard');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!room) return null;

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col">
      <MainHeader />

      {/* Main room content */}
      <div className="flex-1 flex flex-col md:flex-row pt-20">
        {/* Left: Problem description */}
        <div className="w-full md:w-1/4 lg:w-1/5 bg-slate-900 border-r border-slate-800 p-6 overflow-y-auto">
          <h2 className="text-xl md:text-2xl font-bold text-cyan-400 mb-6">
            Current Problem
          </h2>

          {currentProblem ? (
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">
                {currentProblem.title}
              </h3>

              <div className="flex gap-2 mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  currentProblem.difficulty === 'Easy' ? 'bg-green-700/40 text-green-300' :
                  currentProblem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300' :
                  'bg-red-700/40 text-red-300'
                }`}>
                  {currentProblem.difficulty}
                </span>

                {currentProblem.tags?.map(tag => (
                  <span key={tag} className="text-xs bg-cyan-900/40 text-cyan-300 px-2.5 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="text-slate-300 whitespace-pre-wrap">
                {currentProblem.description}
              </div>

              {currentProblem.constraints && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-slate-400 mb-2">Constraints</h4>
                  <pre className="bg-slate-950 p-4 rounded-lg text-slate-300 text-sm overflow-x-auto">
                    {currentProblem.constraints}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <p className="text-slate-400">No problem assigned yet</p>
          )}

          {/* List of all problems in room */}
          {room.problems?.length > 0 && (
            <div className="mt-10">
              <h3 className="text-lg font-semibold text-white mb-4">
                All Problems in Room
              </h3>
              <div className="space-y-3">
                {room.problems.map((p, idx) => (
                  <div
                    key={p.problem._id}
                    className={`p-4 rounded-lg border ${
                      idx === room.activeProblemIndex
                        ? 'bg-cyan-900/30 border-cyan-500'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-medium">{p.problem.title}</p>
                        <p className="text-xs text-slate-400">{p.problem.difficulty}</p>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-slate-700">
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Center: Editor placeholder */}
        <div className="flex-1 bg-slate-950 flex flex-col">
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-2xl text-slate-500 mb-4">
                Collaborative Editor (Monaco + Yjs) will be here
              </p>
              <p className="text-slate-600">
                Real-time code editing with multiple cursors
              </p>
            </div>
          </div>

          {/* Bottom toolbar placeholder */}
          <div className="h-16 bg-slate-900 border-t border-slate-800 flex items-center justify-between px-6">
            <div className="flex items-center gap-4">
              <button className="text-cyan-400 hover:text-cyan-300">
                Run Code
              </button>
              <button className="text-cyan-400 hover:text-cyan-300">
                Submit
              </button>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={toggleVideo} className="text-white">
                {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
              </button>
              <button onClick={toggleMic} className="text-white">
                {isMicOn ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Participants / Video sidebar */}
        <div className="w-full md:w-80 lg:w-96 bg-slate-900 border-l border-slate-800 p-6 flex flex-col">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
            <Users size={22} className="text-cyan-400" />
            Participants ({room.participants?.length || 1})
          </h3>

          <div className="space-y-4 flex-1 overflow-y-auto">
            {room.participants?.map((p) => (
              <div key={p._id} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cyan-600 flex items-center justify-center text-white font-bold">
                  {p.username?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                  <p className="text-white font-medium">{p.username || 'User'}</p>
                  {p._id === room.host?._id && (
                    <p className="text-xs text-cyan-400">Host</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Leave / End Meeting Button */}
          <button
            onClick={handleLeaveOrEnd}
            className={`mt-8 w-full py-3 rounded-lg transition-all flex items-center justify-center gap-2 font-medium ${
              isHost
                ? 'bg-red-600/90 hover:bg-red-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-white'
            }`}
          >
            {isHost ? (
              <>
                <X size={18} />
                End Meeting
              </>
            ) : (
              <>
                <LogOut size={18} />
                Leave Room
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Room;