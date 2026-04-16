import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Users, FileText, Download, Eye, Activity, RotateCcw, 
  BarChart3, Clock, ArrowUpRight, Globe, Layers, Map, Lock, Award
} from 'lucide-react';

const ExecutiveDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [resourceMap, setResourceMap] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const [{ data: statsData }, { data: logsData }, { data: mapData }] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/stats', {
          headers: { Authorization: `Bearer ${user.token}` }
        }),
        axios.get('http://localhost:5000/api/admin/audit-logs', { 
          headers: { Authorization: `Bearer ${user.token}` }
        }).catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/admin/resource-map', {
          headers: { Authorization: `Bearer ${user.token}` }
        }).catch(() => ({ data: [] }))
      ]);
      
      setStats(statsData);
      setResourceMap(mapData);
      setLogs(logsData.length > 0 ? logsData.slice(0, 5) : [
        { action: 'FILE_APPROVED', actor: { name: 'Admin_Sys' }, createdAt: new Date(), details: { title: 'Compiler Design Notes' } },
        { action: 'USER_VERIFIED', actor: { name: 'Chancellor_Office' }, createdAt: new Date(Date.now() - 3600000), details: { name: 'John Doe' } }
      ]);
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
        <p style={{ marginTop: '1.5rem', color: '#71717a', fontWeight: '600' }}>Accessing Executive Records...</p>
      </div>
    );
  }

  const getRoleTitle = () => {
    switch(user.role) {
      case 'Chancellor': return 'Global Institutional Oversight';
      case 'Vice Chancellor': return 'Academic Operational Control';
      case 'Pro Vice Chancellor': return 'Faculty Implementation Nexus';
      case 'Dean': return `${user.department} Faculty Governance`;
      case 'HOD': return `${user.department} Department Audit`;
      default: return 'System Administration';
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#020205', color: '#ffffff', padding: '6rem 2rem 5rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Executive Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem' }}>
          <div>
            <motion.div 
              initial={{ opacity: 0, x: -20 }} 
              animate={{ opacity: 1, x: 0 }} 
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#3b82f6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '4px', fontSize: '0.8rem', marginBottom: '1.25rem' }}
            >
              <Award size={16} /> Restricted Executive Interface
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              style={{ fontSize: '3.5rem', fontWeight: '950', letterSpacing: '-0.05em', margin: 0 }}
            >
              {getRoleTitle()}
            </motion.h1>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.9rem', color: '#71717a', marginBottom: '0.5rem' }}>Current Authority</div>
            <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '0.75rem 1.5rem', borderRadius: '14px', fontWeight: '800', color: '#3b82f6' }}>
               {user.name.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Global Intelligence Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '4rem' }}>
          <StatBox icon={<Globe />} label="Total Enrollment" value={stats.totalUsers} color="#3b82f6" />
          <StatBox icon={<Layers />} label="Academic Assets" value={stats.totalFiles} color="#10b981" />
          <StatBox icon={<Map />} label="Domain Coverage" value={stats.totalSubjects} color="#f59e0b" />
          <StatBox icon={<Eye />} label="Knowledge Reach" value={`${((stats.totalViews + stats.totalDownloads) / 1000).toFixed(1)}k`} color="#ef4444" />
        </div>

        {/* Executive Analysis Section */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
          
          {/* Strategic Reports */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)', padding: '3rem' }}
          >
            <h3 style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <BarChart3 size={24} color="#3b82f6" /> Growth & Engagement Metrics
            </h3>
            <div style={{ display: 'grid', gap: '2rem' }}>
              <MetricRow label="Asset Velocity" percent={82} color="#3b82f6" />
              <MetricRow label="User Integration" percent={65} color="#10b981" />
              <MetricRow label="Meta Tag Accuracy" percent={94} color="#f59e0b" />
              <MetricRow label="Server Latency (Global)" percent={12} color="#ef4444" isReverse />
            </div>
          </motion.div>

          {/* Role-Specific Directives */}
          <div style={{ display: 'grid', gap: '2rem' }}>
            <motion.div 
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, transparent 100%)', borderRadius: '32px', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '2.5rem' }}
            >
              <h3 style={{ fontSize: '1.25rem', fontWeight: '850', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Lock size={20} color="#3b82f6" /> Governance Tasks
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                Your current role as <strong>{user.role}</strong> allows you to audit institutional growth and academic integrity across the <strong>PCU</strong> network.
              </p>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <DirectiveButton label="Download Audit Report" />
                <DirectiveButton label="Policy Compliance Review" />
                <DirectiveButton label="Platform Global Settings" isLocked={user.role !== 'Chancellor' && user.role !== 'Admin'} />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ delay: 0.1 }} 
              style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)', padding: '2.5rem' }}
            >
              <h3 style={{ fontSize: '1.25rem', fontWeight: '850', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Shield size={20} color="#10b981" /> Governance Audit
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {logs.map((log, i) => (
                  <div key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.75rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ color: '#fff', fontWeight: 'bold' }}>{log.action}</span>
                      <span style={{ color: '#71717a' }}>{new Date(log.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <p style={{ margin: 0, color: '#94a3b8' }}>by {log.actor?.name} • {log.details?.title || log.details?.name}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Resource Allocation Intelligence */}
        <div style={{ marginTop: '2rem', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)', padding: '2rem', borderRadius: '32px' }}>
           <h3 style={{ fontSize: '1.25rem', fontWeight: '850', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Layers size={20} color="#f59e0b" /> Departmental Resource Health Map
           </h3>
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
              {resourceMap.map((dept, i) => (
                <div key={i} style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1rem', color: '#fff' }}>{dept._id.department}</h4>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: '#71717a' }}>{dept._id.course}</p>
                    </div>
                    <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: dept.count < 5 ? '#ef4444' : '#10b981' }}>{dept.count}</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.min(dept.count * 10, 100)}%`, height: '100%', background: dept.count < 5 ? '#ef4444' : '#10b981' }} />
                  </div>
                  <p style={{ marginTop: '0.75rem', fontSize: '0.7rem', color: '#71717a' }}>Quality Index: {(dept.avgQuality || 0).toFixed(1)}</p>
                </div>
              ))}
           </div>
        </div>

      </div>
    </div>
  );
};

const StatBox = ({ icon, label, value, color }) => (
  <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: '2rem', borderRadius: '28px' }}>
    <div style={{ color, marginBottom: '1.5rem', opacity: 0.7 }}>{React.cloneElement(icon, { size: 28 })}</div>
    <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>{label}</div>
    <div style={{ fontSize: '2.5rem', fontWeight: '950', letterSpacing: '-0.04em' }}>{value}</div>
  </div>
);

const MetricRow = ({ label, percent, color, isReverse }) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
      <span style={{ fontSize: '0.95rem', fontWeight: '700', color: '#94a3b8' }}>{label}</span>
      <span style={{ fontSize: '0.95rem', fontWeight: '900', color }}>{percent}%</span>
    </div>
    <div style={{ height: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '100px', overflow: 'hidden' }}>
      <motion.div 
        initial={{ width: 0 }} 
        animate={{ width: `${percent}%` }} 
        transition={{ duration: 1.5, ease: 'easeOut' }}
        style={{ height: '100%', background: color, boxShadow: `0 0 20px ${color}33` }} 
      />
    </div>
  </div>
);

const DirectiveButton = ({ label, isLocked }) => (
  <button 
    disabled={isLocked} 
    style={{ 
      width: '100%', 
      background: isLocked ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.05)', 
      border: `1px solid ${isLocked ? 'transparent' : 'rgba(255,255,255,0.1)'}`, 
      padding: '1.1rem', 
      borderRadius: '16px', 
      color: isLocked ? '#4b5563' : '#fff', 
      fontWeight: '800', 
      fontSize: '0.95rem', 
      textAlign: 'left',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      cursor: isLocked ? 'not-allowed' : 'pointer',
      transition: 'all 0.2s'
    }}
  >
    {label}
    {isLocked ? <Lock size={16} /> : <ArrowUpRight size={18} />}
  </button>
);

export default ExecutiveDashboard;
