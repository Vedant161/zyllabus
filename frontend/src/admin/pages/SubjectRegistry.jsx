import React, { useState, useEffect, useContext } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Pencil, Trash2, CheckCircle, XCircle, Shield, Database, Search, Library } from 'lucide-react';

const SubjectRegistry = () => {
  const { user } = useContext(AuthContext);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [institutions, setInstitutions] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    department: user.department || 'Computer',
    course: 'BTech',
    semester: 1,
    institutionId: user.institution?._id || user.institution || ''
  });
  
  const [editingId, setEditingId] = useState(null);

  const fetchSubjects = async () => {
    try {
      const { data } = await api.get('/subjects');
      setSubjects(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch subjects');
      setLoading(false);
    }
  };

  const fetchInstitutions = async () => {
    try {
      const { data } = await api.get('/admin/institutions');
      setInstitutions(data);
    } catch (err) {
      console.error('Failed to fetch institutions', err);
    }
  };

  useEffect(() => {
    fetchSubjects();
    if (['System Root', 'SuperAdmin', 'Admin'].includes(user.role)) {
      fetchInstitutions();
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      if (editingId) {
        await api.put(`/subjects/${editingId}`, formData);
        setSuccess('Subject updated successfully!');
      } else {
        await api.post('/subjects', formData);
        setSuccess('Subject added successfully!');
      }
      
      setFormData({ 
        name: '', 
        code: '', 
        department: user.department || 'Computer', 
        course: 'BTech', 
        semester: 1,
        institutionId: user.institution?._id || user.institution || ''
      });
      setEditingId(null);
      fetchSubjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (subject) => {
    setFormData({
      name: subject.name,
      code: subject.code,
      department: subject.department,
      course: subject.course,
      semester: subject.semester,
      institutionId: subject.institution?._id || subject.institution || ''
    });
    setEditingId(subject._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;
    
    try {
      await api.delete(`/subjects/${id}`);
      setSuccess('Subject deleted!');
      fetchSubjects();
    } catch (err) {
      setError('Failed to delete subject');
    }
  };

  const filteredSubjects = subjects.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && !subjects.length) return (
    <div className="nexus-loading">
      <div className="nexus-pulse-glow"><Library size={48} /></div>
      <div className="loading-text">Loading Registry...</div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="module-container">
      <div className="module-header">
        <div className="header-titles">
          <h2>Subject Registry</h2>
          <p>Management of institutional courses, departments, and academic subjects</p>
        </div>
        <div className="nexus-badge secure"><Shield size={14} /> Registry Secured</div>
      </div>

      {(error || success) && (
        <div className={`nexus-badge ${error ? 'danger' : 'secure'}`} style={{ marginBottom: '1.5rem', padding: '0.6rem 1rem' }}>
          {error ? <XCircle size={14} /> : <CheckCircle size={14} />}
          {error || success}
        </div>
      )}

      <div className="detail-grid" style={{ gridTemplateColumns: '380px 1fr' }}>
        {/* Registration Panel */}
        <div className="registration-panel">
          <div className="card">
            <div className="section-heading">
              <Plus size={18} color="var(--admin-primary)" /> {editingId ? 'Edit Subject' : 'Add New Subject'}
            </div>
            <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {['System Root', 'SuperAdmin', 'Admin'].includes(user.role) && (
                <div className="cyber-input-wrap">
                  <label>Assign to Institution</label>
                  <select 
                    name="institutionId" 
                    className="cyber-input" 
                    value={formData.institutionId} 
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Institution</option>
                    {institutions.map(inst => (
                      <option key={inst._id} value={inst._id}>{inst.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="cyber-input-wrap">
                <label>Subject Name</label>
                <input 
                  name="name" 
                  type="text" 
                  className="cyber-input" 
                  required 
                  onChange={handleChange} 
                  value={formData.name} 
                  placeholder="e.g. Distributed Systems" 
                />
              </div>

              <div className="cyber-input-wrap">
                <label>Subject Code</label>
                <input 
                  name="code" 
                  type="text" 
                  className="cyber-input" 
                  required 
                  onChange={handleChange} 
                  value={formData.code} 
                  placeholder="e.g. CS401" 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="cyber-input-wrap">
                  <label>Semester</label>
                  <select name="semester" className="cyber-input" value={formData.semester} onChange={handleChange}>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
                <div className="cyber-input-wrap">
                  <label>Course Type</label>
                  <select name="course" className="cyber-input" value={formData.course} onChange={handleChange}>
                    <option value="BTech">BTech</option>
                    <option value="Diploma">Diploma</option>
                    <option value="MTech">MTech</option>
                  </select>
                </div>
              </div>

              <div className="cyber-input-wrap">
                <label>Department</label>
                <select name="department" className="cyber-input" value={formData.department} onChange={handleChange}>
                  <option value="Computer">Computer</option>
                  <option value="IT">IT</option>
                  <option value="Mechanical">Mechanical</option>
                  <option value="Civil">Civil</option>
                  <option value="ENTC">ENTC</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="cyber-btn" style={{ flex: 1 }} disabled={loading}>
                  {editingId ? 'Update Subject' : 'Add Subject'}
                </button>
                {editingId && (
                  <button type="button" className="cyber-btn danger" onClick={() => { setEditingId(null); setFormData({ name: '', code: '', department: user.department || 'Computer', course: 'BTech', semester: 1 }); }} style={{ flex: 1 }}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* List Panel */}
        <div className="list-panel">
          <div className="card" style={{ padding: 0 }}>
            <div className="section-heading" style={{ padding: '1.5rem', marginBottom: 0, justifyContent: 'space-between', borderBottom: '1px solid var(--admin-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Library size={18} color="var(--admin-primary)" /> Indexed Subjects
              </div>
              <div className="cyber-input" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 1rem', width: '280px' }}>
                <Search size={14} color="var(--admin-text-dim)" />
                <input 
                  type="text" 
                  placeholder="Filter subjects..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ background: 'transparent', border: 'none', color: 'inherit', outline: 'none', width: '100%', padding: '0.6rem 0', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            <div className="nexus-table-wrap" style={{ border: 'none', borderRadius: 0, maxHeight: '600px', overflowY: 'auto' }}>
              <table className="nexus-table">
                <thead>
                  <tr>
                    <th>Subject Details</th>
                    <th>Institution</th>
                    <th>Course & Dept</th>
                    <th>Semester</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubjects.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '4rem', color: 'var(--admin-text-dim)' }}>
                        No subjects found in the registry.
                      </td>
                    </tr>
                  ) : (
                    filteredSubjects.map(subject => (
                      <tr key={subject._id}>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ color: 'var(--admin-primary)', fontWeight: '600' }}>{subject.name}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--admin-text-dim)', marginTop: '0.1rem' }}>Code: {subject.code}</span>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.85rem', color: 'var(--admin-text-dim)' }}>
                            {subject.institution?.name || 'Global'}
                          </span>
                        </td>
                        <td>
                          <span className="nexus-badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--admin-primary)', fontSize: '0.65rem' }}>
                            {subject.course} / {subject.department}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.85rem', fontWeight: '500' }}>Semester {subject.semester}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="cyber-btn" onClick={() => handleEdit(subject)} style={{ padding: '0.4rem', borderRadius: '6px', background: 'rgba(0,0,0,0.05)', color: 'var(--admin-text-main)' }}>
                              <Pencil size={14} />
                            </button>
                            <button className="cyber-btn danger" onClick={() => handleDelete(subject._id)} style={{ padding: '0.4rem', borderRadius: '6px' }}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SubjectRegistry;
