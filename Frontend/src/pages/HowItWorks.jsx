import { Link } from 'react-router-dom';
import MainHeader from '../components/layout/MainHeader';
import { UserPlus, Code, Play, CheckCircle, ArrowRight, ChevronRight } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const STEPS = [
  {
    n: '01',
    icon: <UserPlus size={22} />,
    accent: '#06b6d4',
    tag: 'sign up',
    title: 'Create a free account',
    desc: 'Sign up in seconds — or skip it entirely. Candidates join with a single shared link, no account needed.',
    detail: 'Zero friction onboarding',
    bullets: ['Free forever plan', 'Google OAuth supported', 'Guests join via link — no signup'],
  },
  {
    n: '02',
    icon: <Code size={22} />,
    accent: '#818cf8',
    tag: 'setup',
    title: 'Build your room & pick problems',
    desc: 'Create a room, select problems from your library or write new ones, and copy the invite link. Done in under a minute.',
    detail: 'Full problem library',
    bullets: ['Multi-problem sessions', 'Custom difficulty & tags', 'Reuse problems across rooms'],
  },
  {
    n: '03',
    icon: <Play size={22} />,
    accent: '#34d399',
    tag: 'live session',
    title: 'Code, talk, and solve together',
    desc: 'Real-time editor syncs every keystroke. Run code in 60+ languages. Video call built right in — no extra tab.',
    detail: 'Everything in one window',
    bullets: ['Live cursors per participant', 'Instant code execution', 'HD peer-to-peer video & audio'],
  },
  {
    n: '04',
    icon: <CheckCircle size={22} />,
    accent: '#f59e0b',
    tag: 'review',
    title: 'Replay and review the session',
    desc: 'Every keystroke, run, and conversation is saved. Replay the full session anytime for detailed feedback or learning.',
    detail: 'Full session playback',
    bullets: ['Keystroke-by-keystroke replay', 'Shareable session links', 'Structured feedback tools'],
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

const StepCard = ({ step, index, isLast }) => {
  const [ref, visible] = useInView(0.1);
  const [hovered, setHovered] = useState(false);
  const isEven = index % 2 === 0;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Connector line */}
      {!isLast && (
        <div style={{
          position: 'absolute',
          left: '50%',
          bottom: '-48px',
          transform: 'translateX(-50%)',
          width: '1px',
          height: '48px',
          background: `linear-gradient(to bottom, ${step.accent}60, transparent)`,
          zIndex: 1,
        }} />
      )}

      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          opacity: visible ? 1 : 0,
          transform: visible
            ? 'translateY(0)'
            : `translateY(32px)`,
          transition: `opacity 0.6s ease ${index * 0.12}s, transform 0.6s ease ${index * 0.12}s`,
          display: 'grid',
          gridTemplateColumns: '1fr 80px 1fr',
          alignItems: 'center',
          gap: '0',
          marginBottom: '48px',
        }}
      >
        {/* Left side */}
        <div style={{
          padding: '0 32px 0 0',
          textAlign: 'right',
          opacity: isEven ? 1 : 0.0,
          pointerEvents: isEven ? 'auto' : 'none',
        }}>
          {isEven && (
            <div style={{
              display: 'inline-block',
              background: hovered ? `${step.accent}12` : 'rgba(255,255,255,0.02)',
              border: `1px solid ${hovered ? step.accent + '40' : 'rgba(255,255,255,0.07)'}`,
              borderRadius: '16px',
              padding: '24px 28px',
              textAlign: 'left',
              transition: 'all 0.35s ease',
              maxWidth: '380px',
            }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '10px', color: step.accent, letterSpacing: '0.06em', marginBottom: '10px', textTransform: 'uppercase' }}>
                {step.tag}
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: '20px', fontWeight: 700, color: '#fff', marginBottom: '10px', letterSpacing: '-0.01em' }}>
                {step.title}
              </div>
              <div style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.7, fontWeight: 300, marginBottom: '16px' }}>
                {step.desc}
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {step.bullets.map((b) => (
                  <li key={b} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748b' }}>
                    <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: step.accent, display: 'inline-block', flexShrink: 0 }} />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Center node */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '20px',
            background: hovered ? `${step.accent}20` : 'rgba(255,255,255,0.04)',
            border: `2px solid ${hovered ? step.accent : step.accent + '40'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: step.accent,
            transition: 'all 0.35s ease',
            boxShadow: hovered ? `0 0 30px ${step.accent}40` : 'none',
            position: 'relative',
            zIndex: 2,
          }}>
            {step.icon}
          </div>
          <div style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: '11px', fontWeight: 700,
            color: hovered ? step.accent : '#334155',
            letterSpacing: '0.06em',
            transition: 'color 0.3s ease',
          }}>
            {step.n}
          </div>
        </div>

        {/* Right side */}
        <div style={{
          padding: '0 0 0 32px',
          opacity: !isEven ? 1 : 0.0,
          pointerEvents: !isEven ? 'auto' : 'none',
        }}>
          {!isEven && (
            <div style={{
              display: 'inline-block',
              background: hovered ? `${step.accent}12` : 'rgba(255,255,255,0.02)',
              border: `1px solid ${hovered ? step.accent + '40' : 'rgba(255,255,255,0.07)'}`,
              borderRadius: '16px',
              padding: '24px 28px',
              transition: 'all 0.35s ease',
              maxWidth: '380px',
            }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '10px', color: step.accent, letterSpacing: '0.06em', marginBottom: '10px', textTransform: 'uppercase' }}>
                {step.tag}
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: '20px', fontWeight: 700, color: '#fff', marginBottom: '10px', letterSpacing: '-0.01em' }}>
                {step.title}
              </div>
              <div style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.7, fontWeight: 300, marginBottom: '16px' }}>
                {step.desc}
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {step.bullets.map((b) => (
                  <li key={b} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748b' }}>
                    <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: step.accent, display: 'inline-block', flexShrink: 0 }} />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Mobile step card (stacked)
const MobileStepCard = ({ step, index }) => {
  const [ref, visible] = useInView(0.1);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`,
        display: 'flex',
        gap: '16px',
        alignItems: 'flex-start',
      }}
    >
      {/* Left: icon + line */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: '14px',
          background: `${step.accent}15`,
          border: `1px solid ${step.accent}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: step.accent, flexShrink: 0,
        }}>
          {step.icon}
        </div>
        {index < STEPS.length - 1 && (
          <div style={{ width: '1px', flex: 1, minHeight: '32px', background: `linear-gradient(to bottom, ${step.accent}40, transparent)`, marginTop: '8px' }} />
        )}
      </div>

      {/* Right: content */}
      <div style={{
        flex: 1,
        background: hovered ? `${step.accent}08` : 'rgba(255,255,255,0.02)',
        border: `1px solid ${hovered ? step.accent + '35' : 'rgba(255,255,255,0.06)'}`,
        borderRadius: '14px', padding: '18px 20px',
        marginBottom: '24px',
        transition: 'all 0.3s ease',
      }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '10px', color: step.accent, letterSpacing: '0.06em', marginBottom: '6px' }}>
          {step.n} · {step.tag}
        </div>
        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: '17px', fontWeight: 700, color: '#fff', marginBottom: '8px', letterSpacing: '-0.01em' }}>
          {step.title}
        </div>
        <div style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.7, fontWeight: 300, marginBottom: '12px' }}>
          {step.desc}
        </div>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {step.bullets.map((b) => (
            <li key={b} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748b' }}>
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: step.accent, display: 'inline-block', flexShrink: 0 }} />
              {b}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const HowItWorks = () => {
  const [heroRef, heroVisible] = useInView(0.1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <div className="min-h-screen bg-[#080810] text-white overflow-x-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

        @keyframes floatOrb {
          0%, 100% { transform: translateY(0) scale(1); }
          50%       { transform: translateY(-18px) scale(1.04); }
        }
        @keyframes rotateSlow {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        .cta-btn {
          background: linear-gradient(135deg, #0891b2, #4f46e5);
          box-shadow: 0 0 40px rgba(6,182,212,0.3), inset 0 1px 0 rgba(255,255,255,0.15);
          transition: all 0.3s ease;
          position: relative; overflow: hidden;
        }
        .cta-btn::after {
          content: '';
          position: absolute; top: -50%; left: -50%;
          width: 200%; height: 200%;
          background: linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%);
          transform: translateX(-100%);
          transition: transform 0.6s ease;
        }
        .cta-btn:hover { box-shadow: 0 0 60px rgba(6,182,212,0.5); transform: translateY(-2px); }
        .cta-btn:hover::after { transform: translateX(100%); }
      `}</style>

      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '10%', right: '-5%', width: '450px', height: '450px', background: 'radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatOrb 14s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '15%', left: '-8%', width: '380px', height: '380px', background: 'radial-gradient(circle, rgba(129,140,248,0.06) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatOrb 18s ease-in-out infinite reverse' }} />
        {/* Rotating ring */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '700px', height: '700px',
          border: '1px solid rgba(6,182,212,0.04)',
          borderRadius: '50%',
          animation: 'rotateSlow 60s linear infinite',
        }} />
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '900px', height: '900px',
          border: '1px solid rgba(129,140,248,0.03)',
          borderRadius: '50%',
          animation: 'rotateSlow 90s linear infinite reverse',
        }} />
      </div>

      {/* Grid */}
      <div className="fixed inset-0 pointer-events-none" style={{
        zIndex: 0,
        backgroundImage: 'linear-gradient(rgba(6,182,212,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.025) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <MainHeader />

        {/* ── Hero ───────────────────────────────────────────── */}
        <section className="pt-20 pb-16 px-6 text-center">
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
              4 steps · under 60 seconds
            </div>

            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.05, marginBottom: '20px' }}>
              From zero to{' '}
              <span style={{ background: 'linear-gradient(135deg, #06b6d4 0%, #818cf8 60%, #34d399 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                live session
              </span>
            </h1>

            <p style={{ color: '#94a3b8', fontSize: '18px', maxWidth: '520px', margin: '0 auto', lineHeight: 1.7, fontWeight: 300 }}>
              Designed to be fast, clear, and powerful — from first click to session review.
            </p>
          </div>
        </section>

        {/* ── Timeline ───────────────────────────────────────── */}
        <section style={{ padding: '24px 24px 80px', maxWidth: '900px', margin: '0 auto' }}>

          {/* Desktop: zigzag */}
          {!isMobile && (
            <div style={{ position: 'relative' }}>
              {/* Center vertical spine */}
              <div style={{
                position: 'absolute', left: '50%', top: 0, bottom: 0,
                width: '1px', transform: 'translateX(-50%)',
                background: 'linear-gradient(to bottom, transparent, rgba(6,182,212,0.15) 10%, rgba(6,182,212,0.15) 90%, transparent)',
              }} />
              {STEPS.map((s, i) => (
                <StepCard key={i} step={s} index={i} isLast={i === STEPS.length - 1} />
              ))}
            </div>
          )}

          {/* Mobile: stacked */}
          {isMobile && (
            <div>
              {STEPS.map((s, i) => (
                <MobileStepCard key={i} step={s} index={i} />
              ))}
            </div>
          )}
        </section>

        {/* ── Quick summary bar ──────────────────────────────── */}
        <section style={{ padding: '0 24px 80px', maxWidth: '900px', margin: '0 auto' }}>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
          }}>
            {STEPS.map((s) => (
              <div key={s.n} style={{
                padding: '16px 18px', borderRadius: '14px',
                background: `${s.accent}08`,
                border: `1px solid ${s.accent}25`,
                display: 'flex', alignItems: 'center', gap: '12px',
              }}>
                <div style={{ color: s.accent, flexShrink: 0 }}>{s.icon}</div>
                <div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '9px', color: s.accent, letterSpacing: '0.06em', marginBottom: '2px' }}>{s.n}</div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#e2e8f0' }}>{s.title}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ────────────────────────────────────────────── */}
        <section style={{ padding: '0 24px 96px', textAlign: 'center' }}>
          <div style={{
            maxWidth: '560px', margin: '0 auto',
            padding: '48px 32px', borderRadius: '24px',
            background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.12)',
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
            <div style={{ position: 'relative' }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '12px' }}>
                Ready to run your first session?
              </h2>
              <p style={{ color: '#64748b', marginBottom: '28px', fontWeight: 300, fontSize: '15px' }}>
                Free forever. No credit card. Up in 60 seconds.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link
                  to="/register"
                  className="cta-btn"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px', borderRadius: '14px', fontWeight: 600, color: '#fff', textDecoration: 'none', fontSize: '15px' }}
                >
                  Try it free <ArrowRight size={18} />
                </Link>
                <Link
                  to="/demo"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px', borderRadius: '14px', fontWeight: 500, color: '#94a3b8', textDecoration: 'none', fontSize: '15px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', transition: 'color 0.2s' }}
                >
                  <ChevronRight size={16} className="text-cyan-400" /> Watch demo
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HowItWorks;