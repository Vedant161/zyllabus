import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion } from 'framer-motion';
import { Users, Database, AlertTriangle, Zap, Activity, Cpu, Server, HardDrive } from 'lucide-react';
import StatCard from '../components/StatCard';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch stats', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading || !stats) {
    return (
      <div className="nexus-loading">
        <div className="nexus-pulse-glow"><Activity size={48} /></div>
        <div className="loading-text">LOADING_DASHBOARD</div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="module-container">
      <div className="module-header">
        <div className="header-titles">
          <h2>System Overview</h2>
          <p>Real-time platform performance and user activity</p>
        </div>
        <div className="nexus-badge secure">SYSTEM_STATUS: HEALTHY</div>
      </div>

      <div className="nexus-stats-grid">
        <StatCard 
          label="Total Users" 
          value={stats.totalUsers} 
          subtext="+12% this month" 
          icon={<Users size={20} />} 
          color="var(--admin-primary)" 
        />
        <StatCard 
          label="Total Uploads" 
          value={stats.totalFiles} 
          subtext="84 new files" 
          icon={<Database size={20} />} 
          color="#10b981" 
        />
        <StatCard 
          label="Pending Audit" 
          value={stats.pendingFiles} 
          subtext="Queue status: Clear" 
          icon={<AlertTriangle size={20} />} 
          color="#ef4444" 
          trend={stats.pendingFiles > 10 ? 'down' : 'up'}
        />
        <StatCard 
          label="Platform Usage" 
          value={stats.totalViews + stats.totalDownloads} 
          subtext="Total interactions" 
          icon={<Zap size={20} />} 
          color="#8b5cf6" 
        />
      </div>

      <div className="detail-grid" style={{ marginTop: '1rem', gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <div className="section-heading"><Activity size={18} color="var(--admin-primary)" /> Recent Activity</div>
          <div className="events-scroll">
            {stats.recentFiles.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--admin-text-dim)' }}>No recent activity found.</div>
            ) : (
              stats.recentFiles.map(file => (
                <div key={file._id} className="pulse-item" style={{ borderBottom: '1px solid var(--admin-border)', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
                  <div className="pulse-content">
                    <span className="name" style={{ fontWeight: '600', fontSize: '0.9rem', display: 'block' }}>{file.title}</span>
                    <span className="email" style={{ fontSize: '0.75rem', color: 'var(--admin-text-dim)' }}>Uploaded by {file.contributor?.name || 'User'}</span>
                  </div>
                  <span className={`inst-tier-badge ${file.status === 'Approved' ? 'tier-dept' : 'tier-group'}`} style={{ fontSize: '0.6rem' }}>
                    {file.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="section-heading"><Server size={18} color="#8b5cf6" /> Server Status</div>
          <div className="orchestrator-list">
            <div className="info-item">
              <span className="label">Response Time</span>
              <span className="value" style={{ color: 'var(--admin-primary)' }}>14.2ms</span>
            </div>
            <div className="info-item">
              <span className="label">AI Service</span>
              <span className="value" style={{ color: '#10b981' }}>Active</span>
            </div>
            <div className="info-item">
              <span className="label">Storage Capacity</span>
              <span className="value">42.8 GB / 100 GB</span>
            </div>
            <div className="info-item">
              <span className="label">AI Runtime (gpt-oss-20b)</span>
              <span className="value" style={{ color: 'var(--admin-primary)' }}>99.8%</span>
            </div>
          </div>
          
          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '12px', border: '1px solid var(--admin-border)' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--admin-text-dim)', marginBottom: '0.5rem' }}>
                <span>Node Usage</span>
                <span>82%</span>
             </div>
             <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ width: '82%', height: '100%', background: 'var(--admin-primary)', borderRadius: '10px' }}></div>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
