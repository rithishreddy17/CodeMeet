import { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';
import ReactMarkdown from 'react-markdown';

import Editor from '@monaco-editor/react';
import * as Y from 'yjs';
import { MonacoBinding } from 'y-monaco';
import { WebsocketProvider } from 'y-websocket';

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

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getCurrentUserId = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?._id || user?.id || null;
  } catch { return null; }
};

const getCurrentUsername = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.username || 'You';
  } catch { return 'You'; }
};

// ─── Component ────────────────────────────────────────────────────────────────

const Room = () => {
  const { roomId } = useParams();
  const navigate   = useNavigate();

  const [room,             setRoom]             = useState(null);
  const [loading,          setLoading]          = useState(true);
  const [currentProblem,   setCurrentProblem]   = useState(null);
  const [acceptedProblems, setAcceptedProblems] = useState(new Set());

  const [executionOutput,  setExecutionOutput]  = useState('');
  const [isRunning,        setIsRunning]        = useState(false);
  const [isSubmitting,     setIsSubmitting]     = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [editorReady,      setEditorReady]      = useState(false);

  const [isVideoOn,   setIsVideoOn]   = useState(true);
  const [isMicOn,     setIsMicOn]     = useState(true);
  const [localStream, setLocalStream] = useState(null);
  const [remotePeers, setRemotePeers] = useState({});

  const [messages,  setMessages]  = useState([
    { id: 1, username: 'System', text: 'Welcome to CodeTogether! Real-time collab active', time: 'Just now' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const currentUserId   = getCurrentUserId();
  const currentUsername = getCurrentUsername();
  const isHost = room?.host?._id?.toString() === currentUserId?.toString();

  // refs
  const localStreamRef     = useRef(null);
  const myVideoRef         = useRef(null);
  const remoteVideoRefs    = useRef({});
  const peerConnections    = useRef({});
  const iceCandidateBuffer = useRef({});   // buffer ICE candidates before remoteDescription is set
  const socketRef          = useRef(null);
  const editorRef          = useRef(null);
  const monacoRef          = useRef(null);
  const yDocRef            = useRef(null);
  const providerRef        = useRef(null);
  const bindingRef         = useRef(null);
  const messagesEndRef     = useRef(null);

  // ═══════════════════════════════════════════════════════════════════════════
  // Fetch room
  // ═══════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { toast.error('Please login to join room'); navigate('/login'); return; }
        const res      = await axios.get(`http://localhost:5000/api/rooms/${roomId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const roomData = res.data?.data || res.data;
        if (!roomData) { toast.error('Room not found'); navigate('/dashboard'); return; }
        setRoom(roomData);
        if (roomData.problems?.length > 0) {
          const activeIdx = roomData.activeProblemIndex ?? 0;
          setCurrentProblem(roomData.problems[activeIdx]?.problem);
        }
      } catch (err) {
        console.error('Room fetch error:', err);
        toast.error(err.response?.data?.message || 'Failed to load room');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [roomId, navigate]);

  // ═══════════════════════════════════════════════════════════════════════════
  // createPeerConnection — synchronous, matches working reference.
  // Additions vs reference: TURN server, ICE candidate buffering, retry attach.
  // ═══════════════════════════════════════════════════════════════════════════

  const createPeerConnection = (remoteSocketId, username = null, initiator = false) => {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    // Perfect-negotiation role flags (same as reference)
    pc.isMakingOffer = false;
    pc.isPolite      = socketRef.current.id > remoteSocketId;

    pc.oniceconnectionstatechange = () => {
      console.log(`[ICE] ${remoteSocketId} → ${pc.iceConnectionState}`);
      if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'disconnected') {
        console.warn(`ICE failed — restarting for ${remoteSocketId}`);
        pc.restartIce();
      }
    };

    pc.onconnectionstatechange = () => {
      console.log(`[CONN] ${remoteSocketId} → ${pc.connectionState}`);
      if (pc.connectionState === 'connected') console.log(`✅ CONNECTED with ${remoteSocketId}`);
      setRemotePeers((prev) => ({
        ...prev,
        [remoteSocketId]: {
          ...(prev[remoteSocketId] || {}),
          connectionState: pc.connectionState,
        },
      }));
    };

    // Add local tracks once
    const stream = localStreamRef.current;
    if (stream) stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit('ice-candidate', { toSocketId: remoteSocketId, candidate: event.candidate });
      }
    };

    pc.ontrack = (event) => {
      if (!event.streams?.[0]) return;
      const incomingStream = event.streams[0];
      console.log(`[ONTRACK] ${remoteSocketId} received ${event.track.kind}`);

      // Match reference exactly: always set videoOn/micOn true on track arrival
      setRemotePeers((prev) => ({
        ...prev,
        [remoteSocketId]: {
          ...(prev[remoteSocketId] || {}),
          stream:  incomingStream,
          videoOn: event.track.kind === 'video' ? event.track.enabled : true,
          micOn:   event.track.kind === 'audio' ? event.track.enabled : true,
        },
      }));

      // The remotePeers useEffect will attach the stream to the video element
    };

    peerConnections.current[remoteSocketId] = pc;

    if (username) {
      setRemotePeers((prev) => ({
        ...prev,
        [remoteSocketId]: { ...(prev[remoteSocketId] || {}), username },
      }));
    }

    // Initiator sends offer (same promise chain as reference)
    if (initiator) {
      pc.isMakingOffer = true;
      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .then(() => {
          socketRef.current.emit('offer', { toSocketId: remoteSocketId, offer: pc.localDescription });
        })
        .catch((e) => console.error('Offer creation failed:', e))
        .finally(() => { pc.isMakingOffer = false; });
    }

    return pc;
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Socket + WebRTC init
  // ═══════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    socketRef.current = io('http://localhost:5000');

    const initWebRTC = async () => {
      let localMediaStream = null;

      try {
        localMediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (localMediaStream.getVideoTracks().length === 0) throw new Error('no-video-track');
        console.log(`[MEDIA] ${currentUsername} → FULL VIDEO + MIC`);
      } catch (err) {
        console.error('[MEDIA ERROR]', err);
        if (err.name === 'NotReadableError' || err.name === 'TrackStartError' || err.message === 'no-video-track') {
          toast.error('Camera busy → joining with 🎤 MIC ONLY');
          try {
            localMediaStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
          } catch {
            toast.error('Could not access microphone either');
            return;
          }
          setIsVideoOn(false);
          console.log(`[MEDIA] ${currentUsername} → MIC ONLY`);
        } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          toast.error('Permission denied – allow camera/microphone in browser settings');
          return;
        } else if (err.name === 'NotFoundError') {
          toast.error('No camera or microphone found');
          return;
        } else {
          toast.error('Media access failed');
          return;
        }
      }

      // Apply initial toggle states
      localMediaStream.getVideoTracks()[0] && (localMediaStream.getVideoTracks()[0].enabled = isVideoOn);
      localMediaStream.getAudioTracks()[0]  && (localMediaStream.getAudioTracks()[0].enabled  = isMicOn);

      localStreamRef.current = localMediaStream;
      setLocalStream(localMediaStream);

      if (myVideoRef.current) {
        myVideoRef.current.srcObject = localMediaStream;
        myVideoRef.current.play().catch(() => {});
      }

      // Join AFTER media is ready
      socketRef.current.emit('join-room-webrtc', { roomId, username: currentUsername });

      // existing-peers: we just joined, initiate offers to everyone already here
      socketRef.current.on('existing-peers', ({ peers }) => {
        peers.forEach(({ socketId, username }) => {
          if (socketId !== socketRef.current.id) {
            createPeerConnection(socketId, username, true);
          }
        });
      });

      // new-peer-joined: someone else joined after us, THEY will initiate to us
      socketRef.current.on('new-peer-joined', ({ socketId, username }) => {
        if (socketId !== socketRef.current.id) {
          createPeerConnection(socketId, username, false);
        }
      });

      // Offer handler — perfect negotiation with ICE buffer flush
      socketRef.current.on('offer', async ({ fromSocketId, offer }) => {
        let pc = peerConnections.current[fromSocketId];
        if (!pc) pc = createPeerConnection(fromSocketId, null, false);

        const offerCollision = pc.isMakingOffer || pc.signalingState !== 'stable';
        const ignoreOffer    = !pc.isPolite && offerCollision;
        if (ignoreOffer) {
          console.log('[OFFER] Ignoring due to glare (impolite peer)');
          return;
        }

        try {
          if (offerCollision) {
            await pc.setLocalDescription({ type: 'rollback' });
            iceCandidateBuffer.current[fromSocketId] = [];
          }
          await pc.setRemoteDescription(new RTCSessionDescription(offer));

          // Flush buffered ICE candidates now that remoteDescription is set
          const buffered = iceCandidateBuffer.current[fromSocketId] || [];
          for (const c of buffered) {
            await pc.addIceCandidate(new RTCIceCandidate(c)).catch(console.error);
          }
          iceCandidateBuffer.current[fromSocketId] = [];

          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socketRef.current.emit('answer', { toSocketId: fromSocketId, answer: pc.localDescription });
        } catch (e) {
          console.error('[OFFER] Handling failed:', e);
        }
      });

      // Answer handler
      socketRef.current.on('answer', async ({ fromSocketId, answer }) => {
        const pc = peerConnections.current[fromSocketId];
        if (!pc) return;

        if (pc.signalingState === 'stable') {
          console.warn('[ANSWER] Already stable, ignoring from', fromSocketId);
          return;
        }
        if (pc.signalingState !== 'have-local-offer') {
          console.warn('[ANSWER] Wrong state:', pc.signalingState);
          return;
        }

        try {
          await pc.setRemoteDescription(new RTCSessionDescription(answer));

          // Flush buffered ICE candidates
          const buffered = iceCandidateBuffer.current[fromSocketId] || [];
          for (const c of buffered) {
            await pc.addIceCandidate(new RTCIceCandidate(c)).catch(console.error);
          }
          iceCandidateBuffer.current[fromSocketId] = [];
        } catch (e) {
          if (e.name === 'InvalidStateError') {
            console.warn('[ANSWER] InvalidStateError race — ignoring:', e.message);
          } else {
            console.error('[ANSWER] Failed:', e);
          }
        }
      });

      // ICE candidate — buffer if remoteDescription not yet ready
      socketRef.current.on('ice-candidate', ({ fromSocketId, candidate }) => {
        if (!candidate) return;
        const pc = peerConnections.current[fromSocketId];
        if (pc && pc.remoteDescription && pc.remoteDescription.type) {
          pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(console.error);
        } else {
          if (!iceCandidateBuffer.current[fromSocketId]) iceCandidateBuffer.current[fromSocketId] = [];
          iceCandidateBuffer.current[fromSocketId].push(candidate);
          console.log(`[ICE] Buffered candidate for ${fromSocketId}`);
        }
      });

      socketRef.current.on('peer-left', ({ socketId }) => {
        peerConnections.current[socketId]?.close();
        delete peerConnections.current[socketId];
        delete iceCandidateBuffer.current[socketId];
        setRemotePeers((prev) => { const u = { ...prev }; delete u[socketId]; return u; });
      });

      socketRef.current.on('peer-video-toggle', ({ socketId, enabled }) => {
        setRemotePeers((prev) => ({ ...prev, [socketId]: { ...(prev[socketId] || {}), videoOn: enabled } }));
      });

      socketRef.current.on('peer-mic-toggle', ({ socketId, enabled }) => {
        setRemotePeers((prev) => ({ ...prev, [socketId]: { ...(prev[socketId] || {}), micOn: enabled } }));
      });
    };

    initWebRTC();

    // Room-level events
    socketRef.current.emit('join-room', roomId);
    socketRef.current.on('chat-message', (msg) => {
      setMessages((prev) => prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]);
    });
    socketRef.current.on('output-updated',   ({ output })                      => setExecutionOutput(output));
    socketRef.current.on('problem-accepted', ({ problemId })                   => setAcceptedProblems((prev) => new Set([...prev, problemId])));
    socketRef.current.on('problem-switched', ({ activeProblemIndex, problem }) => {
      setRoom((prev) => ({ ...prev, activeProblemIndex }));
      setCurrentProblem(problem);
    });
    socketRef.current.on('language-changed', ({ language }) => setSelectedLanguage(language));

    return () => {
      socketRef.current?.disconnect();
      Object.values(peerConnections.current).forEach((pc) => pc?.close());
      peerConnections.current    = {};
      iceCandidateBuffer.current = {};
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [roomId, currentUsername]); // eslint-disable-line react-hooks/exhaustive-deps

  // ═══════════════════════════════════════════════════════════════════════════
  // Sync track states on toggle change — uses localStream state like reference
  // ═══════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      const audioTrack = localStream.getAudioTracks()[0];
      if (videoTrack) videoTrack.enabled = isVideoOn;
      if (audioTrack) audioTrack.enabled = isMicOn;
    }
  }, [isVideoOn, isMicOn, localStream]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Attach remote streams — matches reference exactly
  // ═══════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    Object.entries(remotePeers).forEach(([socketId, peer]) => {
      const el = remoteVideoRefs.current[socketId];
      if (el && peer.stream && el.srcObject !== peer.stream) {
        el.srcObject = peer.stream;
        el.play().catch(() => {});
      }
    });
  }, [remotePeers]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Toggles
  // ═══════════════════════════════════════════════════════════════════════════

  const toggleVideo = () => {
    const newState = !isVideoOn;
    setIsVideoOn(newState);
    if (localStreamRef.current) {
      const track = localStreamRef.current.getVideoTracks()[0];
      if (track) track.enabled = newState;
      else if (newState) toast.error('No camera available');
    }
    socketRef.current?.emit('video-toggle', { roomId, enabled: newState });
  };

  const toggleMic = () => {
    const newState = !isMicOn;
    setIsMicOn(newState);
    if (localStreamRef.current) {
      const track = localStreamRef.current.getAudioTracks()[0];
      if (track) track.enabled = newState;
    }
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
  // Editor
  // ═══════════════════════════════════════════════════════════════════════════

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    if (bindingRef.current) return;
    try {
      const ydoc = new Y.Doc();
      yDocRef.current = ydoc;
      const provider = new WebsocketProvider('wss://demos.yjs.dev', `codetogether-room-${roomId}`, ydoc, { connect: true });
      providerRef.current = provider;
      const ytext = ydoc.getText('monaco');
      const model = editor.getModel();
      if (!model) { toast.error('Editor model not ready'); return; }
      const binding = new MonacoBinding(ytext, model, new Set([editor]), provider.awareness);
      bindingRef.current = binding;
      monaco.editor.setModelLanguage(model, selectedLanguage);
      if (ytext.length === 0) ytext.insert(0, '// Welcome to collaborative coding!\n');
      setEditorReady(true);
    } catch (err) {
      console.error('Yjs setup failed:', err);
      toast.error('Failed to load editor');
    }
  };

  useEffect(() => {
    if (editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel();
      if (model) monacoRef.current.editor.setModelLanguage(model, selectedLanguage);
    }
  }, [selectedLanguage]);

  useEffect(() => {
    return () => {
      bindingRef.current?.destroy();
      providerRef.current?.disconnect();
      providerRef.current?.destroy();
      yDocRef.current?.destroy();
    };
  }, [roomId]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Code run / submit
  // ═══════════════════════════════════════════════════════════════════════════

  const runCode = async () => {
    if (!editorRef.current || !editorReady) return toast.error('Editor not ready');
    const code = editorRef.current.getValue().trim();
    if (!code) return toast.error('Please write some code');
    setIsRunning(true);
    setExecutionOutput('Running...');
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
      } else {
        setExecutionOutput(res.data.error || 'Execution failed');
        toast.error('Execution error');
      }
    } catch {
      setExecutionOutput('Network or server error');
      toast.error('Failed to run code');
    } finally {
      setIsRunning(false);
    }
  };

  const submitCode = async () => {
    if (!editorRef.current || !editorReady) return toast.error('Editor not ready');
    const code = editorRef.current.getValue().trim();
    if (!code) return toast.error('Please write some code');
    setIsSubmitting(true);
    setExecutionOutput('Submitting… Checking all test cases…');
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
    } catch {
      toast.error('Submission failed');
      setExecutionOutput('Submission error – check console');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Room management
  // ═══════════════════════════════════════════════════════════════════════════

  const handleLeaveOrEnd = async () => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }
    const clearUser = () => {
      try { const u = JSON.parse(localStorage.getItem('user') || '{}'); u.activeRoom = null; localStorage.setItem('user', JSON.stringify(u)); } catch {}
    };
    if (isHost) {
      if (!window.confirm('End meeting for everyone?')) return;
      try {
        await axios.patch(`http://localhost:5000/api/rooms/${roomId}/end`, {}, { headers: { Authorization: `Bearer ${token}` } });
        clearUser(); navigate('/dashboard');
      } catch (err) { toast.error(err.response?.data?.message || 'Failed to end meeting'); }
    } else {
      if (!window.confirm('Leave room?')) return;
      try { await axios.patch(`http://localhost:5000/api/rooms/${roomId}/leave`, {}, { headers: { Authorization: `Bearer ${token}` } }); } catch {}
      clearUser(); toast.success('You left the room'); navigate('/dashboard');
    }
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setSelectedLanguage(newLang);
    socketRef.current?.emit('language-changed', { roomId, language: newLang });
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
  // Participants render
  // ═══════════════════════════════════════════════════════════════════════════

  const renderParticipants = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

      {/* Local — muted to prevent echo */}
      <div className="relative bg-black rounded-2xl overflow-hidden aspect-video shadow-2xl border border-slate-700">
        <video ref={myVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
        {!isVideoOn && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center text-3xl font-bold text-white">
              {currentUsername?.slice(0, 2).toUpperCase() || '??'}
            </div>
          </div>
        )}
        {!isVideoOn && (
          <div className="absolute top-3 left-3 bg-emerald-600 text-white text-xs px-3 py-1 rounded-full">🎤 Mic only</div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent h-14 flex items-end pb-3 px-4">
          <div className="flex items-center gap-2 text-white text-sm font-medium">
            {currentUsername}
            <span className="text-[10px] bg-emerald-500 px-2 py-px rounded">YOU</span>
            {isHost && <span className="text-[10px] bg-cyan-500 px-2 py-px rounded">HOST</span>}
          </div>
        </div>
        <div className="absolute top-3 right-3 bg-black/60 rounded-full p-1.5">
          {isMicOn ? <Mic size={16} className="text-emerald-400" /> : <MicOff size={16} className="text-red-400" />}
        </div>
      </div>

      {/* Remote peers — NO muted attribute so audio plays */}
      {Object.entries(remotePeers).map(([socketId, peer]) => (
        <div key={socketId} className="relative bg-black rounded-2xl overflow-hidden aspect-video shadow-2xl border border-slate-700">
          {peer.stream && (
            <video
              key={`video-${socketId}`}
              ref={(el) => {
                if (el) remoteVideoRefs.current[socketId] = el;
                else    delete remoteVideoRefs.current[socketId];
              }}
              autoPlay
              playsInline
              className={`w-full h-full object-cover ${!peer.videoOn ? 'hidden' : ''}`}
            />
          )}
          {(!peer.stream || !peer.videoOn) && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center text-3xl font-bold text-white">
                {peer.username?.slice(0, 2).toUpperCase() || '??'}
              </div>
            </div>
          )}
          {peer.stream && !peer.videoOn && (
            <div className="absolute top-3 left-3 bg-amber-500 text-white text-xs px-2.5 py-1 rounded-full">📷 Off</div>
          )}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent h-14 flex items-end pb-3 px-4">
            <div className="text-white text-sm font-medium flex items-center gap-2">
              {peer.username || 'User'}
              {peer.connectionState === 'connecting' && (
                <span className="text-yellow-400 text-xs animate-pulse">• connecting</span>
              )}
              {peer.connectionState === 'failed' && (
                <span className="text-red-400 text-xs">• failed</span>
              )}
              {peer.connectionState === 'disconnected' && (
                <span className="text-orange-400 text-xs">• reconnecting</span>
              )}
            </div>
          </div>
          <div className="absolute top-3 right-3 bg-black/60 rounded-full p-1.5">
            {peer.micOn ? <Mic size={16} className="text-emerald-400" /> : <MicOff size={16} className="text-red-400" />}
          </div>
        </div>
      ))}
    </div>
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // Early exit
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

  // ═══════════════════════════════════════════════════════════════════════════
  // Render
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col">
      <MainHeader />

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

        {/* ── LEFT: Problem details ────────────────────────────────────── */}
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
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    currentProblem.difficulty === 'Easy'   ? 'bg-green-700/40 text-green-300'   :
                    currentProblem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300' :
                    'bg-red-700/40 text-red-300'
                  }`}>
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
            {totalProblems > 0 && (
              <p className="text-sm text-cyan-300 mb-4 text-center font-medium">Question {currentQuestionNumber} / {totalProblems}</p>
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
                  const problemId      = p.problem._id;
                  const isCurrent      = idx === currentIndex;
                  const isProbAccepted = acceptedProblems.has(problemId);
                  const statusText  = isCurrent && !isProbAccepted ? 'Active' : isProbAccepted ? 'Accepted' : 'Pending';
                  const statusClass = isCurrent && !isProbAccepted ? 'text-cyan-400 font-medium' : isProbAccepted ? 'text-green-400 font-medium' : 'text-slate-500';
                  return (
                    <div key={problemId} className={`p-3.5 rounded-lg border text-sm transition-colors ${isCurrent ? 'bg-cyan-900/30 border-cyan-500' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'}`}>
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

        {/* ── MIDDLE: Editor + output ──────────────────────────────────── */}
        <div className="flex-1 bg-slate-950 flex flex-col overflow-hidden">
          <div className="flex-1 relative bg-[#1e1e2e] border-b border-slate-800">
            <div className="absolute top-3 right-4 z-10">
              <select value={selectedLanguage} onChange={handleLanguageChange} disabled={!editorReady}
                className="bg-slate-800 text-white border border-slate-600 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-cyan-500">
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang.value} value={lang.value}>{lang.label}</option>
                ))}
              </select>
            </div>
            {!editorReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-20 gap-4">
                <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
                <p className="text-slate-300 text-lg">Loading collaborative editor…</p>
              </div>
            )}
            <Editor
              height="100%"
              language={selectedLanguage}
              theme="vs-dark"
              onMount={handleEditorDidMount}
              options={{
                minimap: { enabled: false }, fontSize: 15, lineNumbers: 'on',
                automaticLayout: true, wordWrap: 'on', scrollBeyondLastLine: false,
                smoothScrolling: true, cursorBlinking: 'smooth', readOnly: !editorReady,
              }}
            />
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
                  Your Output
                  {(isRunning || isSubmitting) && <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />}
                </label>
                <pre className={`bg-slate-950 p-4 rounded-xl text-sm h-32 overflow-auto border border-slate-700 font-mono whitespace-pre-wrap ${
                  executionOutput.includes('Accepted') ? 'text-green-400' :
                  executionOutput.toLowerCase().includes('wrong') || executionOutput.includes('failed') ? 'text-red-400' :
                  'text-emerald-300'
                }`}>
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

        {/* ── RIGHT: Video + chat ──────────────────────────────────────── */}
        <div className="w-full md:w-96 lg:w-[380px] bg-slate-900 border-l border-slate-800 flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-700">
            <h3 className="text-xl font-semibold text-white flex items-center gap-3 mb-5">
              <Users size={24} className="text-cyan-400" />
              Participants ({room?.participants?.length || Object.keys(remotePeers).length + 1})
            </h3>
            {renderParticipants()}
          </div>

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