import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  Shield, Users, FileText, Download, Eye, Activity, RotateCcw, 
  AlertTriangle, UserCheck, ChevronRight, BarChart3, Clock, ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const instFilter = user.role === 'SuperAdmin' ? '' : user.institution;
      const { data } = await api.get(`/admin/stats?institution=${instFilter}`);
      setStats(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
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
          <RotateCcw size={40} color="#3b82f6" />
        </motion.div>
        <p style={{ marginTop: '1.5rem', color: '#71717a', fontWeight: '600' }}>Synchronizing Command Center...</p>
      </div>
    );
  }

  // Calculate some responsive values beforehand to avoid complex inline expressions
  const isMobile = window.innerWidth < 768;
  const isTablet = window.innerWidth < 1024;
  const isTiny = window.innerWidth < 480;

  return (
    <React.Fragment>
      <div className="admin-dashboard-container" style={{ 
        minHeight: '100vh', 
        background: '#020205', 
        color: '#ffffff', 
        padding: isMobile ? '2rem 1rem' : '6rem 2rem 5rem' 
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          
          {/* Header Unit */}
          <div style={{ 
            display: 'flex', 
            flexDirection: isMobile ? 'column' : 'row',
            justifyContent: 'space-between', 
            alignItems: isMobile ? 'flex-start' : 'flex-end', 
            marginBottom: '4rem',
            gap: '1.5rem'
          }}>
            <div>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#3b82f6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.85rem', marginBottom: '1rem' }}>
                <Shield size={16} /> Restricted Access
              </motion.div>
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: isMobile ? '2rem' : '3rem', fontWeight: '900', letterSpacing: '-0.04em', margin: 0 }}>Command Center</motion.h1>
            </div>
            <button onClick={fetchStats} className="btn btn-secondary">
              <RotateCcw size={18} /> Refresh Data
            </button>
          </div>

          {/* Global Statistics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '4rem' }}>
            <StatComponent icon={<Users />} label="Total Scholars" value={stats.totalUsers} color="#3b82f6" />
            <StatComponent icon={<FileText />} label="Verified Assets" value={stats.totalFiles} color="#10b981" />
            <StatComponent icon={<UserCheck />} label="Moderation Queue" value={stats.pendingApprovals} color="#f59e0b" link="/admin/users" isAlert={stats.pendingApprovals > 0} />
            <StatComponent icon={<AlertTriangle />} label="Review Required" value={stats.pendingFiles} color="#ef4444" link="/review" isAlert={stats.pendingFiles > 0} />
          </div>

          {/* Main Content Layout */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isTablet ? '1fr' : '1.8fr 1fr', 
            gap: '2rem' 
          }}>
            
            {/* Activity Logs */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} style={{ background: 'var(--bg-glass)', borderRadius: '32px', border: '1px solid var(--glass-border)', padding: isMobile ? '1.5rem' : '2.5rem', backdropFilter: 'var(--blur-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <h3 style={{ fontSize: isMobile ? '1.2rem' : '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Activity size={22} color="var(--primary-color)" /> Recent Platform Pulses
                </h3>
                <Link to="/review" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  Full Archive <ChevronRight size={16} />
                </Link>
              </div>

              <div style={{ display: 'grid', gap: '1.25rem' }}>
                {stats.recentFiles.map((file, i) => (
                  <div key={file._id} style={{ display: 'flex', flexDirection: isTiny ? 'column' : 'row', justifyContent: 'space-between', alignItems: isTiny ? 'flex-start' : 'center', padding: '1.25rem', background: 'rgba(255,255,255,0.01)', borderRadius: '20px', border: '1px solid var(--glass-border)', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                      <div style={{ width: '40px', height: '40px', flexShrink: 0, borderRadius: '12px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-color)' }}>
                        <FileText size={18} />
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '700' }}>{file.title}</h4>
                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          by <span style={{ color: '#fff', fontWeight: '600' }}>{file.contributor?.name || 'Unknown'}</span>
                        </p>
                      </div>
                    </div>
                    <div style={{ 
                      padding: '0.4rem 0.8rem', 
                      borderRadius: '100px', 
                      fontSize: '0.7rem', 
                      fontWeight: '800', 
                      background: file.status === 'Approved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
                      color: file.status === 'Approved' ? 'var(--status-success)' : 'var(--status-warning)',
                      border: `1px solid ${file.status === 'Approved' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                    }}>
                      {file.status.toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Platform Performance Area */}
            <div style={{ display: 'grid', gridTemplateRows: 'auto auto', gap: '2rem' }}>
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} style={{ background: 'var(--primary-light)', borderRadius: '32px', border: '1px solid var(--glass-border-focus)', padding: isMobile ? '1.5rem' : '2.5rem', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <BarChart3 size={20} color="var(--primary-color)" /> Registry Health
                  </h3>
                  <div style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Syllabus Coverage</span>
                      <span style={{ fontSize: '0.9rem', color: '#fff', fontWeight: '700' }}>{stats.totalSubjects} Subjects</span>
                    </div>
                    <div style={{ height: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '100px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: '78%', background: 'var(--primary-color)', boxShadow: '0 0 20px var(--primary-glow)' }}></div>
                    </div>
                  </div>
                  <Link to="/subjects" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', color: '#000', padding: '1rem 1.5rem', borderRadius: '16px', textDecoration: 'none', fontWeight: '800', fontSize: '0.95rem', transition: 'var(--transition)' }}>
                    Optimize Registry <ArrowUpRight size={18} />
                  </Link>
                </div>
                <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', opacity: 0.05 }}><BarChart3 size={200} /></div>
              </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} style={{ background: 'var(--bg-glass)', borderRadius: '32px', border: '1px solid var(--glass-border)', padding: isMobile ? '1.5rem' : '2.5rem', backdropFilter: 'var(--blur-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#fff' }}>
                  <Clock size={20} color="var(--status-error)" /> Live Telemetry
                </h3>
                <div style={{ fontSize: '0.7rem', fontWeight: '900', color: 'var(--status-success)', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', padding: '0.3rem 0.6rem', borderRadius: '100px' }}>
                  <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1, repeat: Infinity }} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--status-success)' }} /> PROD ACTIVE
                </div>
              </div>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <MonitoringRow label="Global Interaction" value={`${((stats.totalViews + stats.totalDownloads) / 1000).toFixed(1)}k pulses`} />
                <MonitoringRow label="Security Protocol" value="Encrypted (SSLv3)" status="safe" />
                <MonitoringRow label="Syllabus AI Threads" value="Optimized" status="safe" />
                <MonitoringRow label="Database Latency" value="0.4ms" status="performance" />
                <MonitoringRow label="System Integrity" value="Nominal" status="safe" />
              </div>
            </motion.div>
            </div>

          </div>

        </div>
      </div>
    </React.Fragment>
  );
};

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
