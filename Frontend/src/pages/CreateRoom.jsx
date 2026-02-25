import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Loader2, Plus, Copy, Check, X } from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';

const CreateRoom = () => {
  const [problems, setProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [selectedProblemIds, setSelectedProblemIds] = useState([]); // now array
  const [roomName, setRoomName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);
  const [copied, setCopied] = useState(false);

  const navigate = useNavigate();

  // Fetch user's problems
  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error('Please login first');
          navigate('/login');
          return;
        }

        const res = await axios.get('http://localhost:5000/api/problems/my', {
          headers: { Authorization: `Bearer ${token}` }
        });

        setProblems(res.data.data || []);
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
        problemIds: selectedProblemIds,  // now array
        name: roomName.trim() || undefined
      };

      const res = await axios.post('http://localhost:5000/api/rooms', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const room = res.data.data;
      setCreatedRoom(room);
      toast.success('Room created successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create room');
    } finally {
      setCreating(false);
    }
  };

  const toggleProblemSelection = (problemId) => {
    setSelectedProblemIds(prev => {
      if (prev.includes(problemId)) {
        return prev.filter(id => id !== problemId);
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
    if (createdRoom) {
      navigate(`/room/${createdRoom.roomId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f1a]">
      <MainHeader />

      <div className="pt-20 px-5 md:px-10 lg:px-16 pb-12 max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-cyan-400 mb-2">
          Create New Room
        </h1>
        <p className="text-slate-400 mb-10">
          Select one or more problems and start a collaborative coding session
        </p>

        {createdRoom ? (
          <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-8 md:p-10 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
              Room Created Successfully!
            </h2>

            <div className="space-y-6">
              <div>
                <p className="text-slate-300 mb-2">Room Code:</p>
                <p className="text-3xl md:text-4xl font-mono font-bold text-cyan-400 tracking-wider">
                  {createdRoom.roomId}
                </p>
              </div>

              {createdRoom.name && (
                <p className="text-lg text-slate-300">
                  <span className="font-semibold">Name:</span> {createdRoom.name}
                </p>
              )}

              {createdRoom.problems?.length > 0 && (
                <div>
                  <p className="text-slate-300 mb-2">Selected Problems:</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {createdRoom.problems.map((p, idx) => (
                      <span
                        key={p.problem._id}
                        className="px-3 py-1 bg-slate-700 rounded-full text-sm text-cyan-300"
                      >
                        {p.problem.title} ({p.problem.difficulty})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-slate-400">
                Share this link with others to join:
              </p>

              <div className="bg-slate-900 p-4 rounded-lg break-all text-cyan-300 font-mono text-sm md:text-base">
                {`${window.location.origin}/room/${createdRoom.roomId}`}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                <button
                  onClick={copyRoomLink}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-all min-w-[160px]"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>

                <button
                  onClick={goToRoom}
                  className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-medium rounded-lg transition-all shadow-lg shadow-cyan-500/20"
                >
                  Go to Room
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-7 md:p-10">
            {loadingProblems ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-10 h-10 text-cyan-400 animate-spin mb-4" />
                <p className="text-slate-400">Loading your problems...</p>
              </div>
            ) : problems.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xl text-slate-300 mb-6">
                  You don't have any problems yet
                </p>
                <Link
                  to="/problem-admin"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-medium rounded-lg transition-all"
                >
                  <Plus size={18} />
                  Create a Problem First
                </Link>
              </div>
            ) : (
              <form onSubmit={handleCreateRoom} className="space-y-7">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Select Problems (can select multiple)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-80 overflow-y-auto p-2 border border-slate-600 rounded-lg bg-slate-900/50">
                    {problems.map((p) => (
                      <div
                        key={p._id}
                        onClick={() => toggleProblemSelection(p._id)}
                        className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          selectedProblemIds.includes(p._id)
                            ? 'bg-cyan-900/30 border-cyan-500'
                            : 'bg-slate-800 border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-white">{p.title}</p>
                            <p className="text-sm text-slate-400">{p.difficulty}</p>
                            {p.tags?.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {p.tags.slice(0, 3).map(tag => (
                                  <span key={tag} className="text-xs bg-slate-700 px-2 py-0.5 rounded-full">
                                    {tag}
                                  </span>
                                ))}
                                {p.tags.length > 3 && (
                                  <span className="text-xs text-slate-500">+{p.tags.length - 3}</span>
                                )}
                              </div>
                            )}
                          </div>
                          {selectedProblemIds.includes(p._id) && (
                            <div className="text-cyan-400">
                              <Check size={20} />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Click to select/deselect problems • Order matters (first selected = starting problem)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Room Name (optional)
                  </label>
                  <input
                    type="text"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="e.g. Two Sum + Binary Search Interview"
                    className="w-full px-4 py-3.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    Leave empty to use auto-generated name
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={creating || selectedProblemIds.length === 0}
                  className="w-full py-4 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-all shadow-lg shadow-cyan-500/20 disabled:shadow-none flex items-center justify-center gap-2"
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
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateRoom;