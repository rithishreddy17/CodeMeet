import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Loader2, Users, Video, Mic, MicOff, VideoOff, X, LogOut, ArrowLeft, ArrowRight } from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';
import ReactMarkdown from 'react-markdown';

// Helper to get current user ID from localStorage (replace with your actual auth context if available)
const getCurrentUserId = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return user?.id || user?._id || user?._id?.toString();
};

const Room = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentProblem, setCurrentProblem] = useState(null);
  const [activeTab, setActiveTab] = useState('editor');

  // Video / Mic placeholder states
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);

  // Participants panel (mobile slide-in)
  const [showParticipantsPanel, setShowParticipantsPanel] = useState(false);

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

        if (res.data.data.problems?.length > 0) {
          const activeIdx = res.data.data.activeProblemIndex || 0;
          const active = res.data.data.problems[activeIdx]?.problem;
          setCurrentProblem(active);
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

  const isHost = room?.host?._id?.toString() === currentUserId?.toString();

  const toggleVideo = () => setIsVideoOn(prev => !prev);
  const toggleMic = () => setIsMicOn(prev => !prev);

  const switchProblem = async (newIndex) => {
    if (newIndex < 0 || newIndex >= room?.problems?.length) return;

    try {
      const token = localStorage.getItem('token');
      const res = await axios.patch(
        `http://localhost:5000/api/rooms/${roomId}/active-problem`,
        { index: newIndex },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setRoom(prev => ({
          ...prev,
          activeProblemIndex: newIndex
        }));
        setCurrentProblem(room.problems[newIndex]?.problem);
        toast.success('Switched to next problem');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to switch problem');
    }
  };

  const handleLeaveOrEnd = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('No authentication token found');
      navigate('/login');
      return;
    }

    if (isHost) {
      // Host ending meeting
      if (!window.confirm('Ending the meeting will close it for everyone. Continue?')) return;

      try {
        const res = await axios.patch(
          `http://localhost:5000/api/rooms/${roomId}/end`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success) {
          // Clear local active room
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          user.activeRoom = null;
          localStorage.setItem('user', JSON.stringify(user));

          toast.success('Meeting has been ended for everyone');
          navigate('/dashboard');
        } else {
          toast.error(res.data.message || 'Failed to end meeting');
        }
      } catch (err) {
        console.error('End meeting error:', err);
        toast.error(err.response?.data?.message || 'Failed to end meeting');
      }
    } else {
      // Normal user leaving
      if (!window.confirm('Do you want to leave this room?')) return;

      try {
        const res = await axios.patch(
          `http://localhost:5000/api/rooms/${roomId}/leave`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success) {
          // Clear local active room
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          user.activeRoom = null;
          localStorage.setItem('user', JSON.stringify(user));

          toast.success('You left the room');
          navigate('/dashboard');
        } else {
          toast.error(res.data.message || 'Failed to leave room');
        }
      } catch (err) {
        console.error('Leave room error:', err);
        // Fallback: clear local state anyway
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        user.activeRoom = null;
        localStorage.setItem('user', JSON.stringify(user));

        toast.warning('Left the room (server sync may have failed)');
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

  const firstExample = currentProblem?.examples?.[0];
  const totalProblems = room.problems?.length || 0;
  const currentQuestionNumber = (room.activeProblemIndex || 0) + 1;

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col">
      <MainHeader />

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Left: Current Problem Details – narrow */}
        <div className="w-full md:w-72 lg:w-80 bg-slate-900 border-r border-slate-800 p-5 overflow-y-auto">
          <h2 className="text-xl font-bold text-cyan-400 mb-5">
            Current Problem
          </h2>

          {currentProblem ? (
            <div className="space-y-5 text-sm">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {currentProblem.title}
                </h3>

                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    currentProblem.difficulty === 'Easy' ? 'bg-green-700/40 text-green-300' :
                    currentProblem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300' :
                    'bg-red-700/40 text-red-300'
                  }`}>
                    {currentProblem.difficulty}
                  </span>

                  {currentProblem.tags?.map(tag => (
                    <span key={tag} className="text-xs bg-cyan-900/40 text-cyan-300 px-2 py-0.5 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="text-slate-300 prose prose-invert prose-sm max-w-none leading-relaxed">
                  <ReactMarkdown>{currentProblem.description}</ReactMarkdown>
                </div>

                {currentProblem.constraints && (
                  <div className="mt-6">
                    <h4 className="text-sm font-medium text-slate-400 mb-2">Constraints</h4>
                    <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto border border-slate-700">
                      {currentProblem.constraints}
                    </pre>
                  </div>
                )}
              </div>

              {firstExample && (
                <div className="mt-7">
                  <h4 className="text-base font-semibold text-cyan-300 mb-3">
                    Example 1
                  </h4>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Input</label>
                      <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">
                        {firstExample.input}
                      </pre>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Output</label>
                      <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">
                        {firstExample.output}
                      </pre>
                    </div>

                    {firstExample.explanation && (
                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">Explanation</label>
                        <div className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs border border-slate-700">
                          {firstExample.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-slate-400 text-sm">No problem assigned yet</p>
          )}
        </div>

        {/* Center: Editor placeholder */}
        <div className="flex-1 bg-slate-950 flex flex-col">
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center">
              <p className="text-xl md:text-2xl text-slate-500">
                Collaborative Editor (Monaco + Yjs) will be here
              </p>
              <p className="text-slate-600 mt-3">
                Real-time code editing with multiple cursors
              </p>
            </div>
          </div>

          <div className="h-16 bg-slate-900 border-t border-slate-800 flex items-center justify-between px-6">
            <div className="flex gap-6">
              <button className="text-cyan-400 hover:text-cyan-300 font-medium">Run Code</button>
              <button className="text-cyan-400 hover:text-cyan-300 font-medium">Submit</button>
            </div>
            <div className="flex gap-4">
              <button onClick={toggleVideo}>
                {isVideoOn ? <Video size={20} className="text-white" /> : <VideoOff size={20} className="text-slate-500" />}
              </button>
              <button onClick={toggleMic}>
                {isMicOn ? <Mic size={20} className="text-white" /> : <MicOff size={20} className="text-slate-500" />}
              </button>
            </div>
          </div>
        </div>

        {/* Right Sidebar – All Problems + Navigation + Participants */}
        <div className="w-full md:w-96 lg:w-96 bg-slate-900 border-l border-slate-800 p-6 flex flex-col">
          {/* Problem Navigation + List */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4">
              Problems in Session
            </h3>

            {totalProblems > 0 && (
              <p className="text-sm text-cyan-300 mb-4 text-center font-medium">
                Question {currentQuestionNumber} / {totalProblems}
              </p>
            )}

            {isHost && totalProblems > 1 && (
              <div className="flex gap-3 mb-5">
                <button
                  onClick={() => switchProblem(room.activeProblemIndex - 1)}
                  disabled={room.activeProblemIndex === 0}
                  className="flex-1 py-2.5 px-4 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  <ArrowLeft size={16} />
                  Prev
                </button>

                <button
                  onClick={() => switchProblem(room.activeProblemIndex + 1)}
                  disabled={room.activeProblemIndex === totalProblems - 1}
                  className="flex-1 py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  Next
                  <ArrowRight size={16} />
                </button>
              </div>
            )}

            {totalProblems > 0 && (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {room.problems.map((p, idx) => (
                  <div
                    key={p.problem._id}
                    className={`p-4 rounded-lg border text-sm ${
                      idx === room.activeProblemIndex
                        ? 'bg-cyan-900/30 border-cyan-500'
                        : 'bg-slate-800/50 border-slate-700'
                    }`}
                  >
                    <p className="font-medium text-white truncate">
                      {p.problem.title}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-slate-400">
                        {p.problem.difficulty}
                      </span>
                      <span className="text-xs text-cyan-300">
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Participants Section */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white flex items-center gap-3">
                <Users size={22} className="text-cyan-400" />
                Participants ({room.participants?.length || 1})
              </h3>

              <button
                onClick={() => setShowParticipantsPanel(!showParticipantsPanel)}
                className="text-2xl hover:scale-110 transition-transform p-2 rounded-full hover:bg-slate-800"
                title="Show/Hide Participants"
              >
                👥
              </button>
            </div>

            <div className={`space-y-4 overflow-y-auto transition-all duration-300 ${
              showParticipantsPanel ? 'block' : 'hidden md:block'
            }`}>
              {room.participants?.map((p) => (
                <div key={p._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/50">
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

            {showParticipantsPanel && (
              <div className="fixed inset-0 bg-black/70 z-50 md:hidden flex justify-end">
                <div className="w-80 bg-slate-900 h-full p-6 overflow-y-auto animate-slide-in-right">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold text-white flex items-center gap-3">
                      <Users size={22} className="text-cyan-400" />
                      Participants
                    </h3>
                    <button
                      onClick={() => setShowParticipantsPanel(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {room.participants?.map((p) => (
                      <div key={p._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/50">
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
                </div>
              </div>
            )}
          </div>

          {/* Leave / End Button */}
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