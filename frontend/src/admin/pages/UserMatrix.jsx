import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion } from 'framer-motion';
import { Search, Filter, CheckCircle, AlertTriangle, User, MoreVertical, Trash2, Shield, UserCheck, Users } from 'lucide-react';

const UserMatrix = () => {
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const fetchData = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsersList(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch users', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/${userId}`, { role: newRole });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleApproval = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/approve`);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const filteredUsers = usersList.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (loading) return (
    <div className="nexus-loading">
      <div className="nexus-pulse-glow"><Users size={48} /></div>
      <div className="loading-text">Loading User Data...</div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="module-container">
      <div className="module-header">
        <div className="header-titles">
          <h2>User Management</h2>
          <p>Manage platform access, administrative roles, and institutional permissions</p>
        </div>
        <div className="header-actions">
           <div className="nexus-badge secure"><Shield size={14} /> RBAC Protected</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="cyber-input" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 1.25rem' }}>
            <Search size={18} color="var(--admin-text-dim)" />
            <input 
              type="text" 
              placeholder="Search by name, email or domain..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'inherit', outline: 'none', width: '100%', padding: '0.75rem 0', fontSize: '0.9rem' }}
            />
          </div>
          
          <div className="cyber-input" style={{ width: '240px', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 1.25rem' }}>
            <Filter size={18} color="var(--admin-text-dim)" />
            <select 
              value={roleFilter} 
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'inherit', outline: 'none', width: '100%', padding: '0.75rem 0', fontSize: '0.9rem', cursor: 'pointer' }}
            >
              <option value="All">All Roles</option>
              <option value="Student">Student</option>
              <option value="Contributor">Contributor</option>
              <option value="Admin">Admin</option>
              <option value="SuperAdmin">SuperAdmin</option>
              <option value="Dean">Dean</option>
              <option value="HOD">HOD</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="nexus-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
          <table className="nexus-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Role Assignment</th>
                <th>Institution</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '5rem', color: 'var(--admin-text-dim)' }}>
                    No users found matching your search criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div className="user-id-cell">
                        <div className="user-avatar-mini" style={{ background: 'var(--admin-primary-glow)', color: 'var(--admin-primary)' }}>
                          {u.name.substring(0,1).toUpperCase()}
                        </div>
                        <div className="user-meta-stack">
                          <span className="name" style={{ fontWeight: '600' }}>{u.name}</span>
                          <span className="email" style={{ fontSize: '0.75rem', color: 'var(--admin-text-dim)' }}>{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <select 
                        className="cyber-input" 
                        style={{ padding: '0.4rem 0.6rem', fontSize: '0.85rem', width: '160px', height: 'auto' }}
                        value={u.role} 
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      >
                        {['Student', 'Contributor', 'Admin', 'SuperAdmin', 'Dean', 'HOD'].map(r => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span className="nexus-badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--admin-primary)', fontSize: '0.7rem' }}>
                        {u.institution?.name || 'Global Platform'}
                      </span>
                    </td>
                    <td>
                      <button 
                        onClick={() => handleApproval(u._id)} 
                        className="nexus-badge"
                        style={{ 
                          cursor: 'pointer',
                          padding: '0.4rem 0.75rem', 
                          border: 'none',
                          background: u.isApproved ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          color: u.isApproved ? '#10b981' : '#ef4444',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem'
                        }}
                      >
                        {u.isApproved ? <><CheckCircle size={14}/> Active</> : <><AlertTriangle size={14}/> Pending</>}
                      </button>
                    </td>
                    <td>
                      <button onClick={() => handleDeleteUser(u._id)} className="cyber-btn danger" style={{ padding: '0.5rem', borderRadius: '8px' }}>
                         <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default UserMatrix;
