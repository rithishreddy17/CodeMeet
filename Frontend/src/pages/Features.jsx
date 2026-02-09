import { Link } from 'react-router-dom';
import MainHeader from '../components/layout/MainHeader';
import { Code, Users, Terminal, Video, PlayCircle, ShieldCheck, Zap } from 'lucide-react';

const Features = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
      <MainHeader />

      <div className="pt-12 px-6 md:px-12 lg:px-24 pb-16">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-center mb-6">
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Features
            </span>
          </h1>

          <p className="text-xl text-slate-300 text-center mb-16 max-w-3xl mx-auto">
            Powerful tools designed for real coding interviews, pair programming, teaching, and team collaboration — all in one clean platform.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Code size={40} />,
                title: "Real-time Collaborative Editor",
                desc: "Multiple cursors, syntax highlighting, instant sync — VS Code-like experience shared with everyone in the room."
              },
              {
                icon: <Video size={40} />,
                title: "HD Video & Audio Built-in",
                desc: "Talk face-to-face without leaving the platform. Clear video and audio powered by WebRTC."
              },
              {
                icon: <Terminal size={40} />,
                title: "Instant Code Execution",
                desc: "Run code in 60+ languages instantly. See output, errors, and timing right in the editor."
              },
              {
                icon: <PlayCircle size={40} />,
                title: "Session Playback",
                desc: "Review every keystroke, run, debug session, and conversation later — perfect for feedback and learning."
              },
              {
                icon: <Users size={40} />,
                title: "Host & Participant Controls",
                desc: "Host can switch problems, manage participants, end sessions. Everyone else focuses on solving."
              },
              {
                icon: <ShieldCheck size={40} />,
                title: "Private & Secure",
                desc: "Invite-only rooms, encrypted communication, no unnecessary data stored."
              },
              {
                icon: <Zap size={40} />,
                title: "Lightning Fast & Zero Setup",
                desc: "Join with one link. No downloads, no complicated setup — start coding in seconds."
              }
            ].map((item, i) => (
              <div
                key={i}
                className="bg-slate-800/70 border border-slate-700 rounded-2xl p-8 hover:border-cyan-600/50 transition-all duration-300 shadow-lg"
              >
                <div className="text-cyan-400 mb-6">{item.icon}</div>
                <h3 className="text-2xl font-semibold text-white mb-4">
                  {item.title}
                </h3>
                <p className="text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="text-center mt-16">
            <Link
              to="/register"
              className="inline-block px-12 py-5 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-semibold text-lg rounded-xl transition-all shadow-xl shadow-cyan-500/20"
            >
              Start Exploring Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Features;