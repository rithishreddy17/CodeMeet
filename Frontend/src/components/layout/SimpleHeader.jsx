import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const SimpleHeader = () => {
  return (
    <header className="bg-gradient-to-r from-blue-700/40 to-cyan-700/40 backdrop-blur-sm border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-white font-medium hover:text-cyan-300 transition-colors group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </Link>
      </div>
    </header>
  );
};

export default SimpleHeader;
