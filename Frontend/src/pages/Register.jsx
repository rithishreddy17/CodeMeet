import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { useUserDispatch } from '../redux/hooks';
import { use } from 'react';

const Register = () => {
  const [form, setForm] = useState({
    username: '',
    name: '',
    email: '',
    password: ''
  });
  const navigate = useNavigate();
  const { setUser } = useUserDispatch();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      toast.success('Registered successfully');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4 py-8 text-white">
      <div className="w-full max-w-[360px] bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">

        {/* Top bar with Back link */}
        <div className="bg-blue-700 px-5 py-3.5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white text-sm font-medium hover:text-cyan-100 transition-colors"
          >
            <ArrowLeft size={16} />
            Back
          </Link>
        </div>

        {/* Form content */}
        <div className="px-6 pt-7 pb-8">
          <h2 className="text-3xl font-bold text-center text-white mb-4">Create Account</h2>

          <form onSubmit={handleSubmit} className="space-y-4.5">
            <div>
              <label className="block text-sm font-medium mb-1.5 text-slate-300">Username</label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                placeholder="john123"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5 text-slate-300">Full Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5 text-slate-300">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5 text-slate-300">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium text-sm text-white transition-all shadow-md shadow-blue-500/20 mt-2"
            >
              Sign Up
            </button>
          </form>

          <p className="text-center mt-5 text-sm text-slate-300">
            Already have an account?{' '}
            <Link to="/login" className="text-slate-300 hover:text-white font-medium">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;