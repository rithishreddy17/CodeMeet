import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import io from 'socket.io-client';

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
  Signal,
} from 'lucide-react';
import MainHeader from '../components/layout/Header';
import ReactMarkdown from 'react-markdown';

import Editor from '@monaco-editor/react';
import * as Y from 'yjs';
import { MonacoBinding } from 'y-monaco';
import { WebsocketProvider } from 'y-websocket';
import { useUserId, useUsername, useUserDispatch } from '../redux/hooks';

// ─── Constants ────────────────────────────────────────────────────────────────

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

const YJS_SERVER =
  import.meta.env?.VITE_YJS_SERVER ||
  'ws://localhost:1234';

const CURSOR_COLORS = [
  '#06b6d4','#8b5cf6','#10b981','#f59e0b',
  '#ef4444','#3b82f6','#ec4899','#14b8a6',
];

// Avatar accent colours — one per participant slot, cycles
const AVATAR_GRADIENTS = [
  'from-cyan-400 to-blue-600',
  'from-violet-400 to-purple-600',
  'from-emerald-400 to-teal-600',
  'from-amber-400 to-orange-500',
  'from-rose-400 to-pink-600',
  'from-sky-400 to-indigo-500',
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const hashColor = (str) =>
  CURSOR_COLORS[str.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % CURSOR_COLORS.length];
const hashGradient = (str) =>
  AVATAR_GRADIENTS[str.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_GRADIENTS.length];

// ─── RemoteAudio ──────────────────────────────────────────────────────────────
const RemoteAudio = ({ stream, muted }) => {
  const audioRef = useRef(null);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !stream) return;
    const audioStream = new MediaStream();
    stream.getAudioTracks().forEach((t) => audioStream.addTrack(t));
    if (audioStream.getAudioTracks().length === 0) return;
    el.srcObject = audioStream;
    el.muted     = false;
    const playAudio = () => {
      el.play().catch((err) => {
        if (err.name === 'NotAllowedError') {
          const retry = () => { el.play().catch(() => {}); document.removeEventListener('click', retry); };
          document.addEventListener('click', retry, { once: true });
        }
      });
    };
    playAudio();
    return () => { el.srcObject = null; };
  }, [stream]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = !!muted;
  }, [muted]);

  return <audio ref={audioRef} autoPlay playsInline style={{ display: 'none' }} />;
};

// ─── VideoTile — reusable styled tile ────────────────────────────────────────
// CSS-only, zero logic. All interactivity props are passed in.
const VideoTile = ({
  videoRef, stream, username, isVideoOn, isMicOn,
  isSelf, isHost, connectionState, gradient,
}) => {
  const initials = username?.slice(0, 2).toUpperCase() || '??';

  const connBadge = !isSelf && connectionState && connectionState !== 'connected' && (
    <div className={`absolute top-2 left-2 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm
      ${connectionState === 'connecting'   ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' : ''}
      ${connectionState === 'failed'       ? 'bg-red-500/20 text-red-300 border border-red-500/30' : ''}
      ${connectionState === 'disconnected' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' : ''}
    `}>
      <Signal size={9} />
      {connectionState === 'connecting'   && 'connecting…'}
      {connectionState === 'failed'       && 'failed'}
      {connectionState === 'disconnected' && 'reconnecting…'}
    </div>
  );

  return (
    <div className="group relative rounded-xl overflow-hidden bg-[#0d0d18] aspect-video
      ring-1 ring-white/5 hover:ring-cyan-500/30
      shadow-[0_4px_24px_rgba(0,0,0,0.5)]
      transition-all duration-300 hover:shadow-[0_4px_32px_rgba(6,182,212,0.12)]"
    >
      {/* ── Video feed ── */}
      {stream && isVideoOn ? (
        <video
          ref={videoRef}
          autoPlay playsInline muted
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      ) : (
        /* ── Avatar fallback ── */
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3
          bg-gradient-to-br from-[#0d0d18] via-[#111827] to-[#0d0d18]">
          {/* Subtle radial glow behind avatar */}
          <div className={`absolute w-32 h-32 rounded-full bg-gradient-to-br ${gradient} opacity-10 blur-2xl`} />
          <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient}
            flex items-center justify-center text-xl font-bold text-white
            shadow-lg ring-2 ring-white/10`}>
            {initials}
          </div>
          {!isVideoOn && isSelf && (
            <span className="text-[10px] font-medium text-slate-400 tracking-wide uppercase">Camera off</span>
          )}
        </div>
      )}

      {/* ── Scan-line texture overlay (very subtle) ── */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)' }}
      />

      {/* ── Bottom gradient + name bar ── */}
      <div className="absolute bottom-0 left-0 right-0 h-16
        bg-gradient-to-t from-black/80 via-black/40 to-transparent
        flex items-end px-3 pb-2.5 gap-1.5">
        <span className="text-white text-xs font-semibold truncate flex-1 drop-shadow">
          {username || 'User'}
        </span>
        {isSelf && (
          <span className="text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded
            bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 backdrop-blur-sm shrink-0">
            YOU
          </span>
        )}
        {isHost && (
          <span className="text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded
            bg-violet-500/20 text-violet-300 border border-violet-500/30 backdrop-blur-sm shrink-0">
            HOST
          </span>
        )}
      </div>

      {/* ── Mic indicator (top-right) ── */}
      <div className={`absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center
        backdrop-blur-sm transition-colors duration-200
        ${isMicOn
          ? 'bg-white/5 border border-white/10'
          : 'bg-red-500/20 border border-red-500/30'
        }`}>
        {isMicOn
          ? <Mic size={12} className="text-emerald-400" />
          : <MicOff size={12} className="text-red-400" />
        }
      </div>

      {/* ── Connection status badge ── */}
      {connBadge}

      {/* ── Speaking pulse ring (shows when mic is on + video active) ── */}
      {isMicOn && stream && !isSelf && (
        <div className="absolute inset-0 rounded-xl ring-1 ring-cyan-400/0 group-hover:ring-cyan-400/10 transition-all duration-500 pointer-events-none" />
      )}
    </div>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────

const Room = () => {
  const { roomId } = useParams();
  const navigate   = useNavigate();

  // Redux hooks
  const currentUserId   = useUserId();
  const currentUsername = useUsername();
  const { leaveRoom } = useUserDispatch();

  const [room,             setRoom]             = useState(null);
  const [loading,          setLoading]          = useState(true);
  const [currentProblem,   setCurrentProblem]   = useState(null);
  const [acceptedProblems, setAcceptedProblems] = useState(new Set());

  const [executionOutput,  setExecutionOutput]  = useState('');
  const [isRunning,        setIsRunning]        = useState(false);
  const [isSubmitting,     setIsSubmitting]     = useState(false);
  // default language for the code editor (was JavaScript)
  const [selectedLanguage, setSelectedLanguage] = useState('cpp');
  const [editorReady,      setEditorReady]      = useState(false);
  const [yjsStatus,        setYjsStatus]        = useState('connecting');
  const [collaborators,    setCollaborators]    = useState([]);

  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isMicOn,   setIsMicOn]   = useState(true);
  const isVideoOnRef = useRef(true);
  const isMicOnRef   = useRef(true);

  const [remotePeers, setRemotePeers] = useState({});

  const [messages,  setMessages]  = useState([
    { id: 1, username: 'System', text: 'Welcome to CodeTogether! Real-time collab active', time: 'Just now' },
  ]);
  const [chatInput, setChatInput] = useState('');

  // Redux hooks
  const isHost = room?.host?._id?.toString() === currentUserId?.toString();
  const { joinRoom: joinRoomRedux } = useUserDispatch();

  // refs
  const localStreamRef      = useRef(null);
  const myVideoRef          = useRef(null);
  const remoteVideoRefs     = useRef({});
  const peerConnections     = useRef({});
  const iceCandidateBuffer  = useRef({});
  const socketRef           = useRef(null);
  const messagesEndRef      = useRef(null);
  const editorRef           = useRef(null);
  const monacoRef           = useRef(null);
  const yDocRef             = useRef(null);
  const providerRef         = useRef(null);
  const bindingRef          = useRef(null);
  const selectedLanguageRef = useRef(selectedLanguage);

  // ═══════════════════════════════════════════════════════════════════════════
  // Fetch room
  // ═══════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { toast.error('Please login to join room'); navigate('/login'); return; }
        const res      = await axios.get(`http://localhost:5000/api/rooms/${roomId}`, { headers: { Authorization: `Bearer ${token}` } });
        const roomData = res.data?.data || res.data;
        if (!roomData) { toast.error('Room not found'); navigate('/dashboard'); return; }
        setRoom(roomData);
        if (roomData.problems?.length > 0) {
          setCurrentProblem(roomData.problems[roomData.activeProblemIndex ?? 0]?.problem);
        }

        // Join the room (add user to participants)
        try {
          await axios.post(`http://localhost:5000/api/rooms/${roomId}/join`, {}, { headers: { Authorization: `Bearer ${token}` } });
          // Update Redux state and localStorage
          const userStr = localStorage.getItem('user');
          if (userStr) {
            const userData = JSON.parse(userStr);
            userData.activeRoom = roomId;
            localStorage.setItem('user', JSON.stringify(userData));
          }
          // Dispatch Redux action
          joinRoomRedux({ roomId });
        } catch (joinErr) {
          // User might already be in room, which is fine
          if (joinErr.response?.status !== 403) {
            console.warn('Could not join room:', joinErr.message);
          } else {
            // Already in another room error
            toast.error('You are already in another room');
            navigate('/dashboard');
          }
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load room');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [roomId, navigate]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Socket + WebRTC
  // ═══════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    const socket = io('http://localhost:5000');
    socketRef.current = socket;

    const createPeerConnection = (remoteSocketId, username = null, initiator = false) => {
      if (peerConnections.current[remoteSocketId]) return peerConnections.current[remoteSocketId];

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      pc.isMakingOffer = false;
      pc.isPolite      = socket.id > remoteSocketId;

      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'disconnected') pc.restartIce();
      };

      pc.onconnectionstatechange = () => {
        setRemotePeers((prev) => ({
          ...prev,
          [remoteSocketId]: { ...(prev[remoteSocketId] || {}), connectionState: pc.connectionState },
        }));
      };

      const stream = localStreamRef.current;
      if (stream) stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.onicecandidate = ({ candidate }) => {
        if (candidate) socket.emit('ice-candidate', { toSocketId: remoteSocketId, candidate });
      };

      pc.ontrack = ({ track, streams }) => {
        const incomingStream = streams?.[0];
        if (!incomingStream) return;

        setRemotePeers((prev) => ({
          ...prev,
          [remoteSocketId]: {
            ...(prev[remoteSocketId] || {}),
            stream:  incomingStream,
            videoOn: track.kind === 'video' ? track.enabled : (prev[remoteSocketId]?.videoOn ?? true),
            micOn:   track.kind === 'audio' ? track.enabled : (prev[remoteSocketId]?.micOn  ?? true),
          },
        }));

        if (track.kind === 'video') {
          const tryAttach = () => {
            const el = remoteVideoRefs.current[remoteSocketId];
            if (el) {
              if (el.srcObject !== incomingStream) {
                const videoStream = new MediaStream();
                incomingStream.getVideoTracks().forEach((t) => videoStream.addTrack(t));
                el.srcObject = videoStream;
              }
              el.play().catch(() => {});
              return true;
            }
            return false;
          };
          if (!tryAttach()) [100, 500, 1000, 2000].forEach((ms) => setTimeout(tryAttach, ms));
        }
      };

      peerConnections.current[remoteSocketId]    = pc;
      iceCandidateBuffer.current[remoteSocketId] = [];

      if (username) {
        setRemotePeers((prev) => ({ ...prev, [remoteSocketId]: { ...(prev[remoteSocketId] || {}), username } }));
      }

      if (initiator) {
        pc.isMakingOffer = true;
        pc.createOffer()
          .then((o) => pc.setLocalDescription(o))
          .then(() => socket.emit('offer', { toSocketId: remoteSocketId, offer: pc.localDescription }))
          .catch((e) => console.error('[PC] offer failed:', e))
          .finally(() => { pc.isMakingOffer = false; });
      }

      return pc;
    };

    const initWebRTC = async () => {
      let localMediaStream = null;
      try {
        localMediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (localMediaStream.getVideoTracks().length === 0) throw new Error('no-video-track');
      } catch (err) {
        if (err.name === 'NotReadableError' || err.name === 'TrackStartError' || err.message === 'no-video-track') {
          toast.error('Camera busy → joining with 🎤 MIC ONLY');
          try { localMediaStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true }); }
          catch { toast.error('Could not access microphone either'); return; }
          setIsVideoOn(false); isVideoOnRef.current = false;
        } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          toast.error('Permission denied – allow camera/microphone in browser settings'); return;
        } else if (err.name === 'NotFoundError') {
          toast.error('No camera or microphone found'); return;
        } else {
          toast.error('Media access failed'); return;
        }
      }

      const vt = localMediaStream.getVideoTracks()[0];
      const at = localMediaStream.getAudioTracks()[0];
      if (vt) vt.enabled = isVideoOnRef.current;
      if (at) at.enabled = isMicOnRef.current;
      localStreamRef.current = localMediaStream;

      if (myVideoRef.current) {
        myVideoRef.current.srcObject = localMediaStream;
        myVideoRef.current.muted     = true;
        myVideoRef.current.play().catch(() => {});
      }

      socket.emit('join-room-webrtc', { roomId, username: currentUsername });

      socket.on('existing-peers', ({ peers }) => {
        peers.forEach(({ socketId, username }) => {
          if (socketId !== socket.id) createPeerConnection(socketId, username, true);
        });
      });

      socket.on('new-peer-joined', ({ socketId, username }) => {
        if (socketId !== socket.id) createPeerConnection(socketId, username, false);
      });

      socket.on('offer', async ({ fromSocketId, offer }) => {
        let pc = peerConnections.current[fromSocketId];
        if (!pc) pc = createPeerConnection(fromSocketId, null, false);
        const offerCollision = pc.isMakingOffer || pc.signalingState !== 'stable';
        if (!pc.isPolite && offerCollision) return;
        try {
          if (offerCollision) { await pc.setLocalDescription({ type: 'rollback' }); iceCandidateBuffer.current[fromSocketId] = []; }
          await pc.setRemoteDescription(new RTCSessionDescription(offer));
          const buffered = iceCandidateBuffer.current[fromSocketId] || [];
          iceCandidateBuffer.current[fromSocketId] = [];
          for (const c of buffered) await pc.addIceCandidate(new RTCIceCandidate(c)).catch(console.error);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('answer', { toSocketId: fromSocketId, answer: pc.localDescription });
        } catch (e) { console.error('[OFFER] failed:', e); }
      });

      socket.on('answer', async ({ fromSocketId, answer }) => {
        const pc = peerConnections.current[fromSocketId];
        if (!pc || pc.signalingState !== 'have-local-offer') return;
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(answer));
          const buffered = iceCandidateBuffer.current[fromSocketId] || [];
          iceCandidateBuffer.current[fromSocketId] = [];
          for (const c of buffered) await pc.addIceCandidate(new RTCIceCandidate(c)).catch(console.error);
        } catch (e) { if (e.name !== 'InvalidStateError') console.error('[ANSWER] failed:', e); }
      });

      socket.on('ice-candidate', ({ fromSocketId, candidate }) => {
        if (!candidate) return;
        const pc = peerConnections.current[fromSocketId];
        if (!pc) return;
        if (pc.remoteDescription?.type) {
          pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(console.error);
        } else {
          if (!iceCandidateBuffer.current[fromSocketId]) iceCandidateBuffer.current[fromSocketId] = [];
          iceCandidateBuffer.current[fromSocketId].push(candidate);
        }
      });

      socket.on('peer-left', ({ socketId }) => {
        peerConnections.current[socketId]?.close();
        delete peerConnections.current[socketId];
        delete iceCandidateBuffer.current[socketId];
        setRemotePeers((prev) => { const u = { ...prev }; delete u[socketId]; return u; });
      });

      socket.on('peer-video-toggle', ({ socketId, enabled }) => {
        setRemotePeers((prev) => ({ ...prev, [socketId]: { ...(prev[socketId] || {}), videoOn: enabled } }));
      });

      socket.on('peer-mic-toggle', ({ socketId, enabled }) => {
        setRemotePeers((prev) => ({ ...prev, [socketId]: { ...(prev[socketId] || {}), micOn: enabled } }));
      });
    };

    initWebRTC();

    socket.emit('join-room', roomId);
    socket.on('chat-message',    (msg)                             => setMessages((prev) => prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    socket.on('output-updated',  ({ output })                      => setExecutionOutput(output));
    socket.on('problem-accepted',({ problemId })                   => setAcceptedProblems((prev) => new Set([...prev, problemId])));
    socket.on('problem-switched',({ activeProblemIndex, problem }) => { setRoom((p) => ({ ...p, activeProblemIndex })); setCurrentProblem(problem); });
    socket.on('language-changed',({ language })                    => setSelectedLanguage(language));
    socket.on('meeting-ended', () => {
      // Clear user activeRoom from localStorage and Redux
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const userData = JSON.parse(userStr);
        userData.activeRoom = null;
        localStorage.setItem('user', JSON.stringify(userData));
      }
      leaveRoom();
      toast.error('Host ended the meeting. Returning to dashboard...', { duration: 3000 });
      setTimeout(() => navigate('/dashboard'), 1000);
    });

    return () => {
      socket.disconnect();
      Object.values(peerConnections.current).forEach((pc) => pc?.close());
      peerConnections.current    = {};
      iceCandidateBuffer.current = {};
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    };
  }, [roomId, currentUsername]); // eslint-disable-line react-hooks/exhaustive-deps

  // ═══════════════════════════════════════════════════════════════════════════
  // Yjs setup
  // ═══════════════════════════════════════════════════════════════════════════

  const setupYjs = useCallback(() => {
    if (bindingRef.current)  { bindingRef.current.destroy();  bindingRef.current  = null; }
    if (providerRef.current) { providerRef.current.destroy(); providerRef.current = null; }
    if (yDocRef.current)     { yDocRef.current.destroy();     yDocRef.current     = null; }
    if (!editorRef.current || !monacoRef.current) return;

    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const ydoc   = new Y.Doc();
    yDocRef.current = ydoc;

    const provider = new WebsocketProvider(YJS_SERVER, `codetogether-room-${roomId}`, ydoc, {
      connect: true, maxBackoffTime: 30_000, resyncInterval: 10_000,
    });
    providerRef.current = provider;

    provider.on('status', ({ status }) => {
      setYjsStatus(status);
      if (status === 'connected')    toast.success('Editor synced ✓',               { id: 'yjs', duration: 2000 });
      if (status === 'disconnected') toast.error('Editor lost sync — reconnecting…', { id: 'yjs', duration: 3000 });
    });

    provider.awareness.setLocalStateField('user', { name: currentUsername, color: hashColor(currentUsername) });
    provider.awareness.on('change', () => {
      setCollaborators(
        Array.from(provider.awareness.getStates().values())
          .filter((s) => s.user)
          .map((s) => ({ name: s.user.name, color: s.user.color }))
      );
    });

    const ytext = ydoc.getText('monaco');
    const model = editor.getModel();
    if (!model) { toast.error('Editor model not ready'); return; }

    provider.once('synced', (ok) => {
      if (ok && ytext.length === 0) {
        ytext.insert(0, '// Welcome to collaborative coding!\n// Everyone in this room shares this editor.\n\n');
      }
    });

    bindingRef.current = new MonacoBinding(ytext, model, new Set([editor]), provider.awareness);
    monaco.editor.setModelLanguage(model, selectedLanguageRef.current);
    setEditorReady(true);
  }, [roomId, currentUsername]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      setEditorReady(false);
      bindingRef.current?.destroy();
      providerRef.current?.destroy();
      yDocRef.current?.destroy();
    };
  }, [roomId]);

  const handleEditorDidMount = useCallback((editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    setupYjs();
  }, [setupYjs]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Language change
  // ═══════════════════════════════════════════════════════════════════════════

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    selectedLanguageRef.current = newLang;
    setSelectedLanguage(newLang);
    if (editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel();
      if (model) monacoRef.current.editor.setModelLanguage(model, newLang);
    }
    socketRef.current?.emit('language-changed', { roomId, language: newLang });
  };

  useEffect(() => {
    selectedLanguageRef.current = selectedLanguage;
    if (editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel();
      if (model) monacoRef.current.editor.setModelLanguage(model, selectedLanguage);
    }
  }, [selectedLanguage]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Toggle refs + track enable/disable
  // ═══════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    isVideoOnRef.current = isVideoOn;
    isMicOnRef.current   = isMicOn;
    if (!localStreamRef.current) return;
    const vt = localStreamRef.current.getVideoTracks()[0];
    const at = localStreamRef.current.getAudioTracks()[0];
    if (vt) vt.enabled = isVideoOn;
    if (at) at.enabled = isMicOn;
  }, [isVideoOn, isMicOn]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Attach remote VIDEO streams
  // ═══════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    Object.entries(remotePeers).forEach(([socketId, peer]) => {
      const el = remoteVideoRefs.current[socketId];
      if (!el || !peer.stream) return;
      const videoTracks = peer.stream.getVideoTracks();
      if (videoTracks.length === 0) return;
      const videoStream = new MediaStream();
      videoTracks.forEach((t) => videoStream.addTrack(t));
      if (el.srcObject?.id !== videoStream.id) {
        el.srcObject = videoStream;
        el.play().catch(() => {});
      }
    });
  }, [remotePeers]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Chat scroll
  // ═══════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Toggles
  // ═══════════════════════════════════════════════════════════════════════════

  const toggleVideo = () => {
    const newState = !isVideoOn;
    setIsVideoOn(newState); isVideoOnRef.current = newState;
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (track) track.enabled = newState;
    else if (newState) toast.error('No camera available');
    socketRef.current?.emit('video-toggle', { roomId, enabled: newState });
  };

  const toggleMic = () => {
    const newState = !isMicOn;
    setIsMicOn(newState); isMicOnRef.current = newState;
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) track.enabled = newState;
    socketRef.current?.emit('mic-toggle', { roomId, enabled: newState });
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Chat
  // ═══════════════════════════════════════════════════════════════════════════

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const message = {
      id: Date.now() + Math.random(), userId: currentUserId, username: currentUsername,
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    socketRef.current?.emit('chat-message', { roomId, message });
    setMessages((prev) => [...prev, message]);
    setChatInput('');
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Run / Submit
  // ═══════════════════════════════════════════════════════════════════════════

  const runCode = async () => {
    if (!editorRef.current || !editorReady) return toast.error('Editor not ready');
    const code = editorRef.current.getValue().trim();
    if (!code) return toast.error('Please write some code');
    setIsRunning(true); setExecutionOutput('Running...');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/code/execute', {
        code, language: selectedLanguage,
        input: currentProblem?.examples?.[0]?.input || '',
        problemId: currentProblem?._id,
      }, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) {
        const output = res.data.output?.trim() || '(no output)';
        setExecutionOutput(output);
        socketRef.current?.emit('output-updated', { output, roomId });
        toast.success('Executed successfully');
      } else { setExecutionOutput(res.data.error || 'Execution failed'); toast.error('Execution error'); }
    } catch { setExecutionOutput('Network or server error'); toast.error('Failed to run code'); }
    finally  { setIsRunning(false); }
  };

  const submitCode = async () => {
    if (!editorRef.current || !editorReady) return toast.error('Editor not ready');
    const code = editorRef.current.getValue().trim();
    if (!code) return toast.error('Please write some code');
    setIsSubmitting(true); setExecutionOutput('Submitting… Checking all test cases…');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/code/submit', {
        code, language: selectedLanguage, problemId: currentProblem?._id,
      }, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success && res.data.verdict === 'Accepted') {
        toast.success('Accepted! 🎉', { duration: 5000 });
        setExecutionOutput('Accepted ✓\nAll test cases passed');
        setAcceptedProblems((prev) => new Set([...prev, currentProblem._id]));
        socketRef.current?.emit('problem-accepted', { roomId, problemId: currentProblem._id });
      } else {
        toast.error(res.data.message || 'Wrong Answer');
        setExecutionOutput(res.data.message || 'Wrong Answer\nSome test cases failed');
      }
    } catch { toast.error('Submission failed'); setExecutionOutput('Submission error – check console'); }
    finally  { setIsSubmitting(false); }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Room management
  // ═══════════════════════════════════════════════════════════════════════════

  const handleLeaveOrEnd = async () => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }
    if (isHost) {
      if (!window.confirm('End meeting for everyone?')) return;
      try {
        await axios.patch(`http://localhost:5000/api/rooms/${roomId}/end`, {}, { headers: { Authorization: `Bearer ${token}` } });
        // Clear user activeRoom
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const userData = JSON.parse(userStr);
          userData.activeRoom = null;
          localStorage.setItem('user', JSON.stringify(userData));
        }
        leaveRoom();
        toast.success('Meeting ended for everyone');
        navigate('/dashboard');
      } catch (err) { toast.error(err.response?.data?.message || 'Failed to end meeting'); }
    } else {
      if (!window.confirm('Leave room?')) return;
      try {
        await axios.patch(`http://localhost:5000/api/rooms/${roomId}/leave`, {}, { headers: { Authorization: `Bearer ${token}` } });
        // Clear user activeRoom
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const userData = JSON.parse(userStr);
          userData.activeRoom = null;
          localStorage.setItem('user', JSON.stringify(userData));
        }
        leaveRoom();
        toast.success('You left the room');
        navigate('/dashboard');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to leave room');
      }
    }
  };

  const switchProblem = async (newIndex) => {
    if (!room?.problems || newIndex < 0 || newIndex >= room.problems.length) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.patch(`http://localhost:5000/api/rooms/${roomId}/active-problem`,
        { index: newIndex }, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) {
        setRoom((prev) => ({ ...prev, activeProblemIndex: newIndex }));
        setCurrentProblem(room.problems[newIndex]?.problem);
        socketRef.current?.emit('problem-switched', { roomId, activeProblemIndex: newIndex, problem: room.problems[newIndex]?.problem });
        toast.success(`Switched to problem ${newIndex + 1}`);
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to switch problem'); }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // ── PARTICIPANTS RENDER (CSS only redesign) ───────────────────────────────
  // ═══════════════════════════════════════════════════════════════════════════

  const totalPeerCount = Object.keys(remotePeers).length + 1; // +1 for self

  const renderParticipants = () => {
    // Layout: 1 peer → full width; 2 → side by side; 3+ → 2-col grid
    const gridClass =
      totalPeerCount === 1 ? 'grid-cols-1' :
      totalPeerCount === 2 ? 'grid-cols-2' :
      'grid-cols-2';

    return (
      <div className={`grid ${gridClass} gap-2 max-h-[200px] overflow-auto`}>

        {/* ── Self tile ── */}
        <VideoTile
          videoRef={myVideoRef}
          stream={localStreamRef.current}
          username={currentUsername}
          isVideoOn={isVideoOn}
          isMicOn={isMicOn}
          isSelf={true}
          isHost={isHost}
          connectionState={null}
          gradient={hashGradient(currentUsername)}
        />

        {/* ── Remote tiles ── */}
        {Object.entries(remotePeers).map(([socketId, peer]) => (
          <div key={socketId}>
            {/* Audio — hidden, handles sound */}
            <RemoteAudio stream={peer.stream} muted={!peer.micOn} />

            <VideoTile
              videoRef={(el) => {
                if (el) remoteVideoRefs.current[socketId] = el;
                else    delete remoteVideoRefs.current[socketId];
              }}
              stream={peer.stream}
              username={peer.username}
              isVideoOn={peer.videoOn ?? true}
              isMicOn={peer.micOn ?? true}
              isSelf={false}
              isHost={false}
              connectionState={peer.connectionState}
              gradient={hashGradient(peer.username || socketId)}
            />
          </div>
        ))}
      </div>
    );
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Guards
  // ═══════════════════════════════════════════════════════════════════════════

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }
  if (!room) return null;

  const firstExample          = currentProblem?.examples?.[0];
  const totalProblems         = room.problems?.length || 0;
  const currentIndex          = room.activeProblemIndex ?? 0;
  const currentQuestionNumber = currentIndex + 1;
  const isAccepted            = acceptedProblems.has(currentProblem?._id);

  const yjsDot   = { connected: 'bg-emerald-400', connecting: 'bg-yellow-400 animate-pulse', disconnected: 'bg-red-400 animate-pulse', error: 'bg-red-600' }[yjsStatus] ?? 'bg-slate-500';
  const yjsLabel = { connected: 'Synced', connecting: 'Connecting…', disconnected: 'Reconnecting…', error: 'Sync error' }[yjsStatus] ?? '';

  // ═══════════════════════════════════════════════════════════════════════════
  // Render
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col">
      <MainHeader />

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

        {/* ── LEFT ─────────────────────────────────────────────────────── */}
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
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${currentProblem.difficulty === 'Easy' ? 'bg-green-700/40 text-green-300' : currentProblem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300' : 'bg-red-700/40 text-red-300'}`}>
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
                  <div className="mt-6">
                    <h4 className="text-sm font-medium text-slate-400 mb-2">Constraints</h4>
                    <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto border border-slate-700">{currentProblem.constraints}</pre>
                  </div>
                )}
              </div>
            ) : <p className="text-slate-400 text-sm">No problem assigned yet</p>}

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

          <div className="border-t border-slate-700 p-5 bg-slate-950">
            <h3 className="text-lg font-semibold text-white mb-4">Problems in Session</h3>
            {totalProblems > 0 && <p className="text-sm text-cyan-300 mb-4 text-center font-medium">Question {currentQuestionNumber} / {totalProblems}</p>}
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
                  const problemId = p.problem._id;
                  const isCurrent = idx === currentIndex;
                  const isProbAccepted = acceptedProblems.has(problemId);
                  const statusText  = isCurrent && !isProbAccepted ? 'Active' : isProbAccepted ? 'Accepted' : 'Pending';
                  const statusClass = isCurrent && !isProbAccepted ? 'text-cyan-400 font-medium' : isProbAccepted ? 'text-green-400 font-medium' : 'text-slate-500';
                  return (
                    <div key={problemId} className={`p-3.5 rounded-lg border text-sm transition-colors ${isCurrent ? 'bg-cyan-900/30 border-cyan-500' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'}`}>
                      <p className="font-medium text-white truncate">{p.problem.title}</p>
                      <div className="flex items-center justify-between mt-1 text-xs">
                        <span className="text-slate-400">{p.problem.difficulty}</span>
                        <span className={`flex items-center gap-1 ${statusClass}`}>
                          {statusText === 'Accepted' && <CheckCircle size={14} />}{statusText}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── MIDDLE ───────────────────────────────────────────────────── */}
        <div className="flex-1 bg-slate-950 flex flex-col overflow-hidden">
          <div className="flex-1 relative bg-[#1e1e2e] border-b border-slate-800">
            <div className="absolute top-3 right-4 z-10 flex items-center gap-3">
              {collaborators.length > 0 && (
                <div className="flex items-center gap-1">
                  {collaborators.slice(0, 5).map((c, i) => (
                    <div key={i} title={c.name}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white border border-slate-700"
                      style={{ backgroundColor: c.color }}>
                      {c.name.slice(0, 1).toUpperCase()}
                    </div>
                  ))}
                  {collaborators.length > 5 && (
                    <div className="w-6 h-6 rounded-full bg-slate-600 flex items-center justify-center text-[10px] text-white border border-slate-700">
                      +{collaborators.length - 5}
                    </div>
                  )}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-xs text-slate-400" title={`Editor sync: ${yjsLabel}`}>
                <span className={`w-2 h-2 rounded-full ${yjsDot}`} />
                <span className="hidden sm:inline">{yjsLabel}</span>
              </div>
              <select value={selectedLanguage} onChange={handleLanguageChange} disabled={!editorReady}
                className="bg-slate-800 text-white border border-slate-600 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-cyan-500">
                {LANGUAGE_OPTIONS.map((lang) => <option key={lang.value} value={lang.value}>{lang.label}</option>)}
              </select>
            </div>
            {!editorReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-20 gap-4">
                <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
                <p className="text-slate-300 text-lg">Loading collaborative editor…</p>
              </div>
            )}
            <Editor height="100%" language={selectedLanguage} theme="vs-dark" onMount={handleEditorDidMount}
              options={{ minimap: { enabled: false }, fontSize: 15, lineNumbers: 'on', automaticLayout: true, wordWrap: 'on', scrollBeyondLastLine: false, smoothScrolling: true, cursorBlinking: 'smooth', readOnly: !editorReady }} />
          </div>

          <div className="bg-slate-900 p-5 border-b border-slate-800">
            <h4 className="text-cyan-400 font-semibold mb-4">Test Case & Execution</h4>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-2">Input</label>
                <pre className="bg-slate-950 p-4 rounded-xl text-slate-300 text-sm h-32 overflow-auto border border-slate-700 font-mono">{firstExample?.input || 'No input provided'}</pre>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-2">Expected Output</label>
                <pre className="bg-slate-950 p-4 rounded-xl text-slate-300 text-sm h-32 overflow-auto border border-slate-700 font-mono">{firstExample?.output || 'No expected output'}</pre>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-2 flex items-center justify-between">
                  Your Output {(isRunning || isSubmitting) && <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />}
                </label>
                <pre className={`bg-slate-950 p-4 rounded-xl text-sm h-32 overflow-auto border border-slate-700 font-mono whitespace-pre-wrap ${executionOutput.includes('Accepted') ? 'text-green-400' : executionOutput.toLowerCase().includes('wrong') || executionOutput.includes('failed') ? 'text-red-400' : 'text-emerald-300'}`}>
                  {executionOutput || 'Run or Submit to see output'}
                </pre>
              </div>
            </div>
          </div>

          <div className="h-16 bg-slate-900 border-t border-slate-800 flex items-center px-6 shrink-0">
            <div className="flex gap-4">
              <button onClick={runCode} disabled={isRunning || isSubmitting || !currentProblem || !editorReady}
                className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all">
                {isRunning ? <Loader2 className="w-5 h-5 animate-spin" /> : '▶ Run Code'}
              </button>
              <button onClick={submitCode} disabled={isSubmitting || isRunning || !currentProblem || !editorReady}
                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all">
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Solution'}
              </button>
            </div>
            <div className="flex-1" />
            <div className="flex items-center gap-6">
              <button onClick={toggleVideo} className="p-3 hover:bg-slate-800 rounded-xl transition-colors" title={isVideoOn ? 'Turn camera off' : 'Turn camera on'}>
                {isVideoOn ? <Video size={24} className="text-white" /> : <VideoOff size={24} className="text-red-400" />}
              </button>
              <button onClick={toggleMic} className="p-3 hover:bg-slate-800 rounded-xl transition-colors" title={isMicOn ? 'Mute mic' : 'Unmute mic'}>
                {isMicOn ? <Mic size={24} className="text-white" /> : <MicOff size={24} className="text-red-400" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── RIGHT ────────────────────────────────────────────────────── */}
        <div className="w-full md:w-96 lg:w-[380px] bg-slate-900 border-l border-slate-800 flex flex-col overflow-hidden">

          {/* ── Participants header + video grid ── */}
          <div className="p-4 border-b border-slate-800 bg-[#0d0d18]">
            {/* Header row */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                  <Users size={14} className="text-cyan-400" />
                </div>
                <span className="text-sm font-semibold text-white">Participants</span>
              </div>
              {/* Live pill */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-semibold text-emerald-400 tracking-wide uppercase">
                  {totalPeerCount} live
                </span>
              </div>
            </div>

            {/* Video grid */}
            {renderParticipants()}
          </div>

          {/* ── Chat ── */}
          <div className="flex-1 flex flex-col min-h-0 p-5">
            <h3 className="text-lg font-semibold text-white mb-3">💬 Chat</h3>
            <div className="flex-1 bg-slate-950 rounded-2xl p-4 overflow-y-auto space-y-3 text-sm" style={{ maxHeight: 'calc(100vh - 280px)' }}>
              {messages.map((msg) => {
                const isMyMessage = msg.userId === currentUserId;
                return (
                  <div key={msg.id} className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] px-4 py-3 rounded-2xl break-words shadow-sm ${isMyMessage ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-100 rounded-bl-none'}`}>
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
              <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
                placeholder="Type a message..."
                className="flex-1 bg-slate-800 border border-slate-700 focus:border-cyan-500 rounded-2xl px-5 py-3 text-sm outline-none placeholder:text-slate-500"
              />
              <button onClick={handleSendChat} className="bg-cyan-600 hover:bg-cyan-500 w-12 h-12 flex items-center justify-center rounded-2xl transition-colors">
                <Send size={20} />
              </button>
            </div>
          </div>

          <div className="p-5 border-t border-slate-700">
            <button onClick={handleLeaveOrEnd}
              className={`w-full py-3.5 rounded-2xl font-medium flex items-center justify-center gap-2 transition-all ${isHost ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}>
              {isHost ? <><X size={20} /> End Meeting</> : <><LogOut size={20} /> Leave Room</>}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Room;