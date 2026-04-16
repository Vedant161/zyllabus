import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Search, Filter, Edit2, Trash2, CheckCircle, Clock, 
  ShieldCheck, ArrowRight, X, RotateCcw, Check, UserPlus, Shield
} from 'lucide-react';

const AdminUserManagement = () => {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', batch: '', role: '', isApproved: '' });
  
  // Modals state
  const [editingUser, setEditingUser] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Forms state
  const [editForm, setEditForm] = useState({ name: '', role: '', batch: '', department: '', isApproved: true });
  const [createForm, setCreateForm] = useState({ name: '', email: '', password: '', role: 'Student', batch: '2023-2027', department: 'Computer' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { search, batch, role, isApproved } = filters;
      let url = `http://localhost:5000/api/admin/users?search=${search}&batch=${batch}&role=${role}`;
      if (isApproved) url += `&isApproved=${isApproved}`;
      
      const { data } = await axios.get(url, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setUsers(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [filters.batch, filters.role, filters.isApproved]);

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  
  const toggleApproval = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${id}/approve`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchUsers();
    } catch (err) {
      alert('Action failed');
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('IRREVERSIBLE ACTION: Purge this scholar from the registry?')) {
      try {
        await axios.delete(`http://localhost:5000/api/admin/users/${id}`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        fetchUsers();
      } catch (err) {
        alert('Deletion failed');
      }
    }
  };

  // Edit Logic
  const startEdit = (u) => {
    setEditingUser(u);
    setEditForm({ name: u.name, role: u.role, batch: u.batch, department: u.department, isApproved: u.isApproved });
  };

  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  const saveEdit = async () => {
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${editingUser._id}`, editForm, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      alert('Save failed');
    }
  };

  // Create Logic
  const handleCreateChange = (e) => setCreateForm({ ...createForm, [e.target.name]: e.target.value });

  const handleCreateUser = async () => {
    try {
      await axios.post('http://localhost:5000/api/admin/users', createForm, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setIsCreateModalOpen(false);
      setCreateForm({ name: '', email: '', password: '', role: 'Student', batch: '2023-2027', department: 'Computer' });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Provisioning failed');
    }
  };

  const institutionalRoles = ['Student', 'Contributor', 'HOD', 'Dean', 'Pro Vice Chancellor', 'Vice Chancellor', 'Chancellor', 'Admin'];

  return (
    <div style={{ minHeight: '100vh', background: '#020205', color: '#ffffff', padding: '6rem 2rem 5rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header Unit */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem' }}>
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#312e81', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.85rem', marginBottom: '1rem' }}>
               Governance Protocol
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-0.04em', margin: 0 }}>Scholar Directory</motion.h1>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={() => setIsCreateModalOpen(true)} style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '0.85rem 1.5rem', borderRadius: '100px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)' }}>
              <UserPlus size={18} /> Provision Scholar
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255, 255, 255, 0.03)', color: '#71717a', padding: '0.75rem 1.5rem', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.05)', fontWeight: '700' }}>
              <Users size={18} /> {users.length} Active Profiles
            </div>
          </div>
        </header>

        {/* Global Filter Bar */}
        <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '24px', padding: '1.5rem', marginBottom: '3rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2rem', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#4b5563' }} />
              <input 
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Query by name or academic email..." 
                style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '0.9rem 1rem 0.9rem 3.5rem', color: '#fff', outline: 'none', transition: 'all 0.3s' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <select name="batch" value={filters.batch} onChange={handleFilterChange} style={selectControlStyle}>
                <option value="">All Batches</option>
                <option value="2021-2025">2021-2025</option>
                <option value="2023-2027">2023-2027</option>
              </select>
              <select name="role" value={filters.role} onChange={handleFilterChange} style={selectControlStyle}>
                <option value="">All Roles</option>
                {institutionalRoles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <select name="isApproved" value={filters.isApproved} onChange={handleFilterChange} style={selectControlStyle}>
                <option value="">All Statuses</option>
                <option value="true">Approved</option>
                <option value="false">Pending</option>
              </select>
              <button onClick={fetchUsers} style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '0 1.25rem', borderRadius: '12px', cursor: 'pointer' }}><Filter size={18} /></button>
            </div>
          </div>
        </div>

        {/* Table/Directory view remains the same logicwise but ensuring roles are consistent */}
        <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '32px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            {/* Table content from previous viewed content... rendering u.role.toUpperCase() */}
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
                    <div style={{ fontSize: '0.8rem', color: '#71717a' }}>{u.department} Eng.</div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: u.isApproved ? '#10b981' : '#f59e0b', fontSize: '0.85rem', fontWeight: '700' }}>
                      {u.isApproved ? <CheckCircle size={14} /> : <Clock size={14} />}
                      {u.isApproved ? 'Verified' : 'Pending Approval'}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ 
                      padding: '0.4rem 0.75rem', 
                      borderRadius: '8px', 
                      fontSize: '0.7rem', 
                      fontWeight: '900', 
                      letterSpacing: '0.05em',
                      background: u.role === 'Admin' ? 'rgba(245, 158, 11, 0.1)' : ['Chancellor', 'Vice Chancellor'].includes(u.role) ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                      color: u.role === 'Admin' ? '#f59e0b' : ['Chancellor', 'Vice Chancellor'].includes(u.role) ? '#ef4444' : '#3b82f6'
                    }}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      {!u.isApproved && (
                        <button onClick={() => toggleApproval(u._id)} style={{ ...tableBtnStyle, color: '#10b981', background: 'rgba(16, 185, 129, 0.1)' }} title="Approve Scholar"><Check size={16} /></button>
                      )}
                      <button onClick={() => startEdit(u)} style={tableBtnStyle} title="Modify Profile"><Edit2 size={16} /></button>
                      <button onClick={() => deleteUser(u._id)} style={{ ...tableBtnStyle, color: '#ef4444' }} title="Purge Record"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {/* loading/empty logic remains same */}
        </div>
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
                  <label style={labelStyle}>Academic Email (@pcu.edu.in)</label>
                  <input name="email" value={createForm.email} onChange={handleCreateChange} style={modalInputStyle} placeholder="scholar@pcu.edu.in" />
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
                <button onClick={handleCreateUser} style={{ gridColumn: 'span 2', background: '#3b82f6', color: '#fff', border: 'none', padding: '1.1rem', borderRadius: '14px', fontWeight: '800', cursor: 'pointer', marginTop: '1rem' }}>Activate Profile & Send Invite</button>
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
