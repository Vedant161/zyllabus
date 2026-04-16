import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, Plus, Pencil, Trash2, CheckCircle, XCircle } from 'lucide-react';

const Subjects = () => {
  const { user } = useContext(AuthContext);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    department: user.department || 'Computer',
    course: 'BTech',
    semester: 1
  });
  
  const [editingId, setEditingId] = useState(null);

  const fetchSubjects = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/subjects', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setSubjects(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch subjects');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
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
        await axios.put(`http://localhost:5000/api/subjects/${editingId}`, formData, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setSuccess('Subject updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/subjects', formData, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setSuccess('Subject added successfully!');
      }
      
      setFormData({ name: '', code: '', department: user.department || 'Computer', course: 'BTech', semester: 1 });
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
      semester: subject.semester
    });
    setEditingId(subject._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;
    
    try {
      await axios.delete(`http://localhost:5000/api/subjects/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setSuccess('Subject deleted!');
      fetchSubjects();
    } catch (err) {
      setError('Failed to delete subject');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="card" style={{ maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '2rem' }}>
          <BookOpen size={48} color="var(--primary-color)" style={{ marginBottom: '1rem' }} />
          <h1>{user.role === 'Admin' ? 'Global Subject Registry' : 'My Subject Registry'}</h1>
          <p className="text-secondary" style={{ margin: 0 }}>Register and manage subjects you provide resources for.</p>
        </div>

        {(error || success) && (
          <div style={{ 
            color: error ? 'var(--error)' : 'var(--success)', 
            padding: '1rem', 
            background: error ? '#ef444415' : '#10b98115', 
            borderRadius: '12px', 
            marginBottom: '1.5rem', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            border: '1px solid ' + (error ? '#ef444430' : '#10b98130')
          }}>
            {error ? <XCircle size={20} /> : <CheckCircle size={20} />}
            {error || success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid-layout" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '3rem', padding: '1.5rem', background: 'var(--bg-glass)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
          <h3 style={{ gridColumn: 'span 2', marginBottom: '1rem' }}>{editingId ? 'Edit Subject' : 'Add New Subject'}</h3>
          
          <div className="input-group" style={{ gridColumn: 'span 2' }}>
            <label className="input-label">Subject Name</label>
            <input name="name" type="text" className="input-field" required onChange={handleChange} value={formData.name} placeholder="e.g. Distributed Systems" />
          </div>

          <div className="input-group">
            <label className="input-label">Subject Code</label>
            <input name="code" type="text" className="input-field" required onChange={handleChange} value={formData.code} placeholder="e.g. CS401" />
          </div>

          <div className="input-group">
            <label className="input-label">Semester</label>
            <select name="semester" className="input-field" value={formData.semester} onChange={handleChange}>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Department</label>
            <select name="department" className="input-field" value={formData.department} onChange={handleChange}>
              <option value="Computer">Computer</option>
              <option value="IT">IT</option>
              <option value="Mechanical">Mechanical</option>
              <option value="Civil">Civil</option>
              <option value="ENTC">ENTC</option>
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Course</label>
            <select name="course" className="input-field" value={formData.course} onChange={handleChange}>
              <option value="BTech">BTech</option>
              <option value="Diploma">Diploma</option>
              <option value="MTech">MTech</option>
            </select>
          </div>

          <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '0.75rem' }} disabled={loading}>
              <Plus size={18} /> {editingId ? 'Update Subject' : 'Register Subject'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={() => { setEditingId(null); setFormData({ name: '', code: '', department: user.department || 'Computer', course: 'BTech', semester: 1 }); }} style={{ flex: 1 }}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="subjects-list">
          <h3 style={{ marginBottom: '1.5rem' }}>Registered Subjects</h3>
          {loading && !subjects.length ? (
            <p>Loading subjects...</p>
          ) : subjects.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--bg-glass)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
              <p className="text-secondary">No subjects registered yet. Add your first subject above.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {subjects.map(subject => (
                <div key={subject._id} className="subject-item" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '1.25rem', 
                  background: 'var(--bg-glass)', 
                  borderRadius: '16px', 
                  border: '1px solid var(--glass-border)',
                  transition: 'transform 0.2s ease',
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: '700', fontSize: '1.1rem' }}>{subject.name}</span>
                      <span style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem', background: 'var(--primary-color)', color: '#fff', borderRadius: '4px', letterSpacing: '0.5px' }}>{subject.code}</span>
                    </div>
                    <p className="text-sm text-secondary" style={{ margin: 0 }}>
                      {subject.course} • {subject.department} • Sem {subject.semester} 
                      {subject.contributor && subject.contributor._id === user._id && <span style={{ marginLeft: '0.5rem', color: 'var(--primary-color)', fontWeight: 'bold' }}>• (My Subject)</span>}
                      {user.role === 'Admin' && subject.contributor && <span> • Contributed by {subject.contributor.name}</span>}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {(user.role === 'Admin' || (subject.contributor && subject.contributor._id === user._id)) && (
                      <>
                        <button className="icon-btn" onClick={() => handleEdit(subject)} title="Edit">
                          <Pencil size={18} />
                        </button>
                        <button className="icon-btn" style={{ color: 'var(--error)' }} onClick={() => handleDelete(subject._id)} title="Delete">
                          <Trash2 size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Subjects;
