// src/pages/LandingPage.tsx
import { Link } from 'react-router-dom';
import { Code, Users, PlayCircle, Terminal, Video, History, ShieldCheck } from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Hero */}
      <header className="relative overflow-hidden">
        {/* Background gradient effect */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(6,182,212,0.08),transparent_40%)]" />

        {/* <nav className="relative z-10 px-6 md:px-12 py-6 flex items-center justify-between">
          <div className="text-3xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              CodeTogether
            </span>
          </div>

          <div className="flex items-center gap-8">
            <Link to="/features" className="text-slate-300 hover:text-white transition-colors">
              Features
            </Link>
            <Link to="/how-it-works" className="text-slate-300 hover:text-white transition-colors">
              How it Works
            </Link>
            <Link
              to="/login"
              className="px-5 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 rounded-lg font-medium shadow-lg shadow-cyan-500/20 transition-all"
            >
              Get Started Free
            </Link>
          </div>
        </nav> */}
        <MainHeader />


        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-32 md:py-40 text-center">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold leading-tight mb-8">
            Real-time collaborative coding
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
              built for interviews & teams
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto mb-12">
            Live shared editor • Instant code execution • HD video & audio • Session playback — everything you need for smooth technical interviews and pair programming.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link
              to="/register"
              className="px-10 py-5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 rounded-xl font-semibold text-lg shadow-2xl shadow-cyan-500/25 transition-all hover:scale-[1.02]"
            >
              Start Interviewing Now →
            </Link>

            <Link
              to="/demo"
              className="px-10 py-5 bg-slate-800/80 backdrop-blur-sm border border-slate-700 hover:border-slate-500 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-2"
            >
              <PlayCircle size={20} />
              Watch Demo (45s)
            </Link>
          </div>

          <div className="mt-16 flex flex-wrap justify-center gap-10 text-slate-400 text-sm md:text-base">
            <div className="flex items-center gap-2">
              <ShieldCheck size={20} className="text-cyan-400" />
              <span>Private rooms</span>
            </div>
            <div>60+ languages</div>
            <div>Zero setup</div>
            <div>Free to start</div>
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <section className="py-24 px-6 md:px-12 lg:px-24 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Built for serious coding sessions
            </h2>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              All the tools top engineering teams and interviewers use — in one clean, fast platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Terminal size={32} />,
                title: "Real-time Collaborative Editor",
                description: "VS Code-like experience with multiple cursors, syntax highlighting, and instant sync.",
              },
              {
                icon: <Video size={32} />,
                title: "HD Video & Audio",
                description: "Built-in WebRTC video calls — no extra tools or logins required.",
              },
              {
                icon: <PlayCircle size={32} />,
                title: "Session Playback",
                description: "Review every change, run, and conversation. Great for feedback and learning.",
              },
              {
                icon: <Code size={32} />,
                title: "Instant Code Execution",
                description: "Run code in 60+ languages with fast, secure backend execution.",
              },
              {
                icon: <Users size={32} />,
                title: "Flexible Roles",
                description: "Host controls + participants. Same account can host or join sessions.",
              },
              {
                icon: <History size={32} />,
                title: "Problem Library",
                description: "Create, save, and reuse coding problems. Assign multiple problems per room.",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-slate-800/40 border border-slate-700 rounded-2xl p-8 hover:border-cyan-600/50 transition-all group"
              >
                <div className="text-cyan-400 mb-6 group-hover:text-cyan-300 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-semibold mb-4">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 md:px-12 lg:px-24 bg-gradient-to-b from-slate-900 to-slate-950 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold mb-8">
            Ready to run better coding interviews?
          </h2>

          <p className="text-xl text-slate-300 mb-10">
            No credit card. No time limit. Start your first session in under 60 seconds.
          </p>

          <Link
            to="/register"
            className="inline-block px-12 py-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 rounded-2xl text-xl font-semibold shadow-2xl shadow-cyan-500/30 transition-all hover:scale-105"
          >
            Create Your Free Account
          </Link>

          <p className="mt-8 text-slate-500">
            Join hundreds of developers and teams already using CodeTogether
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-slate-800 text-center text-slate-500 text-sm">
        <p>© {new Date().getFullYear()} CodeTogether. All rights reserved.</p>
        <div className="mt-4 flex justify-center gap-8">
          <Link to="/privacy" className="hover:text-slate-300">Privacy</Link>
          <Link to="/terms" className="hover:text-slate-300">Terms</Link>
          <Link to="/contact" className="hover:text-slate-300">Contact</Link>
        </div>
      </footer>
    </div>
  );
}

export default Landing;