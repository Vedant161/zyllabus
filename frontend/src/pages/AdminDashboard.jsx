import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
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
      const { data } = await axios.get('http://localhost:5000/api/admin/stats', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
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

  return (
    <div style={{ minHeight: '100vh', background: '#020205', color: '#ffffff', padding: '6rem 2rem 5rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header Unit */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem' }}>
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#3b82f6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.85rem', marginBottom: '1rem' }}>
              <Shield size={16} /> Restricted Access
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '3rem', fontWeight: '900', letterSpacing: '-0.04em', margin: 0 }}>Command Center</motion.h1>
          </div>
          <button onClick={fetchStats} style={{ 
            background: 'rgba(255,255,255,0.03)', 
            border: '1px solid rgba(255,255,255,0.08)', 
            padding: '0.75rem 1.5rem', 
            borderRadius: '12px', 
            color: '#fff', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            cursor: 'pointer',
            fontWeight: '600'
          }}>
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
        <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '2rem' }}>
          
          {/* Activity Logs */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)', padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Activity size={22} color="#3b82f6" /> Recent Platform Pulses
              </h3>
              <Link to="/review" style={{ color: '#3b82f6', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Full Archive <ChevronRight size={16} />
              </Link>
            </div>

            <div style={{ display: 'grid', gap: '1.25rem' }}>
              {stats.recentFiles.map((file, i) => (
                <div key={file._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem', background: 'rgba(255,255,255,0.01)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                      <FileText size={20} />
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>{file.title}</h4>
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#71717a' }}>
                        by <span style={{ color: '#fff', fontWeight: '600' }}>{file.contributor?.name || 'Unknown'}</span> • {new Date(file.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div style={{ 
                    padding: '0.5rem 1rem', 
                    borderRadius: '100px', 
                    fontSize: '0.75rem', 
                    fontWeight: '800', 
                    letterSpacing: '0.05em',
                    background: file.status === 'Approved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
                    color: file.status === 'Approved' ? '#10b981' : '#f59e0b',
                    border: `1px solid ${file.status === 'Approved' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                  }}>
                    {file.status.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Platform Performance */}
          <div style={{ display: 'grid', gridTemplateRows: 'auto auto', gap: '2rem' }}>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} style={{ background: 'rgba(59, 130, 246, 0.05)', borderRadius: '32px', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '2.5rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <BarChart3 size={20} color="#3b82f6" /> Registry Health
                </h3>
                <div style={{ marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: '600' }}>Syllabus Coverage</span>
                    <span style={{ fontSize: '0.9rem', color: '#fff', fontWeight: '700' }}>{stats.totalSubjects} Subjects</span>
                  </div>
                  <div style={{ height: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '100px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: '78%', background: '#3b82f6', boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)' }}></div>
                  </div>
                </div>
                <Link to="/subjects" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', color: '#000', padding: '1rem 1.5rem', borderRadius: '16px', textDecoration: 'none', fontWeight: '800', fontSize: '0.95rem' }}>
                  Optimize Registry <ArrowUpRight size={18} />
                </Link>
              </div>
              <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', opacity: 0.05 }}><BarChart3 size={200} /></div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} style={{ background: 'rgba(255, 255, 255, 0.02)', borderRadius: '32px', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '2.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Clock size={20} color="#ef4444" /> System Monitoring
              </h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <MonitoringRow label="Global Interaction" value={`${((stats.totalViews + stats.totalDownloads) / 1000).toFixed(1)}k pulses`} />
                <MonitoringRow label="Database Sync" value="Nominal (0.4ms)" />
                <MonitoringRow label="AI Meta Generation" value="Optimized" />
              </div>
            </motion.div>
          </div>

        </div>

      </div>
    </div>
  );
};

const StatComponent = ({ icon, label, value, color, link = '#', isAlert }) => (
  <motion.div whileHover={{ y: -5 }} style={{ cursor: 'pointer' }}>
    <Link to={link} style={{ textDecoration: 'none' }}>
      <div style={{ 
        padding: '2rem', 
        background: 'rgba(255,255,255,0.02)', 
        borderRadius: '28px', 
        border: '1px solid rgba(255,255,255,0.05)',
        position: 'relative'
      }}>
        {isAlert && <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', width: '8px', height: '8px', borderRadius: '50%', background: color, boxShadow: `0 0 15px ${color}` }}></motion.div>}
        <div style={{ color, marginBottom: '1.5rem', opacity: 0.8 }}>{React.cloneElement(icon, { size: 28 })}</div>
        <p style={{ margin: 0, color: '#71717a', fontSize: '0.9rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>{label}</p>
        <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: '900', color: '#fff', letterSpacing: '-0.02em' }}>{value}</h2>
      </div>
    </Link>
  </motion.div>
);

const MonitoringRow = ({ label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
    <span style={{ color: '#71717a', fontSize: '0.9rem' }}>{label}</span>
    <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: '700' }}>{value}</span>
  </div>
);

export default AdminDashboard;
