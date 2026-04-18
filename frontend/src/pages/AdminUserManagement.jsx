import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Search, Filter, Edit2, Trash2, CheckCircle, Clock, 
  ShieldCheck, ArrowRight, X, RotateCcw, Check, UserPlus, Shield
} from 'lucide-react';

import useWindowSize from '../hooks/useWindowSize';

const AdminUserManagement = () => {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', batch: '', role: '', isApproved: '', targetInstitution: '' });
  const { width } = useWindowSize();

  const isMobile = width < 768;
  const isTablet = width < 1024;

  const [editingUser, setEditingUser] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  const [editForm, setEditForm] = useState({ name: '', role: '', batch: '', department: '', isApproved: true });
  const [createForm, setCreateForm] = useState({ name: '', email: '', password: '', role: 'Student', batch: '2023-2027', department: 'Computer', institution: user.institution || 'PCU' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { search, batch, role, isApproved, targetInstitution } = filters;
      const instFilter = user.role === 'SuperAdmin' ? (targetInstitution || '') : user.institution;
      
      let url = `/admin/users?search=${search}&batch=${batch}&role=${role}&institution=${instFilter}`;
      if (isApproved) url += `&isApproved=${isApproved}`;
      
      const { data } = await api.get(url);
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [filters.batch, filters.role, filters.isApproved, filters.targetInstitution]);

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  
  const toggleApproval = async (id) => {
    try {
      await api.put(`/admin/users/${id}/approve`, {});
      fetchUsers();
    } catch (err) {
      alert('Registry Access Refused.');
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('PROTOCOL VERIFICATION: Permanently terminate this scholar identity?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert('Termination failed.');
      }
    }
  };

  const startEdit = (u) => {
    setEditingUser(u);
    setEditForm({ name: u.name, role: u.role, batch: u.batch, department: u.department, isApproved: u.isApproved });
  };

  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  const saveEdit = async () => {
    try {
      await api.put(`/admin/users/${editingUser._id}`, editForm);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      alert('Registry Update Rejected.');
    }
  };

  const handleCreateChange = (e) => setCreateForm({ ...createForm, [e.target.name]: e.target.value });

  const handleCreateUser = async () => {
    try {
      await api.post('/admin/users', createForm);
      setIsCreateModalOpen(false);
      setCreateForm({ name: '', email: '', password: '', role: 'Student', batch: '2023-2027', department: 'Computer', institution: user.institution || 'PCU' });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Identity Forge Overflow.');
    }
  };

  const institutionalRoles = ['Student', 'Contributor', 'HOD', 'Dean', 'Pro Vice Chancellor', 'Vice Chancellor', 'Chancellor', 'Admin'];

  return (
    <div className="page-content" style={{ paddingBottom: '5rem' }}>
      <div className="container">
        
        {/* HEADER UNIT */}
        <header style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', marginBottom: '4rem', gap: '2rem' }}>
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary-color)', fontWeight: '950', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.75rem', marginBottom: '1rem', background: 'var(--primary-light)', padding: '4px 12px', borderRadius: '100px', width: 'fit-content' }}>
               <Shield size={14} /> Identity Registry
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: isMobile ? '2.5rem' : '3.5rem', fontWeight: 950, letterSpacing: '-3px', margin: 0, lineHeight: 1 }}>Scholar <span className="gradient-text">Forge</span></motion.h1>
          </div>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsCreateModalOpen(true)} 
              className="btn btn-primary"
              style={{ height: '60px', padding: '0 2rem', borderRadius: '20px', fontSize: '1rem', fontWeight: 950, boxShadow: '0 20px 40px rgba(59,130,246,0.3)' }}
            >
              <UserPlus size={20} style={{ marginRight: '10px' }} /> PROVISION IDENTITY
            </motion.button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-glass-strong)', color: 'var(--text-secondary)', padding: '0 2rem', borderRadius: '20px', border: '1px solid var(--glass-border)', fontWeight: '900', fontSize: '0.9rem' }}>
              <Users size={18} color="var(--primary-color)" /> {users.length} ACTIVE PROFILES
            </div>
          </div>
        </header>

        {/* QUANTUM FILTER CONSOLE */}
        <div style={{ background: 'var(--bg-glass-strong)', border: '1px solid var(--glass-border)', borderRadius: '32px', padding: '2.5rem', marginBottom: '4rem', boxShadow: '0 30px 60px rgba(0,0,0,0.3)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isTablet ? '1fr' : '1fr auto', gap: '2rem', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={22} style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary-color)', opacity: 0.6 }} />
              <input 
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search institutional scholars by name or email..." 
                className="input-field"
                style={{ width: '100%', height: '68px', paddingLeft: '4rem', borderRadius: '22px', fontSize: '1.1rem', background: 'var(--bg-main)' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <select name="batch" value={filters.batch} onChange={handleFilterChange} className="input-field" style={{ height: '68px', borderRadius: '22px', width: '180px', background: 'var(--bg-main)', fontWeight: 800 }}>
                <option value="">Global Batches</option>
                <option value="2021-2025">2021-2025</option>
                <option value="2023-2027">2023-2027</option>
              </select>
              <select name="role" value={filters.role} onChange={handleFilterChange} className="input-field" style={{ height: '68px', borderRadius: '22px', width: '180px', background: 'var(--bg-main)', fontWeight: 800 }}>
                <option value="">All Ranks</option>
                {institutionalRoles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              {user.role === 'SuperAdmin' && (
                <select name="targetInstitution" value={filters.targetInstitution} onChange={handleFilterChange} className="input-field" style={{ height: '68px', borderRadius: '22px', width: '180px', background: 'var(--bg-main)', fontWeight: 800 }}>
                  <option value="">Institution Network</option>
                  <option value="PCU">PCU Academy</option>
                  <option value="MIT">MIT Institute</option>
                  <option value="COEP">COEP University</option>
                </select>
              )}
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={fetchUsers} className="btn btn-secondary" style={{ width: '68px', height: '68px', borderRadius: '22px', padding: 0 }}><Filter size={24} /></motion.button>
            </div>
          </div>
        </div>

        {loading ? (
           <div style={{ textAlign: 'center', padding: '10rem 0' }}>
             <div className="loading-spinner" style={{ width: '60px', height: '60px' }} />
             <p style={{ marginTop: '2rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '3px' }}>REFACING SCHOLAR REGISTRY...</p>
           </div>
        ) : (
          <div style={{ background: 'var(--bg-glass-strong)', border: '1px solid var(--glass-border)', borderRadius: '48px', overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.3)' }}>
            <div style={{ padding: '2.5rem 3.5rem', borderBottom: '1px solid var(--glass-border)', display: 'grid', gridTemplateColumns: '1.2fr 1fr 140px 160px 140px', fontSize: '0.75rem', fontWeight: 950, letterSpacing: '2px', color: 'var(--text-muted)' }}>
              <div>SCHOLAR IDENTITY</div>
              <div>ACADEMIC DOMAIN</div>
              <div style={{ textAlign: 'center' }}>INTEGRITY</div>
              <div style={{ textAlign: 'center' }}>AUTHORITY</div>
              <div style={{ textAlign: 'right' }}>CONTROL</div>
            </div>

            <div style={{ display: 'grid', gap: '1px', background: 'var(--glass-border)' }}>
              {users.map((u, i) => (
                <motion.div 
                  key={u._id} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1.2fr 1fr 140px 160px 140px',
                    alignItems: 'center', 
                    padding: '2rem 3.5rem', 
                    background: 'var(--bg-main)',
                    transition: 'all 0.3s ease'
                  }}
                  className="user-row-hover"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '20px', background: 'var(--primary-light)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '950', color: 'var(--primary-color)', border: '2px solid var(--glass-border)', fontSize: '1.2rem' }}>
                      {u.avatar ? <img src={u.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : u.name.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 950, fontSize: '1.1rem', color: '#fff' }}>{u.name}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{u.email}</div>
                    </div>
                  </div>

                  <div>
                    <div style={{ fontWeight: 800, color: '#fff' }}>Batch {u.batch}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 700 }}>{u.department} Eng • {u.institution}</div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: u.isApproved ? 'var(--status-success)' : '#f59e0b', fontSize: '0.85rem', fontWeight: 950, background: u.isApproved ? 'rgba(16, 185, 129, 0.05)' : 'rgba(245, 158, 11, 0.05)', padding: '6px 14px', borderRadius: '12px' }}>
                      {u.isApproved ? <CheckCircle size={16} /> : <Clock size={16} />}
                      {u.isApproved ? 'VERIFIED' : 'PENDING'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <span style={{ 
                      padding: '8px 16px', 
                      borderRadius: '12px', 
                      fontSize: '0.75rem', 
                      fontWeight: 950, 
                      letterSpacing: '1px',
                      background: u.role === 'Admin' ? 'rgba(245, 158, 11, 0.1)' : u.role === 'SuperAdmin' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                      color: u.role === 'Admin' ? '#f59e0b' : u.role === 'SuperAdmin' ? '#a78bfa' : 'var(--primary-color)',
                      border: '1px solid currentColor'
                    }}>
                      {u.role.toUpperCase()}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    {!u.isApproved && (
                      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => toggleApproval(u._id)} style={{ width: '44px', height: '44px', background: 'rgba(16, 185, 129, 0.1)', border: 'none', borderRadius: '14px', color: 'var(--status-success)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={20} /></motion.button>
                    )}
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => startEdit(u)} style={{ width: '44px', height: '44px', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '14px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Edit2 size={18} /></motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => deleteUser(u._id)} style={{ width: '44px', height: '44px', background: 'rgba(239, 68, 68, 0.05)', border: 'none', borderRadius: '14px', color: 'var(--status-error)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={18} /></motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CREATE USER MODAL */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div style={modalBackdrop}>
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="card" style={{ width: '100%', maxWidth: '700px', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-xxl)', border: '1px solid var(--glass-border)', padding: '4rem', borderRadius: '48px', boxShadow: '0 50px 100px rgba(0,0,0,0.5)' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                  <h2 style={{ fontSize: '2.2rem', fontWeight: 950, margin: 0, letterSpacing: '-2px' }}>Provision <span className="gradient-text">Identity</span></h2>
                  <motion.button whileHover={{ rotate: 90 }} onClick={() => setIsCreateModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={32} /></motion.button>
               </div>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div style={{ gridColumn: 'span 2' }}>
                     <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '2px' }}>FULL SCHOLAR NAME</label>
                     <input name="name" value={createForm.name} onChange={handleCreateChange} className="input-field" placeholder="Legally verified name" style={{ height: '64px', borderRadius: '20px', background: 'var(--bg-main)' }} />
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                     <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '2px' }}>ACADEMIC EMAIL CREDENTIAL</label>
                     <input name="email" value={createForm.email} onChange={handleCreateChange} className="input-field" placeholder="institutional@address.edu" style={{ height: '64px', borderRadius: '20px', background: 'var(--bg-main)' }} />
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                     <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '2px' }}>TEMPORARY SECURITY TOKEN</label>
                     <input type="password" name="password" value={createForm.password} onChange={handleCreateChange} className="input-field" placeholder="Min. 8 characters highly recommended" style={{ height: '64px', borderRadius: '20px', background: 'var(--bg-main)' }} />
                  </div>
                  <div>
                    <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '2px' }}>INSTITUTIONAL RANK</label>
                    <select name="role" value={createForm.role} onChange={handleCreateChange} className="input-field" style={{ height: '64px', borderRadius: '20px', background: 'var(--bg-main)' }}>
                      {institutionalRoles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '2px' }}>ACADEMIC BATCH</label>
                    <select name="batch" value={createForm.batch} onChange={handleCreateChange} className="input-field" style={{ height: '64px', borderRadius: '20px', background: 'var(--bg-main)' }}>
                      <option value="2021-2025">2021-2025</option>
                      <option value="2022-2026">2022-2026</option>
                      <option value="2023-2027">2023-2027</option>
                      <option value="2024-2028">2024-2028</option>
                    </select>
                  </div>
                  <button onClick={handleCreateUser} className="btn btn-primary" style={{ gridColumn: 'span 2', height: '70px', borderRadius: '22px', fontWeight: 950, fontSize: '1.2rem', marginTop: '1.5rem', boxShadow: '0 20px 40px rgba(59,130,246,0.3)' }}>FORGE SCHOLAR IDENTITY</button>
               </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT USER MODAL */}
      <AnimatePresence>
        {editingUser && (
          <div style={modalBackdrop}>
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="card" style={{ width: '100%', maxWidth: '700px', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-xxl)', border: '1px solid var(--glass-border)', padding: '4rem', borderRadius: '48px' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                  <h2 style={{ fontSize: '2.2rem', fontWeight: 950, margin: 0, letterSpacing: '-2px' }}>Modify <span className="gradient-text">Parameters</span></h2>
                  <motion.button whileHover={{ rotate: 90 }} onClick={() => setEditingUser(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={32} /></motion.button>
               </div>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div style={{ gridColumn: 'span 2' }}>
                     <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '2px' }}>RENAME IDENTITY</label>
                     <input name="name" value={editForm.name} onChange={handleEditChange} className="input-field" style={{ height: '64px', borderRadius: '20px', background: 'var(--bg-main)' }} />
                  </div>
                  <div>
                    <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '2px' }}>ASSIGN RANK</label>
                    <select name="role" value={editForm.role} onChange={handleEditChange} className="input-field" style={{ height: '64px', borderRadius: '20px', background: 'var(--bg-main)' }}>
                      {institutionalRoles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '2px' }}>BATCH UNIT</label>
                    <select name="batch" value={editForm.batch} onChange={handleEditChange} className="input-field" style={{ height: '64px', borderRadius: '20px', background: 'var(--bg-main)' }}>
                      <option value="2021-2025">2021-2025</option>
                      <option value="2022-2026">2022-2026</option>
                      <option value="2023-2027">2023-2027</option>
                    </select>
                  </div>
                  <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'var(--bg-main)', padding: '1.5rem', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
                    <input type="checkbox" id="isApproved" checked={editForm.isApproved} onChange={(e) => setEditForm({...editForm, isApproved: e.target.checked})} style={{ width: '22px', height: '22px', accentColor: 'var(--primary-color)' }} />
                    <label htmlFor="isApproved" style={{ fontSize: '1rem', fontWeight: 900, color: '#fff' }}>AUTHORIZED REGISTRY ACCESS</label>
                  </div>
                  <button onClick={saveEdit} className="btn btn-primary" style={{ gridColumn: 'span 2', height: '70px', borderRadius: '22px', fontWeight: 950, fontSize: '1.2rem', marginTop: '1.5rem' }}>COMMIT REGISTRY UPDATES</button>
               </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .user-row-hover:hover {
          background: rgba(255, 255, 255, 0.02) !important;
          transform: scale(1.005);
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
          z-index: 10;
          position: relative;
        }
        .loading-spinner { width: 40px; height: 40px; border: 3px solid var(--primary-light); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

const modalBackdrop = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(15px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' };

export default AdminUserManagement;