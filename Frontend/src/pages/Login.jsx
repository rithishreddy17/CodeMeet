import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useUserDispatch } from '../redux/hooks';
import { API_URL } from '../config/api';

const Login = () => {
  const [form, setForm]         = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const navigate                = useNavigate();
  const { setUser }             = useUserDispatch();

  useEffect(() => {
    if (localStorage.getItem('token')) navigate('/dashboard');
  }, [navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      toast.success('Logged in successfully');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px', background: '#080810', fontFamily: "'DM Sans', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        .field { width: 100%; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px 14px; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; box-sizing: border-box; transition: border-color 0.15s, box-shadow 0.15s; }
        .field::placeholder { color: #334155; }
        .field:focus { border-color: rgba(6,182,212,0.4); box-shadow: 0 0 0 3px rgba(6,182,212,0.06); }
        .btn { width: 100%; padding: 13px; border-radius: 10px; font-family: 'DM Sans', sans-serif; font-weight: 600; font-size: 14px; color: #fff; border: none; cursor: pointer; background: linear-gradient(135deg, #0891b2, #4f46e5); transition: opacity 0.15s, transform 0.15s; }
        .btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .back { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: #475569; text-decoration: none; font-family: 'DM Mono', monospace; transition: color 0.15s; }
        .back:hover { color: #94a3b8; }
        .signup-link { color: #67e8f9; font-weight: 600; text-decoration: none; transition: color 0.15s; }
        .signup-link:hover { color: #06b6d4; }
      `}</style>

      <div style={{ width: '100%', maxWidth: '380px' }}>

        <div style={{ marginBottom: '20px' }}>
          <Link to="/" className="back"><ArrowLeft size={13} /> back</Link>
        </div>

        <div style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '18px',
          overflow: 'hidden',
          boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
        }}>
          <div style={{ height: '2px', background: 'linear-gradient(90deg, #06b6d4, #818cf8)' }} />

          <div style={{ padding: '32px 28px 32px' }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <Lock size={18} style={{ color: '#06b6d4' }} />
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '22px', background: 'linear-gradient(135deg, #06b6d4, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', marginBottom: '4px' }}>
                CodeTogether
              </div>
              <p style={{ color: '#475569', fontSize: '12px', fontFamily: "'DM Mono', monospace", margin: 0 }}>sign in to your account</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: "'DM Mono', monospace", color: '#334155', letterSpacing: '0.05em', marginBottom: '6px' }}>EMAIL</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required className="field" />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label style={{ fontSize: '11px', fontFamily: "'DM Mono', monospace", color: '#334155', letterSpacing: '0.05em' }}>PASSWORD</label>
                  <Link to="/forgot-password" style={{ fontSize: '11px', color: '#334155', fontFamily: "'DM Mono', monospace", textDecoration: 'none', transition: 'color 0.15s' }} onMouseEnter={e => e.currentTarget.style.color='#64748b'} onMouseLeave={e => e.currentTarget.style.color='#334155'}>forgot?</Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="••••••••" required className="field" style={{ paddingRight: '42px' }} />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#334155', padding: 0, transition: 'color 0.15s' }} onMouseEnter={e => e.currentTarget.style.color='#64748b'} onMouseLeave={e => e.currentTarget.style.color='#334155'}>
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn" style={{ marginTop: '4px' }}>
                {loading
                  ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <span style={{ width: '13px', height: '13px', border: '2px solid rgba(255,255,255,0.25)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                      Signing in…
                    </span>
                  : 'Sign In'
                }
              </button>
            </form>

            <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '22px 0' }} />

            <p style={{ textAlign: 'center', fontSize: '13px', color: '#334155', margin: 0 }}>
              Don't have an account?{' '}
              <Link to="/register" className="signup-link">Sign up free</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;