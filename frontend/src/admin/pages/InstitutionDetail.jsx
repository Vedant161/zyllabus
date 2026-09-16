import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building, Users, FileText, ArrowLeft, Shield, 
  Mail, Globe, Calendar, Trash2, Edit3, UserPlus, Search, 
  Library, LayoutDashboard, Fingerprint, Settings2, Database,
  History, CheckCircle2, XCircle, MoreVertical, ShieldAlert, Cpu
} from 'lucide-react';

const InstitutionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [institution, setInstitution] = useState(null);
  const [users, setUsers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [moderationFiles, setModerationFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // overview, roles, members, moderation, curriculum, ai, logs
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [subFormData, setSubFormData] = useState({ name: '', code: '', department: 'Computer', semester: 1 });
  const [editingSubId, setEditingSubId] = useState(null);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [instRes, usersRes, subjectsRes, modRes] = await Promise.all([
          api.get(`/admin/institutions/${id}/details`),
          api.get(`/admin/institutions/${id}/users`),
          api.get(`/subjects`),
          api.get(`/admin/institutions/${id}/moderation`)
        ]);
        setInstitution(instRes.data);
        setUsers(usersRes.data);
        setSubjects(subjectsRes.data.filter(s => s.institution?._id === id || s.institution === id));
        setModerationFiles(modRes.data);
        setEditForm(instRes.data);
        setLoading(false);
      } catch (err) {
        console.error('Deep dive fetch failed', err);
        setError(err.response?.data?.message || 'Failed to load institutional node');
        setLoading(false);
      }
    };
    fetchAllData();
  }, [id]);

  const handleSubSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...subFormData, institutionId: id };
      if (editingSubId) {
        await api.put(`/subjects/${editingSubId}`, payload);
      } else {
        await api.post('/subjects', payload);
      }
      setSubFormData({ name: '', code: '', department: 'Computer', semester: 1 });
      setEditingSubId(null);
      const { data } = await api.get(`/subjects`);
      setSubjects(data.filter(s => s.institution?._id === id || s.institution === id));
    } catch (err) { alert(err.response?.data?.message || 'Subject operation failed'); }
  };

  const handleSubDelete = async (subId) => {
    if (!window.confirm('Delete this subject?')) return;
    try {
      await api.delete(`/subjects/${subId}`);
      setSubjects(subjects.filter(s => s._id !== subId));
    } catch (err) { alert('Delete failed'); }
  };

  const handleUpdateInstitution = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/admin/institutions/${id}`, editForm);
      setInstitution(data);
      setIsEditing(false);
    } catch (err) { alert('Update failed'); }
  };

  const handleApproveFile = async (fileId) => {
    try {
      await api.put(`/admin/files/${fileId}/approve`);
      setModerationFiles(moderationFiles.filter(f => f._id !== fileId));
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="nexus-loading">
      <div className="nexus-pulse-glow"><Building size={48} /></div>
      <div className="loading-text">INITIALIZING_SECURE_LINK...</div>
    </div>
  );

  if (error || !institution) return (
    <div className="module-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '70vh' }}>
       <div className="card" style={{ textAlign: 'center', maxWidth: '450px', padding: '3rem' }}>
          <ShieldAlert size={64} color="#ef4444" style={{ marginBottom: '1.5rem', opacity: 0.3 }} />
          <h3>NODE_NOT_FOUND</h3>
          <p style={{ color: 'var(--admin-text-dim)', marginTop: '1rem' }}>{error || 'Institutional record is inaccessible or does not exist.'}</p>
          <button onClick={() => navigate('/admin/b2b')} className="cyber-btn" style={{ width: '100%', marginTop: '2rem' }}>RETURN_TO_REGISTRY</button>
       </div>
    </div>
  );

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { id: 'roles', label: 'Lead Roles', icon: <Fingerprint size={18} /> },
    { id: 'members', label: 'Members', icon: <Users size={18} /> },
    { id: 'moderation', label: 'Moderation', icon: <Shield size={18} />, count: moderationFiles.length },
    { id: 'curriculum', label: 'Curriculum', icon: <Library size={18} /> },
    { id: 'ai', label: 'AI Control', icon: <Cpu size={18} /> },
    { id: 'logs', label: 'Audit Logs', icon: <History size={18} /> },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="institution-deep-dive">
      <div className="deep-dive-sidebar">
        <div className="sidebar-header" onClick={() => navigate('/admin/b2b')}>
          <ArrowLeft size={16} />
          <span>REGISTRY</span>
        </div>
        <div className="sidebar-nav">
          {sidebarItems.map(item => (
            <div 
              key={item.id} 
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.count > 0 && <span className="nav-count">{item.count}</span>}
            </div>
          ))}
        </div>
        
        <div className="sidebar-footer">
          <div className="inst-badge">
            <Building size={14} />
            <div className="inst-meta">
              <span className="name">{institution.name}</span>
              <span className="domain">@{institution.domain}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="deep-dive-content">
        <div className="content-header">
          <div className="header-breadcrumbs">
            <span>INSTITUTIONS</span> / <span>{institution.name.toUpperCase()}</span> / <span>{activeTab.toUpperCase()}</span>
          </div>
          <div className="header-actions">
             <div className="nexus-badge secure">
               <Fingerprint size={12} /> SECURE_SESSION
             </div>
          </div>
        </div>

        <div className="scroll-area">
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="tab-pane-overview">
                  <div className="nexus-stats-grid" style={{ marginBottom: '2rem' }}>
                    <div className="card stat-card">
                      <span className="stat-card-lbl">Total Members</span>
                      <span className="stat-card-val">{institution.stats?.userCount}</span>
                      <span className="stat-trend up">Active Nodes</span>
                    </div>
                    <div className="card stat-card">
                      <span className="stat-card-lbl">Library Assets</span>
                      <span className="stat-card-val">{institution.stats?.fileCount}</span>
                      <span className="stat-trend up">Knowledge Objects</span>
                    </div>
                    <div className="card stat-card">
                      <span className="stat-card-lbl">AI Saturation</span>
                      <span className="stat-card-val">{Math.round((institution.aiTokensUsed / institution.aiSummaryLimit) * 100)}%</span>
                      <span className="stat-trend up">Quota Efficiency</span>
                    </div>
                  </div>

                  <div className="detail-grid" style={{ gridTemplateColumns: '1fr 350px' }}>
                    <div className="card">
                      <div className="section-heading" style={{ justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <Building size={18} color="var(--admin-primary)" /> Institutional Identity
                        </div>
                        <button onClick={() => setIsEditing(!isEditing)} className="cyber-btn" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}>
                           {isEditing ? 'CANCEL_EDIT' : 'MODIFY_IDENTITY'}
                        </button>
                      </div>

                      {!isEditing ? (
                        <div className="identity-display">
                           <div className="display-row">
                             <div className="label">LEGAL NAME</div>
                             <div className="value">{institution.name}</div>
                           </div>
                           <div className="display-row">
                             <div className="label">DOMAIN GATEWAY</div>
                             <div className="value">@{institution.domain}</div>
                           </div>
                           <div className="display-row">
                             <div className="label">CONTACT CHANNEL</div>
                             <div className="value">{institution.contactEmail || 'NOT_DEFINED'}</div>
                           </div>
                           <div className="display-row">
                             <div className="label">PHYSICAL ADDRESS</div>
                             <div className="value">{institution.address || 'NOT_DEFINED'}</div>
                           </div>
                           <div className="display-row">
                             <div className="label">LICENSE STATUS</div>
                             <div className="value">
                                <span className={`nexus-badge ${institution.status === 'Active' ? 'secure' : 'danger'}`}>
                                  {institution.status.toUpperCase()}
                                </span>
                             </div>
                           </div>
                        </div>
                      ) : (
                        <form onSubmit={handleUpdateInstitution} className="cyber-form">
                           <div className="cyber-input-wrap">
                             <label>INSTITUTION NAME</label>
                             <input className="cyber-input" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                           </div>
                           <div className="cyber-input-wrap">
                             <label>CONTACT EMAIL</label>
                             <input className="cyber-input" value={editForm.contactEmail} onChange={e => setEditForm({...editForm, contactEmail: e.target.value})} />
                           </div>
                           <div className="cyber-input-wrap">
                             <label>PHYSICAL ADDRESS</label>
                             <textarea className="cyber-input" value={editForm.address} onChange={e => setEditForm({...editForm, address: e.target.value})} style={{ minHeight: '100px' }} />
                           </div>
                           <button type="submit" className="cyber-btn" style={{ width: '100%', marginTop: '1rem' }}>COMMIT_CHANGES</button>
                        </form>
                      )}
                    </div>

                    <div className="form-side-pane">
                      <div className="card" style={{ marginBottom: '1.5rem' }}>
                        <div className="section-heading"><Shield size={16} /> LICENSE_TIER</div>
                        <div className={`inst-tier-badge ${institution.licenseTier.replace(' ', '-').toLowerCase()}`} style={{ width: '100%', textAlign: 'center', padding: '0.75rem', fontSize: '0.8rem' }}>
                           {institution.licenseTier.toUpperCase()}
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--admin-text-dim)', marginTop: '1rem', lineHeight: '1.4' }}>
                           This node is authorized for {institution.maxStudents} concurrent member seats with persistent knowledge storage.
                        </p>
                      </div>
                      
                      <div className="card">
                         <div className="section-heading"><CheckCircle2 size={16} /> SYSTEM_HEALTH</div>
                         <div className="health-stat">
                            <div className="health-bar-bg"><div className="health-bar-fill" style={{ width: '98%' }}></div></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.7rem' }}>
                               <span>OPERATIONAL</span>
                               <span>98%</span>
                            </div>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ROLES TAB */}
              {activeTab === 'roles' && (
                <div className="tab-pane-roles">
                   <div className="card" style={{ padding: 0 }}>
                      <div className="section-heading" style={{ padding: '1.5rem', marginBottom: 0 }}>
                        <Fingerprint size={18} color="var(--admin-primary)" /> Lead Role Management
                      </div>
                      <div className="nexus-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                         <table className="nexus-table">
                           <thead>
                             <tr>
                               <th>IDENTITY</th>
                               <th>PRIMARY ROLE</th>
                               <th>CLEARANCE</th>
                               <th>ACTIONS</th>
                             </tr>
                           </thead>
                           <tbody>
                             {users.filter(u => ['Admin', 'Moderator'].includes(u.role)).map(u => (
                               <tr key={u._id}>
                                 <td>
                                   <div className="user-id-cell">
                                      <div className="user-avatar-mini" style={{ background: u.role === 'Admin' ? 'var(--admin-primary)' : '#8b5cf6' }}>{u.name.substring(0,1)}</div>
                                      <div className="user-meta-stack">
                                         <span className="name">{u.name}</span>
                                         <span className="email">{u.email}</span>
                                      </div>
                                   </div>
                                 </td>
                                 <td>{u.role}</td>
                                 <td><span className="nexus-badge secure">LEVEL_4</span></td>
                                 <td>
                                    <button className="cyber-btn" style={{ padding: '0.4rem' }}><Edit3 size={14}/></button>
                                 </td>
                               </tr>
                             ))}
                           </tbody>
                         </table>
                      </div>
                   </div>
                </div>
              )}

              {/* MEMBERS TAB */}
              {activeTab === 'members' && (
                <div className="tab-pane-members">
                   <div className="card" style={{ padding: 0 }}>
                      <div className="section-heading" style={{ padding: '1.5rem', marginBottom: 0, justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <Users size={18} color="var(--admin-primary)" /> Member Directory
                        </div>
                        <div className="cyber-input" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 1rem', width: '300px' }}>
                           <Search size={16} />
                           <input placeholder="Search directory..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ background: 'transparent', border: 'none', color: 'inherit', outline: 'none', width: '100%', padding: '0.6rem 0' }} />
                        </div>
                      </div>
                      <div className="nexus-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                         <table className="nexus-table">
                            <thead>
                              <tr>
                                <th>MEMBER</th>
                                <th>ROLE</th>
                                <th>STATUS</th>
                                <th>ACTIONS</th>
                              </tr>
                            </thead>
                            <tbody>
                              {users.filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase())).map(u => (
                                <tr key={u._id}>
                                   <td>
                                     <div className="user-id-cell">
                                        <div className="user-avatar-mini">{u.name.substring(0,1)}</div>
                                        <div className="user-meta-stack">
                                           <span className="name">{u.name}</span>
                                           <span className="email">{u.email}</span>
                                        </div>
                                     </div>
                                   </td>
                                   <td>{u.role}</td>
                                   <td><span className={`nexus-badge ${u.isApproved ? 'secure' : 'danger'}`}>{u.isApproved ? 'ACTIVE' : 'PENDING'}</span></td>
                                   <td>
                                      <button className="cyber-btn" style={{ padding: '0.4rem' }}><Edit3 size={14}/></button>
                                   </td>
                                </tr>
                              ))}
                            </tbody>
                         </table>
                      </div>
                   </div>
                </div>
              )}

              {/* MODERATION TAB */}
              {activeTab === 'moderation' && (
                <div className="tab-pane-moderation">
                   <div className="card" style={{ padding: 0 }}>
                      <div className="section-heading" style={{ padding: '1.5rem', marginBottom: 0 }}>
                         <Shield size={18} color="#ef4444" /> Pending Content Moderation
                      </div>
                      <div className="nexus-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                         <table className="nexus-table">
                            <thead>
                              <tr>
                                <th>ASSET</th>
                                <th>CONTRIBUTOR</th>
                                <th>ACTIONS</th>
                              </tr>
                            </thead>
                            <tbody>
                              {moderationFiles.map(file => (
                                <tr key={file._id}>
                                  <td>
                                     <div className="user-id-cell">
                                        <div className="stat-icon-wrap" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--admin-primary)' }}>
                                           <FileText size={18} />
                                        </div>
                                        <div className="user-meta-stack">
                                           <span className="name">{file.title}</span>
                                           <span className="email">{file.subject?.name || 'GENERIC'}</span>
                                        </div>
                                     </div>
                                  </td>
                                  <td>{file.contributor?.name}</td>
                                  <td>
                                     <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => handleApproveFile(file._id)} className="cyber-btn secure" style={{ padding: '0.5rem 1rem' }}><CheckCircle2 size={14} /> APPROVE</button>
                                        <button className="cyber-btn danger" style={{ padding: '0.5rem' }}><Trash2 size={14} /></button>
                                     </div>
                                  </td>
                                </tr>
                              ))}
                              {moderationFiles.length === 0 && (
                                <tr>
                                   <td colSpan="3" style={{ textAlign: 'center', padding: '4rem', color: 'var(--admin-text-dim)' }}>
                                      ALL_SYSTEMS_CLEAR. NO_PENDING_MODERATION.
                                   </td>
                                </tr>
                              )}
                            </tbody>
                         </table>
                      </div>
                   </div>
                </div>
              )}

              {/* CURRICULUM TAB */}
              {activeTab === 'curriculum' && (
                <div className="tab-pane-curriculum">
                   <div className="subjects-tab-view" style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem' }}>
                      <div className="card" style={{ padding: 0 }}>
                        <div className="section-heading" style={{ padding: '1.5rem', marginBottom: 0 }}>
                          <Library size={18} color="var(--admin-primary)" /> Institution Curriculum
                        </div>
                        <div className="nexus-table-wrap" style={{ border: 'none', borderRadius: 0, maxHeight: '600px', overflowY: 'auto' }}>
                          <table className="nexus-table">
                              <thead>
                                <tr>
                                  <th>SUBJECT</th>
                                  <th>DEPT/SEM</th>
                                  <th>ACTIONS</th>
                                </tr>
                              </thead>
                              <tbody>
                                {subjects.map(s => (
                                  <tr key={s._id}>
                                    <td>
                                      <div className="user-meta-stack">
                                        <span className="name">{s.name}</span>
                                        <span className="email">{s.code}</span>
                                      </div>
                                    </td>
                                    <td><span className="nexus-badge" style={{ fontSize: '0.65rem' }}>{s.department} / S{s.semester}</span></td>
                                    <td>
                                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                                        <button className="cyber-btn" onClick={() => { setEditingSubId(s._id); setSubFormData({ name: s.name, code: s.code, department: s.department, semester: s.semester }); }} style={{ padding: '0.3rem' }}><Edit3 size={12}/></button>
                                        <button className="cyber-btn danger" onClick={() => handleSubDelete(s._id)} style={{ padding: '0.3rem' }}><Trash2 size={12}/></button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                                {subjects.length === 0 && <tr><td colSpan="3" style={{ textAlign: 'center', padding: '3rem', color: 'var(--admin-text-dim)' }}>NO_CURRICULUM_INDEXED</td></tr>}
                              </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="card">
                         <div className="section-heading" style={{ fontSize: '0.85rem' }}>
                            <Library size={16} /> {editingSubId ? 'MODIFY_SUBJECT' : 'REGISTER_SUBJECT'}
                         </div>
                         <form onSubmit={handleSubSubmit} className="cyber-form">
                            <div className="cyber-input-wrap">
                               <label>SUBJECT NAME</label>
                               <input className="cyber-input" value={subFormData.name} onChange={e => setSubFormData({...subFormData, name: e.target.value})} required />
                            </div>
                            <div className="cyber-input-wrap">
                               <label>SUBJECT CODE</label>
                               <input className="cyber-input" value={subFormData.code} onChange={e => setSubFormData({...subFormData, code: e.target.value})} required />
                            </div>
                            <div className="cyber-input-wrap">
                               <label>SEMESTER</label>
                               <select className="cyber-input" value={subFormData.semester} onChange={e => setSubFormData({...subFormData, semester: e.target.value})}>
                                  {[1,2,3,4,5,6,7,8].map(v => <option key={v} value={v}>Semester {v}</option>)}
                               </select>
                            </div>
                            <div className="cyber-input-wrap">
                               <label>DEPARTMENT</label>
                               <select className="cyber-input" value={subFormData.department} onChange={e => setSubFormData({...subFormData, department: e.target.value})}>
                                  {['Computer', 'IT', 'Mechanical', 'Civil', 'ENTC'].map(d => <option key={d} value={d}>{d}</option>)}
                               </select>
                            </div>
                            <button type="submit" className="cyber-btn" style={{ width: '100%', marginTop: '1rem' }}>{editingSubId ? 'UPDATE' : 'REGISTER'}</button>
                            {editingSubId && <button onClick={() => { setEditingSubId(null); setSubFormData({ name: '', code: '', department: 'Computer', semester: 1 }); }} type="button" className="cyber-btn" style={{ width: '100%', marginTop: '0.5rem', background: 'transparent', border: '1px solid var(--admin-border)' }}>CANCEL</button>}
                         </form>
                      </div>
                   </div>
                </div>
              )}

              {/* AI CONTROL TAB */}
              {activeTab === 'ai' && (
                <div className="tab-pane-ai">
                   <div className="detail-grid" style={{ gridTemplateColumns: '1fr 400px' }}>
                      <div className="card">
                         <div className="section-heading"><Cpu size={18} color="var(--admin-primary)" /> AI Resource Configuration</div>
                         <div className="ai-controls" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '1rem' }}>
                            <div className="control-item">
                               <div className="item-meta">
                                  <h4>Monthly Token Quota</h4>
                                  <p>Limit the maximum AI summary tokens available to this institution per month.</p>
                               </div>
                               <div className="cyber-input-wrap" style={{ width: '200px' }}>
                                  <input type="number" className="cyber-input" value={institution.aiSummaryLimit} readOnly />
                               </div>
                            </div>
                            <div className="control-item">
                               <div className="item-meta">
                                  <h4>Content Analysis</h4>
                                  <p>Enable deep semantic analysis and automated tagging for uploaded documents.</p>
                               </div>
                               <div className="nexus-badge secure">ENABLED</div>
                            </div>
                            <div className="control-item">
                               <div className="item-meta">
                                  <h4>Knowledge Synthesis</h4>
                                  <p>Allow the LLM to generate cross-document summaries and study guides.</p>
                               </div>
                               <div className="nexus-badge secure">ENABLED</div>
                            </div>
                         </div>
                      </div>

                      <div className="ai-usage-card">
                         <div className="card" style={{ height: '100%', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, transparent 100%)' }}>
                            <div className="section-heading">RESOURCE_CONSUMPTION</div>
                            <div style={{ padding: '2rem 0', textAlign: 'center' }}>
                               <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--admin-primary)' }}>{Math.round(institution.aiTokensUsed / 1000)}K</div>
                               <div style={{ fontSize: '0.8rem', color: 'var(--admin-text-dim)', marginTop: '0.5rem' }}>TOKENS_UTILIZED</div>
                            </div>
                            <div className="health-bar-bg" style={{ height: '8px' }}><div className="health-bar-fill" style={{ width: `${(institution.aiTokensUsed / institution.aiSummaryLimit) * 100}%` }}></div></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', fontSize: '0.75rem' }}>
                               <span>REMAINING</span>
                               <span>{institution.aiSummaryLimit - institution.aiTokensUsed} TOKENS</span>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
              )}

              {/* LOGS TAB */}
              {activeTab === 'logs' && (
                <div className="tab-pane-logs">
                   <div className="card" style={{ padding: 0 }}>
                      <div className="section-heading" style={{ padding: '1.5rem', marginBottom: 0 }}>
                        <History size={18} color="var(--admin-text-dim)" /> System Audit Logs
                      </div>
                      <div className="nexus-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                         <table className="nexus-table">
                            <thead>
                              <tr>
                                <th>EVENT</th>
                                <th>ORIGIN_USER</th>
                                <th>TIMESTAMP</th>
                                <th>SEVERITY</th>
                              </tr>
                            </thead>
                            <tbody>
                               <tr>
                                  <td>SECURE_LOGIN_SUCCESS</td>
                                  <td>Admin Node</td>
                                  <td>{new Date().toLocaleString()}</td>
                                  <td><span className="nexus-badge secure">INFO</span></td>
                               </tr>
                               <tr>
                                  <td>CURRICULUM_OBJECT_MODIFIED</td>
                                  <td>System Root</td>
                                  <td>{new Date(Date.now() - 3600000).toLocaleString()}</td>
                                  <td><span className="nexus-badge" style={{ color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)' }}>WARN</span></td>
                               </tr>
                            </tbody>
                         </table>
                      </div>
                   </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default InstitutionDetail;
