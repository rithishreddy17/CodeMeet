import { Link } from 'react-router-dom';
import { Code2 } from 'lucide-react';

const MainHeader = ({ variant = 'default' }) => {
  const isLanding = variant === 'landing';
  
  return (
    <header className="sticky top-0 z-50 bg-[#0f0f1a]/95 border-b border-slate-800/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-4 flex items-center justify-between">
        
        {/* Left - Logo */}
        <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
          <div className="w-8 h-8 bg-linear-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
            <Code2 className="text-white" size={20} />
          </div>
          <span className="text-xl md:text-2xl font-bold tracking-tight bg-linear-to-r from-cyan-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent hidden sm:block">
            CodeTogether
          </span>
        </Link>

        {/* Right - Navigation & Buttons */}
        {!isLanding && (
          <div className="flex items-center gap-6 md:gap-10">
            <Link
              to="/features"
              className="text-slate-300 hover:text-white text-sm md:text-base font-medium transition-colors hidden sm:block"
            >
              Features
            </Link>

            <Link
              to="/how-it-works"
              className="text-slate-300 hover:text-white text-sm md:text-base font-medium transition-colors hidden sm:block"
            >
              How it Works
            </Link>

            <Link
              to="/contact"
              className="text-slate-300 hover:text-white text-sm md:text-base font-medium transition-colors hidden md:block"
            >
              Contact
            </Link>

            <Link
              to="/login"
              className="text-slate-300 hover:text-white text-sm md:text-base font-medium transition-colors px-4 py-2 rounded-lg hover:bg-slate-800/50"
            >
              Log in
            </Link>

            {/* <Link
              to="/admin-login"
              className="text-slate-400 hover:text-slate-300 text-xs font-medium transition-colors"
            >
              Admin
            </Link> */}

            <Link
              to="/register"
              className="px-5 md:px-7 py-2.5 md:py-3 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-sm md:text-base rounded-lg shadow-lg shadow-cyan-500/20 transition-all transform hover:scale-[1.02]"
            >
              Get Started Free
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default MainHeader;