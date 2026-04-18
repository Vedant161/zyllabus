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
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, [user.token]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/files/${id}/status`, { status });
      setSuccess(`File ${status.toLowerCase()} successfully!`);
      setPendingFiles(pendingFiles.filter(f => f._id !== id));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      alert('Action failed');
    }
  };

  const controlBtn = { padding: '1.1rem', borderRadius: '18px', border: 'none', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', textDecoration: 'none', transition: 'all 0.2s', fontSize: '0.95rem' };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', color: 'var(--text-primary)', padding: isMobile ? '2rem 1rem' : '6rem 2rem 5rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
         
        {/* Header Unit */}
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'flex-end', marginBottom: '4rem', gap: '2rem' }}>
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--primary-color)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.85rem', marginBottom: '1rem' }}>
               Moderation Protocol
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: isMobile ? '2rem' : '3rem', fontWeight: '900', letterSpacing: '-0.04em', margin: 0 }}>Review Queue</motion.h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--status-error-bg)', color: 'var(--status-error)', padding: '0.75rem 1.5rem', borderRadius: '100px', border: '1px solid var(--status-error-border)', fontWeight: '700' }}>
            <AlertCircle size={18} /> {pendingFiles.length} Pending Review
          </div>
        </div>

        <AnimatePresence>
          {success && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{ padding: '1.25rem 2rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '16px', border: '1px solid rgba(16, 185, 129, 0.2)', marginBottom: '2.5rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <CheckCircle size={20} /> {success}
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '10rem 0' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }} style={{ display: 'inline-block' }}><Clock size={32} color="#3b82f6" /></motion.div>
          </div>
        ) : pendingFiles.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '8rem 2rem', background: 'rgba(255, 255, 255, 0.01)', border: '2px dashed rgba(255, 255, 255, 0.05)', borderRadius: '40px' }}>
            <CheckCircle size={80} color="#10b981" style={{ opacity: 0.25, marginBottom: '2rem' }} />
            <h2 style={{ fontSize: '2rem', fontWeight: '900', marginBottom: '1rem' }}>Zero Pulse Detected</h2>
            <p style={{ color: '#71717a', fontSize: '1.1rem', maxWidth: '400px', margin: '0 auto' }}>All academic assets have been verified.</p>
          </motion.div>
        ) : (
          <div style={{ display: 'grid', gap: '2rem' }}>
            {pendingFiles.map((file, i) => (
              <motion.div 
                key={file._id} 
                initial={{ opacity: 0, y: 30 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.1 }}
                style={{ 
                  background: 'rgba(255,255,255,0.02)', 
                  borderRadius: '32px', 
                  border: '1px solid rgba(255,255,255,0.05)', 
                  padding: isMobile ? '2rem' : '3rem',
                  display: 'grid',
                  gridTemplateColumns: isMobile ? '1fr' : '1fr 280px',
                  gap: isMobile ? '2rem' : '3rem',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                    <span style={{ padding: '0.4rem 1rem', borderRadius: '100px', fontSize: '0.75rem', fontWeight: '800', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>{file.fileType.toUpperCase()}</span>
                    <span style={{ padding: '0.4rem 1rem', borderRadius: '100px', fontSize: '0.75rem', fontWeight: '800', background: 'rgba(255,255,255,0.05)', color: '#a1a1aa' }}>{file.department} Eng.</span>
                    {file.institution !== 'PCU' && (
                       <span style={{ padding: '0.4rem 1rem', borderRadius: '100px', fontSize: '0.75rem', fontWeight: '800', background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>{file.institution}</span>
                    )}
                  </div>
                  
                  <h2 style={{ fontSize: isMobile ? '1.5rem' : '2rem', fontWeight: '900', marginBottom: '1rem', letterSpacing: '-0.02em' }}>{file.title}</h2>
                  <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.6', marginBottom: isMobile ? '1.5rem' : '2.5rem' }}>{file.description || "No description provided."}</p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '1.5rem' }}>
                    <MetaUnit icon={<User size={16} />} label="Contributor" value={file.contributor?.name || "Unknown"} />
                    <MetaUnit icon={<FileText size={16} />} label="Subject" value={file.subjectName} />
                    {!isMobile && <MetaUnit icon={<Clock size={16} />} label="Date Logged" value={new Date(file.createdAt).toLocaleDateString()} />}
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '1rem' }}>
                  <Link to={`/review/${file._id}`} style={{ ...controlBtn, background: 'rgba(255,255,255,0.03)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <Eye size={18} /> Inspect Aspects
                  </Link>
                  <button onClick={() => handleStatusUpdate(file._id, 'Approved')} style={{ ...controlBtn, background: '#10b981', color: '#fff' }}>
                    <CheckCircle size={18} /> Approve
                  </button>
                  <button onClick={() => handleStatusUpdate(file._id, 'Rejected')} style={{ ...controlBtn, background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                    <XCircle size={18} /> Reject
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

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
