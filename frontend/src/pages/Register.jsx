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
        return setError('Domain Validation Failure: Institutional email required.');
      }
      const res = await register(formData);
      if (res?.pendingApproval) {
        setRegistrationMessage(res.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Onboarding Protocol Failure.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#020205', position: 'relative', overflowX: 'hidden', overflowY: 'auto', display: 'flex' }}>
      {/* IMMERSIVE COSMIC BACKGROUND */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, -10, 0] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          style={{ position: 'absolute', top: '-30%', right: '-10%', width: '80%', height: '80%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 70%)', filter: 'blur(150px)' }} 
        />
        <motion.div 
          animate={{ scale: [1.2, 1, 1.2], rotate: [0, 10, 0] }}
          transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
          style={{ position: 'absolute', bottom: '-20%', left: '-15%', width: '70%', height: '70%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)', filter: 'blur(120px)' }} 
        />
        <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: 'radial-gradient(#ffffff 0.5px, transparent 0.5px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 10, display: 'grid', gridTemplateColumns: 'minmax(450px, 600px) 1fr', gap: '5rem', alignItems: 'center', padding: '4rem 2rem' }}>
        
        {/* LEFT: REGISTRATION INTERFACE */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ padding: '3.5rem', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-xxl)', borderRadius: '48px', border: '1px solid var(--glass-border)', boxShadow: '0 40px 100px rgba(0,0,0,0.5)' }}
        >
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <motion.div 
              whileHover={{ rotate: -10, scale: 1.1 }}
              style={{ width: '70px', height: '70px', background: 'var(--primary-color)', borderRadius: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)' }}
            >
              <UserPlus size={32} color="#fff" />
            </motion.div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '950', letterSpacing: '-2.5px', color: '#fff', margin: 0 }}>Initialize <span className="gradient-text">Profile</span></h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '0.75rem', fontWeight: 600 }}>Provision Institutional Identity</p>
          </div>

          <AnimatePresence mode="wait">
            {registrationMessage ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center' }}>
                <div style={{ padding: '3.5rem 2rem', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '32px', border: '1px solid rgba(16, 185, 129, 0.2)', marginBottom: '2.5rem' }}>
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }} style={{ width: '80px', height: '80px', background: 'var(--status-success)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                    <ShieldCheck size={40} color="#fff" />
                  </motion.div>
                  <h3 style={{ fontSize: '1.75rem', fontWeight: '900', color: '#fff', margin: '0 0 1rem 0' }}>Request Logged</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.6' }}>{registrationMessage}</p>
                </div>
                <Link to="/login" className="btn btn-primary" style={{ width: '100%', height: '64px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 900 }}>RETURN TO ARCHIVE LOGIN</Link>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                
                <div style={{ gridColumn: 'span 2' }}>
                  <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>FULL LEGAL NAME</label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary-color)' }} />
                    <input name="name" type="text" placeholder="Johnathan Doe" required onChange={handleChange} className="input-field" style={{ paddingLeft: '3.75rem', height: '60px', borderRadius: '18px' }} />
                  </div>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>INSTITUTIONAL DOMAIN</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary-color)' }} />
                    <input name="email" type="email" placeholder="scholar@pcu.edu.in" required onChange={handleChange} className="input-field" style={{ paddingLeft: '3.75rem', height: '60px', borderRadius: '18px' }} />
                  </div>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>ENCRYPTION KEY</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary-color)' }} />
                    <input name="password" type="password" placeholder="••••••••" required autoComplete="new-password" onChange={handleChange} className="input-field" style={{ paddingLeft: '3.75rem', height: '60px', borderRadius: '18px' }} />
                  </div>
                </div>

                <div>
                  <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>HIERARCHY ROLE</label>
                  <select name="role" onChange={handleChange} className="input-field" style={{ height: '60px', borderRadius: '18px' }}>
                    <option value="Student">Scholarly Agent (Student)</option>
                    <option value="Contributor">Academic Curator (Contributor)</option>
                  </select>
                </div>

                <div>
                  <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>COHORT BATCH</label>
                  <select name="batch" onChange={handleChange} className="input-field" style={{ height: '60px', borderRadius: '18px' }}>
                    <option value="2021-2025">Cycle 2021-2025</option>
                    <option value="2022-2026">Cycle 2022-2026</option>
                    <option value="2023-2027">Cycle 2023-2027</option>
                    <option value="2024-2028">Cycle 2024-2028</option>
                  </select>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>DEPARTMENTAL UNIT</label>
                  <select name="department" onChange={handleChange} className="input-field" style={{ height: '60px', borderRadius: '18px' }}>
                    <option value="Computer">Computer Intelligence Department</option>
                    <option value="IT">Information Architecture Unit</option>
                    <option value="Mechanical">Mechanical Engineering Discipline</option>
                    <option value="Civil">Civil Infrastructure Discipline</option>
                    <option value="ENTC">Electronics & Telecom Systems</option>
                  </select>
                </div>

                {formData.role === 'Contributor' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ gridColumn: 'span 2', padding: '1.25rem', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid var(--primary-color)', borderRadius: '20px', color: 'var(--primary-color)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 800 }}>
                    <ShieldCheck size={20} /> ELEVATED PRIVILEGES REQUIRE ADMINISTRATIVE SYNCHRONIZATION.
                  </motion.div>
                )}

                {error && (
                  <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ gridColumn: 'span 2', padding: '1.25rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-error)', borderRadius: '20px', color: 'var(--status-error)', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', fontWeight: 800 }}>
                    <AlertCircle size={20} /> {error}
                  </motion.div>
                )}

                <motion.button 
                  type="submit" 
                  disabled={isLoading} 
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn btn-primary" 
                  style={{ gridColumn: 'span 2', height: '64px', borderRadius: '20px', fontSize: '1.1rem', fontWeight: 950, letterSpacing: '1px', boxShadow: '0 20px 40px rgba(59, 130, 246, 0.2)' }}
                >
                  {isLoading ? "INITIALIZING ONBOARDING..." : "CONFIRM PROFILE ARCHITECTURE"}
                </motion.button>
              </form>
            )}
          </AnimatePresence>

          <div style={{ marginTop: '2.5rem', textAlign: 'center', fontSize: '0.95rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Session Active Elsewhere? <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 900, borderBottom: '2px solid transparent', transition: 'all 0.3s' }} onMouseEnter={(e) => e.target.style.borderBottomColor = 'var(--primary-color)'} onMouseLeave={(e) => e.target.style.borderBottomColor = 'transparent'}>Return to Gateway</Link>
          </div>
        </motion.div>

        {/* RIGHT: BRAND RECOGNITION */}
        <div className="hide-mobile">
          <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <h2 style={{ fontSize: '4.5rem', fontWeight: '950', color: '#fff', lineHeight: '1', letterSpacing: '-4px', margin: 0 }}>
              Join the Elite Academic <span className="gradient-text">Network.</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.4rem', lineHeight: '1.6', marginTop: '2rem', maxWidth: '600px' }}>
              AcadShare is a multi-tenant, enterprise-grade ecosystem where academic integrity meets global collaboration.
            </p>

            <div style={{ marginTop: '4rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {[
                { icon: <Briefcase size={20} />, label: "Integrated Governance & Audit" },
                { icon: <ShieldCheck size={20} />, label: "Verified Academic Credentials" },
                { icon: <GraduationCap size={20} />, label: "Scholar-to-Scholar Intelligence" }
              ].map((item, i) => (
                <motion.div key={i} whileHover={{ x: 10 }} style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem', background: 'var(--bg-glass)', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
                  <div style={{ width: '48px', height: '48px', background: 'var(--primary-light)', color: 'var(--primary-color)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.icon}
                  </div>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>{item.label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        .container { max-width: 1400px; margin: 0 auto; width: 100%; }
        input:focus { border-color: var(--primary-color) !important; background: rgba(59, 130, 246, 0.05) !important; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1) !important; }
        select:focus { border-color: var(--primary-color) !important; background: rgba(59, 130, 246, 0.05) !important; }
        option { background: #0a0a0f !important; color: #fff !important; }
        @media (max-width: 1200px) {
          .container { grid-template-columns: 1fr; justify-content: center; }
          .hide-mobile { display: none; }
        }
      `}</style>
    </div>
  );
};

const RegistryBadge = ({ icon, label }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', background: 'var(--bg-glass)', borderRadius: '100px', border: '1px solid var(--glass-border)', fontSize: '0.85rem', fontWeight: '700' }}>
    <span style={{ color: 'var(--primary-color)' }}>{icon}</span> {label}
  </div>
);

export default Register;
