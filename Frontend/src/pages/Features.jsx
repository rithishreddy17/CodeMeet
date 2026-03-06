import { Link } from 'react-router-dom';
import MainHeader from '../components/layout/MainHeader';
import { Code, Users, Terminal, Video, PlayCircle, ShieldCheck, Zap, ArrowRight, ChevronRight } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const FEATURES = [
  {
    icon: <Terminal size={24} />,
    tag: 'editor',
    accent: '#06b6d4',
    title: 'Real-time Collaborative Editor',
    desc: 'Multiple live cursors, syntax highlighting for 60+ languages, and conflict-free OT sync — VS Code-grade editing shared with everyone instantly.',
    detail: 'Powered by Monaco + ShareDB',
  },
  {
    icon: <Video size={24} />,
    tag: 'video',
    accent: '#818cf8',
    title: 'HD Video & Audio Built-in',
    desc: 'Peer-to-peer WebRTC calls with no third-party app. See and hear your candidate without ever leaving the coding environment.',
    detail: 'WebRTC · no plugins needed',
  },
  {
    icon: <Zap size={24} />,
    tag: 'execution',
    accent: '#fbbf24',
    title: 'Instant Code Execution',
    desc: 'Run code in 60+ languages and see output, errors, and timing — all synced live to every participant in the room.',
    detail: '60+ languages supported',
  },
  {
    icon: <PlayCircle size={24} />,
    tag: 'playback',
    accent: '#34d399',
    title: 'Session Playback',
    desc: 'Replay every keystroke, run, and conversation after the session ends. Perfect for detailed feedback and structured learning.',
    detail: 'Full keystroke replay',
  },
  {
    icon: <Users size={24} />,
    tag: 'roles',
    accent: '#60a5fa',
    title: 'Host & Participant Controls',
    desc: 'Hosts manage problems, switch questions, and end sessions. Participants stay focused on solving — clean separation of roles.',
    detail: 'Granular role management',
  },
  {
    icon: <ShieldCheck size={24} />,
    tag: 'security',
    accent: '#f472b6',
    title: 'Private & Secure',
    desc: 'Invite-only encrypted rooms. No unnecessary data stored. Your interviews stay between you and your candidates.',
    detail: 'End-to-end encrypted',
  },
  {
    icon: <Code size={24} />,
    tag: 'setup',
    accent: '#a78bfa',
    title: 'Zero Setup, One Link',
    desc: 'Candidates join with a single link — no account, no download, no friction. You\'re live in under 60 seconds.',
    detail: 'No install required',
  },
];

const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
};

const AnimatedCard = ({ feature, index }) => {
  const [ref, visible] = useInView();
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.55s ease ${index * 0.07}s, transform 0.55s ease ${index * 0.07}s`,
        background: hovered
          ? `linear-gradient(135deg, ${feature.accent}0d 0%, rgba(255,255,255,0.02) 100%)`
          : 'rgba(255,255,255,0.02)',
        border: `1px solid ${hovered ? feature.accent + '44' : 'rgba(255,255,255,0.07)'}`,
        borderRadius: '18px',
        padding: '28px',
        cursor: 'default',
        boxShadow: hovered ? `0 20px 60px rgba(0,0,0,0.4), 0 0 30px ${feature.accent}12` : 'none',
        transition2: 'all 0.35s ease',
      }}
      className="relative overflow-hidden group"
    >
      {/* Top accent line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
        background: `linear-gradient(90deg, transparent, ${feature.accent}88, transparent)`,
        opacity: hovered ? 1 : 0,
        transition: 'opacity 0.35s ease',
      }} />

      {/* Icon */}
      <div style={{
        width: '48px', height: '48px', borderRadius: '14px',
        background: `${feature.accent}15`,
        border: `1px solid ${feature.accent}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: feature.accent,
        marginBottom: '20px',
        transition: 'all 0.35s ease',
        boxShadow: hovered ? `0 0 20px ${feature.accent}30` : 'none',
      }}>
        {feature.icon}
      </div>

      {/* Tag */}
      <div style={{
        position: 'absolute', top: '24px', right: '24px',
        fontFamily: "'DM Mono', monospace",
        fontSize: '10px', padding: '3px 10px', borderRadius: '999px',
        border: `1px solid ${feature.accent}30`,
        background: `${feature.accent}0d`,
        color: feature.accent,
        letterSpacing: '0.04em',
      }}>
        {feature.tag}
      </div>

      <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '10px', letterSpacing: '-0.01em' }}>
        {feature.title}
      </h3>
      <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.7', fontWeight: 300, marginBottom: '20px' }}>
        {feature.desc}
      </p>

      <div style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        color: feature.accent, fontSize: '11px',
        fontFamily: "'DM Mono', monospace",
        opacity: hovered ? 1 : 0.4,
        transition: 'opacity 0.3s ease',
      }}>
        <ChevronRight size={12} />
        {feature.detail}
      </div>
    </div>
  );
};

const Features = () => {
  const [heroRef, heroVisible] = useInView(0.1);

  return (
    <div className="min-h-screen bg-[#080810] text-white overflow-x-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

        @keyframes floatOrb {
          0%, 100% { transform: translateY(0) scale(1); }
          50%       { transform: translateY(-20px) scale(1.05); }
        }
        @keyframes gridShift {
          0%   { background-position: 0 0; }
          100% { background-position: 48px 48px; }
        }
        @keyframes scanH {
          0%   { transform: translateX(-100%); opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { transform: translateX(100vw); opacity: 0; }
        }

        .feat-cta {
          background: linear-gradient(135deg, #0891b2, #4f46e5);
          box-shadow: 0 0 40px rgba(6,182,212,0.3), inset 0 1px 0 rgba(255,255,255,0.15);
          transition: all 0.3s ease;
          position: relative; overflow: hidden;
        }
        .feat-cta::after {
          content: '';
          position: absolute; top: -50%; left: -50%;
          width: 200%; height: 200%;
          background: linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%);
          transform: translateX(-100%);
          transition: transform 0.6s ease;
        }
        .feat-cta:hover { box-shadow: 0 0 60px rgba(6,182,212,0.5); transform: translateY(-2px); }
        .feat-cta:hover::after { transform: translateX(100%); }

        .compare-row:hover { background: rgba(6,182,212,0.04); }
      `}</style>

      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '5%', right: '-5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatOrb 12s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '20%', left: '-10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(129,140,248,0.06) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatOrb 16s ease-in-out infinite reverse' }} />
        <div style={{ position: 'absolute', top: '60%', right: '20%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(251,191,36,0.04) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatOrb 10s ease-in-out infinite 3s' }} />
      </div>

      {/* Grid bg */}
      <div className="fixed inset-0 pointer-events-none" style={{
        zIndex: 0,
        backgroundImage: 'linear-gradient(rgba(6,182,212,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.03) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      {/* Horizontal scanline */}
      <div style={{
        position: 'fixed', top: '35%', left: 0, right: 0, height: '1px', zIndex: 1, pointerEvents: 'none',
        background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.15), transparent)',
        animation: 'scanH 12s linear infinite',
      }} />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <MainHeader />

        {/* ── Hero ─────────────────────────────────────────── */}
        <section className="pt-20 pb-16 px-6 md:px-12 text-center">
          <div
            ref={heroRef}
            style={{
              opacity: heroVisible ? 1 : 0,
              transform: heroVisible ? 'translateY(0)' : 'translateY(24px)',
              transition: 'all 0.7s ease',
            }}
          >
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              fontFamily: "'DM Mono', monospace", fontSize: '11px',
              padding: '4px 14px', borderRadius: '999px',
              border: '1px solid rgba(6,182,212,0.25)', background: 'rgba(6,182,212,0.07)',
              color: '#67e8f9', letterSpacing: '0.04em', marginBottom: '24px',
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#06b6d4', display: 'inline-block', animation: 'floatOrb 2s ease-in-out infinite' }} />
              Everything you need
            </div>

            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.05, marginBottom: '20px' }}>
              Built for{' '}
              <span style={{ background: 'linear-gradient(135deg, #06b6d4 0%, #818cf8 50%, #f472b6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                serious sessions
              </span>
            </h1>

            <p style={{ color: '#94a3b8', fontSize: '18px', maxWidth: '560px', margin: '0 auto 48px', lineHeight: 1.7, fontWeight: 300 }}>
              All the tools top engineering teams use — live editor, video, execution, playback — unified in one platform.
            </p>

            {/* Quick stat bar */}
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
              {[
                { v: '7', l: 'core features' },
                { v: '60+', l: 'languages' },
                { v: '<50ms', l: 'sync latency' },
                { v: '∞', l: 'room size' },
              ].map((s) => (
                <div key={s.l} style={{
                  padding: '10px 20px', borderRadius: '12px',
                  background: 'rgba(6,182,212,0.05)', border: '1px solid rgba(6,182,212,0.15)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                }}>
                  <span style={{ fontFamily: "'Syne', sans-serif", fontSize: '22px', fontWeight: 700, background: 'linear-gradient(135deg, #06b6d4, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{s.v}</span>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '10px', color: '#64748b', letterSpacing: '0.04em' }}>{s.l}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Feature grid ─────────────────────────────────── */}
        <section className="px-6 md:px-12 lg:px-24 pb-24 max-w-7xl mx-auto">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {FEATURES.map((f, i) => (
              <AnimatedCard key={i} feature={f} index={i} />
            ))}
          </div>
        </section>

        {/* ── Comparison table ─────────────────────────────── */}
        <section className="px-6 md:px-12 lg:px-24 pb-24 max-w-4xl mx-auto">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', padding: '4px 14px', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#64748b', display: 'inline-block', marginBottom: '16px' }}>
              vs the alternatives
            </div>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
              Why not just use Zoom + LeetCode?
            </h2>
          </div>

          <div style={{ borderRadius: '18px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}>
            {/* Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '14px 24px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#475569', letterSpacing: '0.04em' }}>FEATURE</span>
              <span style={{ fontFamily: "'Syne', sans-serif", fontSize: '13px', fontWeight: 700, color: '#67e8f9', textAlign: 'center' }}>CodeTogether</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#475569', letterSpacing: '0.04em', textAlign: 'center' }}>Zoom + LeetCode</span>
            </div>
            {[
              ['Shared live editor', '✓', '✗'],
              ['Built-in video call', '✓', 'separate app'],
              ['Code execution', '✓', 'LeetCode only'],
              ['Live cursor awareness', '✓', '✗'],
              ['Session playback', '✓', '✗'],
              ['One-link join', '✓', 'two links'],
              ['Problem library', '✓', 'limited'],
            ].map(([feat, us, them], i) => (
              <div
                key={feat}
                className="compare-row"
                style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
                  padding: '14px 24px',
                  borderBottom: i < 6 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  transition: 'background 0.2s ease',
                  fontSize: '14px',
                }}
              >
                <span style={{ color: '#94a3b8' }}>{feat}</span>
                <span style={{ color: '#34d399', fontWeight: 600, textAlign: 'center' }}>{us}</span>
                <span style={{ color: '#ef4444', textAlign: 'center', opacity: 0.7 }}>{them}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────────── */}
        <section className="px-6 pb-28 text-center">
          <div style={{
            maxWidth: '600px', margin: '0 auto',
            padding: '48px 32px', borderRadius: '24px',
            background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.12)',
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
            <div style={{ position: 'relative' }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '2.2rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '14px' }}>
                Try every feature,{' '}
                <span style={{ background: 'linear-gradient(135deg, #06b6d4, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  free forever.
                </span>
              </h2>
              <p style={{ color: '#64748b', marginBottom: '28px', fontWeight: 300 }}>No credit card. No time limit. Up in 60 seconds.</p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/register" className="feat-cta" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px', borderRadius: '14px', fontWeight: 600, color: '#fff', textDecoration: 'none', fontSize: '15px' }}>
                  Start for free <ArrowRight size={18} />
                </Link>
                <Link to="/demo" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px', borderRadius: '14px', fontWeight: 500, color: '#94a3b8', textDecoration: 'none', fontSize: '15px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', transition: 'color 0.2s' }}>
                  <PlayCircle size={18} className="text-cyan-400" /> Watch demo
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Features;