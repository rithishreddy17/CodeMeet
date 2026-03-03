import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import io from 'socket.io-client';

import {
  Loader2, Users, Video, Mic, MicOff, VideoOff,
  X, LogOut, ArrowLeft, ArrowRight, Send, CheckCircle, Signal,
} from 'lucide-react';
import MainHeader from '../components/layout/Header';
import ReactMarkdown from 'react-markdown';
import Editor from '@monaco-editor/react';

import { useCollabEditor } from '../hooks/useCollabEditor';
import { useUserId, useUsername, useUserDispatch } from '../redux/hooks';

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const SOCKET_URL = 'http://localhost:5000';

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

// ─────────────────────────────────────────────────────────────────────────────
// RemoteVideo  –  attaches a MediaStream to a <video> element safely
// ─────────────────────────────────────────────────────────────────────────────
const RemoteVideo = ({ stream, isVideoOn }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (stream && isVideoOn) {
      if (el.srcObject !== stream) {
        el.srcObject = stream;
        el.play().catch(() => {});
      }
    } else {
      el.srcObject = null;
    }
  }, [stream, isVideoOn]);

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      className="w-full h-full object-cover"
      style={{ display: stream && isVideoOn ? 'block' : 'none' }}
    />
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// LocalVideo  –  same but always muted (avoids echo)
// ─────────────────────────────────────────────────────────────────────────────
const LocalVideo = ({ stream, isVideoOn }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (stream && isVideoOn) {
      if (el.srcObject !== stream) {
        el.srcObject = stream;
        el.play().catch(() => {});
      }
    } else {
      el.srcObject = null;
    }
  }, [stream, isVideoOn]);

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted
      className="w-full h-full object-cover"
      style={{ display: stream && isVideoOn ? 'block' : 'none' }}
    />
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// RemoteAudio  –  hidden audio element for a peer's audio track
//
// FIX 1: Use the stream directly instead of creating a new MediaStream.
//         Creating new MediaStream(stream.getAudioTracks()) loses tracks that
//         haven't arrived yet (renegotiation / late tracks).
//
// FIX 2: Never unmount this element based on micOn — just mute/unmute.
//         Unmounting destroys the element and breaks audio until full reconnect.
//
// FIX 3: Listen for 'addtrack' so late-arriving audio tracks auto-play.
//
// FIX 4: Robust autoplay — retry on user interaction instead of a single
//         one-shot listener that can race with other handlers.
// ─────────────────────────────────────────────────────────────────────────────
const RemoteAudio = ({ stream, isMicOn }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !stream) return;

    // Use the original stream directly — don't split audio tracks into a new
    // MediaStream. If audio tracks haven't arrived yet, the 'addtrack' listener
    // below will trigger a play() retry once they do.
    el.srcObject = stream;

    const tryPlay = () => el.play().catch(() => {});
    tryPlay();

    // Re-attempt play when new tracks are added to the stream (e.g. after
    // ICE renegotiation or when audio track arrives after video).
    stream.addEventListener('addtrack', tryPlay);

    return () => {
      stream.removeEventListener('addtrack', tryPlay);
      el.srcObject = null;
    };
  }, [stream]);

  // Keep element always mounted — toggling micOn only mutes/unmutes.
  // This is critical: unmounting would require a full WebRTC renegotiation
  // to restore audio.
  return (
    <audio
      ref={ref}
      autoPlay
      playsInline
      muted={!isMicOn}
      style={{ display: 'none' }}
    />
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// VideoTile  –  one participant tile (video + fallback avatar + badges)
// ─────────────────────────────────────────────────────────────────────────────
const VideoTile = ({ stream, username, isVideoOn, isMicOn, isSelf, isHost, connectionState, gradient, localStream }) => {
  const initials = (username || '??').slice(0, 2).toUpperCase();

  return (
    <div className="group relative rounded-xl overflow-hidden bg-[#0d0d18] aspect-video ring-1 ring-white/5 hover:ring-cyan-500/30 shadow-[0_4px_24px_rgba(0,0,0,0.5)] transition-all duration-300">

      {/* Video layer */}
      {isSelf
        ? <LocalVideo  stream={localStream} isVideoOn={isVideoOn} />
        : <RemoteVideo stream={stream}      isVideoOn={isVideoOn} />
      }

      {/* Avatar fallback */}
      {(!isVideoOn || (!localStream && isSelf) || (!stream && !isSelf)) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0d0d18] via-[#111827] to-[#0d0d18]">
          <div className={`absolute w-32 h-32 rounded-full bg-gradient-to-br ${gradient} opacity-10 blur-2xl`} />
          <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-xl font-bold text-white shadow-lg ring-2 ring-white/10`}>
            {initials}
          </div>
        </div>
      )}

      {/* Scan-line overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)' }} />

      {/* Bottom bar */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end px-3 pb-2.5 gap-1.5">
        <span className="text-white text-xs font-semibold truncate flex-1 drop-shadow">{username || 'User'}</span>
        {isSelf && <span className="text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 backdrop-blur-sm">YOU</span>}
        {isHost && <span className="text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 backdrop-blur-sm">HOST</span>}
      </div>

      {/* Mic indicator */}
      <div className={`absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center backdrop-blur-sm ${isMicOn ? 'bg-white/5 border border-white/10' : 'bg-red-500/20 border border-red-500/30'}`}>
        {isMicOn ? <Mic size={12} className="text-emerald-400" /> : <MicOff size={12} className="text-red-400" />}
      </div>

      {/* Connection state badge (remote peers only) */}
      {!isSelf && connectionState && connectionState !== 'connected' && (
        <div className={`absolute top-2 left-2 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm
          ${connectionState === 'connecting'   ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' : ''}
          ${connectionState === 'failed'       ? 'bg-red-500/20    text-red-300    border border-red-500/30'    : ''}
          ${connectionState === 'disconnected' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' : ''}`}>
          <Signal size={9} />
          {connectionState === 'connecting'   && 'connecting…'}
          {connectionState === 'failed'       && 'failed'}
          {connectionState === 'disconnected' && 'reconnecting…'}
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// Room  –  main component
// ═════════════════════════════════════════════════════════════════════════════
const Room = () => {
  const { roomId } = useParams();
  const navigate   = useNavigate();
  const currentUserId   = useUserId();
  const currentUsername = useUsername();
  const { leaveRoom, joinRoom: joinRoomRedux } = useUserDispatch();

  // ── Collab editor ─────────────────────────────────────────────────────────
  const {
    onMount:          onEditorMount,
    onLanguageChange: onCollabLanguageChange,
    status:           collabStatus,
    users:            collabUsers,
    myColor,
  } = useCollabEditor({ roomId, username: currentUsername });

  // ── Room / problem state ──────────────────────────────────────────────────
  const [room,             setRoom]             = useState(null);
  const [loading,          setLoading]          = useState(true);
  const [currentProblem,   setCurrentProblem]   = useState(null);
  const [acceptedProblems, setAcceptedProblems] = useState(new Set());
  const [executionOutput,  setExecutionOutput]  = useState('');
  const [isRunning,        setIsRunning]        = useState(false);
  const [isSubmitting,     setIsSubmitting]     = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('cpp');

  // ── Media state ───────────────────────────────────────────────────────────
  const [isVideoOn,   setIsVideoOn]   = useState(true);
  const [isMicOn,     setIsMicOn]     = useState(true);
  const [localStream, setLocalStream] = useState(null);

  // remotePeers: socketId → { username, stream, videoOn, micOn, connectionState }
  const [remotePeers, setRemotePeers] = useState({});

  // ── Chat ──────────────────────────────────────────────────────────────────
  const [messages,  setMessages]  = useState([
    { id: 1, username: 'System', text: 'Welcome to CodeTogether!', time: 'Just now' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const isHost = room?.host?._id?.toString() === currentUserId?.toString();

  // ── Stable refs ───────────────────────────────────────────────────────────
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

  // ─────────────────────────────────────────────────────────────────────────
  // FIX: Global autoplay unlock
  // Some browsers (Chrome, Safari) block autoplay until the first user gesture.
  // This single handler resumes ALL paused audio/video elements on first click,
  // covering any <audio> elements that silently failed to play.
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const unlock = () => {
      document.querySelectorAll('audio, video').forEach((el) => {
        if (el.paused && el.srcObject) {
          el.play().catch(() => {});
        }
      });
    };
    document.addEventListener('click', unlock);
    return () => document.removeEventListener('click', unlock);
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // WebRTC helpers
  // ─────────────────────────────────────────────────────────────────────────
  const createPeerConnection = useCallback((remoteSocketId, username, initiator) => {
    if (rtcPeers.current[remoteSocketId]) return rtcPeers.current[remoteSocketId];

    const socket = socketRef.current;
    const pc     = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    iceBuffer.current[remoteSocketId] = [];

    // ── Add local tracks ───────────────────────────────────────────────────
    const stream = localStreamRef.current;
    if (stream) {
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    }

    // ── ICE candidate ──────────────────────────────────────────────────────
    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        socket.emit('ice-candidate', { toSocketId: remoteSocketId, candidate });
      }
    };

    // ── Connection state ───────────────────────────────────────────────────
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      console.log(`[WebRTC] ${remoteSocketId} → ${state}`);
      setRemotePeers((prev) => ({
        ...prev,
        [remoteSocketId]: { ...(prev[remoteSocketId] || {}), connectionState: state },
      }));
      if (state === 'failed') {
        pc.restartIce();
      }
    };

    // ── Remote track received ──────────────────────────────────────────────
    // Always update the stream reference so RemoteAudio picks up the latest.
    pc.ontrack = ({ streams }) => {
      const incomingStream = streams[0];
      if (!incomingStream) return;
      console.log(`[WebRTC] got track from ${remoteSocketId}`, incomingStream.getTracks().map(t => t.kind));
      setRemotePeers((prev) => ({
        ...prev,
        [remoteSocketId]: {
          ...(prev[remoteSocketId] || {}),
          username,
          stream:  incomingStream,
          videoOn: prev[remoteSocketId]?.videoOn ?? true,
          micOn:   prev[remoteSocketId]?.micOn   ?? true,
        },
      }));
    };

    // ── Negotiation needed ─────────────────────────────────────────────────
    pc.onnegotiationneeded = async () => {
      if (!initiator) return;
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('offer', { toSocketId: remoteSocketId, offer: pc.localDescription });
      } catch (e) {
        console.error('[WebRTC] negotiationneeded error:', e);
      }
    };

    rtcPeers.current[remoteSocketId] = pc;

    setRemotePeers((prev) => ({
      ...prev,
      [remoteSocketId]: {
        ...(prev[remoteSocketId] || {}),
        username,
        stream:          null,
        videoOn:         true,
        micOn:           true,
        connectionState: 'connecting',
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

  const closePeerConnection = useCallback((remoteSocketId) => {
    const pc = rtcPeers.current[remoteSocketId];
    if (pc) { pc.close(); delete rtcPeers.current[remoteSocketId]; }
    delete iceBuffer.current[remoteSocketId];
    setRemotePeers((prev) => {
      const next = { ...prev };
      delete next[remoteSocketId];
      return next;
    });
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // Fetch room data
  // ─────────────────────────────────────────────────────────────────────────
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
        if (data.problems?.length > 0) {
          setCurrentProblem(data.problems[data.activeProblemIndex ?? 0]?.problem);
        }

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
  }, [roomId, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─────────────────────────────────────────────────────────────────────────
  // Socket.IO + WebRTC setup
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket'] });
    socketRef.current = socket;

    const initMedia = async () => {
      let stream = null;

      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      } catch (err) {
        if (['NotAllowedError', 'PermissionDeniedError'].includes(err.name)) {
          toast.error('Please allow camera & microphone access');
        } else if (err.name === 'NotFoundError') {
          toast.error('No camera or microphone found');
        } else {
          try {
            stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
            setIsVideoOn(false);
            isVideoOnRef.current = false;
            toast('Camera busy — audio only', { icon: '🎤' });
          } catch {
            toast.error('Cannot access microphone');
          }
        }
      }

      if (!stream) return;

      stream.getVideoTracks().forEach((t) => { t.enabled = isVideoOnRef.current; });
      stream.getAudioTracks().forEach((t)  => { t.enabled = isMicOnRef.current; });

      localStreamRef.current = stream;
      setLocalStream(stream);

      socket.emit('join-room',       roomId);
      socket.emit('join-room-webrtc', { roomId, username: currentUsername });

      socket.on('existing-peers', ({ peers }) => {
        console.log('[WebRTC] existing peers:', peers);
        peers.forEach(({ socketId, username }) => {
          createPeerConnection(socketId, username, true);
        });
      });

      socket.on('new-peer-joined', ({ socketId, username }) => {
        console.log('[WebRTC] new peer joined:', socketId, username);
        createPeerConnection(socketId, username, false);
      });

      socket.on('offer', async ({ fromSocketId, offer }) => {
        console.log('[WebRTC] received offer from', fromSocketId);
        const pc = rtcPeers.current[fromSocketId]
          || createPeerConnection(fromSocketId, null, false);

        try {
          await pc.setRemoteDescription(new RTCSessionDescription(offer));
          await drainIceBuffer(fromSocketId);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('answer', { toSocketId: fromSocketId, answer: pc.localDescription });
        } catch (e) {
          console.error('[WebRTC] offer handling error:', e);
        }
      });

      socket.on('answer', async ({ fromSocketId, answer }) => {
        console.log('[WebRTC] received answer from', fromSocketId);
        const pc = rtcPeers.current[fromSocketId];
        if (!pc) return;
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(answer));
          await drainIceBuffer(fromSocketId);
        } catch (e) {
          if (e.name !== 'InvalidStateError') console.error('[WebRTC] answer error:', e);
        }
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

      socket.on('peer-left', ({ socketId }) => {
        console.log('[WebRTC] peer left:', socketId);
        closePeerConnection(socketId);
      });

      // FIX: micOn/videoOn toggle only updates state — does NOT unmount RemoteAudio.
      // The RemoteAudio component handles muting via its `isMicOn` prop instead.
      socket.on('peer-video-toggle', ({ socketId, enabled }) => {
        setRemotePeers((prev) => ({
          ...prev,
          [socketId]: { ...(prev[socketId] || {}), videoOn: enabled },
        }));
      });
      socket.on('peer-mic-toggle', ({ socketId, enabled }) => {
        setRemotePeers((prev) => ({
          ...prev,
          [socketId]: { ...(prev[socketId] || {}), micOn: enabled },
        }));
      });
    };

    initMedia();

    socket.on('chat-message',     (msg)  => setMessages((p) => p.some((m) => m.id === msg.id) ? p : [...p, msg]));
    socket.on('output-updated',   ({ output }) => setExecutionOutput(output));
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

    return () => {
      socket.disconnect();
      Object.keys(rtcPeers.current).forEach(closePeerConnection);
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    };
  }, [roomId, currentUsername, createPeerConnection, closePeerConnection, drainIceBuffer]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─────────────────────────────────────────────────────────────────────────
  // Toggle video / mic
  // ─────────────────────────────────────────────────────────────────────────
  const toggleVideo = useCallback(() => {
    const next = !isVideoOnRef.current;
    isVideoOnRef.current = next;
    setIsVideoOn(next);

    const track = localStreamRef.current?.getVideoTracks()[0];
    if (track) {
      track.enabled = next;
    } else if (next) {
      toast.error('No camera available');
      return;
    }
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

  // ─────────────────────────────────────────────────────────────────────────
  // Editor
  // ─────────────────────────────────────────────────────────────────────────
  const handleEditorDidMount = useCallback((editor, monaco) => {
    editorRef.current  = editor;
    monacoRef.current  = monaco;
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

  // ─────────────────────────────────────────────────────────────────────────
  // Chat
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const msg = {
      id:       Date.now() + Math.random(),
      userId:   currentUserId,
      username: currentUsername,
      text:     chatInput.trim(),
      time:     new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    socketRef.current?.emit('chat-message', { roomId, message: msg });
    setMessages((p) => [...p, msg]);
    setChatInput('');
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Run / Submit code
  // ─────────────────────────────────────────────────────────────────────────
  const runCode = async () => {
    if (!editorRef.current) return toast.error('Editor not ready');
    const code = editorRef.current.getValue().trim();
    if (!code) return toast.error('Write some code first');
    setIsRunning(true); setExecutionOutput('Running…');
    try {
      const token = localStorage.getItem('token');
      const res   = await axios.post(`${SOCKET_URL}/api/code/execute`, {
        code, language: selectedLanguage,
        input:     currentProblem?.examples?.[0]?.input || '',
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
        setAcceptedProblems((p) => new Set([...p, currentProblem._id]));
        socketRef.current?.emit('problem-accepted', { roomId, problemId: currentProblem._id });
      } else {
        toast.error(res.data.message || 'Wrong Answer');
        setExecutionOutput(res.data.message || 'Wrong Answer');
      }
    } catch { toast.error('Submission failed'); setExecutionOutput('Submission error'); }
    finally   { setIsSubmitting(false); }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Leave / End meeting
  // ─────────────────────────────────────────────────────────────────────────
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
        clearActiveRoom();
        toast.success('Meeting ended');
        navigate('/dashboard');
      } catch (e) { toast.error(e.response?.data?.message || 'Failed to end meeting'); }
    } else {
      if (!window.confirm('Leave room?')) return;
      try {
        await axios.patch(`${SOCKET_URL}/api/rooms/${roomId}/leave`, {}, { headers: { Authorization: `Bearer ${token}` } });
        clearActiveRoom();
        toast.success('Left room');
        navigate('/dashboard');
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

  // ─────────────────────────────────────────────────────────────────────────
  // Guards
  // ─────────────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center">
      <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
    </div>
  );
  if (!room) return null;

  // ─────────────────────────────────────────────────────────────────────────
  // Derived values
  // ─────────────────────────────────────────────────────────────────────────
  const remotePeerList = Object.entries(remotePeers);
  const totalPeerCount = remotePeerList.length + 1;
  const firstExample   = currentProblem?.examples?.[0];
  const totalProblems  = room.problems?.length || 0;
  const currentIndex   = room.activeProblemIndex ?? 0;
  const isAccepted     = acceptedProblems.has(currentProblem?._id);
  const gridClass      = totalPeerCount === 1 ? 'grid-cols-1' : totalPeerCount <= 4 ? 'grid-cols-2' : 'grid-cols-3';
  const statusDot      = { connected: 'bg-emerald-400', connecting: 'bg-yellow-400 animate-pulse', error: 'bg-red-500' }[collabStatus] ?? 'bg-slate-500';
  const statusTxt      = { connected: 'Live', connecting: 'Connecting…', error: 'Error' }[collabStatus] ?? '';

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col">
      <MainHeader />

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

        {/* ── LEFT — Problem panel ─────────────────────────────────────── */}
        <div className="w-full md:w-72 lg:w-80 bg-slate-900 border-r border-slate-800 flex flex-col">
          <div className="flex-1 p-5 overflow-y-auto">
            <h2 className="text-xl font-bold text-cyan-400 mb-5">Current Problem</h2>

            {currentProblem ? (
              <div className="space-y-5 text-sm">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold text-white mb-2">{currentProblem.title}</h3>
                  {isAccepted && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-700/70 text-green-100 text-xs font-medium rounded-full">
                      <CheckCircle size={14} /> Accepted
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium
                    ${currentProblem.difficulty === 'Easy'   ? 'bg-green-700/40 text-green-300'  : ''}
                    ${currentProblem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300' : ''}
                    ${currentProblem.difficulty === 'Hard'   ? 'bg-red-700/40 text-red-300'       : ''}`}>
                    {currentProblem.difficulty}
                  </span>
                  {currentProblem.tags?.map((tag) => (
                    <span key={tag} className="text-xs bg-cyan-900/40 text-cyan-300 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
                <div className="text-slate-300 prose prose-invert prose-sm max-w-none leading-relaxed">
                  <ReactMarkdown>{currentProblem.description}</ReactMarkdown>
                </div>
                {currentProblem.constraints && (
                  <div>
                    <h4 className="text-sm font-medium text-slate-400 mb-2">Constraints</h4>
                    <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto border border-slate-700">{currentProblem.constraints}</pre>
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
                    <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">{firstExample.input}</pre>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Output</label>
                    <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">{firstExample.output}</pre>
                  </div>
                  {firstExample.explanation && (
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Explanation</label>
                      <div className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs border border-slate-700">{firstExample.explanation}</div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Problem switcher */}
          <div className="border-t border-slate-700 p-5 bg-slate-950">
            <h3 className="text-lg font-semibold text-white mb-4">Problems in Session</h3>
            {totalProblems > 0 && (
              <p className="text-sm text-cyan-300 mb-4 text-center font-medium">
                Question {currentIndex + 1} / {totalProblems}
              </p>
            )}
            {isHost && totalProblems > 1 && (
              <div className="flex gap-3 mb-5">
                <button onClick={() => switchProblem(currentIndex - 1)} disabled={currentIndex === 0}
                  className="flex-1 py-2.5 px-4 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded-lg flex items-center justify-center gap-2 text-sm transition-colors">
                  <ArrowLeft size={16} /> Prev
                </button>
                <button onClick={() => switchProblem(currentIndex + 1)} disabled={currentIndex === totalProblems - 1}
                  className="flex-1 py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg flex items-center justify-center gap-2 text-sm transition-colors">
                  Next <ArrowRight size={16} />
                </button>
              </div>
            )}
            {totalProblems > 0 && (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-2">
                {room.problems.map((p, idx) => {
                  const pid   = p.problem._id;
                  const isCur = idx === currentIndex;
                  const isAcc = acceptedProblems.has(pid);
                  return (
                    <div key={pid} className={`p-3.5 rounded-lg border text-sm transition-colors
                      ${isCur ? 'bg-cyan-900/30 border-cyan-500' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'}`}>
                      <p className="font-medium text-white truncate">{p.problem.title}</p>
                      <div className="flex items-center justify-between mt-1 text-xs">
                        <span className="text-slate-400">{p.problem.difficulty}</span>
                        <span className={`flex items-center gap-1
                          ${isCur && !isAcc ? 'text-cyan-400 font-medium' : ''}
                          ${isAcc           ? 'text-green-400 font-medium' : ''}
                          ${!isCur && !isAcc ? 'text-slate-500' : ''}`}>
                          {isAcc && <CheckCircle size={14} />}
                          {isCur && !isAcc ? 'Active' : isAcc ? 'Accepted' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── MIDDLE — Editor ──────────────────────────────────────────── */}
        <div className="flex-1 bg-slate-950 flex flex-col overflow-hidden">
          <div className="flex-1 relative bg-[#1e1e2e] border-b border-slate-800">

            {/* Toolbar */}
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
                minimap:              { enabled: false },
                fontSize:             15,
                lineNumbers:          'on',
                automaticLayout:      true,
                wordWrap:             'on',
                scrollBeyondLastLine: false,
                smoothScrolling:      true,
                cursorBlinking:       'smooth',
              }}
            />
          </div>

          {/* Test cases */}
          <div className="bg-slate-900 p-5 border-b border-slate-800">
            <h4 className="text-cyan-400 font-semibold mb-4">Test Case & Execution</h4>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-2">Input</label>
                <pre className="bg-slate-950 p-4 rounded-xl text-slate-300 text-sm h-32 overflow-auto border border-slate-700 font-mono">
                  {firstExample?.input || 'No input'}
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
                <pre className={`bg-slate-950 p-4 rounded-xl text-sm h-32 overflow-auto border border-slate-700 font-mono whitespace-pre-wrap
                  ${executionOutput.includes('Accepted')                                                   ? 'text-green-400'  : ''}
                  ${executionOutput.toLowerCase().includes('wrong') || executionOutput.includes('failed')  ? 'text-red-400'    : ''}
                  ${!executionOutput.includes('Accepted') && !executionOutput.toLowerCase().includes('wrong') && !executionOutput.includes('failed') ? 'text-emerald-300' : ''}`}>
                  {executionOutput || 'Run or Submit to see output'}
                </pre>
              </div>
            </div>
          </div>

          {/* Bottom action bar */}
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
                <span className="text-[10px] font-semibold text-emerald-400 tracking-wide uppercase">
                  {totalPeerCount} live
                </span>
              </div>
            </div>

            <div className={`grid ${gridClass} gap-2`} style={{ maxHeight: '220px', overflowY: 'auto' }}>
              {/* Self tile */}
              <VideoTile
                localStream={localStream}
                stream={null}
                username={currentUsername}
                isVideoOn={isVideoOn}
                isMicOn={isMicOn}
                isSelf={true}
                isHost={isHost}
                connectionState={null}
                gradient={hashGradient(currentUsername)}
              />

              {/* Remote peer tiles */}
              {remotePeerList.map(([socketId, peer]) => (
                <div key={socketId}>
                  {/*
                    FIX: RemoteAudio is ALWAYS mounted while the peer exists.
                    Conditional rendering based on micOn was destroying the audio
                    element on mute, which dropped the audio connection entirely.
                    Now we pass isMicOn as a prop and let the component handle
                    muting internally via the `muted` attribute — no unmounting.
                  */}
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
                    isHost={false}
                    connectionState={peer.connectionState}
                    gradient={hashGradient(peer.username || socketId)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Chat */}
          <div className="flex-1 flex flex-col min-h-0 p-5">
            <h3 className="text-lg font-semibold text-white mb-3">💬 Chat</h3>
            <div className="flex-1 bg-slate-950 rounded-2xl p-4 overflow-y-auto space-y-3 text-sm min-h-0">
              {messages.map((msg) => {
                const mine = msg.userId === currentUserId;
                return (
                  <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] px-4 py-3 rounded-2xl break-words shadow-sm
                      ${mine ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-100 rounded-bl-none'}`}>
                      <div className="text-[11px] opacity-80 mb-1 flex items-center gap-1.5">
                        <span className="font-medium">{msg.username}</span>
                        <span className="text-[10px] opacity-60">• {msg.time}</span>
                      </div>
                      <div className="leading-relaxed">{msg.text}</div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
                placeholder="Type a message…"
                className="flex-1 bg-slate-800 border border-slate-700 focus:border-cyan-500 rounded-2xl px-5 py-3 text-sm outline-none placeholder:text-slate-500"
              />
              <button onClick={handleSendChat}
                className="bg-cyan-600 hover:bg-cyan-500 w-12 h-12 flex items-center justify-center rounded-2xl transition-colors">
                <Send size={20} />
              </button>
            </div>
          </div>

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