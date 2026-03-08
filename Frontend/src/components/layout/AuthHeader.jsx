import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User, Menu, X, Code2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useUsername, useUserDispatch } from '../../redux/hooks';

const AuthHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const username = useUsername();
  const { clearUser } = useUserDispatch();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    clearUser();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0f0f1a] border-b border-gray-800/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-4 flex items-center justify-between">
        
        {/* Left - Logo */}
        <Link 
          to="/dashboard" 
          className="flex items-center gap-3 hover:opacity-90 transition-opacity"
        >
          <div className="w-8 h-8 bg-linear-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
            <Code2 className="text-white" size={20} />
          </div>
          <span className="text-xl md:text-2xl font-bold tracking-tight bg-linear-to-r from-cyan-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent hidden sm:block">
            CodeTogether
          </span>
        </Link>

        {/* Middle - Navigation (Desktop) */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            to="/dashboard"
            className={`font-medium transition-colors text-md ${
              isActive('/dashboard')
                ? 'text-cyan-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Dashboard
          </Link>
          <Link
            to="/practice"
            className={`font-medium transition-colors text-md ${
              isActive('/practice')
                ? 'text-cyan-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Practice
          </Link>
          <Link
            to="/problem-admin"
            className={`font-medium transition-colors text-md ${
              isActive('/problem-admin')
                ? 'text-cyan-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Problems
          </Link>
          <Link
            to="/create-room"
            className={`font-medium transition-colors text-md ${
              isActive('/create-room')
                ? 'text-cyan-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Create Room
          </Link>
        </nav>

        {/* Right - User Info & Actions */}
        <div className="flex items-center gap-4">
          {/* User Avatar & Name (Desktop) */}
          <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-gray-700">
            <div className="w-9 h-9 bg-linear-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-md">
              {username?.slice(0, 1).toUpperCase() || 'U'}
            </div>
            <span className="text-xl font-medium text-slate-300 hidden lg:block min-w-fit">
              {username || 'User'}
            </span>
          </div>

          {/* Edit Profile Button (Desktop) */}
          <Link
            to="/edit-profile"
            className="hidden sm:flex items-center gap-2 px-4 py-2 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 rounded-lg transition-all font-medium text-md"
          >
            <User size={18} />
            <span className="hidden lg:inline">Edit Profile</span>
          </Link>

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
            to="/dashboard"
            onClick={() => setIsMenuOpen(false)}
            className={`block px-4 py-2.5 rounded-lg transition-colors font-medium ${
              isActive('/dashboard')
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-slate-300 hover:bg-gray-800'
            }`}
          >
            Dashboard
          </Link>
          <Link
            to="/practice"
            onClick={() => setIsMenuOpen(false)}
            className={`block px-4 py-2.5 rounded-lg transition-colors font-medium ${
              isActive('/practice')
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-slate-300 hover:bg-gray-800'
            }`}
          >
            Practice
          </Link>
          <Link
            to="/problem-admin"
            onClick={() => setIsMenuOpen(false)}
            className={`block px-4 py-2.5 rounded-lg transition-colors font-medium ${
              isActive('/problem-admin')
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-slate-300 hover:bg-gray-800'
            }`}
          >
            Problems
          </Link>
          <Link
            to="/create-room"
            onClick={() => setIsMenuOpen(false)}
            className={`block px-4 py-2.5 rounded-lg transition-colors font-medium ${
              isActive('/create-room')
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-slate-300 hover:bg-gray-800'
            }`}
          >
            Create Room
          </Link>
          
          <div className="border-t border-gray-700 pt-3 mt-3">
            <div className="flex items-center gap-3 px-4 py-2 mb-3">
              <div className="w-9 h-9 bg-linear-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {username?.slice(0, 1).toUpperCase() || 'U'}
              </div>
              <span className="font-medium text-slate-300">{username || 'User'}</span>
            </div>
            <Link
              to="/edit-profile"
              onClick={() => setIsMenuOpen(false)}
              className="w-full flex items-center gap-2 px-4 py-2.5 mb-2 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 rounded-lg transition-all font-medium"
            >
              <User size={18} />
              Edit Profile
            </Link>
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

export default AuthHeader;
