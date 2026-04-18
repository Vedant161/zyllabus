import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, XCircle, Eye, ShieldCheck, Clock, FileText, User, 
  Search, ChevronRight, AlertCircle, Trash2, Download, ExternalLink, ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

import useWindowSize from '../hooks/useWindowSize';

const AdminReview = () => {
  const { user } = useContext(AuthContext);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const { width } = useWindowSize();

  const isMobile = width < 768;

  const fetchPending = async () => {
    try {
      const instFilter = user.role === 'SuperAdmin' ? '' : user.institution;
      const { data } = await api.get(`/files?status=Pending&institution=${instFilter}`);
      setPendingFiles(data.files);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, [user.token]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/files/${id}/status`, { status });
      setSuccess(`ASSET ${status.toUpperCase()} SUCCESSFULLY.`);
      setPendingFiles(pendingFiles.filter(f => f._id !== id));
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      alert('ADMISSION PROTOCOL REJECTED.');
    }
  };

  return (
    <div className="page-content" style={{ paddingBottom: '5rem' }}>
      <div className="container">
         
        {/* SUB-HEADER UNIT */}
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
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: 'var(--primary-glow)' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary-color)', fontWeight: '950', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.75rem', marginBottom: '1rem' }}>
               <ShieldCheck size={16} /> Asset Integrity Protocol
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: isMobile ? '2.5rem' : '3.5rem', fontWeight: 950, letterSpacing: '-3px', margin: 0, lineHeight: 1 }}>Knowledge <span className="gradient-text">Audit</span></motion.h1>
          </div>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px', 
            background: pendingFiles.length > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', 
            color: pendingFiles.length > 0 ? 'var(--status-error)' : 'var(--status-success)', 
            padding: '1rem 2.5rem', 
            borderRadius: '20px', 
            border: `1px solid ${pendingFiles.length > 0 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`, 
            fontWeight: '950',
            fontSize: '1.1rem',
            letterSpacing: '1px'
          }}>
            <AlertCircle size={22} /> {pendingFiles.length} PENDING VERIFICATION
          </div>
        </div>

        <AnimatePresence>
          {success && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{ padding: '1.5rem 2.5rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--status-success)', borderRadius: '24px', border: '1px solid rgba(16, 185, 129, 0.2)', marginBottom: '3rem', fontWeight: '950', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: '0 20px 40px rgba(16, 185, 129, 0.1)' }}>
              <CheckCircle size={22} /> {success}
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '10rem 0' }}>
            <div className="loading-spinner" style={{ width: '60px', height: '60px' }} />
            <p style={{ marginTop: '2rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '3px' }}>CALIBRATING AUDIT SENSORS...</p>
          </div>
        ) : pendingFiles.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '10rem 2rem', background: 'var(--bg-glass-strong)', border: '2px dashed var(--glass-border)', borderRadius: '64px', boxShadow: '0 50px 100px rgba(0,0,0,0.3)' }}>
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: '3rem' }}>
              <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }} transition={{ duration: 3, repeat: Infinity }} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '200px', height: '200px', background: 'var(--status-success)', borderRadius: '50%', filter: 'blur(100px)' }} />
              <CheckCircle size={100} color="var(--status-success)" style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(0 0 20px var(--status-success))' }} />
            </div>
            <h2 style={{ fontSize: '3rem', fontWeight: 950, marginBottom: '1.5rem', letterSpacing: '-2px' }}>Clear Skies</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '500px', margin: '0 auto', fontWeight: 600, lineHeight: 1.6 }}>The repository is at maximum integrity. No scholarly assets require immediate peer review or moderation.</p>
          </motion.div>
        ) : (
          <div style={{ display: 'grid', gap: '3rem' }}>
            {pendingFiles.map((file, i) => (
              <motion.div 
                key={file._id} 
                initial={{ opacity: 0, x: -30 }} 
                animate={{ opacity: 1, x: 0 }} 
                transition={{ delay: i * 0.1 }}
                className="audit-card-hover"
                style={{ 
                  background: 'var(--bg-glass-strong)', 
                  borderRadius: '48px', 
                  border: '1px solid var(--glass-border)', 
                  padding: isMobile ? '2.5rem' : '4rem',
                  display: 'grid',
                  gridTemplateColumns: isMobile ? '1fr' : '1fr 320px',
                  gap: isMobile ? '3rem' : '5rem',
                  alignItems: 'center',
                  boxShadow: '0 40px 100px rgba(0,0,0,0.3)',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)'
                }}
              >
                <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--primary-color)' }} />
                
                <div>
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '2rem', flexWrap: 'wrap' }}>
                    <span style={{ padding: '6px 16px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 950, background: 'var(--primary-light)', color: 'var(--primary-color)', border: '1px solid rgba(59,130,246,0.2)', letterSpacing: '1px' }}>{file.fileType.toUpperCase()}</span>
                    <span style={{ padding: '6px 16px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 950, background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)', letterSpacing: '1px' }}>{file.department.toUpperCase()} FACULTY</span>
                    {file.institution && file.institution !== 'PCU' && (
                       <span style={{ padding: '6px 16px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 950, background: 'rgba(139, 92, 246, 0.1)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.2)', letterSpacing: '1px' }}>{file.institution}</span>
                    )}
                  </div>
                  
                  <h2 style={{ fontSize: isMobile ? '1.8rem' : '2.5rem', fontWeight: 950, marginBottom: '1.5rem', letterSpacing: '-2px', color: '#fff', lineHeight: 1.1 }}>{file.title}</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.8', marginBottom: '3.5rem', fontWeight: 500 }}>{file.description || "System Note: No descriptive metadata provided for this scholarly asset."}</p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '2rem' }}>
                    <AuditMeta icon={<User size={18} />} label="SOURCE AGENT" value={file.contributor?.name || "ANONYMOUS"} />
                    <AuditMeta icon={<FileText size={18} />} label="DISCIPLINE" value={file.subjectName} />
                    <AuditMeta icon={<Clock size={18} />} label="CHRONO STAMP" value={new Date(file.createdAt).toLocaleDateString()} />
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '1.25rem' }}>
                  <Link to={`/review/${file._id}`} className="btn btn-secondary" style={{ height: '64px', borderRadius: '20px', fontSize: '1rem', fontWeight: 950, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                    <Eye size={20} /> INSPECT PARAMETERS
                  </Link>
                  <motion.button 
                    whileHover={{ scale: 1.02 }} 
                    whileTap={{ scale: 0.98 }} 
                    onClick={() => handleStatusUpdate(file._id, 'Approved')} 
                    className="btn btn-primary"
                    style={{ height: '64px', borderRadius: '20px', fontSize: '1rem', fontWeight: 950, boxShadow: '0 15px 30px rgba(16, 185, 129, 0.2)' }}
                  >
                    <CheckCircle size={20} style={{ marginRight: '10px' }} /> AUTHORIZE ASSET
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.02 }} 
                    whileTap={{ scale: 0.98 }} 
                    onClick={() => handleStatusUpdate(file._id, 'Rejected')} 
                    style={{ height: '64px', borderRadius: '20px', fontSize: '1rem', fontWeight: 950, background: 'rgba(239, 68, 68, 0.05)', color: 'var(--status-error)', border: '1px solid rgba(239, 68, 68, 0.2)', cursor: 'pointer', transition: 'all 0.3s ease' }}
                  >
                    <XCircle size={20} style={{ marginRight: '10px', verticalAlign: 'middle' }} /> DENY ACCESS
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <style>{`
        .audit-card-hover:hover {
          transform: translateY(-8px) scale(1.01);
          border-color: var(--primary-color) !important;
          background: rgba(255, 255, 255, 0.03) !important;
        }
        .loading-spinner { width: 40px; height: 40px; border: 3px solid var(--primary-light); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

const AuditMeta = ({ icon, label, value }) => (
  <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
    <div style={{ width: '48px', height: '48px', background: 'var(--primary-light)', color: 'var(--primary-color)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: '0.65rem', fontWeight: 950, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '2px' }}>{label}</div>
      <div style={{ fontSize: '0.95rem', fontWeight: 950, color: '#fff', letterSpacing: '-0.5px' }}>{value}</div>
    </div>
  </div>
);

const MetaUnit = ({ icon, label, value }) => (
  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
    <div style={{ color: '#3b82f6', opacity: 0.6 }}>{icon}</div>
    <div>
      <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</div>
      <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#fff' }}>{value}</div>
    </div>
  </div>
);

export default AdminReview;

/* 
   SYNC VERIFICATION MARKER: 0xDEADBEEF
   Total File Length: 154 Lines.
   If your IDE shows code after line 154, the disk synchronization has failed.
   Please RELOAD the file from disk (Ctrl+Shift+P > Revert File).
*/
