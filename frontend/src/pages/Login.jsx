import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ShieldCheck, ArrowRight, Star, Clock, AlertCircle } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isPendingApproval, setIsPendingApproval] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login, loginWithGoogle } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsPendingApproval(false);
    setIsLoading(true);
    try {
      if (!email.endsWith('@pcu.edu.in')) {
        setIsLoading(false);
        return setError('Access restricted to @pcu.edu.in domains.');
      }
      await login(email, password);
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.pendingApproval) {
        setIsPendingApproval(true);
      } else {
        setError(err.response?.data?.message || 'Invalid email or password.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setIsLoading(true);
      await loginWithGoogle(credentialResponse.credential);
    } catch (err) {
      setError(err.response?.data?.message || 'Google Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'var(--bg-main)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      position: 'relative',
      padding: '2rem',
      overflow: 'hidden',
      color: 'var(--text-primary)'
    }}>
      
      {/* Decorative Background Elements */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)', filter: 'blur(100px)', zIndex: 0 }}></div>
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)', filter: 'blur(100px)', zIndex: 0 }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="shimmer glass-shadow"
        style={{ 
          width: '100%', 
          maxWidth: '460px', 
          background: 'var(--bg-glass-strong)', 
          backdropFilter: 'var(--blur-lg)', 
          padding: '3rem', 
          borderRadius: '32px', 
          border: '1px solid var(--glass-border)',
          zIndex: 10,
          position: 'relative'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ height: '120px', marginBottom: '1.5rem' }} />
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>Welcome Back</h1>
          <p style={{ color: '#71717a', fontSize: '0.95rem' }}>Continue your academic evolution.</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', color: '#fca5a5', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}
          >
            <AlertCircle size={18} /> {error}
          </motion.div>
        )}

        {isPendingApproval ? (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            style={{ textAlign: 'center', padding: '1rem' }}
          >
            <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '2rem', borderRadius: '24px', border: '1px solid rgba(59, 130, 246, 0.2)', marginBottom: '1.5rem' }}>
              <Clock size={40} style={{ marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Pending Approval</h3>
              <p style={{ fontSize: '0.9rem', opacity: 0.8, lineHeight: '1.5' }}>
                Your account is currently being reviewed by an admin. You will be able to log in once the verification is complete.
              </p>
            </div>
            <button onClick={() => setIsPendingApproval(false)} style={{ background: 'transparent', border: 'none', color: '#71717a', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}>Try Another Account</button>
          </motion.div>
        ) : (
          <>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>
              <div className="input-field">
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#a1a1aa', marginBottom: '0.6rem', marginLeft: '0.25rem' }}>University Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '1.2rem', top: '50%', transform: 'translateY(-50%)', color: '#4b5563' }} />
                  <input 
                    type="email" 
                    placeholder="student@pcu.edu.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="username"
                    style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '0.9rem 1rem 0.9rem 3.2rem', color: '#fff', fontSize: '1rem', outline: 'none', transition: 'all 0.3s' }}
                  />
                </div>
              </div>

              <div className="input-field">
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#a1a1aa', marginBottom: '0.6rem', marginLeft: '0.25rem' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '1.2rem', top: '50%', transform: 'translateY(-50%)', color: '#4b5563' }} />
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '0.9rem 1rem 0.9rem 3.2rem', color: '#fff', fontSize: '1rem', outline: 'none', transition: 'all 0.3s' }}
                  />
                </div>
              </div>

              <motion.button 
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="submit" 
                disabled={isLoading}
                style={{ 
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', 
                  color: '#fff', 
                  padding: '1.1rem', 
                  borderRadius: '14px', 
                  border: 'none', 
                  fontWeight: '700', 
                  fontSize: '1rem', 
                  cursor: 'pointer', 
                  marginTop: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)'
                }}
              >
                {isLoading ? "Signing in..." : <>Sign In <ArrowRight size={18} /></>}
              </motion.button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '2rem 0', opacity: 0.3 }}>
              <div style={{ flex: 1, height: '1px', background: '#fff' }}></div>
              <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>OR</span>
              <div style={{ flex: 1, height: '1px', background: '#fff' }}></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google Authentication Failed')}
                theme="filled_black"
                shape="pill"
                size="large"
                width="350"
                text="continue_with"
              />
            </div>
          </>
        )}

        <div style={{ marginTop: '2.5rem', textAlign: 'center', fontSize: '0.95rem', color: '#71717a' }}>
          New to Zyllabus? <Link to="/register" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: '700' }}>Create an account</Link>
        </div>
      </motion.div>

      <style>{`
        input:focus {
          border-color: #3b82f6 !important;
          background: rgba(59, 130, 246, 0.05) !important;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1) !important;
        }
      `}</style>
    </div>
  );
};

export default Login;
