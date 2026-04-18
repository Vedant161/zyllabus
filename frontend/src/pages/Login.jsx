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
        return setError('Domain Verification Failure: Institutional access required.');
      }
      await login(email, password);
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.pendingApproval) {
        setIsPendingApproval(true);
      } else {
        setError(err.response?.data?.message || 'Authentication Protocol Failure.');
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
      setError(err.response?.data?.message || 'SSO Protocol Interrupted');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#020205', position: 'relative', overflow: 'hidden', display: 'flex' }}>
      {/* IMMERSIVE COSMIC BACKGROUND */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          style={{ position: 'absolute', top: '-20%', left: '-10%', width: '70%', height: '70%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)', filter: 'blur(120px)' }} 
        />
        <motion.div 
          animate={{ scale: [1.1, 1, 1.1], rotate: [0, -5, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '60%', height: '60%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 70%)', filter: 'blur(100px)' }} 
        />
        <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(#ffffff 0.5px, transparent 0.5px)', backgroundSize: '40px 40px' }} />
      </div>

      {/* CONTENT GRID */}
      <div className="container" style={{ position: 'relative', zIndex: 10, display: 'grid', gridTemplateColumns: 'minmax(400px, 500px) 1fr', gap: '4rem', alignItems: 'center', height: '100vh' }}>
        
        {/* LEFT: AUTH INTERFACE */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ padding: '3.5rem', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-xxl)', borderRadius: '48px', border: '1px solid var(--glass-border)', boxShadow: '0 40px 100px rgba(0,0,0,0.5)' }}
        >
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <motion.div 
              whileHover={{ rotate: 10, scale: 1.1 }}
              style={{ width: '80px', height: '80px', background: 'var(--primary-color)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)' }}
            >
              <ShieldCheck size={40} color="#fff" />
            </motion.div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '950', letterSpacing: '-2px', color: '#fff', margin: 0 }}>Acad<span className="gradient-text">Share</span></h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '0.75rem', fontWeight: 600 }}>Access Professional Hub</p>
          </div>

          <AnimatePresence mode="wait">
            {isPendingApproval ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{ textAlign: 'center' }}>
                <div style={{ padding: '2.5rem', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '32px', border: '1px solid var(--glass-border-focus)', marginBottom: '2rem' }}>
                  <Clock size={48} color="var(--primary-color)" style={{ marginBottom: '1.5rem' }} />
                  <h3 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#fff' }}>Protocol Pending</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginTop: '1rem' }}>Your institutional credentials are currently undergoing verification. Please await synchronization confirmation.</p>
                </div>
                <button onClick={() => setIsPendingApproval(false)} className="btn btn-secondary" style={{ width: '100%', borderRadius: '20px' }}>Try Alternative Identity</button>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {error && (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }} 
                    animate={{ scale: 1, opacity: 1 }}
                    style={{ marginBottom: '2rem', padding: '1.25rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-error)', borderRadius: '20px', color: 'var(--status-error)', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.9rem', fontWeight: 800 }}
                  >
                    <AlertCircle size={20} /> {error}
                  </motion.div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div className="input-group">
                    <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px', color: 'var(--text-muted)' }}>NETWORK EMAIL</label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={18} style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary-color)' }} />
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="scholar@pcu.edu.in" className="input-field" style={{ paddingLeft: '3.75rem', height: '64px', borderRadius: '20px', fontSize: '1rem' }} />
                    </div>
                  </div>

                  <div className="input-group">
                    <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px', color: 'var(--text-muted)' }}>SECURITY KEY</label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={18} style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary-color)' }} />
                      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" className="input-field" style={{ paddingLeft: '3.75rem', height: '64px', borderRadius: '20px', fontSize: '1rem' }} />
                    </div>
                  </div>

                  <motion.button 
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn btn-primary" 
                    disabled={isLoading}
                    style={{ height: '64px', borderRadius: '20px', fontSize: '1.1rem', fontWeight: '950', letterSpacing: '1px', boxShadow: '0 20px 40px rgba(59, 130, 246, 0.25)', marginTop: '1rem' }}
                  >
                    {isLoading ? "INITIALIZING..." : "SYNCHRONIZE SESSION"}
                  </motion.button>
                </form>

                <div style={{ position: 'relative', margin: '2.5rem 0', textAlign: 'center' }}>
                  <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'var(--glass-border)', zIndex: 0 }} />
                  <span style={{ position: 'relative', background: '#0a0a0f', padding: '0 1rem', fontSize: '0.75rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '2px', zIndex: 1 }}>OR SSO PROTOCOL</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError('SSO Access Refused')} theme="filled_black" shape="pill" size="large" width={400} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div style={{ marginTop: '3rem', textAlign: 'center', fontSize: '0.95rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Unauthorized Agent? <Link to="/register" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 900, borderBottom: '2px solid transparent', transition: 'all 0.3s' }} onMouseEnter={(e) => e.target.style.borderBottomColor = 'var(--primary-color)'} onMouseLeave={(e) => e.target.style.borderBottomColor = 'transparent'}>Initialize Profile</Link>
          </div>
        </motion.div>

        {/* RIGHT: BRAND RECOGNITION */}
        <div className="hide-mobile">
          <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <h2 style={{ fontSize: '4.5rem', fontWeight: '950', color: '#fff', lineHeight: '1', letterSpacing: '-4px', margin: 0 }}>
              The Core of Academic <span className="gradient-text">Intelligence.</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.4rem', lineHeight: '1.6', marginTop: '2rem', maxWidth: '600px' }}>
              AcadShare harmonizes institutional research, collaborative study environments, and AI-driven insights into a single professional ecosystem.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '4rem' }}>
              {[
                { icon: <Star size={24} />, title: "Premium Indexing", desc: "Enterprise-grade resource cataloging." },
                { icon: <Clock size={24} />, title: "Real-time Sync", desc: "Instant collaborative state management." }
              ].map((item, i) => (
                <motion.div key={i} whileHover={{ y: -5 }} style={{ padding: '2rem', background: 'var(--bg-glass)', borderRadius: '32px', border: '1px solid var(--glass-border)' }}>
                  <div style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>{item.icon}</div>
                  <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 900, margin: '0 0 0.5rem 0' }}>{item.title}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5', margin: 0 }}>{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        .container { max-width: 1400px; margin: 0 auto; width: 100%; padding: 0 2rem; }
        input:focus { border-color: var(--primary-color) !important; background: rgba(59, 130, 246, 0.05) !important; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1) !important; }
        @media (max-width: 1024px) {
          .container { grid-template-columns: 1fr; justify-content: center; }
          .hide-mobile { display: none; }
        }
      `}</style>
    </div>
  );
};

export default Login;
