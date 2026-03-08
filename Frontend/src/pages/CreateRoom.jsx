import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Loader2, Plus, Copy, Check, Sparkles, ListChecks, ArrowRight, Search, Shapes } from 'lucide-react';
import AuthHeader from '../components/layout/AuthHeader';
import { API_URL } from '../config/api';

const CreateRoom = () => {
  const [problems, setProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [selectedProblemIds, setSelectedProblemIds] = useState([]);
  const [roomName, setRoomName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);
  const [copied, setCopied] = useState(false);
  const [problemQuery, setProblemQuery] = useState('');

  const navigate = useNavigate();

  // 🔥 Difficulty badge helper
  const getDifficultyStyle = (difficulty) => {
    switch (difficulty) {
      case 'Easy':
        return 'bg-green-500/20 text-green-400';
      case 'Medium':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'Hard':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  useEffect(() => {
    const fetchProblems = async () => {
      setLoadingProblems(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error('Please login first');
          navigate('/login');
          return;
        }

        const res = await axios.get(`${API_URL}/api/problems/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = res.data?.data ?? res.data ?? [];
        setProblems(Array.isArray(data) ? data : []);
      } catch (err) {
        toast.error('Failed to load your problems');
      } finally {
        setLoadingProblems(false);
      }
    };

    fetchProblems();
  }, [navigate]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (selectedProblemIds.length === 0) {
      toast.error('Please select at least one problem');
      return;
    }

    setCreating(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        problemIds: selectedProblemIds,
        name: roomName.trim() || undefined,
      };

      const res = await axios.post(
        `${API_URL}/api/rooms`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const room = res.data?.data ?? res.data;
      setCreatedRoom(room);
      toast.success('Room created successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create room');
    } finally {
      setCreating(false);
    }
  };

  const toggleProblemSelection = (problemId) => {
    setSelectedProblemIds((prev) => {
      if (prev.includes(problemId)) {
        return prev.filter((id) => id !== problemId);
      }
      return [...prev, problemId];
    });
  };

  const copyRoomLink = () => {
    if (!createdRoom) return;
    const link = `${window.location.origin}/room/${createdRoom.roomId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success('Room link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const goToRoom = () => {
    if (!createdRoom) return;
    navigate(`/room/${createdRoom.roomId}`);
  };

  const selectedProblems = problems.filter((problem) => selectedProblemIds.includes(problem._id));

  const visibleProblems = problems.filter((problem) => {
    if (!problemQuery.trim()) return true;
    const q = problemQuery.toLowerCase().trim();
    return (
      problem.title?.toLowerCase().includes(q) ||
      problem.difficulty?.toLowerCase().includes(q) ||
      problem.tags?.some((tag) => tag.toLowerCase().includes(q))
    );
  });

  const selectedEasy = selectedProblems.filter((problem) => problem.difficulty === 'Easy').length;
  const selectedMedium = selectedProblems.filter((problem) => problem.difficulty === 'Medium').length;
  const selectedHard = selectedProblems.filter((problem) => problem.difficulty === 'Hard').length;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <AuthHeader />

      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8 min-content-height fade-in">
        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 md:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-purple-300 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mb-4">
                <Sparkles size={14} />
                Host Setup
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-white">Create New Room</h1>
              <p className="text-gray-400 mt-2">
                Select one or more problems, name your session, and launch your collaborative room.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm w-full md:w-auto">
              <div className="bg-gray-900/70 border border-gray-700 rounded-xl px-4 py-3 text-center min-w-32">
                <p className="text-gray-400">My Problems</p>
                <p className="text-xl font-bold text-white mt-1">{problems.length}</p>
              </div>
              <div className="bg-gray-900/70 border border-gray-700 rounded-xl px-4 py-3 text-center min-w-32">
                <p className="text-gray-400">Selected</p>
                <p className="text-xl font-bold text-purple-300 mt-1">{selectedProblemIds.length}</p>
              </div>
            </div>
          </div>
        </div>

        {createdRoom ? (
          <div className="bg-gray-800/60 border border-purple-500/30 rounded-2xl p-8 md:p-10 shadow-2xl">
            <div className="flex flex-col lg:flex-row gap-8 lg:items-center lg:justify-between">
              <div>
                <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-green-300 bg-green-500/10 border border-green-500/20 px-3 py-1 rounded-full mb-4">
                  <Check size={14} />
                  Room Created
                </p>
                <h2 className="text-2xl md:text-3xl font-bold text-white">Your session is ready</h2>
                <p className="text-gray-400 mt-2">Share the code or link with your participants to start collaborating.</p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gray-900/70 border border-gray-700 rounded-xl p-4">
                    <p className="text-gray-400 text-sm">Room Code</p>
                    <p className="text-3xl font-mono font-bold text-white tracking-widest mt-1">{createdRoom.roomId}</p>
                  </div>
                  <div className="bg-gray-900/70 border border-gray-700 rounded-xl p-4">
                    <p className="text-gray-400 text-sm">Session Name</p>
                    <p className="text-lg font-semibold text-white mt-2 line-clamp-2">{createdRoom.name || 'Untitled Session'}</p>
                  </div>
                </div>
              </div>

              <div className="w-full lg:max-w-md space-y-4">
                <p className="text-sm text-gray-400">Invite Link</p>
                <div className="bg-gray-900 p-4 rounded-xl break-all text-gray-300 font-mono text-sm border border-gray-700">
                  {`${window.location.origin}/room/${createdRoom.roomId}`}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={copyRoomLink}
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-all"
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>

                  <button
                    onClick={goToRoom}
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-purple-900/30"
                  >
                    Go to Room
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 bg-gray-800 border border-gray-700 rounded-2xl p-7 md:p-8 shadow-lg">
            {loadingProblems ? (
              <div className="space-y-4 min-h-100">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="bg-gray-900/50 border border-gray-700 rounded-lg p-4 animate-pulse">
                    <div className="h-5 bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : problems.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xl text-gray-300 mb-6">
                  You don't have any problems yet
                </p>
                <Link
                  to="/problem-admin"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium rounded-xl transition-all"
                >
                  <Plus size={18} />
                  Create a Problem First
                </Link>
              </div>
            ) : (
              <form onSubmit={handleCreateRoom} className="space-y-8">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Room Name (optional)
                  </label>
                  <input
                    type="text"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="e.g. Two Sum + Binary Search Interview"
                    className="w-full px-4 py-3.5 bg-gray-900/70 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/40"
                  />
                </div>

                <div className="bg-gray-900/60 border border-gray-700 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <ListChecks size={18} className="text-purple-300" />
                        Select Questions
                      </h3>
                      <p className="text-sm text-gray-400">
                        Choose problems for this session (
                        {selectedProblemIds.length} selected)
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProblemIds([])}
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-sm rounded-lg transition"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="relative mb-5">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={17} />
                    <input
                      type="text"
                      value={problemQuery}
                      onChange={(e) => setProblemQuery(e.target.value)}
                      placeholder="Search by title, tag, or difficulty..."
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/80 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/40"
                    />
                  </div>

                  <div className="space-y-4 max-h-105 overflow-y-auto pr-1">
                    {visibleProblems.map((p) => {
                      const selected = selectedProblemIds.includes(p._id);

                      return (
                        <div
                          key={p._id}
                          onClick={() => toggleProblemSelection(p._id)}
                          className={`group flex items-start gap-4 p-5 rounded-xl border cursor-pointer transition-all ${
                            selected
                              ? 'bg-purple-900/20 border-purple-500 shadow-lg shadow-purple-900/20'
                              : 'bg-gray-800 border-gray-700 hover:border-gray-500'
                          }`}
                        >
                          <div className="pt-1">
                            <div
                              className={`w-5 h-5 rounded border flex items-center justify-center transition ${
                                selected
                                  ? 'bg-purple-600 border-purple-600'
                                  : 'border-gray-500'
                              }`}
                            >
                              {selected && <Check size={14} />}
                            </div>
                          </div>

                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-3">
                              <h4 className="text-white font-medium">
                                {p.title}
                              </h4>

                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-medium ${getDifficultyStyle(
                                  p.difficulty
                                )}`}
                              >
                                {p.difficulty}
                              </span>
                            </div>

                            {p.description && (
                              <p className="text-sm text-gray-400 mt-2 line-clamp-2">
                                {p.description}
                              </p>
                            )}

                            {p.tags?.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {p.tags.slice(0, 4).map((tag) => (
                                  <span
                                    key={tag}
                                    className="text-xs bg-gray-700/80 text-gray-300 px-2.5 py-1 rounded-md"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {visibleProblems.length === 0 && (
                      <div className="text-center py-8 text-gray-400 bg-gray-800/50 border border-gray-700 rounded-xl">
                        No problems match your search
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="flex-1 py-4 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-xl transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={creating || selectedProblemIds.length === 0}
                    className="flex-1 py-4 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:from-gray-700 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-medium rounded-xl transition shadow-lg shadow-purple-900/30 disabled:shadow-none flex items-center justify-center gap-2"
                  >
                    {creating ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Creating Room...
                      </>
                    ) : (
                      'Create Room'
                    )}
                  </button>
                </div>
              </form>
            )}

            </div>

            <div className="lg:col-span-2 bg-gray-800/50 border border-gray-700 rounded-2xl p-6 shadow-lg h-fit">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Shapes size={18} className="text-purple-300" />
                Session Blueprint
              </h3>

              <div className="grid grid-cols-3 gap-2 mb-5">
                <div className="bg-green-900/20 border border-green-700/40 rounded-lg p-2 text-center">
                  <p className="text-xs text-green-300">Easy</p>
                  <p className="text-lg font-bold text-white">{selectedEasy}</p>
                </div>
                <div className="bg-yellow-900/20 border border-yellow-700/40 rounded-lg p-2 text-center">
                  <p className="text-xs text-yellow-300">Medium</p>
                  <p className="text-lg font-bold text-white">{selectedMedium}</p>
                </div>
                <div className="bg-red-900/20 border border-red-700/40 rounded-lg p-2 text-center">
                  <p className="text-xs text-red-300">Hard</p>
                  <p className="text-lg font-bold text-white">{selectedHard}</p>
                </div>
              </div>

              <div className="mb-5">
                <p className="text-sm text-gray-300 mb-2">Selected Problems</p>
                <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                  {selectedProblems.length > 0 ? (
                    selectedProblems.map((problem) => (
                      <div key={problem._id} className="bg-gray-900/70 border border-gray-700 rounded-lg p-3">
                        <p className="text-sm text-white font-medium line-clamp-1">{problem.title}</p>
                        <p className="text-xs text-gray-400 mt-1">{problem.difficulty}</p>
                      </div>
                    ))
                  ) : (
                    <div className="bg-gray-900/70 border border-gray-700 rounded-lg p-3 text-sm text-gray-400">
                      No questions selected yet.
                    </div>
                  )}
                </div>
              </div>

              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex gap-2">
                  <span className="text-purple-300">01</span>
                  <span>Pick at least one problem for the room.</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-purple-300">02</span>
                  <span>Use a clear room name to organize sessions later.</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-purple-300">03</span>
                  <span>Share room code or invite link with participants.</span>
                </li>
              </ul>

              <div className="mt-6 rounded-xl p-4 bg-indigo-500/10 border border-indigo-500/30 text-sm text-indigo-100">
                Tip: Add 2-3 problems with mixed difficulties for smoother interview flow.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateRoom;