import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion } from 'framer-motion';
import { FileText, CheckCircle, ChevronRight, Search, Shield, User, Clock, Trash2, Eye } from 'lucide-react';

const ContentModeration = () => {
  const [pendingFiles, setPendingFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const { data } = await api.get('/admin/files/pending');
      setPendingFiles(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch pending files', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFileApprove = async (fileId) => {
    try {
      await api.put(`/admin/files/${fileId}/approve`);
      fetchData();
      setSelectedFile(null);
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="nexus-loading">
      <div className="nexus-pulse-glow"><FileText size={48} /></div>
      <div className="loading-text">Loading Content...</div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="module-container">
      <div className="module-header">
        <div className="header-titles">
          <h2>Content Moderation</h2>
          <p>Review and approve resource submissions for institutional access</p>
        </div>
        <div className="nexus-badge secure"><Shield size={14} /> Moderation Active</div>
      </div>

      <div className="detail-grid" style={{ gridTemplateColumns: '1fr 420px' }}>
        {/* Left Side: Pending Queue */}
        <div className="pending-queue-panel">
          <div className="card" style={{ height: '100%', padding: '0' }}>
            <div className="section-heading" style={{ padding: '1.5rem', marginBottom: 0, borderBottom: '1px solid var(--admin-border)' }}>
              <Clock size={18} color="var(--admin-primary)" /> Review Queue
              <span className="nexus-badge" style={{ marginLeft: 'auto', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--admin-primary)' }}>{pendingFiles.length} Pending</span>
            </div>
            
            <div className="moderation-list" style={{ padding: '1rem' }}>
              {pendingFiles.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
                  <CheckCircle size={48} color="#10b981" style={{ marginBottom: '1.5rem', opacity: 0.5 }} />
                  <p style={{ color: 'var(--admin-text-dim)', fontStyle: 'italic' }}>No pending submissions. All content is up to date.</p>
                </div>
              ) : (
                pendingFiles.map(f => (
                  <div 
                    key={f._id} 
                    className={`card ${selectedFile?._id === f._id ? 'active' : ''}`}
                    onClick={() => setSelectedFile(f)}
                    style={{ 
                      cursor: 'pointer', 
                      marginBottom: '0.75rem', 
                      padding: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      border: selectedFile?._id === f._id ? '1px solid var(--admin-primary)' : '1px solid var(--admin-border)',
                      background: selectedFile?._id === f._id ? 'rgba(59, 130, 246, 0.05)' : 'var(--admin-bg-card)'
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: '600', color: selectedFile?._id === f._id ? 'var(--admin-primary)' : 'var(--admin-text-main)' }}>{f.title}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--admin-text-dim)' }}>{f.fileType} • By {f.contributor?.name}</span>
                    </div>
                    <ChevronRight size={18} color={selectedFile?._id === f._id ? 'var(--admin-primary)' : 'var(--admin-text-dim)'} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Inspector */}
        <div className="inspector-panel">
          <div className="card" style={{ height: '100%', position: 'sticky', top: '0' }}>
            <div className="section-heading"><FileText size={18} color="var(--admin-primary)" /> Submission Details</div>
            
            {selectedFile ? (
              <div className="inspector-content" style={{ marginTop: '1.5rem' }}>
                <div className="card" style={{ background: 'rgba(0,0,0,0.02)', border: '1px solid var(--admin-border)', padding: '1.25rem', marginBottom: '1.5rem' }}>
                  <div className="info-item">
                    <span className="label">Resource Title</span>
                    <span className="value" style={{ color: 'var(--admin-primary)' }}>{selectedFile.title}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Category</span>
                    <span className="value">{selectedFile.subject || 'Unclassified'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">File Type</span>
                    <span className="value">{selectedFile.fileType}</span>
                  </div>
                </div>

                <div className="card" style={{ background: 'rgba(59, 130, 246, 0.05)', border: 'none', padding: '1.25rem', marginBottom: '1.5rem' }}>
                  <div className="section-heading" style={{ fontSize: '0.8rem', color: 'var(--admin-primary)', marginBottom: '1rem' }}>Contributor Info</div>
                  <div className="user-id-cell">
                    <div className="user-avatar-mini">{selectedFile.contributor?.name?.substring(0,1) || 'U'}</div>
                    <div className="user-meta-stack">
                      <span className="name" style={{ fontSize: '0.85rem' }}>{selectedFile.contributor?.name}</span>
                      <span className="email" style={{ fontSize: '0.75rem' }}>{selectedFile.contributor?.email}</span>
                    </div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button 
                    onClick={() => handleFileApprove(selectedFile._id)} 
                    className="cyber-btn"
                    style={{ flex: 1 }}
                  >
                    <CheckCircle size={16} /> Approve & Publish
                  </button>
                  <button className="cyber-btn danger" style={{ width: '48px', padding: 0 }}>
                     <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--admin-text-dim)' }}>
                <FileText size={48} style={{ marginBottom: '1.5rem', opacity: 0.1 }} />
                <p style={{ fontSize: '0.85rem' }}>Select a resource from the queue to review its metadata and contents.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ContentModeration;
