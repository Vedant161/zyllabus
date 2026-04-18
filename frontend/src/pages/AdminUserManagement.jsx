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

  // Modals state
  const [editingUser, setEditingUser] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Forms state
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
      setLoading(false);
    } catch (err) {
      console.error(err);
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
      alert('Action failed');
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('IRREVERSIBLE ACTION: Purge this scholar from the registry?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert('Deletion failed');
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
      alert('Save failed');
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
      alert(err.response?.data?.message || 'Provisioning failed');
    }
  };

  const institutionalRoles = ['Student', 'Contributor', 'HOD', 'Dean', 'Pro Vice Chancellor', 'Vice Chancellor', 'Chancellor', 'Admin'];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', color: 'var(--text-primary)', padding: isMobile ? '2rem 1rem' : '6rem 2rem 5rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header Unit */}
        <header style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'flex-end', marginBottom: '4rem', gap: '2rem' }}>
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#6366f1', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.85rem', marginBottom: '1rem' }}>
               Governance Protocol
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: isMobile ? '2rem' : '2.5rem', fontWeight: '900', letterSpacing: '-0.04em', margin: 0 }}>Scholar Directory</motion.h1>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button onClick={() => setIsCreateModalOpen(true)} style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '0.85rem 1.5rem', borderRadius: '100px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)' }}>
              <UserPlus size={18} /> Provision Scholar
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255, 255, 255, 0.03)', color: '#71717a', padding: '0.75rem 1.5rem', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.05)', fontWeight: '700' }}>
              <Users size={18} /> {users.length} Profiles
            </div>
          </div>
        </header>

        {/* Global Filter Bar */}
        <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '24px', padding: isMobile ? '1.25rem' : '1.5rem', marginBottom: '3rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isTablet ? '1fr' : '1fr auto', gap: '1.5rem', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#4b5563' }} />
              <input 
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search scholars..." 
                style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '0.9rem 1rem 0.9rem 3.5rem', color: '#fff', outline: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <select name="batch" value={filters.batch} onChange={handleFilterChange} style={selectControlStyle}>
                <option value="">All Batches</option>
                <option value="2021-2025">2021-2025</option>
                <option value="2023-2027">2023-2027</option>
              </select>
              <select name="role" value={filters.role} onChange={handleFilterChange} style={selectControlStyle}>
                <option value="">All Roles</option>
                {institutionalRoles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              {user.role === 'SuperAdmin' && (
                <select name="targetInstitution" value={filters.targetInstitution} onChange={handleFilterChange} style={selectControlStyle}>
                  <option value="">All Institutions</option>
                  <option value="PCU">PCU</option>
                  <option value="MIT">MIT</option>
                  <option value="COEP">COEP</option>
                </select>
              )}
              <button onClick={fetchUsers} style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '0 1.25rem', borderRadius: '12px', cursor: 'pointer', height: '42px' }}><Filter size={18} /></button>
            </div>
          </div>
        </div>

        {loading ? (
           <div style={{ textAlign: 'center', padding: '10rem 0' }}>
             <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }} style={{ display: 'inline-block' }}><RotateCcw size={32} color="#3b82f6" /></motion.div>
           </div>
        ) : (
          <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '32px', overflow: 'hidden' }}>
            {isMobile ? (
              <div style={{ display: 'grid', gap: '1px', background: 'rgba(255,255,255,0.05)' }}>
                {users.map(u => (
                  <div key={u._id} style={{ background: 'var(--bg-main)', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: '#3b82f6' }}>{u.avatar ? <img src={u.avatar} style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'10px'}} alt="" /> : u.name.charAt(0)}</div>
                        <div>
                          <div style={{ fontWeight: '700', fontSize: '1rem' }}>{u.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#71717a' }}>{u.role} • {u.institution}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                         <button onClick={() => startEdit(u)} style={tableBtnStyle}><Edit2 size={14} /></button>
                         <button onClick={() => deleteUser(u._id)} style={{ ...tableBtnStyle, color: '#ef4444' }}><Trash2 size={14} /></button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.85rem', color: u.isApproved ? '#10b981' : '#f59e0b', fontWeight: '700' }}>
                        {u.isApproved ? 'Verified' : 'Pending'}
                      </div>
                      {!u.isApproved && (
                        <button onClick={() => toggleApproval(u._id)} style={{ background: '#10b981', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '800' }}>Approve</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(255, 255, 255, 0.02)' }}>
                    <th style={thStyle}>IDENTITY</th>
                    <th style={thStyle}>ACADEMIC DOMAIN</th>
                    <th style={thStyle}>STATUS</th>
                    <th style={thStyle}>AUTHORITY</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>CONTROL</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <motion.tr key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <td style={tdStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.05)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: '#3b82f6', border: '1px solid rgba(255,255,255,0.1)' }}>
                            {u.avatar ? <img src={u.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : u.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: '700' }}>{u.name}</div>
                            <div style={{ fontSize: '0.85rem', color: '#71717a' }}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: '600' }}>{u.batch}</div>
                        <div style={{ fontSize: '0.8rem', color: '#71717a' }}>{u.department} Eng. • {u.institution}</div>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: u.isApproved ? '#10b981' : '#f59e0b', fontSize: '0.85rem', fontWeight: '700' }}>
                          {u.isApproved ? <CheckCircle size={14} /> : <Clock size={14} />}
                          {u.isApproved ? 'Verified' : 'Pending'}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <span style={{ 
                          padding: '0.4rem 0.75rem', 
                          borderRadius: '8px', 
                          fontSize: '0.7rem', 
                          fontWeight: '900', 
                          background: u.role === 'Admin' ? 'rgba(245, 158, 11, 0.1)' : u.role === 'SuperAdmin' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                          color: u.role === 'Admin' ? '#f59e0b' : u.role === 'SuperAdmin' ? '#8b5cf6' : '#3b82f6'
                        }}>
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ ...tdStyle, textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          {!u.isApproved && (
                            <button onClick={() => toggleApproval(u._id)} style={{ ...tableBtnStyle, color: '#10b981', background: 'rgba(16, 185, 129, 0.1)' }}><Check size={16} /></button>
                          )}
                          <button onClick={() => startEdit(u)} style={tableBtnStyle}><Edit2 size={16} /></button>
                          <button onClick={() => deleteUser(u._id)} style={{ ...tableBtnStyle, color: '#ef4444' }}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* CREATE USER MODAL */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div style={modalBackdrop}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} style={modalContent}>
              <div style={modalHeader}>
                <h2 style={{ margin: 0, fontWeight: '900' }}>Provision New Identity</h2>
                <button onClick={() => setIsCreateModalOpen(false)} style={closeBtn}><X size={24} /></button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={labelStyle}>Full Name</label>
                  <input name="name" value={createForm.name} onChange={handleCreateChange} style={modalInputStyle} placeholder="Full legal name" />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={labelStyle}>Academic Email</label>
                  <input name="email" value={createForm.email} onChange={handleCreateChange} style={modalInputStyle} placeholder="scholar@example.edu" />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={labelStyle}>Temporary Security Key (Password)</label>
                  <input type="password" name="password" value={createForm.password} onChange={handleCreateChange} style={modalInputStyle} placeholder="Minimum 6 characters" />
                </div>
                <div>
                  <label style={labelStyle}>Authority Level</label>
                  <select name="role" value={createForm.role} onChange={handleCreateChange} style={modalInputStyle}>
                    {institutionalRoles.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Academic Batch</label>
                  <select name="batch" value={createForm.batch} onChange={handleCreateChange} style={modalInputStyle}>
                    <option value="2021-2025">2021-2025</option>
                    <option value="2022-2026">2022-2026</option>
                    <option value="2023-2027">2023-2027</option>
                    <option value="2024-2028">2024-2028</option>
                  </select>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={labelStyle}>Faculty Department</label>
                  <select name="department" value={createForm.department} onChange={handleCreateChange} style={modalInputStyle}>
                    <option value="Computer">Computer Engineering</option>
                    <option value="IT">IT Engineering</option>
                    <option value="Mechanical">Mechanical Engineering</option>
                    <option value="Civil">Civil Engineering</option>
                    <option value="ENTC">E&TC Engineering</option>
                  </select>
                </div>
                <button onClick={handleCreateUser} style={{ gridColumn: 'span 2', background: '#3b82f6', color: '#fff', border: 'none', padding: '1.1rem', borderRadius: '14px', fontWeight: '800', cursor: 'pointer', marginTop: '1rem' }}>Activate Profile</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT USER MODAL */}
      <AnimatePresence>
        {editingUser && (
          <div style={modalBackdrop}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} style={modalContent}>
              <div style={modalHeader}>
                <h2 style={{ margin: 0, fontWeight: '900' }}>Modify Integrity</h2>
                <button onClick={() => setEditingUser(null)} style={closeBtn}><X size={24} /></button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={labelStyle}>Full Name</label>
                  <input name="name" value={editForm.name} onChange={handleEditChange} style={modalInputStyle} />
                </div>
                <div>
                   <label style={labelStyle}>Authority Role</label>
                   <select name="role" value={editForm.role} onChange={handleEditChange} style={modalInputStyle}>
                     {institutionalRoles.map(r => <option key={r} value={r}>{r}</option>)}
                   </select>
                </div>
                <div>
                  <label style={labelStyle}>Batch</label>
                  <select name="batch" value={editForm.batch} onChange={handleEditChange} style={modalInputStyle}>
                    <option value="2021-2025">2021-2025</option>
                    <option value="2022-2026">2022-2026</option>
                    <option value="2023-2027">2023-2027</option>
                    <option value="2024-2028">2024-2028</option>
                  </select>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={labelStyle}>Academic Department</label>
                  <select name="department" value={editForm.department} onChange={handleEditChange} style={modalInputStyle}>
                    <option value="Computer">Computer Engineering</option>
                    <option value="IT">IT Engineering</option>
                    <option value="Mechanical">Mechanical Engineering</option>
                    <option value="Civil">Civil Engineering</option>
                    <option value="ENTC">E&TC Engineering</option>
                  </select>
                </div>
                <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <input type="checkbox" id="isApproved" checked={editForm.isApproved} onChange={(e) => setEditForm({...editForm, isApproved: e.target.checked})} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                  <label htmlFor="isApproved" style={{ fontSize: '0.9rem', fontWeight: '700', color: '#fff' }}>Verified / Approved Access</label>
                </div>
                <button onClick={saveEdit} style={{ gridColumn: 'span 2', background: '#3b82f6', color: '#fff', border: 'none', padding: '1.1rem', borderRadius: '14px', fontWeight: '800', cursor: 'pointer', marginTop: '1rem' }}>Commit Changes <ArrowRight size={18} style={{ marginLeft: '0.5rem', verticalAlign: 'middle' }} /></button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        tr:hover { background: rgba(255, 255, 255, 0.015); }
        select:focus, input:focus { border-color: #3b82f6 !important; }
        option { background: #0a0a0b; color: #fff; padding: 10px; margin: 5px; border-radius: 8px; }
      `}</style>
    </div>
  );
};

const modalBackdrop = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' };
const modalContent = { width: '100%', maxWidth: '600px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '32px', padding: '3rem', boxShadow: '0 50px 100px rgba(0,0,0,0.5)' };
const modalHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' };
const closeBtn = { background: 'none', border: 'none', color: '#71717a', cursor: 'pointer' };
const thStyle = { padding: '1.5rem', fontSize: '0.75rem', fontWeight: '900', color: '#4b5563', letterSpacing: '1.5px' };
const tdStyle = { padding: '1.5rem', color: '#d1d1d6' };
const labelStyle = { display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#71717a', marginBottom: '0.5rem' };
const selectControlStyle = { background: 'rgba(255, 255, 255, 0.03) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%234b5563\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E") no-repeat right 0.75rem center', backgroundSize: '1rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '0.75rem 2.25rem 0.75rem 1rem', color: '#fff', outline: 'none', cursor: 'pointer', fontSize: '0.85rem', appearance: 'none' };
const tableBtnStyle = { width: '38px', height: '38px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)', color: '#71717a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' };
const modalInputStyle = { width: '100%', background: 'rgba(255, 255, 255, 0.05) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%234b5563\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E") no-repeat right 1rem center', backgroundSize: '1.2rem', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '14px', padding: '0.9rem 2.5rem 0.9rem 1.25rem', color: '#fff', outline: 'none', appearance: 'none' };

export default AdminUserManagement;

// VERIFY_SYNC: 0xCAFEBABE
// Final clean version. RELOAD if your IDE shows lines past 385.
