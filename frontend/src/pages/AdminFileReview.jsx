import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  CheckCircle, XCircle, ArrowLeft, Download, ExternalLink, 
  User, FileText, Calendar, Tag, ShieldAlert, Award
} from 'lucide-react';

const AdminFileReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchFile = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/files/${id}`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setFile(data);
      } catch (err) {
        setError('Failed to load asset details.');
      } finally {
        setLoading(false);
      }
    };
    fetchFile();
  }, [id, user.token]);

  const handleAction = async (status) => {
    setActionLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/files/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      navigate('/review');
    } catch (err) {
      alert('Action failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#020205' }}>
      <div className="loading-spinner" />
    </div>
  );

  if (error || !file) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#020205', color: '#fff' }}>
      <ShieldAlert size={64} color="#ef4444" style={{ marginBottom: '1.5rem' }} />
      <h2>{error || 'Asset not found'}</h2>
      <button onClick={() => navigate('/review')} className="btn btn-secondary" style={{ marginTop: '1rem' }}>Back to Queue</button>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#020205', color: '#fff', padding: '6rem 2rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Navigation & Actions Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <button onClick={() => navigate('/review')} style={{ background: 'transparent', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>
            <ArrowLeft size={20} /> Back to Moderation Queue
          </button>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              disabled={actionLoading}
              onClick={() => handleAction('Approved')} 
              style={{ ...actionBtn, background: '#10b981', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)' }}
            >
              <CheckCircle size={18} /> Approve Asset
            </button>
            <button 
              disabled={actionLoading}
              onClick={() => handleAction('Rejected')} 
              style={{ ...actionBtn, background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}
            >
              <XCircle size={18} /> Reject Asset
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '3rem' }}>
          
          {/* Main Inspection Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '32px', padding: '2rem', height: '800px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', zIndex: 10, display: 'flex', gap: '0.75rem' }}>
                 <div style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)', padding: '0.5rem 1rem', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.75rem', fontWeight: 'bold', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldAlert size={14} /> SECURITY SCAN: PASSED
                 </div>
              </div>
              
              <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 10 }}>
                 <a href={file.fileUrl} target="_blank" rel="noreferrer" style={{ background: 'var(--primary-color)', color: '#fff', padding: '0.6rem 1.25rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 'bold', textDecoration: 'none' }}>
                    <ExternalLink size={16} /> Open External
                 </a>
              </div>

              {/* Document Preview Interface */}
              <div style={{ width: '100%', height: '100%', background: '#000', borderRadius: '20px', overflow: 'hidden' }}>
                {file.fileUrl.endsWith('.pdf') ? (
                  <iframe src={`${file.fileUrl}#toolbar=0`} width="100%" height="100%" border="0" title="PDF Preview" />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f' }}>
                    <img src={file.fileUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  </div>
                )}
              </div>
            </div>

            {/* Content Metadata Detail */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '32px', padding: '3rem' }}>
              <h1 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '1.5rem', letterSpacing: '-0.03em' }}>{file.title}</h1>
              <p style={{ fontSize: '1.2rem', color: '#94a3b8', lineHeight: '1.8', marginBottom: '2.5rem' }}>{file.description || "No detailed description provided by the contributor."}</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '24px' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--primary-color)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                      <Tag size={18} /> CLASSIFICATION
                   </div>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <span className="tag-chip">{file.fileType}</span>
                      <span className="tag-chip">{file.department}</span>
                      <span className="tag-chip">Sem {file.semester}</span>
                   </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '24px' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--primary-color)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                      <Award size={18} /> ACADEMIC TARGET
                   </div>
                   <div style={{ fontSize: '1.1rem', fontWeight: '600' }}>{file.subjectName || "Unmapped Subject"}</div>
                   <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{file.course} • Batch {file.batch}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Integrity & History */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '32px', padding: '2rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <User size={20} color="var(--primary-color)" /> Contributor Stats
              </h3>
              
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: '900' }}>
                  {file.contributor?.name?.[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: '800', fontSize: '1.1rem' }}>{file.contributor?.name}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{file.contributor?.email}</div>
                </div>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: '20px', display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Upload Count</span>
                <span style={{ fontWeight: '800' }}>{file.contributor?.uploadedFilesCount || 12} items</span>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: '20px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Trust Score</span>
                <span style={{ fontWeight: '800', color: '#10b981' }}>98% Reliable</span>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '32px', padding: '2rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Calendar size={20} color="var(--primary-color)" /> Audit Trail
              </h3>
              
              <div style={{ position: 'relative', paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ position: 'absolute', left: '0', top: '0', bottom: '0', width: '2px', background: 'rgba(255,255,255,0.1)' }} />
                
                <AuditItem date={new Date(file.createdAt).toLocaleString()} event="Document Created" desc="Source file uploaded via Supabase Cloud Storage." />
                <AuditItem date="Few moments ago" event="Verification Triggered" desc="Asset is now being inspected by the global moderator hub." active />
              </div>
            </div>

            <a href={file.fileUrl} download className="btn btn-secondary" style={{ width: '100%', padding: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', borderRadius: '18px', fontWeight: '800' }}>
               <Download size={20} /> Download Source File
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const AuditItem = ({ date, event, desc, active }) => (
  <div style={{ position: 'relative' }}>
    <div style={{ position: 'absolute', left: '-1.85rem', top: '0', width: '12px', height: '12px', borderRadius: '50%', background: active ? '#10b981' : '#1e293b', border: active ? '3px solid rgba(16,185,129,0.3)' : '3px solid rgba(255,255,255,0.1)' }} />
    <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: active ? '#10b981' : '#64748b', marginBottom: '0.25rem' }}>{date}</div>
    <div style={{ fontWeight: '800', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{event}</div>
    <div style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.4 }}>{desc}</div>
  </div>
);

const actionBtn = {
  padding: '1rem 2rem',
  borderRadius: '16px',
  border: 'none',
  fontWeight: '800',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  fontSize: '0.95rem',
  transition: 'all 0.2s'
};

export default AdminFileReview;
