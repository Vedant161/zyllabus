import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, UserPlus, GraduationCap, Briefcase, ArrowRight, ShieldCheck, Clock, AlertCircle } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'Student', batch: '2023-2027', department: 'Computer'
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registrationMessage, setRegistrationMessage] = useState('');
  const { register } = useContext(AuthContext);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setRegistrationMessage('');
    setIsLoading(true);
    try {
      if (!formData.email.endsWith('@pcu.edu.in')) {
        setIsLoading(false);
        return setError('Access restricted to @pcu.edu.in domains.');
      }
      const res = await register(formData);
      if (res?.pendingApproval) {
        setRegistrationMessage(res.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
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
      {/* LEFT SIDE: REGISTER FORM */}
      <div style={{ 
        flex: '1', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '4rem 2rem',
        position: 'relative',
        zIndex: 10,
        overflowY: 'auto'
      }}>
        {/* Decorative background orbs */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)', filter: 'blur(100px)', zIndex: 0 }}></div>
        
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="shimmer glass-shadow"
          style={{ 
            width: '100%', 
            maxWidth: '560px', 
            background: 'var(--bg-glass-strong)', 
            backdropFilter: 'var(--blur-lg)', 
            padding: '2.5rem', 
            borderRadius: '40px', 
            border: '1px solid var(--glass-border)',
            position: 'relative',
            margin: 'auto'
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ height: '80px', marginBottom: '1.25rem' }} />
            <h1 style={{ fontSize: '1.75rem', fontWeight: '900', marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>Create Profile</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Enter the scholar network.</p>
          </div>

          {registrationMessage ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center' }}>
              <div style={{ background: 'var(--status-success-bg)', color: 'var(--status-success)', padding: '3rem 2rem', borderRadius: '28px', border: '1px solid var(--status-success-border)', marginBottom: '2rem' }}>
                <Clock size={48} style={{ marginBottom: '1.5rem' }} />
                <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '1rem' }}>Registration Success</h3>
                <p style={{ fontSize: '0.95rem', opacity: 0.8, lineHeight: '1.6' }}>{registrationMessage}</p>
              </div>
              <Link to="/login" className="btn btn-primary" style={{ width: '100%', borderRadius: '16px' }}>Return to Login</Link>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              
              <div style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={iconStyle} />
                  <input name="name" type="text" placeholder="John Doe" required onChange={handleChange} className="input-field" style={{ paddingLeft: '3.5rem' }} />
                </div>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="input-label">College Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={iconStyle} />
                  <input name="email" type="email" placeholder="j.doe@pcu.edu.in" required onChange={handleChange} className="input-field" style={{ paddingLeft: '3.5rem' }} />
                </div>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Security Key</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={iconStyle} />
                  <input name="password" type="password" placeholder="••••••••" required autoComplete="new-password" onChange={handleChange} className="input-field" style={{ paddingLeft: '3.5rem' }} />
                </div>
              </div>

              <div>
                <label className="input-label">Academic Role</label>
                <select name="role" onChange={handleChange} className="input-field">
                  <option value="Student">Student</option>
                  <option value="Contributor">Contributor</option>
                </select>
              </div>

              <div>
                <label className="input-label">Batch</label>
                <select name="batch" onChange={handleChange} className="input-field">
                  <option value="2021-2025">2021-2025</option>
                  <option value="2023-2027">2023-2027</option>
                  <option value="2024-2028">2024-2028</option>
                </select>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Primary Department</label>
                <select name="department" onChange={handleChange} className="input-field">
                  <option value="Computer">Computer Engineering</option>
                  <option value="IT">IT Engineering</option>
                  <option value="Mechanical">Mechanical Engineering</option>
                </select>
              </div>

              {formData.role === 'Contributor' && (
                <div style={{ gridColumn: 'span 2', padding: '1rem', background: 'var(--primary-light)', border: '1px solid var(--primary-color)', borderRadius: '12px', color: 'var(--primary-color)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <ShieldCheck size={18} /> Credentials require admin verification.
                </div>
              )}

              {error && (
                <div style={{ gridColumn: 'span 2', color: 'var(--status-error)', fontSize: '0.85rem', textAlign: 'center' }}>
                  <AlertCircle size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} /> {error}
                </div>
              )}

              <button type="submit" disabled={isLoading} className="btn btn-primary" style={{ gridColumn: 'span 2', padding: '1.2rem', fontSize: '1.1rem', borderRadius: '16px' }}>
                {isLoading ? "Provisioning..." : <>Confirm Registration <UserPlus size={18} /></>}
              </button>
            </form>
          )}

          <div style={{ marginTop: '2.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Already registered? <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '700' }}>Login Profile</Link>
          </div>
        </motion.div>
      </div>

      {/* RIGHT SIDE: BRAND PANEL */}
      <div className="hide-mobile" style={{ 
        flex: '1.2', 
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(2,2,5,0.95) 100%)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderLeft: '1px solid var(--glass-border)'
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(var(--primary-color) 0.5px, transparent 0.5px)', backgroundSize: '30px 30px' }}></div>
        
        <div style={{ maxWidth: '500px', textAlign: 'center', padding: '3rem', zIndex: 2 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '24px', background: 'var(--primary-light)', color: 'var(--primary-color)', marginBottom: '2rem' }}>
              <GraduationCap size={48} />
            </div>
            <h2 style={{ fontSize: '3rem', fontWeight: '900', color: '#fff', marginBottom: '1.5rem', lineHeight: '1.1', letterSpacing: '-0.04em' }}>
              Academic Integrity, Globally Scaled.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', lineHeight: '1.6' }}>
              Join the elite circle of scholars collaborating in a multi-tenant, secure environment.
            </p>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'center', marginTop: '4rem' }}>
              <RegistryBadge icon={<Briefcase size={16} />} label="Professional Network" />
              <RegistryBadge icon={<ShieldCheck size={16} />} label="Verified Credentials" />
              <RegistryBadge icon={<UserPlus size={16} />} label="Scholar Hub" />
            </div>
          </motion.div>
        </div>
        <style>{`
          option { background: #0a0a0b; color: #fff; padding: 10px; }
          select:focus { border-color: #3b82f6 !important; background-color: rgba(59, 130, 246, 0.05) !important; }
        `}</style>
      </div>
    </div>
  );
};

const RegistryBadge = ({ icon, label }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', background: 'var(--bg-glass)', borderRadius: '100px', border: '1px solid var(--glass-border)', fontSize: '0.85rem', fontWeight: '700' }}>
    <span style={{ color: 'var(--primary-color)' }}>{icon}</span> {label}
  </div>
);

export default Register;
