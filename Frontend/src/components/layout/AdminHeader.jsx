import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, ShieldCheck, Menu, X, Code2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const AdminHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out');
    navigate('/admin-login');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0f0f1a] border-b border-gray-800/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-4 flex items-center justify-between">
        
        {/* Left - Logo */}
        <Link 
          to="/admin-dashboard" 
          className="flex items-center gap-3 hover:opacity-90 transition-opacity"
        >
          <div className="w-8 h-8 bg-linear-to-br from-purple-600 to-red-600 rounded-lg flex items-center justify-center">
            <ShieldCheck className="text-white" size={20} />
          </div>
          <span className="text-xl md:text-2xl font-bold tracking-tight bg-linear-to-r from-purple-400 via-red-400 to-pink-400 bg-clip-text text-transparent hidden sm:block">
            Admin Panel
          </span>
        </Link>

        {/* Middle - Navigation (Desktop) */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            to="/admin-dashboard"
            className={`font-medium transition-colors text-md ${
              isActive('/admin-dashboard')
                ? 'text-purple-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Dashboard
          </Link>
          <Link
            to="/admin-problems"
            className={`font-medium transition-colors text-md ${
              isActive('/admin-problems')
                ? 'text-purple-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Problems
          </Link>
          <Link
            to="/admin-create-problem"
            className={`font-medium transition-colors text-md ${
              isActive('/admin-create-problem')
                ? 'text-purple-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Create Problem
          </Link>
        </nav>

        {/* Right - User Info & Actions */}
        <div className="flex items-center gap-4">
          {/* Admin Badge */}
          <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-gray-700">
            <div className="w-9 h-9 bg-linear-to-br from-purple-600 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-md">
              <ShieldCheck size={20} />
            </div>
            <span className="text-xl font-medium text-slate-300 hidden lg:block min-w-fit">
              Admin
            </span>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="hidden sm:flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all font-medium text-md"
            title="Logout"
          >
            <LogOut size={18} />
            <span className="hidden lg:inline">Logout</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            {isMenuOpen ? (
              <X className="text-white" size={24} />
            ) : (
              <Menu className="text-white" size={24} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-gray-900/95 border-t border-gray-800 px-5 py-4 space-y-3 animate-in fade-in duration-200">
          <Link
            to="/admin-dashboard"
            onClick={() => setIsMenuOpen(false)}
            className={`block px-4 py-2.5 rounded-lg transition-colors font-medium ${
              isActive('/admin-dashboard')
                ? 'bg-purple-500/20 text-purple-400'
                : 'text-slate-300 hover:bg-gray-800'
            }`}
          >
            Dashboard
          </Link>
          <Link
            to="/admin-problems"
            onClick={() => setIsMenuOpen(false)}
            className={`block px-4 py-2.5 rounded-lg transition-colors font-medium ${
              isActive('/admin-problems')
                ? 'bg-purple-500/20 text-purple-400'
                : 'text-slate-300 hover:bg-gray-800'
            }`}
          >
            Problems
          </Link>
          <Link
            to="/admin-create-problem"
            onClick={() => setIsMenuOpen(false)}
            className={`block px-4 py-2.5 rounded-lg transition-colors font-medium ${
              isActive('/admin-create-problem')
                ? 'bg-purple-500/20 text-purple-400'
                : 'text-slate-300 hover:bg-gray-800'
            }`}
          >
            Create Problem
          </Link>
          
          <div className="border-t border-gray-700 pt-3 mt-3">
            <div className="flex items-center gap-3 px-4 py-2 mb-3">
              <div className="w-9 h-9 bg-linear-to-br from-purple-600 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                <ShieldCheck size={18} />
              </div>
              <span className="font-medium text-slate-300">Admin</span>
            </div>
            <button
              onClick={() => {
                handleLogout();
                setIsMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all font-medium"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default AdminHeader;
