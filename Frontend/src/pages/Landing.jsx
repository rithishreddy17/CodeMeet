// src/pages/LandingPage.tsx
import { Link } from 'react-router-dom';
import { Code, Users, PlayCircle, Terminal, Video, History, ShieldCheck, Zap, ArrowRight, ChevronRight } from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';
import { useEffect, useRef } from 'react';

const Landing = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = '01アイウエオカキクケコサシスセソタチツテト{}[]<>/\\;:=+-*&^%$#@!';
    const fontSize = 13;
    const cols = Math.floor(canvas.width / fontSize);
    const drops = Array(cols).fill(1);

    const draw = () => {
      ctx.fillStyle = 'rgba(10, 10, 18, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const opacity = Math.random() * 0.3 + 0.05;
        ctx.fillStyle = `rgba(6, 182, 212, ${opacity})`;
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 55);
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    return () => { clearInterval(interval); window.removeEventListener('resize', handleResize); };
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white overflow-x-hidden" style={{ fontFamily: "'DM Sans', 'Syne', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

        :root {
          --cyan: #06b6d4;
          --cyan-dim: rgba(6,182,212,0.15);
          --blue: #2563eb;
          --glow: 0 0 40px rgba(6,182,212,0.25);
        }

        .hero-title { font-family: 'Syne', sans-serif; }
        .mono { font-family: 'DM Mono', monospace; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes glowPulse {
          0%, 100% { opacity: 0.6; }
          50%       { opacity: 1; }
        }
        @keyframes scanline {
          0%   { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
        @keyframes borderGlow {
          0%, 100% { border-color: rgba(6,182,212,0.2); }
          50%       { border-color: rgba(6,182,212,0.6); box-shadow: 0 0 20px rgba(6,182,212,0.2); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-8px); }
        }
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        .fade-up-1 { animation: fadeUp 0.7s ease forwards 0.1s; opacity: 0; }
        .fade-up-2 { animation: fadeUp 0.7s ease forwards 0.25s; opacity: 0; }
        .fade-up-3 { animation: fadeUp 0.7s ease forwards 0.4s; opacity: 0; }
        .fade-up-4 { animation: fadeUp 0.7s ease forwards 0.55s; opacity: 0; }

        .glow-cyan { animation: glowPulse 3s ease-in-out infinite; }

        .feature-card {
          background: linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%);
          border: 1px solid rgba(255,255,255,0.07);
          transition: all 0.35s ease;
          position: relative;
          overflow: hidden;
        }
        .feature-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(6,182,212,0.06) 0%, transparent 60%);
          opacity: 0;
          transition: opacity 0.35s ease;
        }
        .feature-card:hover { border-color: rgba(6,182,212,0.35); transform: translateY(-4px); box-shadow: 0 20px 60px rgba(0,0,0,0.4), 0 0 30px rgba(6,182,212,0.08); }
        .feature-card:hover::before { opacity: 1; }

        .cta-primary {
          background: linear-gradient(135deg, #0891b2, #2563eb);
          box-shadow: 0 0 40px rgba(6,182,212,0.3), inset 0 1px 0 rgba(255,255,255,0.15);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .cta-primary::after {
          content: '';
          position: absolute;
          top: -50%; left: -50%;
          width: 200%; height: 200%;
          background: linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%);
          transform: translateX(-100%);
          transition: transform 0.6s ease;
        }
        .cta-primary:hover { box-shadow: 0 0 60px rgba(6,182,212,0.5), inset 0 1px 0 rgba(255,255,255,0.2); transform: translateY(-2px); }
        .cta-primary:hover::after { transform: translateX(100%); }

        .ticker-wrap { overflow: hidden; }
        .ticker-inner { display: flex; animation: ticker 22s linear infinite; width: max-content; }

        .code-window {
          background: #0d0d1a;
          border: 1px solid rgba(6,182,212,0.2);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 40px 100px rgba(0,0,0,0.6), 0 0 60px rgba(6,182,212,0.08);
          animation: float 6s ease-in-out infinite;
        }

        .stat-card {
          border: 1px solid rgba(6,182,212,0.15);
          background: rgba(6,182,212,0.04);
          transition: all 0.3s;
        }
        .stat-card:hover { border-color: rgba(6,182,212,0.4); background: rgba(6,182,212,0.08); }

        .grid-bg {
          background-image:
            linear-gradient(rgba(6,182,212,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6,182,212,0.04) 1px, transparent 1px);
          background-size: 48px 48px;
        }

        .tag-pill {
          background: rgba(6,182,212,0.08);
          border: 1px solid rgba(6,182,212,0.2);
          color: #67e8f9;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          padding: 3px 10px;
          border-radius: 999px;
          letter-spacing: 0.04em;
        }

        .number-accent {
          font-family: 'Syne', sans-serif;
          background: linear-gradient(135deg, #06b6d4, #818cf8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      {/* Matrix rain canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none"
        style={{ opacity: 0.35, zIndex: 0 }}
      />

      {/* Radial glow overlays */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '10%', left: '-15%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(37,99,235,0.06) 0%, transparent 70%)', borderRadius: '50%' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <MainHeader />

        {/* ── HERO ───────────────────────────────────────────── */}
        <section className="grid-bg min-h-screen flex items-center pt-20 pb-16 px-6 md:px-12 lg:px-24 relative">
          {/* Scanline effect */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
            background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.4), transparent)',
            animation: 'scanline 8s linear infinite', pointerEvents: 'none', zIndex: 2,
          }} />

          <div className="max-w-7xl mx-auto w-full">
            <div className="grid lg:grid-cols-2 gap-16 items-center">

              {/* Left */}
              <div>
                <div className="fade-up-1 mb-6 inline-flex items-center gap-2">
                  <span className="tag-pill">v2.0 — Now in beta</span>
                  <span className="tag-pill glow-cyan">WebRTC • ShareDB • Monaco</span>
                </div>

                <h1 className="hero-title fade-up-2 text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[1.05] mb-6" style={{ letterSpacing: '-0.02em' }}>
                  Code together.
                  <br />
                  <span style={{ background: 'linear-gradient(135deg, #06b6d4 0%, #818cf8 50%, #06b6d4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', backgroundSize: '200% 100%' }}>
                    Interview better.
                  </span>
                </h1>

                <p className="fade-up-3 text-lg text-slate-300 leading-relaxed mb-10 max-w-lg" style={{ fontWeight: 300 }}>
                  Real-time collaborative editor with live cursors, instant code execution across 60+ languages, HD video calls, and session playback — all in one tab.
                </p>

                <div className="fade-up-4 flex flex-col sm:flex-row gap-4 mb-12">
                  <Link to="/register" className="cta-primary px-8 py-4 rounded-xl font-semibold text-base flex items-center justify-center gap-2 text-white">
                    Start for free
                    <ArrowRight size={18} />
                  </Link>
                  <Link to="/demo" className="px-8 py-4 rounded-xl font-medium text-base flex items-center justify-center gap-2 text-slate-300 hover:text-white transition-colors" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <PlayCircle size={18} className="text-cyan-400" />
                    Watch demo
                  </Link>
                </div>

                {/* Stats row */}
                <div className="fade-up-4 grid grid-cols-3 gap-4">
                  {[
                    { n: '60+', label: 'Languages' },
                    { n: '<50ms', label: 'Sync latency' },
                    { n: '∞', label: 'Room size' },
                  ].map((s) => (
                    <div key={s.label} className="stat-card rounded-xl p-4 text-center">
                      <div className="number-accent text-2xl font-bold mb-1">{s.n}</div>
                      <div className="text-slate-400 text-xs mono">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right — Code window mockup */}
              <div className="hidden lg:block">
                <div className="code-window">
                  {/* Title bar */}
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
                    <span className="flex-1 text-center mono text-slate-500 text-xs">codetogether.dev — room/abc123</span>
                    <span className="tag-pill" style={{ fontSize: '10px' }}>● 3 live</span>
                  </div>

                  {/* Code body */}
                  <div className="p-5 mono text-sm leading-7" style={{ minHeight: '340px' }}>
                    <div><span className="text-slate-600">1 </span><span className="text-purple-400">function </span><span className="text-cyan-300">twoSum</span><span className="text-white">(nums, target) {'{'}</span></div>
                    <div><span className="text-slate-600">2 </span><span className="text-slate-500 pl-4">  // 🟡 Alex is typing here...</span></div>
                    <div><span className="text-slate-600">3 </span><span className="text-blue-300 pl-4">  const </span><span className="text-white">map = </span><span className="text-purple-400">new </span><span className="text-yellow-300">Map</span><span className="text-white">();</span></div>
                    <div><span className="text-slate-600">4 </span><span className="text-blue-300 pl-4">  for </span><span className="text-white">(</span><span className="text-blue-300">let </span><span className="text-white">i = 0; i &lt; nums.length; i++) {'{'}</span></div>
                    <div><span className="text-slate-600">5 </span><span className="text-blue-300 pl-8">    const </span><span className="text-white">comp = target - nums[i];</span></div>
                    <div><span className="text-slate-600">6 </span><span className="text-blue-300 pl-8">    if </span><span className="text-white">(map.</span><span className="text-cyan-300">has</span><span className="text-white">(comp))</span></div>
                    <div><span className="text-slate-600">7 </span><span className="text-blue-300 pl-12">      return </span><span className="text-white">[map.</span><span className="text-cyan-300">get</span><span className="text-white">(comp), i];</span></div>
                    <div><span className="text-slate-600">8 </span><span className="text-white pl-8">    map.</span><span className="text-cyan-300">set</span><span className="text-white">(nums[i], i);</span></div>
                    <div><span className="text-slate-600">9 </span><span className="text-white pl-4">  {'}'}</span></div>
                    <div><span className="text-slate-600">10 </span><span className="text-white">{'}'}</span></div>

                    {/* Cursor indicator */}
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex -space-x-1">
                        {['#06b6d4','#818cf8','#f59e0b'].map((c, i) => (
                          <div key={i} className="w-6 h-6 rounded-full border-2 border-[#0d0d1a] flex items-center justify-center text-[9px] font-bold text-white" style={{ background: c }}>
                            {['A','B','C'][i]}
                          </div>
                        ))}
                      </div>
                      <span className="text-slate-500 text-xs mono">3 collaborators editing</span>
                    </div>
                  </div>

                  {/* Output strip */}
                  <div className="border-t border-white/5 px-5 py-3" style={{ background: 'rgba(0,0,0,0.3)' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <Terminal size={12} className="text-cyan-400" />
                      <span className="mono text-xs text-slate-400">Output</span>
                      <span className="ml-auto tag-pill" style={{ color: '#4ade80', borderColor: 'rgba(74,222,128,0.3)', background: 'rgba(74,222,128,0.06)' }}>✓ Accepted</span>
                    </div>
                    <div className="mono text-xs text-green-400">[0, 1]</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── TICKER ─────────────────────────────────────────── */}
        <div className="ticker-wrap py-3 border-y border-white/5" style={{ background: 'rgba(6,182,212,0.03)' }}>
          <div className="ticker-inner gap-12 items-center">
            {[...Array(2)].map((_, outer) => (
              <div key={outer} className="flex gap-12 items-center pr-12">
                {['JavaScript','Python','TypeScript','Java','C++','Go','Rust','Ruby','C#','PHP','Swift','Kotlin'].map((lang) => (
                  <span key={lang} className="mono text-xs text-slate-500 whitespace-nowrap flex items-center gap-2">
                    <span className="text-cyan-600">▸</span> {lang}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── FEATURES ───────────────────────────────────────── */}
        <section className="py-28 px-6 md:px-12 lg:px-24">
          <div className="max-w-7xl mx-auto">
            <div className="mb-16">
              <div className="tag-pill inline-block mb-4">Features</div>
              <h2 className="hero-title text-4xl md:text-5xl font-extrabold mb-5" style={{ letterSpacing: '-0.02em' }}>
                Everything a great session needs
              </h2>
              <p className="text-slate-400 text-lg max-w-2xl" style={{ fontWeight: 300 }}>
                No Zoom tab, no separate editor, no copy-pasting. One link and you're live.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  icon: <Terminal size={22} className="text-cyan-400" />,
                  tag: 'editor',
                  title: 'Collaborative Monaco Editor',
                  description: 'VS Code-grade editing with real-time multi-cursor sync, selection highlights, and conflict-free OT via ShareDB.',
                },
                {
                  icon: <Video size={22} className="text-purple-400" />,
                  tag: 'video',
                  title: 'HD Video & Audio',
                  description: 'Peer-to-peer WebRTC calls. No third-party app needed — see and hear each other while you code.',
                },
                {
                  icon: <Zap size={22} className="text-yellow-400" />,
                  tag: 'execution',
                  title: 'Instant Code Execution',
                  description: 'Run and submit code in 60+ languages with shared output visible to all participants in real time.',
                },
                {
                  icon: <PlayCircle size={22} className="text-emerald-400" />,
                  tag: 'playback',
                  title: 'Session Playback',
                  description: 'Replay the entire session keystroke by keystroke. Perfect for post-interview feedback and learning.',
                },
                {
                  icon: <Users size={22} className="text-blue-400" />,
                  tag: 'roles',
                  title: 'Host & Participant Roles',
                  description: 'Hosts control problem switching and can end the session. Participants collaborate without distraction.',
                },
                {
                  icon: <History size={22} className="text-rose-400" />,
                  tag: 'problems',
                  title: 'Problem Library',
                  description: 'Create, tag, and assign multiple LeetCode-style problems per room. Track who solved what.',
                },
              ].map((f, i) => (
                <div key={i} className="feature-card rounded-2xl p-7">
                  <div className="flex items-start justify-between mb-5">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                      {f.icon}
                    </div>
                    <span className="tag-pill">{f.tag}</span>
                  </div>
                  <h3 className="hero-title text-xl font-bold mb-3 text-white">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed" style={{ fontWeight: 300 }}>{f.description}</p>
                  <div className="mt-5 flex items-center gap-1 text-cyan-500 text-xs mono opacity-0 group-hover:opacity-100 transition-opacity">
                    learn more <ChevronRight size={12} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ───────────────────────────────────── */}
        <section className="py-24 px-6 md:px-12 lg:px-24 grid-bg">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <div className="tag-pill inline-block mb-4">How it works</div>
              <h2 className="hero-title text-4xl md:text-5xl font-extrabold" style={{ letterSpacing: '-0.02em' }}>Up and running in 3 steps</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6 relative">
              {/* Connector line */}
              <div className="hidden md:block absolute top-12 left-1/4 right-1/4 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.3), transparent)' }} />

              {[
                { n: '01', title: 'Create a room', body: 'Sign up, pick your problems from the library, and generate a shareable link in seconds.' },
                { n: '02', title: 'Invite your candidate', body: 'They click the link — no install, no account required. Camera and mic permissions, and they\'re in.' },
                { n: '03', title: 'Code & evaluate', body: 'Collaborate live, run code, chat, and review the session playback after. Hire confidently.' },
              ].map((step) => (
                <div key={step.n} className="relative p-8 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="number-accent text-6xl font-extrabold mb-4 leading-none" style={{ fontFamily: 'Syne, sans-serif' }}>{step.n}</div>
                  <h3 className="hero-title text-xl font-bold mb-3 text-white">{step.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed" style={{ fontWeight: 300 }}>{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── TRUST BAR ──────────────────────────────────────── */}
        <section className="py-16 px-6 border-y border-white/5" style={{ background: 'rgba(6,182,212,0.02)' }}>
          <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-8 text-slate-400 text-sm">
            {[
              { icon: <ShieldCheck size={16} className="text-cyan-400" />, text: 'Private encrypted rooms' },
              { icon: <Zap size={16} className="text-yellow-400" />, text: 'Zero-latency sync' },
              { icon: <Code size={16} className="text-purple-400" />, text: '60+ languages' },
              { icon: <Users size={16} className="text-blue-400" />, text: 'No account needed to join' },
              { icon: <PlayCircle size={16} className="text-emerald-400" />, text: 'Full session replay' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                {item.icon}
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ────────────────────────────────────────────── */}
        <section className="py-32 px-6 text-center relative overflow-hidden">
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
          <div className="relative max-w-3xl mx-auto">
            <div className="tag-pill inline-block mb-6">Free to start</div>
            <h2 className="hero-title text-5xl md:text-6xl font-extrabold mb-6" style={{ letterSpacing: '-0.02em' }}>
              Your next hire starts
              <br />
              <span style={{ background: 'linear-gradient(135deg, #06b6d4, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                with a link.
              </span>
            </h2>
            <p className="text-slate-400 text-lg mb-10" style={{ fontWeight: 300 }}>
              No credit card. No time limit. Your first session up in under 60 seconds.
            </p>
            <Link to="/register" className="cta-primary inline-flex items-center gap-3 px-10 py-5 rounded-2xl text-lg font-semibold text-white">
              Create your free account
              <ArrowRight size={20} />
            </Link>
            <p className="mt-6 mono text-slate-600 text-xs">
              join hundreds of engineers already using codetogether
            </p>
          </div>
        </section>

        {/* ── FOOTER ─────────────────────────────────────────── */}
        <footer className="py-10 px-6 md:px-12 border-t border-white/5">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <span className="hero-title text-lg font-bold" style={{ background: 'linear-gradient(135deg, #06b6d4, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              CodeTogether
            </span>
            <p className="mono text-slate-600 text-xs">© {new Date().getFullYear()} CodeTogether. All rights reserved.</p>
            <div className="flex gap-6 text-slate-500 text-sm">
              {['Privacy','Terms','Contact'].map((l) => (
                <Link key={l} to={`/${l.toLowerCase()}`} className="hover:text-slate-300 transition-colors">{l}</Link>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Landing;