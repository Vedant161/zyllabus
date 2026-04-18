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
      color: 'var(--text-primary)',
      overflow: 'hidden'
    }}>
      {/* LEFT SIDE: AUTH FORM */}
      <div style={{ 
        flex: '1', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '2rem',
        position: 'relative',
        zIndex: 10
      }}>
        {/* Decorative background orbs for mobile/form side */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)', filter: 'blur(100px)', zIndex: 0 }}></div>
        
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="shimmer glass-shadow"
          style={{ 
            width: '100%', 
            maxWidth: '460px', 
            background: 'var(--bg-glass-strong)', 
            backdropFilter: 'var(--blur-lg)', 
            padding: '3rem', 
            borderRadius: '32px', 
            border: '1px solid var(--glass-border)',
            position: 'relative'
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ height: '100px', marginBottom: '1.25rem' }} />
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>Welcome Back</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Continue your academic evolution.</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--status-error-bg)', border: '1px solid var(--status-error-border)', borderRadius: '12px', color: 'var(--status-error)', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}
            >
              <AlertCircle size={18} /> {error}
            </motion.div>
          )}

          {isPendingApproval ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center' }}>
              <div style={{ background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '2rem', borderRadius: '24px', border: '1px solid var(--glass-border-focus)', marginBottom: '1.5rem' }}>
                <Clock size={40} style={{ marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Pending Approval</h3>
                <p style={{ fontSize: '0.85rem', opacity: 0.8 }}>Verification in progress. Scholars will be notified upon activation.</p>
              </div>
              <button onClick={() => setIsPendingApproval(false)} className="btn btn-secondary" style={{ width: '100%' }}>Try Alternate Account</button>
            </motion.div>
          ) : (
            <>
              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.25rem' }}>
                <div className="input-group" style={{ marginBottom: 0 }}>
                  <label className="input-label">University Email</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', left: '1.2rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                      type="email" 
                      placeholder="scholar@pcu.edu.in"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field"
                      style={{ paddingLeft: '3.2rem' }}
                      required
                    />
                  </div>
                </div>

                <div className="input-group" style={{ marginBottom: 0 }}>
                  <label className="input-label">Security Key</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', left: '1.2rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field"
                      style={{ paddingLeft: '3.2rem' }}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" disabled={isLoading} style={{ padding: '1.1rem', fontSize: '1rem', marginTop: '0.5rem' }}>
                  {isLoading ? "Synchronizing..." : <>Initiate Session <ArrowRight size={18} /></>}
                </button>
              </form>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '2rem 0', opacity: 0.2 }}>
                <div style={{ flex: 1, height: '1px', background: 'var(--text-primary)' }}></div>
                <span style={{ fontSize: '0.75rem', fontWeight: '800' }}>OR</span>
                <div style={{ flex: 1, height: '1px', background: 'var(--text-primary)' }}></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Google Link Failed')}
                  theme="filled_black"
                  shape="pill"
                  size="large"
                  width={350}
                />
              </div>
            </>
          )}

          <div style={{ marginTop: '2.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            New to Zyllabus? <Link to="/register" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '700' }}>Join the Registry</Link>
          </div>
        </motion.div>
      </div>

      {/* RIGHT SIDE: BRAND PANEL (HIDE ON MOBILE) */}
      <div className="hide-mobile" style={{ 
        flex: '1.2', 
        background: 'linear-gradient(135deg, rgba(2,2,5,0.8) 0%, rgba(10,12,27,0.95) 100%)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderLeft: '1px solid var(--glass-border)'
      }}>
        {/* Animated background lines or pattern could go here */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(var(--primary-color) 0.5px, transparent 0.5px)', backgroundSize: '30px 30px' }}></div>
        
        <div style={{ maxWidth: '500px', textAlign: 'center', padding: '3rem', zIndex: 2 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '24px', background: 'var(--primary-light)', color: 'var(--primary-color)', marginBottom: '2rem' }}>
              <ShieldCheck size={48} />
            </div>
            <h2 style={{ fontSize: '3rem', fontWeight: '900', color: '#fff', marginBottom: '1.5rem', lineHeight: '1.1', letterSpacing: '-0.04em' }}>
              Enterprise Grade Academic Governance.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', lineHeight: '1.6' }}>
              The most secure and collaborative platform for institutional knowledge sharing and scholar networking.
            </p>
            
            <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', marginTop: '4rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--primary-color)' }}>10K+</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Resources</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--primary-color)' }}>50+</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Institutions</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--primary-color)' }}>1M+</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Scholars</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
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
