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
      alignItems: 'center', 
      justifyContent: 'center', 
      position: 'relative',
      padding: '4rem 2rem',
      overflowX: 'hidden',
      color: 'var(--text-primary)'
    }}>
      
      {/* Decorative Background Elements */}
      <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)', filter: 'blur(100px)', zIndex: 0 }}></div>
      <div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)', filter: 'blur(100px)', zIndex: 0 }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="shimmer glass-shadow"
        style={{ 
          width: '100%', 
          maxWidth: '560px', 
          background: 'var(--bg-glass-strong)', 
          backdropFilter: 'var(--blur-lg)', 
          padding: '2.5rem', 
          borderRadius: '40px', 
          border: '1px solid var(--glass-border)',
          zIndex: 10,
          position: 'relative'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ height: '100px', marginBottom: '1.25rem' }} />
          <h1 style={{ fontSize: '2rem', fontWeight: '900', marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>Create Profile</h1>
          <p style={{ color: '#71717a', fontSize: '1rem' }}>Enter the scholar network.</p>
        </div>

        {registrationMessage ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', padding: '1rem' }}
          >
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '3rem 2rem', borderRadius: '28px', border: '1px solid rgba(16, 185, 129, 0.2)', marginBottom: '2rem' }}>
              <Clock size={48} style={{ marginBottom: '1.5rem' }} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '1rem' }}>Registration Success</h3>
              <p style={{ fontSize: '1rem', opacity: 0.8, lineHeight: '1.6' }}>
                {registrationMessage} <br /> 
                Our team will verify your credentials shortly.
              </p>
            </div>
            <Link to="/login" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: '700', fontSize: '1.1rem' }}>Return to Login</Link>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.75rem' }}>
            
            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={iconStyle} />
                <input name="name" type="text" placeholder="John Doe" required onChange={handleChange} style={inputStyle} />
              </div>
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>College Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={iconStyle} />
                <input name="email" type="email" placeholder="j.doe@pcu.edu.in" required onChange={handleChange} style={inputStyle} />
              </div>
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={iconStyle} />
                <input name="password" type="password" placeholder="••••••••" required autoComplete="new-password" onChange={handleChange} style={inputStyle} />
              </div>
            </div>

            <div style={{ gridColumn: 'span 1' }}>
              <label style={labelStyle}>Academic Role</label>
              <select name="role" onChange={handleChange} style={selectStyle}>
                <option value="Student">Student</option>
                <option value="Contributor">Contributor</option>
              </select>
            </div>

            <div style={{ gridColumn: 'span 1' }}>
              <label style={labelStyle}>Academic Batch</label>
              <select name="batch" onChange={handleChange} style={selectStyle}>
                <option value="2021-2025">2021-2025</option>
                <option value="2023-2027">2023-2027</option>
                <option value="2024-2028">2024-2028</option>
              </select>
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={labelStyle}>Primary Department</label>
              <select name="department" onChange={handleChange} style={selectStyle}>
                <option value="Computer">Computer Engineering</option>
                <option value="IT">IT Engineering</option>
                <option value="Mechanical">Mechanical Engineering</option>
              </select>
            </div>

            {formData.role === 'Contributor' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                style={{ 
                  gridColumn: 'span 2', 
                  padding: '1rem', 
                  background: 'rgba(234, 179, 8, 0.05)', 
                  border: '1px solid rgba(234, 179, 8, 0.2)', 
                  borderRadius: '12px', 
                  color: '#facc15', 
                  fontSize: '0.85rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem' 
                }}
              >
                <ShieldCheck size={18} /> Note: Contributor profiles require manual admin verification.
              </motion.div>
            )}

            {error && (
              <div style={{ gridColumn: 'span 2', color: '#fca5a5', fontSize: '0.9rem', textAlign: 'center' }}>
                <AlertCircle size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} /> {error}
              </div>
            )}

            <motion.button 
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit" 
              disabled={isLoading}
              style={{ 
                gridColumn: 'span 2', 
                background: '#fff', 
                color: '#000', 
                padding: '1.1rem', 
                borderRadius: '16px', 
                border: 'none', 
                fontWeight: '800', 
                fontSize: '1.1rem', 
                cursor: 'pointer', 
                marginTop: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                boxShadow: '0 20px 40px rgba(255,255,255,0.1)'
              }}
            >
              {isLoading ? "Processing..." : <>Create Account <UserPlus size={18} /></>}
            </motion.button>

          </form>
        )}

        <div style={{ marginTop: '2.5rem', textAlign: 'center', fontSize: '0.95rem', color: '#71717a' }}>
          Already have an account? <Link to="/login" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: '700' }}>Login</Link>
        </div>
      </motion.div>

      <style>{`
        option { background: #0a0a0b; color: #fff; padding: 10px; }
        select:focus { border-color: #3b82f6 !important; background-color: rgba(59, 130, 246, 0.05) !important; }
      `}</style>
    </div>
  );
};

const labelStyle = { display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#a1a1aa', marginBottom: '0.75rem', marginLeft: '0.25rem' };
const iconStyle = { position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#4b5563' };
const inputStyle = { width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1rem 1.25rem 1rem 3.5rem', color: '#fff', fontSize: '1.05rem', outline: 'none', transition: 'all 0.3s' };
const selectStyle = { 
  ...inputStyle, 
  padding: '1rem 2.5rem 1rem 1.25rem', 
  appearance: 'none', 
  background: 'rgba(255,255,255,0.03) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%234b5563\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E") no-repeat right 1rem center', 
  backgroundSize: '1.25rem' 
};

export default Register;
