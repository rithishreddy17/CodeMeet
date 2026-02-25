import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Loader2, Plus, Copy, Check } from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';

const CreateRoom = () => {
  const [problems, setProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [selectedProblemIds, setSelectedProblemIds] = useState([]);
  const [roomName, setRoomName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);
  const [copied, setCopied] = useState(false);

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

        const res = await axios.get('http://localhost:5000/api/problems/my', {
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
        'http://localhost:5000/api/rooms',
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

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <MainHeader />

      <div className="pt-10 px-5 md:px-10 lg:px-16 pb-12 max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Create New Room
        </h1>
        <p className="text-gray-400 mb-10">
          Select one or more problems and start a collaborative coding session
        </p>

        {createdRoom ? (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 md:p-10 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
              Room Created Successfully!
            </h2>

            <div className="space-y-6">
              <div>
                <p className="text-gray-400 mb-2">Room Code:</p>
                <p className="text-3xl md:text-4xl font-mono font-bold text-white tracking-wider">
                  {createdRoom.roomId}
                </p>
              </div>

              {createdRoom.name && (
                <p className="text-lg text-gray-300">
                  <span className="font-semibold">Name:</span>{' '}
                  {createdRoom.name}
                </p>
              )}

              <div>
                <p className="text-gray-400">
                  Share this link with others to join:
                </p>

                <div className="bg-gray-900 p-4 rounded-lg break-all text-gray-300 font-mono text-sm md:text-base">
                  {`${window.location.origin}/room/${createdRoom.roomId}`}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                  <button
                    onClick={copyRoomLink}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-all min-w-[160px]"
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>

                  <button
                    onClick={goToRoom}
                    className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-all shadow-lg shadow-purple-900/30"
                  >
                    Go to Room
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-7 md:p-10">
            {loadingProblems ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-10 h-10 text-gray-400 animate-spin mb-4" />
                <p className="text-gray-400">Loading your problems...</p>
              </div>
            ) : problems.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xl text-gray-300 mb-6">
                  You don't have any problems yet
                </p>
                <Link
                  to="/problem-admin"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-all"
                >
                  <Plus size={18} />
                  Create a Problem First
                </Link>
              </div>
            ) : (
              <form onSubmit={handleCreateRoom} className="space-y-8">
                {/* 🔥 Dynamic Selector */}

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Room Name (optional)
                  </label>
                  <input
                    type="text"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="e.g. Two Sum + Binary Search Interview"
                    className="w-full px-4 py-3.5 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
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

                  <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
                    {problems.map((p) => {
                      const selected = selectedProblemIds.includes(p._id);

                      return (
                        <div
                          key={p._id}
                          onClick={() => toggleProblemSelection(p._id)}
                          className={`group flex items-start gap-4 p-5 rounded-xl border cursor-pointer transition-all ${
                            selected
                              ? 'bg-purple-900/20 border-purple-500'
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

                            {p.tags?.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {p.tags.slice(0, 4).map((tag) => (
                                  <span
                                    key={tag}
                                    className="text-xs bg-gray-700 text-gray-300 px-2.5 py-1 rounded-md"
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
                  </div>
                </div>

                {/* Room name */}
                {/* <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Room Name (optional)
                  </label>
                  <input
                    type="text"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="e.g. Two Sum + Binary Search Interview"
                    className="w-full px-4 py-3.5 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                  />
                </div> */}

                {/* Buttons */}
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
                    className="flex-1 py-4 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-medium rounded-xl transition shadow-lg shadow-purple-900/30 disabled:shadow-none flex items-center justify-center gap-2"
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
        )}
      </div>
    </div>
  );
};

export default CreateRoom;