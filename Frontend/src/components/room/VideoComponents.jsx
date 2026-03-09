import { useEffect, useRef } from 'react';
import { Mic, MicOff, Signal } from 'lucide-react';

// ── RemoteVideo ───────────────────────────────────────────────────────────────
export const RemoteVideo = ({ stream, isVideoOn }) => {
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

// ── LocalVideo ────────────────────────────────────────────────────────────────
export const LocalVideo = ({ stream, isVideoOn }) => {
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

// ── RemoteAudio ───────────────────────────────────────────────────────────────
export const RemoteAudio = ({ stream, isMicOn }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !stream) return;
    el.srcObject = stream;
    const tryPlay = () => el.play().catch(() => {});
    tryPlay();
    stream.addEventListener('addtrack', tryPlay);
    return () => { 
      stream.removeEventListener('addtrack', tryPlay); 
      el.srcObject = null; 
    };
  }, [stream]);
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

// ── VideoTile ─────────────────────────────────────────────────────────────────
export const VideoTile = ({ 
  stream, 
  username, 
  isVideoOn, 
  isMicOn, 
  isSelf, 
  isHost, 
  connectionState, 
  gradient, 
  localStream 
}) => {
  const initials = (username || '??').slice(0, 2).toUpperCase();
  
  return (
    <div className="group relative rounded-xl overflow-hidden bg-[#0d0d18] aspect-video ring-1 ring-white/5 hover:ring-cyan-500/30 shadow-[0_4px_24px_rgba(0,0,0,0.5)] transition-all duration-300">
      {isSelf
        ? <LocalVideo stream={localStream} isVideoOn={isVideoOn} />
        : <RemoteVideo stream={stream} isVideoOn={isVideoOn} />
      }
      
      {(!isVideoOn || (!localStream && isSelf) || (!stream && !isSelf)) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0d0d18] via-[#111827] to-[#0d0d18]">
          <div className={`absolute w-32 h-32 rounded-full bg-gradient-to-br ${gradient} opacity-10 blur-2xl`} />
          <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-xl font-bold text-white shadow-lg ring-2 ring-white/10`}>
            {initials}
          </div>
        </div>
      )}
      
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)' }} />
      
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end px-3 pb-2.5 gap-1.5">
        <span className="text-white text-xs font-semibold truncate flex-1 drop-shadow">
          {username || 'User'}
        </span>
        {isSelf && (
          <span className="text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 backdrop-blur-sm">
            YOU
          </span>
        )}
        {isHost && (
          <span className="text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 backdrop-blur-sm">
            HOST
          </span>
        )}
      </div>
      
      <div className={`absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center backdrop-blur-sm ${
        isMicOn 
          ? 'bg-white/5 border border-white/10' 
          : 'bg-red-500/20 border border-red-500/30'
      }`}>
        {isMicOn 
          ? <Mic size={12} className="text-emerald-400" /> 
          : <MicOff size={12} className="text-red-400" />
        }
      </div>
      
      {!isSelf && connectionState && connectionState !== 'connected' && (
        <div className={`absolute top-2 left-2 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm
          ${connectionState === 'connecting' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' : ''}
          ${connectionState === 'failed' ? 'bg-red-500/20 text-red-300 border border-red-500/30' : ''}
          ${connectionState === 'disconnected' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' : ''}`}>
          <Signal size={9} />
          {connectionState === 'connecting' && 'connecting…'}
          {connectionState === 'failed' && 'failed'}
          {connectionState === 'disconnected' && 'reconnecting…'}
        </div>
      )}
    </div>
  );
};
