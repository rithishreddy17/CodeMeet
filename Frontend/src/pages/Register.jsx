import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useUserDispatch } from '../redux/hooks';
import { API_URL } from '../config/api';

const Register = () => {
  const [form, setForm]         = useState({ username: '', name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [strength, setStrength] = useState(0);
  const navigate                = useNavigate();
  const { setUser }             = useUserDispatch();

  useEffect(() => {
    if (localStorage.getItem('token')) navigate('/dashboard');
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === 'password') {
      let s = 0;
      if (value.length >= 8)          s++;
      if (/[A-Z]/.test(value))        s++;
      if (/[0-9]/.test(value))        s++;
      if (/[^A-Za-z0-9]/.test(value)) s++;
      setStrength(s);
    }
  };

  const strengthMeta = [
    { label: 'Weak',   color: '#ef4444' },
    { label: 'Fair',   color: '#f59e0b' },
    { label: 'Good',   color: '#06b6d4' },
    { label: 'Strong', color: '#34d399' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate password length
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      toast.success('Registered successfully');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'username', label: 'USERNAME',  type: 'text',     placeholder: 'john123'         },
    { name: 'name',     label: 'FULL NAME', type: 'text',     placeholder: 'John Doe'        },
    { name: 'email',    label: 'EMAIL',     type: 'email',    placeholder: 'you@example.com' },
    { name: 'password', label: 'PASSWORD',  type: 'password', placeholder: '••••••••'        },
  ];

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px 16px', background: '#080810', fontFamily: "'DM Sans', sans-serif",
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
        .login-link { color: #67e8f9; font-weight: 600; text-decoration: none; transition: color 0.15s; }
        .login-link:hover { color: #06b6d4; }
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
          <div style={{ height: '2px', background: 'linear-gradient(90deg, #06b6d4, #818cf8, #34d399)' }} />

          <div style={{ padding: '32px 28px 32px' }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <UserPlus size={18} style={{ color: '#06b6d4' }} />
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '22px', background: 'linear-gradient(135deg, #06b6d4, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', marginBottom: '4px' }}>
                CodeTogether
              </div>
              <p style={{ color: '#475569', fontSize: '12px', fontFamily: "'DM Mono', monospace", margin: 0 }}>create your free account</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
              {fields.map((f) => (
                <div key={f.name}>
                  <label style={{ display: 'block', fontSize: '11px', fontFamily: "'DM Mono', monospace", color: '#334155', letterSpacing: '0.05em', marginBottom: '6px' }}>
                    {f.label}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={f.name === 'password' ? (showPass ? 'text' : 'password') : f.type}
                      name={f.name} value={form[f.name]} onChange={handleChange}
                      placeholder={f.placeholder} required className="field"
                      style={f.name === 'password' ? { paddingRight: '42px' } : {}}
                    />
                    {f.name === 'password' && (
                      <button type="button" onClick={() => setShowPass(!showPass)}
                        style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#334155', padding: 0, transition: 'color 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.color='#64748b'}
                        onMouseLeave={e => e.currentTarget.style.color='#334155'}
                      >
                        {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    )}
                  </div>

                  {/* Password strength */}
                  {f.name === 'password' && form.password.length > 0 && (
                    <div style={{ marginTop: '7px' }}>
                      <div style={{ display: 'flex', gap: '3px', marginBottom: '3px' }}>
                        {[0,1,2,3].map((i) => (
                          <div key={i} style={{ flex: 1, height: '2px', borderRadius: '2px', background: i < strength ? strengthMeta[strength - 1].color : 'rgba(255,255,255,0.06)', transition: 'background 0.25s' }} />
                        ))}
                      </div>
                      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '10px', color: strengthMeta[strength - 1]?.color ?? '#334155' }}>
                        {strengthMeta[strength - 1]?.label ?? ''}
                      </span>
                    </div>
                  )}
                </div>
              ))}

              <button type="submit" disabled={loading} className="btn" style={{ marginTop: '4px' }}>
                {loading
                  ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <span style={{ width: '13px', height: '13px', border: '2px solid rgba(255,255,255,0.25)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                      Creating account…
                    </span>
                  : 'Create Account'
                }
              </button>
            </form>

            <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '22px 0' }} />

            <p style={{ textAlign: 'center', fontSize: '13px', color: '#334155', margin: 0 }}>
              Already have an account?{' '}
              <Link to="/login" className="login-link">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;