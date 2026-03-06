import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowLeft, Play, Terminal, Video, Users,
  Mic, MicOff, VideoOff, Send, CheckCircle, Code,
  MessageSquare, ChevronRight, Zap, SkipForward, X
} from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';

// ── Typewriter hook ────────────────────────────────────────────────────────
const useTypewriter = (text, speed = 38, active = true) => {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!active) return;
    setDisplayed('');
    setDone(false);
    let i = 0;
    const t = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) { clearInterval(t); setDone(true); }
    }, speed);
    return () => clearInterval(t);
  }, [text, active, speed]);
  return { displayed, done };
};

// ── Code lines for the editor mockup ──────────────────────────────────────
const CODE_LINES = [
  { tokens: [{ t: 'keyword', v: 'function ' }, { t: 'fn', v: 'twoSum' }, { t: 'plain', v: '(nums, target) {' }] },
  { tokens: [{ t: 'keyword', v: '  const ' }, { t: 'plain', v: 'map = ' }, { t: 'keyword', v: 'new ' }, { t: 'fn', v: 'Map' }, { t: 'plain', v: '();' }] },
  { tokens: [{ t: 'keyword', v: '  for ' }, { t: 'plain', v: '(' }, { t: 'keyword', v: 'let ' }, { t: 'plain', v: 'i = 0; i < nums.length; i++) {' }] },
  { tokens: [{ t: 'keyword', v: '    const ' }, { t: 'plain', v: 'comp = target - nums[i];' }] },
  { tokens: [{ t: 'keyword', v: '    if ' }, { t: 'plain', v: '(map.' }, { t: 'fn', v: 'has' }, { t: 'plain', v: '(comp)) {' }] },
  { tokens: [{ t: 'keyword', v: '      return ' }, { t: 'plain', v: '[map.' }, { t: 'fn', v: 'get' }, { t: 'plain', v: '(comp), i];' }] },
  { tokens: [{ t: 'plain', v: '    }' }] },
  { tokens: [{ t: 'plain', v: '    map.' }, { t: 'fn', v: 'set' }, { t: 'plain', v: '(nums[i], i);' }] },
  { tokens: [{ t: 'plain', v: '  }' }] },
  { tokens: [{ t: 'plain', v: '}' }] },
];

const TOKEN_COLORS = { keyword: '#93c5fd', fn: '#67e8f9', plain: '#e2e8f0', str: '#86efac', num: '#fbbf24' };

// ── Steps definition ──────────────────────────────────────────────────────
const STEPS = [
  {
    id: 'room',
    label: 'Join Room',
    icon: <Users size={16} />,
    headline: 'Instant room creation',
    sub: 'Host creates a room, assigns problems, and shares a link. No installs, no accounts needed to join.',
  },
  {
    id: 'editor',
    label: 'Collaborate',
    icon: <Code size={16} />,
    headline: 'Real-time collaborative editor',
    sub: 'Both participants see every keystroke. Live cursors show exactly who\'s editing where — powered by ShareDB OT.',
  },
  {
    id: 'run',
    label: 'Run Code',
    icon: <Terminal size={16} />,
    headline: 'Execute in 60+ languages',
    sub: 'Hit Run and the output instantly appears for everyone in the room. Submit for full test-case validation.',
  },
  {
    id: 'video',
    label: 'Video Call',
    icon: <Video size={16} />,
    headline: 'HD peer-to-peer video',
    sub: 'Built-in WebRTC video and audio — no Zoom tab, no Google Meet link. Everything in one window.',
  },
  {
    id: 'chat',
    label: 'Chat',
    icon: <MessageSquare size={16} />,
    headline: 'Persistent room chat',
    sub: 'Ask questions, drop hints, or leave notes. All messages are visible to every participant instantly.',
  },
];

// ── Peer avatars ───────────────────────────────────────────────────────────
const PEERS = [
  { name: 'Alex', color: '#06b6d4', initial: 'A' },
  { name: 'Blake', color: '#818cf8', initial: 'B' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Demo Page
// ─────────────────────────────────────────────────────────────────────────────
const DemoPage = () => {
  const [step, setStep] = useState(0);
  const [typingDone, setTypingDone] = useState(false);
  const [runState, setRunState] = useState('idle'); // idle | running | done
  const [chatMessages, setChatMessages] = useState([
    { id: 1, who: 'Blake', color: '#818cf8', text: 'Try a hash map approach', time: '2m ago' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [videoMuted, setVideoMuted] = useState({ mic: false, video: false });
  const [cursorPos, setCursorPos] = useState({ line: 4, peer: 0 });
  const chatEndRef = useRef(null);

  // Animate cursor between lines
  useEffect(() => {
    const id = setInterval(() => {
      setCursorPos((p) => ({ line: (p.line % 9) + 1, peer: p.peer }));
    }, 1400);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleRun = () => {
    if (runState !== 'idle') return;
    setRunState('running');
    setTimeout(() => setRunState('done'), 1800);
  };

  const handleChat = () => {
    if (!chatInput.trim()) return;
    setChatMessages((p) => [...p, {
      id: Date.now(),
      who: 'You',
      color: '#06b6d4',
      text: chatInput.trim(),
      time: 'now',
    }]);
    setChatInput('');
    setTimeout(() => {
      setChatMessages((p) => [...p, {
        id: Date.now() + 1,
        who: 'Blake',
        color: '#818cf8',
        text: 'Nice! That looks correct 👍',
        time: 'now',
      }]);
    }, 900);
  };

  const currentStep = STEPS[step];

  return (
    <div
      className="min-h-screen bg-[#080810] text-white overflow-x-hidden"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

        .mono { font-family: 'DM Mono', monospace; }
        .display { font-family: 'Syne', sans-serif; }

        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes pulseRing {
          0%   { transform: scale(1);   opacity: 0.6; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes runScan {
          0%   { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(100%); opacity: 0; }
        }

        .panel-enter { animation: fadeSlideUp 0.4s ease forwards; }
        .cursor-blink { animation: blink 1.1s step-end infinite; }

        .step-btn {
          transition: all 0.25s ease;
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.02);
        }
        .step-btn.active {
          border-color: rgba(6,182,212,0.5);
          background: rgba(6,182,212,0.08);
          box-shadow: 0 0 20px rgba(6,182,212,0.12);
        }
        .step-btn:hover:not(.active) {
          border-color: rgba(255,255,255,0.15);
          background: rgba(255,255,255,0.04);
        }

        .window {
          background: #0d0d1c;
          border: 1px solid rgba(6,182,212,0.18);
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 32px 80px rgba(0,0,0,0.7), 0 0 50px rgba(6,182,212,0.06);
        }

        .titlebar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: rgba(255,255,255,0.025);
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .run-btn {
          background: linear-gradient(135deg, #059669, #0891b2);
          box-shadow: 0 0 24px rgba(5,150,105,0.3);
          transition: all 0.25s ease;
        }
        .run-btn:hover { box-shadow: 0 0 40px rgba(5,150,105,0.5); transform: translateY(-1px); }
        .run-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

        .cta-glow {
          background: linear-gradient(135deg, #0891b2, #4f46e5);
          box-shadow: 0 0 40px rgba(6,182,212,0.3);
          transition: all 0.3s ease;
        }
        .cta-glow:hover { box-shadow: 0 0 60px rgba(6,182,212,0.5); transform: translateY(-2px); }

        .tag {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          padding: 2px 8px;
          border-radius: 999px;
          border: 1px solid rgba(6,182,212,0.25);
          background: rgba(6,182,212,0.07);
          color: #67e8f9;
          letter-spacing: 0.04em;
        }

        .progress-bar {
          height: 2px;
          background: linear-gradient(90deg, #06b6d4, #818cf8);
          transition: width 0.4s ease;
          border-radius: 1px;
        }

        .video-tile {
          background: #0a0a18;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 10px;
          overflow: hidden;
          aspect-ratio: 16/9;
          position: relative;
        }

        .pulse-ring::after {
          content: '';
          position: absolute;
          inset: -4px;
          border: 2px solid rgba(6,182,212,0.5);
          border-radius: 12px;
          animation: pulseRing 2s ease-out infinite;
        }

        .chat-bubble-me {
          background: linear-gradient(135deg, #0891b2, #1d4ed8);
          border-radius: 16px 16px 4px 16px;
        }
        .chat-bubble-them {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px 16px 16px 4px;
        }

        .line-highlight {
          background: rgba(6,182,212,0.08);
          border-left: 2px solid #06b6d4;
        }
      `}</style>

      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translateX(-50%)', width: '700px', height: '400px', background: 'radial-gradient(ellipse, rgba(6,182,212,0.05) 0%, transparent 70%)', borderRadius: '50%' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <MainHeader />

        {/* ── Hero ─────────────────────────────────────────────── */}
        <div className="pt-16 pb-10 px-6 text-center">
          <div className="tag inline-block mb-4">Interactive Demo</div>
          <h1 className="display text-4xl md:text-5xl font-extrabold mb-4" style={{ letterSpacing: '-0.02em' }}>
            See CodeTogether in action
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto" style={{ fontWeight: 300 }}>
            Click through each feature below — no sign-up needed.
          </p>

          {/* Progress bar */}
          <div className="max-w-xs mx-auto mt-6 bg-white/5 rounded-full overflow-hidden">
            <div className="progress-bar" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
          <p className="mono text-slate-600 text-xs mt-2">{step + 1} / {STEPS.length}</p>
        </div>

        {/* ── Step nav ─────────────────────────────────────────── */}
        <div className="flex justify-center gap-2 px-6 mb-10 flex-wrap">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => { setStep(i); setRunState('idle'); }}
              className={`step-btn flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium ${step === i ? 'active text-cyan-300' : 'text-slate-400'}`}
            >
              <span className={step === i ? 'text-cyan-400' : 'text-slate-600'}>{s.icon}</span>
              {s.label}
            </button>
          ))}
        </div>

        {/* ── Main demo area ────────────────────────────────────── */}
        <div className="max-w-6xl mx-auto px-6 pb-20">
          <div className="grid lg:grid-cols-[1fr_420px] gap-8 items-start">

            {/* Left — interactive panel */}
            <div key={currentStep.id} className="panel-enter">

              {/* ── STEP: Room ─────────────────────────── */}
              {currentStep.id === 'room' && (
                <div className="window">
                  <div className="titlebar">
                    <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
                    <span className="mono text-slate-500 text-xs flex-1 text-center">codetogether.dev/room/abc123</span>
                    <span className="tag">● 2 live</span>
                  </div>
                  <div className="p-8">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)' }}>🏠</div>
                      <div>
                        <div className="font-semibold text-white">Room: Frontend Interview #3</div>
                        <div className="mono text-xs text-slate-500 mt-0.5">abc123 · created by Alex · 2 participants</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-8">
                      {PEERS.map((p) => (
                        <div key={p.name} className="rounded-xl p-4 flex items-center gap-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-lg" style={{ background: p.color }}>
                            {p.initial}
                          </div>
                          <div>
                            <div className="font-semibold text-white text-sm">{p.name}</div>
                            <div className="mono text-xs" style={{ color: p.color }}>● online</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl p-4" style={{ background: 'rgba(6,182,212,0.05)', border: '1px solid rgba(6,182,212,0.15)' }}>
                      <div className="text-xs text-slate-400 mono mb-3 flex items-center gap-2">
                        <Code size={12} className="text-cyan-400" /> Problems in session
                      </div>
                      {['Two Sum', 'Valid Parentheses'].map((prob, i) => (
                        <div key={prob} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                          <span className="text-sm text-white">{prob}</span>
                          <span className={`tag text-[10px] ${i === 0 ? 'text-cyan-300' : 'text-slate-500'}`} style={i === 0 ? {} : { borderColor: 'rgba(255,255,255,0.08)', background: 'transparent', color: '#64748b' }}>
                            {i === 0 ? 'active' : 'pending'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── STEP: Editor ───────────────────────── */}
              {currentStep.id === 'editor' && (
                <div className="window">
                  <div className="titlebar">
                    <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
                    <span className="mono text-slate-500 text-xs flex-1 text-center">solution.js</span>
                    <div className="flex -space-x-1">
                      {PEERS.map((p) => (
                        <div key={p.name} title={p.name} className="w-5 h-5 rounded-full border-2 border-[#0d0d1c] flex items-center justify-center text-[8px] font-bold text-white" style={{ background: p.color }}>{p.initial}</div>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 mono text-sm leading-7 overflow-auto" style={{ minHeight: '320px', background: '#0d0d1c' }}>
                    {CODE_LINES.map((line, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center rounded px-1 transition-all duration-300 ${cursorPos.line === idx + 1 ? 'line-highlight' : ''}`}
                      >
                        <span className="text-slate-600 select-none w-6 text-right mr-4 text-xs">{idx + 1}</span>
                        <span>
                          {line.tokens.map((tok, ti) => (
                            <span key={ti} style={{ color: TOKEN_COLORS[tok.t] }}>{tok.v}</span>
                          ))}
                        </span>
                        {cursorPos.line === idx + 1 && (
                          <span className="inline-flex items-center gap-1 ml-2">
                            <span className="cursor-blink" style={{ width: '2px', height: '1em', background: PEERS[cursorPos.peer].color, display: 'inline-block', borderRadius: '1px', verticalAlign: 'middle' }} />
                            <span className="text-[9px] font-bold px-1.5 rounded" style={{ background: PEERS[cursorPos.peer].color, color: '#fff', fontSize: '9px', lineHeight: '14px' }}>
                              {PEERS[cursorPos.peer].name}
                            </span>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── STEP: Run ──────────────────────────── */}
              {currentStep.id === 'run' && (
                <div className="window">
                  <div className="titlebar">
                    <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
                    <span className="mono text-slate-500 text-xs flex-1 text-center">Execution</span>
                  </div>

                  <div className="p-6">
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div>
                        <div className="mono text-xs text-slate-500 mb-2">Input</div>
                        <pre className="rounded-xl p-4 mono text-xs text-slate-300 leading-relaxed" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          nums = [2,7,11,15]{'\n'}target = 9
                        </pre>
                      </div>
                      <div>
                        <div className="mono text-xs text-slate-500 mb-2">Expected</div>
                        <pre className="rounded-xl p-4 mono text-xs text-slate-300 leading-relaxed" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          [0, 1]
                        </pre>
                      </div>
                    </div>

                    <div className="mb-6">
                      <div className="flex items-center justify-between mono text-xs text-slate-500 mb-2">
                        <span>Your Output</span>
                        {runState === 'running' && <span className="text-cyan-400 flex items-center gap-1"><Zap size={10} /> running…</span>}
                        {runState === 'done' && <span className="text-green-400 flex items-center gap-1"><CheckCircle size={10} /> accepted</span>}
                      </div>
                      <pre className={`rounded-xl p-4 mono text-sm leading-relaxed min-h-16 transition-all duration-300 ${runState === 'done' ? 'text-green-400' : 'text-slate-500'}`} style={{ background: 'rgba(0,0,0,0.4)', border: `1px solid ${runState === 'done' ? 'rgba(74,222,128,0.2)' : 'rgba(255,255,255,0.06)'}` }}>
                        {runState === 'idle' && '— press Run to execute —'}
                        {runState === 'running' && <span className="text-cyan-400">Compiling<span className="cursor-blink">_</span></span>}
                        {runState === 'done' && '[0, 1]\n\n✓ All test cases passed (3/3)'}
                      </pre>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={handleRun}
                        disabled={runState === 'running'}
                        className="run-btn flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white text-sm"
                      >
                        {runState === 'running'
                          ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Running…</>
                          : <><Play size={16} /> Run Code</>
                        }
                      </button>
                      {runState === 'done' && (
                        <button onClick={() => setRunState('idle')} className="px-6 py-3 rounded-xl text-sm text-slate-400 hover:text-white transition-colors" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                          Reset
                        </button>
                      )}
                    </div>

                    {runState === 'done' && (
                      <div className="mt-4 rounded-xl p-4 flex items-center gap-3" style={{ background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.2)' }}>
                        <CheckCircle size={18} className="text-green-400 shrink-0" />
                        <div>
                          <div className="text-green-300 font-semibold text-sm">Accepted — visible to all participants</div>
                          <div className="mono text-xs text-slate-500 mt-0.5">Runtime: 68ms · Memory: 42.1 MB</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── STEP: Video ────────────────────────── */}
              {currentStep.id === 'video' && (
                <div className="window">
                  <div className="titlebar">
                    <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
                    <span className="mono text-slate-500 text-xs flex-1 text-center">Video Call — 2 participants</span>
                  </div>
                  <div className="p-5">
                    <div className="grid grid-cols-2 gap-3 mb-5">
                      {PEERS.map((p, i) => (
                        <div key={p.name} className={`video-tile ${i === 0 ? 'pulse-ring' : ''}`}>
                          {/* Simulated video gradient */}
                          <div className="absolute inset-0 flex items-center justify-center" style={{ background: `radial-gradient(circle at 50% 40%, ${p.color}22, transparent 70%)` }}>
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-2xl" style={{ background: p.color }}>
                              {p.initial}
                            </div>
                          </div>
                          {/* Scanlines */}
                          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.5) 2px,rgba(0,0,0,0.5) 4px)' }} />
                          {/* Label bar */}
                          <div className="absolute bottom-0 left-0 right-0 px-3 py-2 flex items-center justify-between" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
                            <span className="text-xs font-semibold text-white">{p.name}</span>
                            <div className="flex items-center gap-1">
                              {i === 0 && <span className="tag text-[9px]">YOU</span>}
                              {videoMuted.mic && i === 0
                                ? <MicOff size={10} className="text-red-400" />
                                : <Mic size={10} className="text-emerald-400" />
                              }
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Controls */}
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => setVideoMuted((v) => ({ ...v, mic: !v.mic }))}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${videoMuted.mic ? 'bg-red-500/20 border border-red-500/40' : 'border border-white/10 hover:bg-white/5'}`}
                        title="Toggle mic"
                      >
                        {videoMuted.mic ? <MicOff size={18} className="text-red-400" /> : <Mic size={18} className="text-white" />}
                      </button>
                      <button
                        onClick={() => setVideoMuted((v) => ({ ...v, video: !v.video }))}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${videoMuted.video ? 'bg-red-500/20 border border-red-500/40' : 'border border-white/10 hover:bg-white/5'}`}
                        title="Toggle camera"
                      >
                        {videoMuted.video ? <VideoOff size={18} className="text-red-400" /> : <Video size={18} className="text-white" />}
                      </button>
                      <button className="w-12 h-12 rounded-2xl flex items-center justify-center border border-white/10 hover:bg-white/5 transition-all">
                        <Users size={18} className="text-white" />
                      </button>
                      <div className="w-px h-8 bg-white/10 mx-1" />
                      <button className="flex items-center gap-2 px-5 py-3 rounded-2xl font-medium text-sm text-white transition-all" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
                        <X size={15} className="text-red-400" /> End
                      </button>
                    </div>

                    <p className="text-center mono text-slate-600 text-xs mt-4">
                      Click mic/camera icons to toggle
                    </p>
                  </div>
                </div>
              )}

              {/* ── STEP: Chat ─────────────────────────── */}
              {currentStep.id === 'chat' && (
                <div className="window">
                  <div className="titlebar">
                    <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
                    <span className="mono text-slate-500 text-xs flex-1 text-center">💬 Room Chat</span>
                  </div>
                  <div className="p-4 flex flex-col" style={{ height: '380px' }}>
                    <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
                      {chatMessages.map((msg) => {
                        const isMe = msg.who === 'You';
                        return (
                          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end gap-2`}>
                            {!isMe && (
                              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0" style={{ background: msg.color }}>{msg.who[0]}</div>
                            )}
                            <div className={`max-w-[75%] px-4 py-2.5 text-sm ${isMe ? 'chat-bubble-me text-white' : 'chat-bubble-them text-slate-200'}`}>
                              {!isMe && <div className="mono text-[9px] mb-1" style={{ color: msg.color }}>{msg.who}</div>}
                              {msg.text}
                              <div className="mono text-[9px] opacity-40 mt-1 text-right">{msg.time}</div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={chatEndRef} />
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleChat(); }}
                        placeholder="Type a message…"
                        className="flex-1 px-4 py-3 rounded-xl text-sm outline-none placeholder:text-slate-600 text-white"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', fontSize: '13px' }}
                      />
                      <button onClick={handleChat} className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #0891b2, #4f46e5)' }}>
                        <Send size={16} className="text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right — description card */}
            <div key={`desc-${currentStep.id}`} className="panel-enter">
              <div className="rounded-2xl p-7 mb-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="tag inline-flex items-center gap-1.5 mb-5">
                  {currentStep.icon}
                  {currentStep.label}
                </div>
                <h2 className="display text-2xl font-extrabold mb-3 text-white" style={{ letterSpacing: '-0.01em' }}>
                  {currentStep.headline}
                </h2>
                <p className="text-slate-400 leading-relaxed" style={{ fontWeight: 300 }}>
                  {currentStep.sub}
                </p>
              </div>

              {/* Step list */}
              <div className="space-y-2 mb-8">
                {STEPS.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => { setStep(i); setRunState('idle'); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-left transition-all ${i === step ? 'text-cyan-300' : 'text-slate-500 hover:text-slate-300'}`}
                    style={i === step ? { background: 'rgba(6,182,212,0.07)', border: '1px solid rgba(6,182,212,0.2)' } : { background: 'transparent', border: '1px solid transparent' }}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 ${i === step ? 'bg-cyan-500 text-white' : i < step ? 'bg-emerald-500/30 text-emerald-400' : 'bg-white/5 text-slate-600'}`}>
                      {i < step ? '✓' : i + 1}
                    </span>
                    {s.label}
                    {i === step && <ChevronRight size={14} className="ml-auto" />}
                  </button>
                ))}
              </div>

              {/* Nav buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => { setStep((s) => Math.max(0, s - 1)); setRunState('idle'); }}
                  disabled={step === 0}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-slate-400 disabled:opacity-30 transition-all hover:text-white"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                >
                  <ArrowLeft size={16} /> Back
                </button>
                {step < STEPS.length - 1 ? (
                  <button
                    onClick={() => { setStep((s) => s + 1); setRunState('idle'); }}
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white cta-glow"
                  >
                    Next <ArrowRight size={16} />
                  </button>
                ) : (
                  <Link
                    to="/register"
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white cta-glow"
                  >
                    Get started free <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* ── Bottom CTA ─────────────────────────────────── */}
          <div className="mt-20 rounded-2xl p-10 text-center" style={{ background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.12)' }}>
            <h2 className="display text-3xl md:text-4xl font-extrabold mb-4" style={{ letterSpacing: '-0.02em' }}>
              Ready to run your first session?
            </h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto" style={{ fontWeight: 300 }}>
              Free forever for small teams. No credit card required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="cta-glow inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-white">
                Start for free <ArrowRight size={18} />
              </Link>
              <Link to="/" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-medium text-slate-400 hover:text-white transition-colors" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoPage;