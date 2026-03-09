import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import io from 'socket.io-client';
import { SOCKET_URL } from '../config/api';

import {
  Loader2, Users, Video, Mic, MicOff, VideoOff,
  X, LogOut, ArrowLeft, ArrowRight, Send, CheckCircle, Signal,
} from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';
import ReactMarkdown from 'react-markdown';
import Editor from '@monaco-editor/react';
import { RemoteVideo, LocalVideo, RemoteAudio, VideoTile, ChatPanel, ProblemPanel } from '../components/room';

import { useCollabEditor } from '../hooks/useCollabEditor';
import { useUserId, useUsername, useUserDispatch } from '../redux/hooks';

const LANGUAGE_OPTIONS = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python',     label: 'Python'     },
  { value: 'java',       label: 'Java'       },
  { value: 'cpp',        label: 'C++'        },
  { value: 'csharp',     label: 'C#'         },
  { value: 'go',         label: 'Go'         },
  { value: 'rust',       label: 'Rust'       },
  { value: 'ruby',       label: 'Ruby'       },
  { value: 'php',        label: 'PHP'        },
];

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302'  },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  {
    urls:       'turn:openrelay.metered.ca:443',
    username:   'openrelayproject',
    credential: 'openrelayproject',
  },
];

const AVATAR_GRADIENTS = [
  'from-cyan-400 to-blue-600',    'from-violet-400 to-purple-600',
  'from-emerald-400 to-teal-600', 'from-amber-400 to-orange-500',
  'from-rose-400 to-pink-600',    'from-sky-400 to-indigo-500',
];

const strHash      = (s = '') => Math.abs(s.split('').reduce((a, c) => (a << 5) - a + c.charCodeAt(0), 0));
const hashGradient = (s)      => AVATAR_GRADIENTS[strHash(s) % AVATAR_GRADIENTS.length];

// ═════════════════════════════════════════════════════════════════════════════
// Room
// ═════════════════════════════════════════════════════════════════════════════
const Room = () => {
  const { roomId } = useParams();
  const navigate   = useNavigate();
  const currentUserId   = useUserId();
  const currentUsername = useUsername();
  const { leaveRoom, joinRoom: joinRoomRedux } = useUserDispatch();

  const {
    onMount: onEditorMount,
    onLanguageChange: onCollabLanguageChange,
    status: collabStatus,
    users: collabUsers,
    myColor,
  } = useCollabEditor({ roomId, username: currentUsername });

  const [room,             setRoom]             = useState(null);
  const [loading,          setLoading]          = useState(true);
  const [currentProblem,   setCurrentProblem]   = useState(null);
  const [acceptedProblems, setAcceptedProblems] = useState(new Set());
  const [executionOutput,  setExecutionOutput]  = useState('');
  const [isRunning,        setIsRunning]        = useState(false);
  const [isSubmitting,     setIsSubmitting]     = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('cpp');

  const [isVideoOn,   setIsVideoOn]   = useState(true);
  const [isMicOn,     setIsMicOn]     = useState(true);
  const [localStream, setLocalStream] = useState(null);

  // FIX 2: store the host's userId so every client knows which tile is the host
  const [hostUserId, setHostUserId] = useState(null);

  // remotePeers: socketId → { username, userId, stream, videoOn, micOn, connectionState }
  const [remotePeers, setRemotePeers] = useState({});

  const [messages,  setMessages]  = useState([
    { id: 1, username: 'System', text: 'Welcome to CodeTogether!', time: 'Just now' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const isHost = hostUserId && currentUserId && hostUserId.toString() === currentUserId.toString();

  const socketRef       = useRef(null);
  const editorRef       = useRef(null);
  const monacoRef       = useRef(null);
  const localStreamRef  = useRef(null);
  const rtcPeers        = useRef({});
  const iceBuffer       = useRef({});
  const messagesEndRef  = useRef(null);
  const isVideoOnRef    = useRef(true);
  const isMicOnRef      = useRef(true);
  const selectedLangRef = useRef('cpp');

  // ── Clear reload flag on mount (indicates successful reload) ─────────────
  useEffect(() => {
    // Clear the flag to indicate page has loaded successfully after reload
    sessionStorage.removeItem('isReloading');
  }, []);

  // ── Detect reload vs tab close and handle room cleanup ───────────────────
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      // Set flag in sessionStorage - this persists during reload but clears on tab close
      sessionStorage.setItem('isReloading', 'true');
      
      // Show warning when user tries to leave/reload
      e.preventDefault();
      e.returnValue = '';
    };

    const handleUnload = () => {
      // Check if this is a reload (flag exists) or tab close (flag doesn't exist after delay)
      const isReloading = sessionStorage.getItem('isReloading') === 'true';
      
      // Don't end/leave the room if page is being reloaded
      if (isReloading) return;

      const token = localStorage.getItem('token');
      if (!token) return;

      if (isHost) {
        // End meeting for everyone - use fetch with keepalive to ensure request completes
        fetch(`${SOCKET_URL}/api/rooms/${roomId}/end`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({}),
          keepalive: true
        }).catch(() => {});
      } else {
        // Leave room - use fetch with keepalive to ensure request completes
        fetch(`${SOCKET_URL}/api/rooms/${roomId}/leave`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({}),
          keepalive: true
        }).catch(() => {});
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('unload', handleUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('unload', handleUnload);
    };
  }, [roomId, isHost]);

  // Global autoplay unlock
  useEffect(() => {
    const unlock = () => {
      document.querySelectorAll('audio, video').forEach((el) => {
        if (el.paused && el.srcObject) el.play().catch(() => {});
      });
    };
    document.addEventListener('click', unlock);
    return () => document.removeEventListener('click', unlock);
  }, []);

  // ── WebRTC helpers ────────────────────────────────────────────────────────
  const createPeerConnection = useCallback((remoteSocketId, username, initiator) => {
    if (rtcPeers.current[remoteSocketId]) return rtcPeers.current[remoteSocketId];
    const socket = socketRef.current;
    const pc     = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    iceBuffer.current[remoteSocketId] = [];

    const stream = localStreamRef.current;
    console.log('[WebRTC] Creating peer connection to', username, 'with local stream:', !!stream);
    if (stream) {
      stream.getTracks().forEach((track) => {
        console.log('[WebRTC] Adding track to peer:', track.kind, track.enabled);
        pc.addTrack(track, stream);
      });
    } else {
      console.warn('[WebRTC] No local stream available when creating peer connection');
    }

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) socket.emit('ice-candidate', { toSocketId: remoteSocketId, candidate });
    };

    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      console.log('[WebRTC] Connection state for', username, ':', state);
      setRemotePeers((prev) => ({
        ...prev,
        [remoteSocketId]: { ...(prev[remoteSocketId] || {}), connectionState: state },
      }));
      if (state === 'failed') pc.restartIce();
    };

    pc.ontrack = ({ streams, track }) => {
      console.log('[WebRTC] Received track from', username, ':', track.kind);
      const s = streams[0];
      if (!s) return;
      setRemotePeers((prev) => ({
        ...prev,
        [remoteSocketId]: {
          ...(prev[remoteSocketId] || {}),
          username,
          stream:  s,
          videoOn: prev[remoteSocketId]?.videoOn ?? true,
          micOn:   prev[remoteSocketId]?.micOn   ?? true,
        },
      }));
    };

    pc.onnegotiationneeded = async () => {
      if (!initiator) return;
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('offer', { toSocketId: remoteSocketId, offer: pc.localDescription });
      } catch (e) { console.error('[WebRTC] negotiationneeded error:', e); }
    };

    rtcPeers.current[remoteSocketId] = pc;

    setRemotePeers((prev) => ({
      ...prev,
      [remoteSocketId]: {
        ...(prev[remoteSocketId] || {}),
        username,
        stream: null, videoOn: true, micOn: true, connectionState: 'connecting',
      },
    }));

    if (initiator) {
      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .then(() => socket.emit('offer', { toSocketId: remoteSocketId, offer: pc.localDescription }))
        .catch((e) => console.error('[WebRTC] createOffer error:', e));
    }

    return pc;
  }, []);

  const drainIceBuffer = useCallback(async (remoteSocketId) => {
    const pc  = rtcPeers.current[remoteSocketId];
    const buf = iceBuffer.current[remoteSocketId] || [];
    iceBuffer.current[remoteSocketId] = [];
    for (const candidate of buf) {
      try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); } catch {}
    }
  }, []);

  const addTracksToAllPeers = useCallback((stream) => {
    console.log('[WebRTC] Adding tracks to all existing peer connections');
    Object.entries(rtcPeers.current).forEach(([socketId, pc]) => {
      const senders = pc.getSenders();
      // Only add tracks if they haven't been added yet
      if (senders.length === 0) {
        console.log('[WebRTC] Adding tracks to peer:', socketId);
        stream.getTracks().forEach((track) => {
          pc.addTrack(track, stream);
        });
        // Trigger renegotiation if this was the initiator
        if (pc.localDescription) {
          pc.createOffer()
            .then(offer => pc.setLocalDescription(offer))
            .then(() => socketRef.current.emit('offer', { toSocketId: socketId, offer: pc.localDescription }))
            .catch(e => console.error('[WebRTC] Renegotiation error:', e));
        }
      }
    });
  }, []);

  const closePeerConnection = useCallback((remoteSocketId) => {
    const pc = rtcPeers.current[remoteSocketId];
    if (pc) { pc.close(); delete rtcPeers.current[remoteSocketId]; }
    delete iceBuffer.current[remoteSocketId];
    setRemotePeers((prev) => { const next = { ...prev }; delete next[remoteSocketId]; return next; });
  }, []);

  // ── Fetch room ────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { toast.error('Please login'); navigate('/login'); return; }

        const res  = await axios.get(`${SOCKET_URL}/api/rooms/${roomId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = res.data?.data || res.data;
        if (!data) { toast.error('Room not found'); navigate('/dashboard'); return; }

        setRoom(data);

        // FIX 2: store host userId for badge comparison across all tiles
        setHostUserId(data.host?._id?.toString());

        if (data.problems?.length > 0) {
          setCurrentProblem(data.problems[data.activeProblemIndex ?? 0]?.problem);
        }

        // FIX 1: restore accepted problems from DB for this user on reload
        const accepted = new Set();
        data.problems?.forEach((p) => {
          if (p.acceptedBy?.some((uid) => uid.toString() === currentUserId?.toString())) {
            accepted.add(p.problem._id.toString());
          }
        });
        setAcceptedProblems(accepted);

        try {
          await axios.post(`${SOCKET_URL}/api/rooms/${roomId}/join`, {}, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const u = localStorage.getItem('user');
          if (u) { const d = JSON.parse(u); d.activeRoom = roomId; localStorage.setItem('user', JSON.stringify(d)); }
          joinRoomRedux({ roomId });
        } catch (e) {
          if (e.response?.status === 403) { toast.error('Already in another room'); navigate('/dashboard'); }
        }
      } catch (e) {
        toast.error(e.response?.data?.message || 'Failed to load room');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [roomId, navigate, currentUserId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Socket + WebRTC setup ─────────────────────────────────────────────────
  useEffect(() => {
    const socket = io(SOCKET_URL, { 
      transports: ['polling', 'websocket'],  // Try polling first, then upgrade to websocket
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    console.log('[Socket.IO] Connecting to:', SOCKET_URL);

    socket.on('connect', () => {
      console.log('[Socket.IO] Connected with socket ID:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket.IO] Disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('[Socket.IO] Connection error:', error);
    });

    // Register ALL event handlers FIRST before joining room
    socket.on('existing-peers', ({ peers }) => {
      console.log('[WebRTC] Received existing peers:', peers);
      peers.forEach(({ socketId, username, userId }) => {
        console.log('[WebRTC] Creating peer connection to:', username, socketId);
        createPeerConnection(socketId, username, true);
        // store userId on the peer so we can compare against hostUserId
        setRemotePeers((prev) => ({
          ...prev,
          [socketId]: { ...(prev[socketId] || {}), username, userId },
        }));
      });
    });

    socket.on('new-peer-joined', ({ socketId, username, userId }) => {
      console.log('[WebRTC] New peer joined:', username, socketId);
      createPeerConnection(socketId, username, false);
      setRemotePeers((prev) => ({
        ...prev,
        [socketId]: { ...(prev[socketId] || {}), username, userId },
      }));
    });

    socket.on('offer', async ({ fromSocketId, offer }) => {
      const pc = rtcPeers.current[fromSocketId] || createPeerConnection(fromSocketId, null, false);
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        await drainIceBuffer(fromSocketId);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('answer', { toSocketId: fromSocketId, answer: pc.localDescription });
      } catch (e) { console.error('[WebRTC] offer error:', e); }
    });

    socket.on('answer', async ({ fromSocketId, answer }) => {
      const pc = rtcPeers.current[fromSocketId];
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        await drainIceBuffer(fromSocketId);
      } catch (e) { if (e.name !== 'InvalidStateError') console.error('[WebRTC] answer error:', e); }
    });

    socket.on('ice-candidate', async ({ fromSocketId, candidate }) => {
      if (!candidate) return;
      const pc = rtcPeers.current[fromSocketId];
      if (!pc) return;
      if (pc.remoteDescription?.type) {
        try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); } catch {}
      } else {
        iceBuffer.current[fromSocketId] = iceBuffer.current[fromSocketId] || [];
        iceBuffer.current[fromSocketId].push(candidate);
      }
    });

    socket.on('peer-left', ({ socketId }) => closePeerConnection(socketId));

    socket.on('peer-video-toggle', ({ socketId, enabled }) => {
      setRemotePeers((prev) => ({ ...prev, [socketId]: { ...(prev[socketId] || {}), videoOn: enabled } }));
    });
    socket.on('peer-mic-toggle', ({ socketId, enabled }) => {
      setRemotePeers((prev) => ({ ...prev, [socketId]: { ...(prev[socketId] || {}), micOn: enabled } }));
    });

    socket.on('chat-message', (msg) => setMessages((p) => p.some((m) => m.id === msg.id) ? p : [...p, msg]));
    socket.on('output-updated', ({ output }) => setExecutionOutput(output));
    socket.on('problem-accepted', ({ problemId }) => setAcceptedProblems((p) => new Set([...p, problemId])));
    socket.on('problem-switched', ({ activeProblemIndex, problem }) => {
      setRoom((r) => ({ ...r, activeProblemIndex }));
      setCurrentProblem(problem);
    });
    socket.on('language-changed', ({ language }) => setSelectedLanguage(language));
    socket.on('meeting-ended', () => {
      const u = localStorage.getItem('user');
      if (u) { const d = JSON.parse(u); d.activeRoom = null; localStorage.setItem('user', JSON.stringify(d)); }
      leaveRoom();
      toast.error('Host ended the meeting');
      navigate('/dashboard');
    });

    // Now initialize media and join room
    const initMedia = async () => {
      let stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        console.log('[Media] Got media stream with tracks:', stream.getTracks().map(t => t.kind));
      } catch (err) {
        console.error('[Media] Error getting user media:', err.name, err.message);
        if (['NotAllowedError', 'PermissionDeniedError'].includes(err.name)) {
          toast.error('Please allow camera & microphone access');
        } else if (err.name === 'NotFoundError') {
          toast.error('No camera or microphone found');
        } else {
          try {
            stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
            setIsVideoOn(false); isVideoOnRef.current = false;
            toast('Camera busy — audio only', { icon: '🎤' });
            console.log('[Media] Audio-only mode, got stream:', stream.getTracks().map(t => t.kind));
          } catch { 
            console.error('[Media] Cannot access any media');
            toast.error('Cannot access microphone'); 
          }
        }
      }

      // Set stream FIRST before joining room
      if (stream) {
        stream.getVideoTracks().forEach((t) => { t.enabled = isVideoOnRef.current; });
        stream.getAudioTracks().forEach((t) => { t.enabled = isMicOnRef.current; });
        localStreamRef.current = stream;
        setLocalStream(stream);
        console.log('[Media] Local stream ready, video:', isVideoOnRef.current, 'audio:', isMicOnRef.current);
        
        // Add tracks to any existing peer connections (in case of race condition)
        addTracksToAllPeers(stream);
      }

      // IMPORTANT: Wait a bit to ensure state is updated before joining
      await new Promise(resolve => setTimeout(resolve, 100));

      // Join room - send userId along with username so peers can identify the host
      console.log('[Socket.IO] Joining room:', roomId, 'as', currentUsername, 'with stream:', !!localStreamRef.current);
      socket.emit('join-room', roomId);
      socket.emit('join-room-webrtc', { roomId, username: currentUsername, userId: currentUserId });
    };

    initMedia();

    return () => {
      socket.disconnect();
      Object.keys(rtcPeers.current).forEach(closePeerConnection);
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    };
  }, [roomId, currentUsername, currentUserId, createPeerConnection, closePeerConnection, drainIceBuffer, addTracksToAllPeers]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Toggle video / mic ────────────────────────────────────────────────────
  const toggleVideo = useCallback(() => {
    const next = !isVideoOnRef.current;
    isVideoOnRef.current = next;
    setIsVideoOn(next);
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (track) { track.enabled = next; }
    else if (next) { toast.error('No camera available'); return; }
    socketRef.current?.emit('video-toggle', { roomId, enabled: next });
  }, [roomId]);

  const toggleMic = useCallback(() => {
    const next = !isMicOnRef.current;
    isMicOnRef.current = next;
    setIsMicOn(next);
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) track.enabled = next;
    socketRef.current?.emit('mic-toggle', { roomId, enabled: next });
  }, [roomId]);

  // ── Editor ────────────────────────────────────────────────────────────────
  const handleEditorDidMount = useCallback((editor, monaco) => {
    editorRef.current = editor; monacoRef.current = monaco;
    onEditorMount(editor, monaco);
  }, [onEditorMount]);

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    selectedLangRef.current = lang;
    setSelectedLanguage(lang);
    if (editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel();
      if (model) monacoRef.current.editor.setModelLanguage(model, lang);
    }
    onCollabLanguageChange(lang);
    socketRef.current?.emit('language-changed', { roomId, language: lang });
  };

  useEffect(() => {
    selectedLangRef.current = selectedLanguage;
    if (editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel();
      if (model) monacoRef.current.editor.setModelLanguage(model, selectedLanguage);
    }
  }, [selectedLanguage]);

  // ── Chat ──────────────────────────────────────────────────────────────────
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const msg = {
      id: Date.now() + Math.random(),
      userId: currentUserId,
      username: currentUsername,
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    socketRef.current?.emit('chat-message', { roomId, message: msg });
    setMessages((p) => [...p, msg]);
    setChatInput('');
  };

  // ── Run / Submit ──────────────────────────────────────────────────────────
  const runCode = async () => {
    if (!editorRef.current) return toast.error('Editor not ready');
    const code = editorRef.current.getValue().trim();
    if (!code) return toast.error('Write some code first');
    setIsRunning(true); setExecutionOutput('Running…');
    try {
      const token = localStorage.getItem('token');
      const res   = await axios.post(`${SOCKET_URL}/api/code/execute`, {
        code, language: selectedLanguage,
        input: currentProblem?.examples?.[0]?.input || '',
        problemId: currentProblem?._id,
      }, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) {
        const out = res.data.output?.trim() || '(no output)';
        setExecutionOutput(out);
        socketRef.current?.emit('output-updated', { output: out, roomId });
        toast.success('Executed ✓');
      } else {
        setExecutionOutput(res.data.error || 'Execution failed');
        toast.error('Execution error');
      }
    } catch { setExecutionOutput('Network / server error'); toast.error('Run failed'); }
    finally   { setIsRunning(false); }
  };

  const submitCode = async () => {
    if (!editorRef.current) return toast.error('Editor not ready');
    const code = editorRef.current.getValue().trim();
    if (!code) return toast.error('Write some code first');
    setIsSubmitting(true); setExecutionOutput('Submitting…');
    try {
      const token = localStorage.getItem('token');
      const res   = await axios.post(`${SOCKET_URL}/api/code/submit`, {
        code, language: selectedLanguage, problemId: currentProblem?._id,
      }, { headers: { Authorization: `Bearer ${token}` } });

      if (res.data.success && res.data.verdict === 'Accepted') {
        toast.success('Accepted! 🎉', { duration: 5000 });
        setExecutionOutput('Accepted ✓\nAll test cases passed');
        setAcceptedProblems((p) => new Set([...p, currentProblem._id.toString()]));

        // FIX 1: persist accepted status in DB so it survives reloads
        try {
          await axios.patch(`${SOCKET_URL}/api/rooms/${roomId}/accept-problem`,
            { problemId: currentProblem._id },
            { headers: { Authorization: `Bearer ${token}` } }
          );
        } catch (e) { console.error('Failed to persist accepted status:', e); }

        socketRef.current?.emit('problem-accepted', { roomId, problemId: currentProblem._id.toString() });
      } else {
        toast.error(res.data.message || 'Wrong Answer');
        setExecutionOutput(res.data.message || 'Wrong Answer');
      }
    } catch { toast.error('Submission failed'); setExecutionOutput('Submission error'); }
    finally   { setIsSubmitting(false); }
  };

  // ── Leave / End ───────────────────────────────────────────────────────────
  const clearActiveRoom = () => {
    const u = localStorage.getItem('user');
    if (u) { const d = JSON.parse(u); d.activeRoom = null; localStorage.setItem('user', JSON.stringify(d)); }
    leaveRoom();
  };

  const handleLeaveOrEnd = async () => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }
    if (isHost) {
      if (!window.confirm('End meeting for everyone?')) return;
      try {
        await axios.patch(`${SOCKET_URL}/api/rooms/${roomId}/end`, {}, { headers: { Authorization: `Bearer ${token}` } });
        socketRef.current?.emit('end-meeting', { roomId });
        clearActiveRoom(); toast.success('Meeting ended'); navigate('/dashboard');
      } catch (e) { toast.error(e.response?.data?.message || 'Failed to end meeting'); }
    } else {
      if (!window.confirm('Leave room?')) return;
      try {
        await axios.patch(`${SOCKET_URL}/api/rooms/${roomId}/leave`, {}, { headers: { Authorization: `Bearer ${token}` } });
        clearActiveRoom(); toast.success('Left room'); navigate('/dashboard');
      } catch (e) { toast.error(e.response?.data?.message || 'Failed to leave'); }
    }
  };

  const switchProblem = async (newIndex) => {
    if (!room?.problems || newIndex < 0 || newIndex >= room.problems.length) return;
    try {
      const token = localStorage.getItem('token');
      const res   = await axios.patch(`${SOCKET_URL}/api/rooms/${roomId}/active-problem`,
        { index: newIndex }, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) {
        setRoom((r) => ({ ...r, activeProblemIndex: newIndex }));
        setCurrentProblem(room.problems[newIndex]?.problem);
        socketRef.current?.emit('problem-switched', {
          roomId, activeProblemIndex: newIndex, problem: room.problems[newIndex]?.problem,
        });
        toast.success(`Problem ${newIndex + 1}`);
      }
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to switch'); }
  };

  // ── Guards ────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center">
      <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
    </div>
  );
  if (!room) return null;

  // ── Derived ───────────────────────────────────────────────────────────────
  const remotePeerList = Object.entries(remotePeers);
  const totalPeerCount = remotePeerList.length + 1;
  const firstExample   = currentProblem?.examples?.[0];
  const totalProblems  = room.problems?.length || 0;
  const currentIndex   = room.activeProblemIndex ?? 0;
  const isAccepted     = acceptedProblems.has(currentProblem?._id?.toString());
  const gridClass = totalPeerCount === 1 ? 'grid-cols-1' : 'grid-cols-2';
  const statusDot      = { connected: 'bg-emerald-400', connecting: 'bg-yellow-400 animate-pulse', error: 'bg-red-500' }[collabStatus] ?? 'bg-slate-500';
  const statusTxt      = { connected: 'Live', connecting: 'Connecting…', error: 'Error' }[collabStatus] ?? '';

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col">
      {/* <MainHeader /> */}
      <header className="sticky top-0 z-50 bg-[#0f0f1a]/95 border-b border-slate-800/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3"></div>
      </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

        {/* ── LEFT — Problem panel ─────────────────────────────────────── */}
        <ProblemPanel
          currentProblem={currentProblem}
          isAccepted={isAccepted}
          firstExample={firstExample}
          room={room}
          totalProblems={totalProblems}
          currentIndex={currentIndex}
          isHost={isHost}
          switchProblem={switchProblem}
          acceptedProblems={acceptedProblems}
        />

        {/* ── MIDDLE — Editor ──────────────────────────────────────────── */}
        <div className="flex-1 bg-slate-950 flex flex-col overflow-hidden">
          <div className="flex-1 relative bg-[#1e1e2e] border-b border-slate-800">
            <div className="absolute top-3 right-4 z-10 flex items-center gap-3">
              <div className="flex items-center gap-1">
                <div title={currentUsername}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2"
                  style={{ backgroundColor: myColor, borderColor: myColor }}>
                  {currentUsername?.slice(0, 1).toUpperCase()}
                </div>
                {collabUsers.filter((u) => u.clientId !== undefined).slice(0, 4).map((u, i) => (
                  <div key={i} title={u.name}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2"
                    style={{ backgroundColor: u.color, borderColor: u.color }}>
                    {u.name?.slice(0, 1).toUpperCase()}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className={`w-2 h-2 rounded-full ${statusDot}`} />
                <span className="hidden sm:inline">{statusTxt}</span>
              </div>
              <select value={selectedLanguage} onChange={handleLanguageChange}
                className="bg-slate-800 text-white border border-slate-600 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-cyan-500">
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>

            <Editor
              height="100%"
              language={selectedLanguage}
              theme="vs-dark"
              onMount={handleEditorDidMount}
              defaultValue=""
              options={{
                minimap: { enabled: false }, fontSize: 15, lineNumbers: 'on',
                automaticLayout: true, wordWrap: 'on', scrollBeyondLastLine: false,
                smoothScrolling: true, cursorBlinking: 'smooth',
              }}
            />
          </div>

          {/* Test cases */}
          <div className="bg-slate-900 p-5 border-b border-slate-800">
            <h4 className="text-cyan-400 font-semibold mb-4">Test Case & Execution</h4>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-2">Input</label>
                <pre className="bg-slate-950 p-4 rounded-xl text-slate-300 text-sm h-32 overflow-auto border border-slate-700 font-mono">{firstExample?.input || 'No input'}</pre>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-2">Expected Output</label>
                <pre className="bg-slate-950 p-4 rounded-xl text-slate-300 text-sm h-32 overflow-auto border border-slate-700 font-mono">{firstExample?.output || 'No expected output'}</pre>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-2 flex items-center justify-between">
                  Your Output
                  {(isRunning || isSubmitting) && <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />}
                </label>
                <pre className={`bg-slate-950 p-4 rounded-xl text-sm h-32 overflow-auto border border-slate-700 font-mono whitespace-pre-wrap
                  ${executionOutput.includes('Accepted') ? 'text-green-400' : ''}
                  ${executionOutput.toLowerCase().includes('wrong') || executionOutput.includes('failed') ? 'text-red-400' : ''}
                  ${!executionOutput.includes('Accepted') && !executionOutput.toLowerCase().includes('wrong') && !executionOutput.includes('failed') ? 'text-emerald-300' : ''}`}>
                  {executionOutput || 'Run or Submit to see output'}
                </pre>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="h-16 bg-slate-900 border-t border-slate-800 flex items-center px-6 shrink-0">
            <div className="flex gap-4">
              <button onClick={runCode} disabled={isRunning || isSubmitting || !currentProblem}
                className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all">
                {isRunning ? <Loader2 className="w-5 h-5 animate-spin" /> : '▶ Run Code'}
              </button>
              <button onClick={submitCode} disabled={isSubmitting || isRunning || !currentProblem}
                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all">
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Solution'}
              </button>
            </div>
            <div className="flex-1" />
            <div className="flex items-center gap-4">
              <button onClick={toggleVideo}
                className={`p-3 rounded-xl transition-colors ${isVideoOn ? 'hover:bg-slate-800' : 'bg-red-500/20'}`}>
                {isVideoOn ? <Video size={22} className="text-white" /> : <VideoOff size={22} className="text-red-400" />}
              </button>
              <button onClick={toggleMic}
                className={`p-3 rounded-xl transition-colors ${isMicOn ? 'hover:bg-slate-800' : 'bg-red-500/20'}`}>
                {isMicOn ? <Mic size={22} className="text-white" /> : <MicOff size={22} className="text-red-400" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── RIGHT — Participants + Chat ───────────────────────────────── */}
        <div className="w-full md:w-96 lg:w-[380px] bg-slate-900 border-l border-slate-800 flex flex-col overflow-hidden">

          {/* Participants / Video grid */}
          <div className="p-4 border-b border-slate-800 bg-[#0d0d18]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                  <Users size={14} className="text-cyan-400" />
                </div>
                <span className="text-sm font-semibold text-white">Participants</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-semibold text-emerald-400 tracking-wide uppercase">{totalPeerCount} live</span>
              </div>
            </div>

          <div className={`grid ${gridClass} gap-2`} style={{ maxHeight: '240px', overflowY: 'auto' }}>              {/* Self tile — isHost uses hostUserId comparison, works for everyone */}
              <VideoTile
                localStream={localStream}
                stream={null}
                username={currentUsername}
                isVideoOn={isVideoOn}
                isMicOn={isMicOn}
                isSelf={true}
                isHost={!!isHost}
                connectionState={null}
                gradient={hashGradient(currentUsername)}
              />

              {/* Remote peer tiles */}
              {remotePeerList.map(([socketId, peer]) => {
                // FIX 2: compare each remote peer's userId against the room's hostUserId
                const peerIsHost = hostUserId && peer.userId &&
                  peer.userId.toString() === hostUserId.toString();
                return (
                  <div key={socketId}>
                    {peer.stream && (
                      <RemoteAudio stream={peer.stream} isMicOn={peer.micOn ?? true} />
                    )}
                    <VideoTile
                      localStream={null}
                      stream={peer.stream}
                      username={peer.username}
                      isVideoOn={peer.videoOn ?? true}
                      isMicOn={peer.micOn   ?? true}
                      isSelf={false}
                      isHost={!!peerIsHost}
                      connectionState={peer.connectionState}
                      gradient={hashGradient(peer.username || socketId)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chat */}
          <ChatPanel
            messages={messages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            handleSendChat={handleSendChat}
            currentUserId={currentUserId}
            messagesEndRef={messagesEndRef}
          />

          {/* Leave / End */}
          <div className="p-5 border-t border-slate-700 shrink-0">
            <button onClick={handleLeaveOrEnd}
              className={`w-full py-3.5 rounded-2xl font-medium flex items-center justify-center gap-2 transition-all
                ${isHost ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}>
              {isHost ? <><X size={20} /> End Meeting</> : <><LogOut size={20} /> Leave Room</>}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Room;