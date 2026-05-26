import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, ArrowLeft, Mail, Lock, User, AlertCircle, Loader } from 'lucide-react';

const LoginRegister = () => {
  const { user, login, register, loading } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect if logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    if (isLogin) {
      const result = await login(email, password);
      if (!result.success) {
        setErrorMsg(result.error || 'Invalid email or password.');
        setSubmitting(false);
      }
    } else {
      if (!name) {
        setErrorMsg('Please supply your name.');
        setSubmitting(false);
        return;
      }
      const result = await register(name, email, password);
      if (!result.success) {
        setErrorMsg(result.error || 'Registration failed.');
        setSubmitting(false);
      }
    }
  };

  const fillDemoAccount = () => {
    setEmail('user@careerai.com');
    setPassword('user123');
    setIsLogin(true);
  };

  if (loading) {
    return (
      <div className="auth-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Loader className="animate-spin" size={40} style={{ color: 'var(--primary)' }} />
        <p style={{ color: 'var(--text-muted)' }}>Syncing secure session credentials...</p>
      </div>
    );
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="glass-card animate-fade-in" style={{ padding: '2.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContents: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 800, fontSize: '1.75rem', marginBottom: '0.5rem' }}>
              <Sparkles /> CAREER AI
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {isLogin ? 'Log into your career counselor portal' : 'Create your candidate portfolio account'}
            </p>
          </div>

          {errorMsg && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              padding: '0.75rem 1rem', 
              backgroundColor: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid rgba(239, 68, 68, 0.2)', 
              borderRadius: '8px', 
              color: '#ef4444', 
              fontSize: '0.85rem',
              marginBottom: '1.5rem'
            }}>
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
                  <input 
                    type="text" 
                    placeholder="Enter your name" 
                    className="input-field" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ paddingLeft: '2.5rem' }}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
                <input 
                  type="email" 
                  placeholder="name@domain.com" 
                  className="input-field" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  className="input-field" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '0.85rem', marginTop: '1rem' }}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader className="animate-spin" size={18} /> Processing...
                </>
              ) : (
                isLogin ? 'Access Portal' : 'Register Profile'
              )}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>
              {isLogin ? "Don't have an account?" : 'Already registered?'} &nbsp;
              <button 
                onClick={() => setIsLogin(!isLogin)} 
                style={{ background: 'transparent', border: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}
              >
                {isLogin ? 'Sign up here' : 'Sign in here'}
              </button>
            </p>
          </div>

          <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', textAlign: 'center' }}>
            <button 
              onClick={fillDemoAccount} 
              className="btn btn-outline" 
              style={{ fontSize: '0.8rem', padding: '0.45rem 1.25rem' }}
            >
              Try Demo Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginRegister;
