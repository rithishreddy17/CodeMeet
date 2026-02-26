import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Loader2,
  Users,
  Video,
  Mic,
  MicOff,
  VideoOff,
  X,
  LogOut,
  ArrowLeft,
  ArrowRight,
  Send,
  CheckCircle,
} from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';
import ReactMarkdown from 'react-markdown';

import Editor from '@monaco-editor/react';
import * as Y from 'yjs';
import { MonacoBinding } from 'y-monaco';
import { WebsocketProvider } from 'y-websocket';

// Language options
const LANGUAGE_OPTIONS = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'php', label: 'PHP' },
];

// Helper to get current user ID
const getCurrentUserId = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return user?._id ?? user?.id ?? null;
  } catch {
    return null;
  }
};

const Room = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentProblem, setCurrentProblem] = useState(null);

  const [executionOutput, setExecutionOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);

  const [messages, setMessages] = useState([
    { id: 1, from: 'System', text: 'Welcome to CodeTogether! Real-time collab active', time: 'Just now' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const [selectedLanguage, setSelectedLanguage] = useState('javascript');

  // Track locally accepted problems
  const [acceptedProblems, setAcceptedProblems] = useState(new Set());

  const currentUserId = getCurrentUserId();

  // Monaco + Yjs refs
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const yDocRef = useRef(null);
  const providerRef = useRef(null);
  const bindingRef = useRef(null);

  const [editorReady, setEditorReady] = useState(false);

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
          headers: { Authorization: `Bearer ${token}` },
        });

        setRoom(res.data.data);

        if (res.data.data.problems?.length > 0) {
          const activeIdx = res.data.data.activeProblemIndex ?? 0;
          setCurrentProblem(res.data.data.problems[activeIdx]?.problem);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Room not found');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchRoom();
  }, [roomId, navigate]);

  const isHost = room?.host?._id?.toString() === currentUserId?.toString();

  // ─── Monaco + Yjs Setup ────────────────────────────────────────────────
  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Prevent double binding
    if (bindingRef.current) return;

    try {
      const ydoc = new Y.Doc();
      yDocRef.current = ydoc;

      const provider = new WebsocketProvider(
        'wss://y-websocket.fly.dev',
        `codetogether-room-${roomId}`,
        ydoc
      );
      providerRef.current = provider;

      const ytext = ydoc.getText('monaco');

      const model = editor.getModel();

      if (!model) {
        toast.error('Editor model not ready');
        return;
      }

      const binding = new MonacoBinding(
        ytext,
        model,
        new Set([editor]),
        provider.awareness
      );

      bindingRef.current = binding;

      monaco.editor.setModelLanguage(model, selectedLanguage);

      if (ytext.length === 0) {
        ytext.insert(
          0,
          '// Welcome to collaborative coding!\n// Select language above\n\n'
        );
      }

      setEditorReady(true);
      console.log('✅ Editor ready and bound');
    } catch (err) {
      console.error('Yjs setup failed:', err);
      toast.error('Failed to load collaborative editor');
    }
  };

  useEffect(() => {
    if (editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel();
      if (model) {
        monacoRef.current.editor.setModelLanguage(model, selectedLanguage);
      }
    }
  }, [selectedLanguage]);

  useEffect(() => {
    return () => {
      if (bindingRef.current) bindingRef.current.destroy();
      if (providerRef.current) {
        providerRef.current.disconnect();
        providerRef.current.destroy();
      }
      if (yDocRef.current) yDocRef.current.destroy();
    };
  }, [roomId]);

  // ─── Run Code ──────────────────────────────────────────────────────────
  const runCode = async () => {
    if (!editorRef.current || !editorReady) return toast.error('Editor not ready');

    const code = editorRef.current.getValue().trim();
    if (!code) return toast.error('Please write some code');

    setIsRunning(true);
    setExecutionOutput('Running...');

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/code/execute',
        {
          code,
          language: selectedLanguage,
          input: currentProblem?.examples?.[0]?.input || '',
          problemId: currentProblem?._id,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setExecutionOutput(res.data.output?.trim() || '(no output)');
        toast.success('Executed successfully');
      } else {
        setExecutionOutput(res.data.error || 'Execution failed');
        toast.error('Execution error');
      }
    } catch (err) {
      setExecutionOutput('Network or server error');
      toast.error('Failed to run code');
      console.error(err);
    } finally {
      setIsRunning(false);
    }
  };

  // ─── Submit Code ───────────────────────────────────────────────────────
  const submitCode = async () => {
    if (!editorRef.current || !editorReady) return toast.error('Editor not ready');

    const code = editorRef.current.getValue().trim();
    if (!code) return toast.error('Please write some code');

    setIsSubmitting(true);
    setExecutionOutput('Submitting... Checking all test cases...');

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/code/submit',
        {
          code,
          language: selectedLanguage,
          problemId: currentProblem?._id,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success && res.data.verdict === 'Accepted') {
        toast.success('Accepted! 🎉', { duration: 5000 });
        setExecutionOutput('Accepted ✓\nAll test cases passed');
        setAcceptedProblems((prev) => new Set([...prev, currentProblem._id]));
      } else {
        toast.error(res.data.message || 'Wrong Answer');
        setExecutionOutput(res.data.message || 'Wrong Answer\nSome test cases failed');
      }
    } catch (err) {
      toast.error('Submission failed');
      setExecutionOutput('Submission error – check console');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleVideo = () => setIsVideoOn((prev) => !prev);
  const toggleMic = () => setIsMicOn((prev) => !prev);

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const newMsg = {
      id: Date.now(),
      from: 'You',
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, newMsg]);
    setChatInput('');
  };

  const handleLeaveOrEnd = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('No authentication token found');
      navigate('/login');
      return;
    }

    if (isHost) {
      if (!window.confirm('Ending the meeting will close it for everyone. Continue?')) return;

      try {
        const res = await axios.patch(
          `http://localhost:5000/api/rooms/${roomId}/end`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success) {
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          user.activeRoom = null;
          localStorage.setItem('user', JSON.stringify(user));
          navigate('/dashboard');
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to end meeting');
      }
    } else {
      if (!window.confirm('Do you want to leave this room?')) return;

      try {
        const res = await axios.patch(
          `http://localhost:5000/api/rooms/${roomId}/leave`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success) {
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          user.activeRoom = null;
          localStorage.setItem('user', JSON.stringify(user));
          toast.success('You left the room');
          navigate('/dashboard');
        }
      } catch (err) {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        user.activeRoom = null;
        localStorage.setItem('user', JSON.stringify(user));
        toast.warning('Left the room (server sync may have failed)');
        navigate('/dashboard');
      }
    }
  };

  const switchProblem = async (newIndex) => {
    if (!room?.problems || newIndex < 0 || newIndex >= room.problems.length) {
      toast.error('Invalid problem index');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await axios.patch(
        `http://localhost:5000/api/rooms/${roomId}/active-problem`,
        { index: newIndex },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setRoom((prev) => ({
          ...prev,
          activeProblemIndex: newIndex,
        }));
        setCurrentProblem(room.problems[newIndex]?.problem);
        toast.success(`Switched to problem ${newIndex + 1}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to switch problem');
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
  const currentIndex = room.activeProblemIndex ?? 0;
  const currentQuestionNumber = currentIndex + 1;

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col">
      <MainHeader />

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* LEFT: Problem Details + Selection */}
        <div className="w-full md:w-72 lg:w-80 bg-slate-900 border-r border-slate-800 flex flex-col">
          <div className="flex-1 p-5 overflow-y-auto">
            <h2 className="text-xl font-bold text-cyan-400 mb-5">Current Problem</h2>

            {currentProblem ? (
              <div className="space-y-5 text-sm">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold text-white mb-2">{currentProblem.title}</h3>
                  {acceptedProblems.has(currentProblem._id) && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-700/70 text-green-100 text-xs font-medium rounded-full">
                      <CheckCircle size={14} /> Accepted
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      currentProblem.difficulty === 'Easy'
                        ? 'bg-green-700/40 text-green-300'
                        : currentProblem.difficulty === 'Medium'
                        ? 'bg-yellow-700/40 text-yellow-300'
                        : 'bg-red-700/40 text-red-300'
                    }`}
                  >
                    {currentProblem.difficulty}
                  </span>
                  {currentProblem.tags?.map((tag) => (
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
            ) : (
              <p className="text-slate-400 text-sm">No problem assigned yet</p>
            )}

            {firstExample && (
              <div className="mt-7">
                <h4 className="text-base font-semibold text-cyan-300 mb-3">Example 1</h4>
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

          {/* Problem Selection at bottom – UPDATED STATUS DISPLAY */}
          <div className="border-t border-slate-700 p-5 bg-slate-950">
            <h3 className="text-lg font-semibold text-white mb-4">Problems in Session</h3>

            {totalProblems > 0 && (
              <p className="text-sm text-cyan-300 mb-4 text-center font-medium">
                Question {currentQuestionNumber} / {totalProblems}
              </p>
            )}

            {isHost && totalProblems > 1 && (
              <div className="flex gap-3 mb-5">
                <button
                  onClick={() => switchProblem(currentIndex - 1)}
                  disabled={currentIndex === 0}
                  className="flex-1 py-2.5 px-4 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  <ArrowLeft size={16} /> Prev
                </button>
                <button
                  onClick={() => switchProblem(currentIndex + 1)}
                  disabled={currentIndex === totalProblems - 1}
                  className="flex-1 py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  Next <ArrowRight size={16} />
                </button>
              </div>
            )}

            {totalProblems > 0 && (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-2">
                {room.problems.map((p, idx) => {
                  const problemId = p.problem._id;
                  const isCurrent = idx === currentIndex;
                  const isAccepted = acceptedProblems.has(problemId);

                  let statusText = 'Pending';
                  let statusClass = 'text-slate-500';

                  if (isCurrent && !isAccepted) {
                    statusText = 'Active';
                    statusClass = 'text-cyan-400 font-medium';
                  } else if (isAccepted) {
                    statusText = 'Accepted';
                    statusClass = 'text-green-400 font-medium';
                  }

                  return (
                    <div
                      key={problemId}
                      className={`p-3.5 rounded-lg border text-sm transition-colors ${
                        isCurrent
                          ? 'bg-cyan-900/30 border-cyan-500'
                          : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'
                      }`}
                    >
                      <p className="font-medium text-white truncate">{p.problem.title}</p>
                      <div className="flex items-center justify-between mt-1 text-xs">
                        <span className="text-slate-400">{p.problem.difficulty}</span>
                        <span className={`flex items-center gap-1 ${statusClass}`}>
                          {statusText === 'Accepted' && <CheckCircle size={14} />}
                          {statusText}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* MIDDLE: Editor + IO + Controls */}
        <div className="flex-1 bg-slate-950 flex flex-col overflow-hidden">
          {/* Editor with language selector */}
          <div className="flex-1 relative bg-[#1e1e2e] border-b border-slate-800">
            <div className="absolute top-3 right-4 z-10 flex items-center gap-3">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="bg-slate-800 text-white border border-slate-600 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-cyan-500 shadow-sm"
                disabled={!editorReady}
              >
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            {!editorReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-20 gap-4">
                <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
                <p className="text-slate-300 text-lg">Loading collaborative editor...</p>
                <p className="text-slate-500 text-sm">Connecting to real-time sync...</p>
              </div>
            )}

            <Editor
              height="100%"
              language={selectedLanguage}
              theme="vs-dark"
              onMount={handleEditorDidMount}
              options={{
                minimap: { enabled: false },
                fontSize: 15,
                lineNumbers: 'on',
                automaticLayout: true,
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                smoothScrolling: true,
                cursorBlinking: 'smooth',
                readOnly: !editorReady,
              }}
            />
          </div>

          {/* Test Case & Execution */}
          <div className="bg-slate-900 p-5 border-b border-slate-800">
            <h4 className="text-cyan-400 font-semibold mb-4">Test Case & Execution</h4>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-2">Input</label>
                <pre className="bg-slate-950 p-4 rounded-xl text-slate-300 text-sm h-32 overflow-auto border border-slate-700 font-mono">
                  {firstExample?.input || 'No input provided'}
                </pre>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-2">Expected Output</label>
                <pre className="bg-slate-950 p-4 rounded-xl text-slate-300 text-sm h-32 overflow-auto border border-slate-700 font-mono">
                  {firstExample?.output || 'No expected output'}
                </pre>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-2 flex items-center justify-between">
                  Your Output
                  {(isRunning || isSubmitting) && <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />}
                </label>
                <pre
                  className={`bg-slate-950 p-4 rounded-xl text-sm h-32 overflow-auto border border-slate-700 font-mono whitespace-pre-wrap ${
                    executionOutput.includes('Accepted') ? 'text-green-400' :
                    executionOutput.toLowerCase().includes('wrong') || executionOutput.includes('failed') ? 'text-red-400' :
                    'text-emerald-300'
                  }`}
                >
                  {executionOutput || 'Run or Submit to see output'}
                </pre>
              </div>
            </div>
          </div>

          {/* Fixed Bottom Controls */}
          <div className="h-16 bg-slate-900 border-t border-slate-800 flex items-center px-6 shrink-0">
            <div className="flex gap-4">
              <button
                onClick={runCode}
                disabled={isRunning || isSubmitting || !currentProblem || !editorReady}
                className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all"
              >
                {isRunning ? <Loader2 className="w-5 h-5 animate-spin" /> : '▶ Run Code'}
              </button>

              <button
                onClick={submitCode}
                disabled={isSubmitting || isRunning || !currentProblem || !editorReady}
                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Solution'}
              </button>
            </div>

            <div className="flex-1" />

            <div className="flex items-center gap-6">
              <button
                onClick={toggleVideo}
                className="p-3 hover:bg-slate-800 rounded-xl transition-colors"
                title={isVideoOn ? 'Turn camera off' : 'Turn camera on'}
              >
                {isVideoOn ? <Video size={24} className="text-white" /> : <VideoOff size={24} className="text-red-400" />}
              </button>
              <button
                onClick={toggleMic}
                className="p-3 hover:bg-slate-800 rounded-xl transition-colors"
                title={isMicOn ? 'Mute mic' : 'Unmute mic'}
              >
                {isMicOn ? <Mic size={24} className="text-white" /> : <MicOff size={24} className="text-red-400" />}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Video + Chat */}
        <div className="w-full md:w-96 lg:w-[380px] bg-slate-900 border-l border-slate-800 flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-700">
            <h3 className="text-xl font-semibold text-white flex items-center gap-3 mb-5">
              <Users size={24} className="text-cyan-400" />
              Participants ({room?.participants?.length || 1})
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {room?.participants?.map((p) => {
                const isSelf = p._id === currentUserId;
                const videoOn = isSelf ? isVideoOn : true;

                return (
                  <div
                    key={p._id}
                    className="relative bg-black rounded-2xl overflow-hidden aspect-video shadow-2xl border border-slate-700"
                  >
                    {videoOn ? (
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-black to-slate-950 flex items-center justify-center">
                        <div className="text-cyan-400/30 text-7xl">📹</div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
                        <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center text-6xl font-bold text-white shadow-inner">
                          {p.username?.slice(0, 2).toUpperCase() || '??'}
                        </div>
                      </div>
                    )}

                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent h-14 flex items-end pb-3 px-4">
                      <div className="flex items-center gap-2 text-white text-sm font-medium">
                        {p.username}
                        {p._id === room.host?._id && (
                          <span className="text-[10px] bg-cyan-500 px-2 py-px rounded font-normal">HOST</span>
                        )}
                        {isSelf && <span className="text-[10px] bg-emerald-500 px-2 py-px rounded font-normal">YOU</span>}
                      </div>
                    </div>

                    <div className="absolute top-3 right-3 bg-black/60 rounded-full p-1.5">
                      {(isSelf ? isMicOn : true) ? (
                        <Mic size={16} className="text-emerald-400" />
                      ) : (
                        <MicOff size={16} className="text-red-400" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0 p-5">
            <h3 className="text-lg font-semibold text-white mb-3">💬 Chat</h3>

            <div className="flex-1 bg-slate-950 rounded-2xl p-4 overflow-y-auto space-y-4 text-sm">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.from === 'You' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-4 py-3 rounded-3xl ${
                      msg.from === 'You' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="text-[10px] opacity-70 mb-1">
                      {msg.from} • {msg.time}
                    </div>
                    <div>{msg.text}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="Type a message..."
                className="flex-1 bg-slate-800 border border-slate-700 focus:border-cyan-500 rounded-2xl px-5 py-3 text-sm outline-none placeholder:text-slate-500"
              />
              <button
                onClick={handleSendChat}
                className="bg-cyan-600 hover:bg-cyan-500 w-12 h-12 flex items-center justify-center rounded-2xl transition-colors"
              >
                <Send size={20} />
              </button>
            </div>
          </div>

          <div className="p-5 border-t border-slate-700">
            <button
              onClick={handleLeaveOrEnd}
              className={`w-full py-3.5 rounded-2xl font-medium flex items-center justify-center gap-2 transition-all ${
                isHost ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-slate-700 hover:bg-slate-600 text-white'
              }`}
            >
              {isHost ? (
                <>
                  <X size={20} /> End Meeting
                </>
              ) : (
                <>
                  <LogOut size={20} /> Leave Room
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Room;