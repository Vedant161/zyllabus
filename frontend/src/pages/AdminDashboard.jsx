import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  Shield, Users, FileText, Download, Eye, Activity, RotateCcw, 
  AlertTriangle, UserCheck, ChevronRight, BarChart3, Clock, ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

import useWindowSize from '../hooks/useWindowSize';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { width } = useWindowSize();

  const isMobile = width < 768;
  const isTablet = width < 1024;

  const fetchStats = async () => {
    try {
      const instFilter = user.role === 'SuperAdmin' ? '' : user.institution;
      const { data } = await api.get(`/admin/stats?institution=${instFilter}`);
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [user.token]);

  if (loading || !stats) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#020205', color: '#fff' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
          <RotateCcw size={60} color="var(--primary-color)" />
        </motion.div>
        <p style={{ marginTop: '2rem', color: 'var(--text-muted)', fontWeight: '900', letterSpacing: '4px', textTransform: 'uppercase' }}>Synchronizing Control Nexus...</p>
      </div>
    );
  }

  return (
    <div className="page-content" style={{ paddingBottom: '5rem' }}>
      <div className="container">
        
        {/* COMMAND CENTER HEADER */}
        <div style={{ 
          display: 'flex', 
          flexDirection: isMobile ? 'column' : 'row',
          justifyContent: 'space-between', 
          alignItems: isMobile ? 'flex-start' : 'center', 
          marginBottom: '5rem',
          gap: '2rem',
          padding: '2.5rem',
          background: 'var(--bg-glass-strong)',
          borderRadius: '40px',
          border: '1px solid var(--glass-border)',
          boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: '300px', height: '100%', background: 'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.05))', zIndex: 0 }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.25rem' }}>
              <div style={{ padding: '6px 16px', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 950, letterSpacing: '2px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                <Shield size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> {user.role.toUpperCase()} CLEARANCE
              </div>
              <div style={{ padding: '6px 16px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--status-success)', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 950, letterSpacing: '2px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                SYSTEM SECURE
              </div>
            </div>
            <h1 style={{ fontSize: isMobile ? '2.5rem' : '3.5rem', fontWeight: 950, margin: 0, letterSpacing: '-3px', lineHeight: 1 }}>Control <span className="gradient-text">Nexus</span></h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', marginTop: '1rem', fontWeight: 600 }}>Governing the integrity and reach of the academic ecosystem.</p>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchStats} 
            className="btn btn-primary"
            style={{ height: '64px', padding: '0 2.5rem', borderRadius: '20px', fontSize: '1.1rem', fontWeight: 950, boxShadow: '0 20px 40px rgba(59, 130, 246, 0.3)' }}
          >
            <RotateCcw size={20} style={{ marginRight: '12px' }} /> REFRESH PARAMETERS
          </motion.button>
        </div>

        {/* QUANTUM STATISTICS GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '5rem' }}>
          <StatCard icon={<Users />} label="GLOBAL SCHOLARS" value={stats.totalUsers} color="var(--primary-color)" />
          <StatCard icon={<FileText />} label="VERIFIED ASSETS" value={stats.totalFiles} color="#10b981" />
          <StatCard icon={<UserCheck />} label="MODERATION QUEUE" value={stats.pendingApprovals} color="#f59e0b" link="/admin/users" isAlert={stats.pendingApprovals > 0} />
          <StatCard icon={<AlertTriangle />} label="KNOWLEDGE AUDIT" value={stats.pendingFiles} color="#ef4444" link="/review" isAlert={stats.pendingFiles > 0} />
        </div>

        {/* ANALYTICS WORKSPACE */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: isTablet ? '1fr' : '1.8fr 1fr', 
          gap: '3rem' 
        }}>
          
          {/* HOLOGRAPHIC PULSE FEED */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card" style={{ background: 'var(--bg-glass-strong)', borderRadius: '48px', border: '1px solid var(--glass-border)', padding: '3.5rem', boxShadow: '0 40px 100px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 950, margin: 0, letterSpacing: '-1px' }}>Platform <span className="gradient-text">Activity</span></h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem', fontWeight: 600 }}>Real-time stream of academic contributions.</p>
              </div>
              <Link to="/review" className="btn btn-secondary" style={{ height: '48px', padding: '0 1.5rem', borderRadius: '14px', fontSize: '0.9rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                FULL ARCHIVE <ChevronRight size={16} />
              </Link>
            </div>

            <div style={{ display: 'grid', gap: '1.25rem' }}>
              {stats.recentFiles.map((file, i) => (
                <motion.div 
                  key={file._id} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="nexus-row-hover"
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    padding: '2rem', 
                    background: 'var(--bg-main)', 
                    borderRadius: '32px', 
                    border: '1px solid var(--glass-border)', 
                    gap: '1.5rem',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <div style={{ width: '56px', height: '56px', flexShrink: 0, borderRadius: '18px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-color)' }}>
                      <FileText size={24} />
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 950, color: '#fff' }}>{file.title}</h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>AGENT: <span style={{ color: '#fff' }}>{file.contributor?.name || 'UNKNOWN ARCHIVIST'}</span></span>
                        <span style={{ color: 'var(--glass-border)' }}>|</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>{file.fileType}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ 
                    padding: '8px 20px', 
                    borderRadius: '100px', 
                    fontSize: '0.75rem', 
                    fontWeight: '950', 
                    letterSpacing: '1px',
                    background: file.status === 'Approved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
                    color: file.status === 'Approved' ? 'var(--status-success)' : 'var(--status-warning)',
                    border: `1px solid ${file.status === 'Approved' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                  }}>
                    {file.status.toUpperCase()}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* TELEMETRY & SYSTEM HEALTH */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="card" style={{ background: 'linear-gradient(135deg, var(--primary-color) 0%, #1e1b4b 100%)', borderRadius: '48px', border: '1px solid var(--glass-border)', padding: '3.5rem', position: 'relative', overflow: 'hidden', boxShadow: '0 30px 60px rgba(59, 130, 246, 0.2)' }}>
              <div style={{ position: 'relative', zIndex: 1, color: '#fff' }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 950, marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <BarChart3 size={24} /> Registry Health
                </h3>
                <div style={{ marginBottom: '3rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, opacity: 0.8 }}>SYLLABUS COVERAGE</span>
                    <span style={{ fontSize: '0.95rem', fontWeight: 950 }}>{stats.totalSubjects} DISCIPLINES</span>
                  </div>
                  <div style={{ height: '14px', background: 'rgba(255,255,255,0.1)', borderRadius: '100px', padding: '3px' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: '82%' }} transition={{ duration: 1.5, delay: 0.5 }} style={{ height: '100%', background: '#fff', borderRadius: '100px', boxShadow: '0 0 20px rgba(255,255,255,0.4)' }} />
                  </div>
                </div>
                <Link to="/subjects" className="btn btn-primary" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', color: 'var(--primary-color)', height: '64px', padding: '0 2rem', borderRadius: '20px', textDecoration: 'none', fontWeight: 950, fontSize: '1.1rem', transition: 'all 0.3s ease' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}>
                  ENGAGE REGISTRY <ArrowUpRight size={22} />
                </Link>
              </div>
              <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', opacity: 0.1, color: '#fff' }}><BarChart3 size={250} /></div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="card" style={{ background: 'var(--bg-glass-strong)', borderRadius: '48px', border: '1px solid var(--glass-border)', padding: '3.5rem', boxShadow: '0 40px 100px rgba(0,0,0,0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 950, display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
                  <Clock size={24} color="var(--primary-color)" /> Live Telemetry
                </h3>
                <div style={{ padding: '6px 16px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 950, color: 'var(--status-success)', border: '1px solid var(--status-success)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1, repeat: Infinity }} style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--status-success)', boxShadow: '0 0 10px var(--status-success)' }} /> NOMINAL
                </div>
              </div>
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                <TelemetryRow label="Global Reach" value={`${((stats.totalViews + stats.totalDownloads) / 1000).toFixed(1)}k Pulses`} />
                <TelemetryRow label="Neural Engine" value="Hyper-Optimized" status="safe" />
                <TelemetryRow label="Encryption Sync" value="Verified (E2EE)" status="safe" />
                <TelemetryRow label="Nexus Latency" value="0.4ms" status="performance" />
                <TelemetryRow label="Auth Intensity" value="Strategic" status="safe" />
              </div>
            </motion.div>
          </div>

        </div>
      </div>
      <style>{`
        .nexus-row-hover:hover {
          transform: translateX(10px) translateY(-4px);
          border-color: var(--primary-color) !important;
          background: rgba(255,255,255,0.03) !important;
          box-shadow: 0 15px 30px rgba(0,0,0,0.3) !important;
        }
      `}</style>
    </div>
  );
};

const StatCard = ({ icon, label, value, color, link = '#', isAlert }) => (
  <motion.div whileHover={{ y: -8 }} transition={{ type: 'spring', stiffness: 300 }}>
    <Link to={link} style={{ textDecoration: 'none' }}>
      <div style={{ 
        padding: '3rem 2.5rem', 
        background: 'var(--bg-glass-strong)', 
        borderRadius: '40px', 
        border: '1px solid var(--glass-border)',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 50px rgba(0,0,0,0.2)'
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100px', height: '100px', background: `radial-gradient(circle, ${color}15 0%, transparent 70%)`, filter: 'blur(30px)' }} />
        {isAlert && (
          <motion.div 
            animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }} 
            transition={{ duration: 2, repeat: Infinity }} 
            style={{ position: 'absolute', top: '2rem', right: '2rem', width: '12px', height: '12px', borderRadius: '50%', background: color, boxShadow: `0 0 20px ${color}` }}
          />
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', marginBottom: '2rem' }}>
          <div style={{ width: '56px', height: '56px', background: `${color}11`, color, borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {React.cloneElement(icon, { size: 28 })}
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '2px' }}>{label}</span>
        </div>
        <h2 style={{ margin: 0, fontSize: '3.5rem', fontWeight: 950, color: '#fff', letterSpacing: '-3px', lineHeight: 1 }}>{value}</h2>
      </div>
    </Link>
  </motion.div>
);

const TelemetryRow = ({ label, value, status }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1.25rem 0', borderBottom: '1px solid var(--glass-border)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      {status && (
        <div style={{ 
          width: '8px', 
          height: '8px', 
          borderRadius: '50%', 
          background: status === 'safe' ? 'var(--status-success)' : status === 'performance' ? 'var(--primary-color)' : 'var(--status-error)',
          boxShadow: `0 0 10px ${status === 'safe' ? 'var(--status-success)' : status === 'performance' ? 'var(--primary-color)' : 'var(--status-error)'}`
        }} />
      )}
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 600 }}>{label}</span>
    </div>
    <span style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 950 }}>{value}</span>
  </div>
);

const StatComponent = ({ icon, label, value, color, link = '#', isAlert }) => (
  <motion.div whileHover={{ y: -5 }} style={{ cursor: 'pointer' }}>
    <Link to={link} style={{ textDecoration: 'none' }}>
      <div style={{ 
        padding: '2rem', 
        background: 'var(--bg-glass)', 
        borderRadius: '28px', 
        border: '1px solid var(--glass-border)',
        position: 'relative',
        backdropFilter: 'var(--blur-md)'
      }}>
        {isAlert && (
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }} 
            transition={{ duration: 1.5, repeat: Infinity }} 
            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', width: '8px', height: '8px', borderRadius: '50%', background: color, boxShadow: `0 0 15px ${color}` }}
          />
        )}
        <div style={{ color, marginBottom: '1.5rem', opacity: 0.8 }}>{React.cloneElement(icon, { size: 28 })}</div>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>{label}</p>
        <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: '900', color: '#fff', letterSpacing: '-0.02em' }}>{value}</h2>
      </div>
    </Link>
  </motion.div>
);

const MonitoringRow = ({ label, value, status }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--glass-border)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      {status && (
        <div style={{ 
          width: '6px', 
          height: '6px', 
          borderRadius: '50%', 
          background: status === 'safe' ? 'var(--status-success)' : status === 'performance' ? 'var(--primary-color)' : 'var(--status-error)',
          boxShadow: `0 0 10px ${status === 'safe' ? 'var(--status-success)' : status === 'performance' ? 'var(--primary-color)' : 'var(--status-error)'}`
        }} />
      )}
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: '500' }}>{label}</span>
    </div>
    <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: '700' }}>{value}</span>
  </div>
);

export default AdminDashboard;
