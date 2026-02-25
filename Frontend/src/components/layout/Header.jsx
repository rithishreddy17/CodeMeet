import { Link } from 'react-router-dom';
import { Code2 } from 'lucide-react';

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800 h-16 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-4 flex items-center justify-between">
        {/* Left - Logo / Name - clickable to home */}
        <Link
          to="/"
          className="flex items-center gap-3 hover:opacity-90 transition-opacity"
        >
          <Code2 className="text-cyan-400" size={32} />
          <span className="text-2xl md:text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            CodeTogether
          </span>
        </Link>

        {/* Right - Simple nav links (you can expand later) */}
        <div className="flex items-center gap-6">
          <Link
            to="/dashboard"
            className="text-slate-300 hover:text-white transition-colors text-sm md:text-base"
          >
            Dashboard
          </Link>
          <Link
            to="/problem-admin"
            className="text-slate-300 hover:text-white transition-colors text-sm md:text-base"
          >
            Problems
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;