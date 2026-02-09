import { Link } from 'react-router-dom';
import MainHeader from '../components/layout/MainHeader';
import { ArrowLeft, UserPlus, Code, Play, Users, CheckCircle } from 'lucide-react';

const HowItWorks = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
      <MainHeader />

      <div className="pt-12 px-6 md:px-12 lg:px-24 pb-16">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-center mb-6">
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              How It Works
            </span>
          </h1>

          <p className="text-xl text-slate-300 text-center mb-16 max-w-3xl mx-auto">
            From first click to session review — designed to be fast, clear and powerful.
          </p>

          <div className="space-y-12 md:space-y-16">
            {[
              {
                step: 1,
                icon: <UserPlus size={44} />,
                title: "Sign up or join directly",
                desc: "Create a free account in seconds or simply click a shared room link — no login needed to participate."
              },
              {
                step: 2,
                icon: <Code size={44} />,
                title: "Host creates a room & picks problems",
                desc: "Choose existing problems from your library or create new ones. Add multiple problems if needed."
              },
              {
                step: 3,
                icon: <Play size={44} />,
                title: "Everyone joins and starts coding",
                desc: "Real-time editor syncs every keystroke. Run code instantly. Talk via video/audio. Host controls the flow."
              },
              {
                step: 4,
                icon: <CheckCircle size={44} />,
                title: "Session is saved automatically",
                desc: "Full playback available anytime — review every change, run, debug attempt and conversation."
              }
            ].map((step, i) => (
              <div
                key={i}
                className="flex flex-col md:flex-row gap-8 items-start bg-slate-800/70 border border-slate-700 rounded-2xl p-8 hover:border-cyan-600/50 transition-all duration-300 shadow-lg"
              >
                <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-full bg-cyan-900/40 text-cyan-300 text-3xl font-bold">
                  {step.step}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-5 mb-4">
                    <div className="text-cyan-400">{step.icon}</div>
                    <h3 className="text-3xl font-bold text-white">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-slate-300 text-lg md:text-xl leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-16">
            <Link
              to="/register"
              className="inline-block px-12 py-5 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-semibold text-lg rounded-xl transition-all shadow-xl shadow-cyan-500/20"
            >
              Try It Now – It's Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;