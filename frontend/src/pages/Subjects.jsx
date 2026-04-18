import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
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
      const { data } = await api.get('/subjects');
      setSubjects(data);
      setLoading(false);
    } catch (err) {
      setError('Protocol Failure: Subject network unreachable.');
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
        await api.put(`/subjects/${editingId}`, formData);
        setSuccess('Archive Synchronized: Subject parameters updated.');
      } else {
        await api.post('/subjects', formData);
        setSuccess('Registration Confirmed: Subject indexed to global registry.');
      }
      
      setFormData({ name: '', code: '', department: user.department || 'Computer', course: 'BTech', semester: 1 });
      setEditingId(null);
      fetchSubjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Protocol Violation: Action rejected by registry.');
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
    if (!window.confirm('PROTOCOL VERIFICATION: Terminate subject index from registry?')) return;
    
    try {
      await api.delete(`/subjects/${id}`);
      setSuccess('Registry Pruned: Subject entry removed.');
      fetchSubjects();
    } catch (err) {
      setError('Protocol Failure: Deletion request rejected.');
    }
  };

  return (
    <div className="page-content" style={{ padding: '3rem 0' }}>
      <div className="container">
        
        {/* HEADER SECTION */}
        <div style={{ marginBottom: '4rem', textAlign: 'center' }}>
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ width: '80px', height: '80px', background: 'var(--primary-color)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', boxShadow: '0 20px 40px rgba(59, 130, 246, 0.3)' }}
          >
            <BookOpen size={40} color="#fff" />
          </motion.div>
          <h1 style={{ fontSize: '3rem', fontWeight: 950, color: '#fff', letterSpacing: '-2px', marginBottom: '1rem' }}>Knowledge <span className="gradient-text">Registry</span></h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', fontWeight: 600 }}>Provision and curate the academic taxonomy for institutional resource management.</p>
        </div>

        {(error || success) && (
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            style={{ 
              color: error ? 'var(--status-error)' : 'var(--status-success)', 
              padding: '1.5rem 2rem', 
              background: error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', 
              borderRadius: '24px', 
              marginBottom: '3rem', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '1rem', 
              border: '1px solid ' + (error ? 'var(--status-error)' : 'var(--status-success)'),
              fontWeight: 800,
              fontSize: '0.9rem'
            }}
          >
            {error ? <XCircle size={20} /> : <CheckCircle size={20} />}
            {error || success}
          </motion.div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '3rem', alignItems: 'start' }}>
          
          {/* CONFIGURATION CONSOLE (LEFT) */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="card" 
            style={{ padding: '3rem', background: 'var(--bg-glass-strong)', backdropFilter: 'var(--blur-xxl)', borderRadius: '48px', border: '1px solid var(--glass-border)', boxShadow: '0 40px 100px rgba(0,0,0,0.4)', position: 'sticky', top: '2rem' }}
          >
            <h3 style={{ fontSize: '1.5rem', fontWeight: 950, marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ width: '32px', height: '32px', background: 'var(--primary-light)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-color)' }}><Plus size={18} /></div>
              {editingId ? 'Edit Configuration' : 'Register Discipline'}
            </h3>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              <div className="input-group">
                <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>SUBJECT TITLE</label>
                <input name="name" type="text" className="input-field" required onChange={handleChange} value={formData.name} placeholder="e.g. Distributed Consensus Systems" style={{ height: '60px', borderRadius: '18px', background: 'var(--bg-main)' }} />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>INSTITUTIONAL CODE</label>
                <input name="code" type="text" className="input-field" required onChange={handleChange} value={formData.code} placeholder="e.g. CS-901" style={{ height: '60px', borderRadius: '18px', background: 'var(--bg-main)' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="input-group">
                  <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>SEMESTER UNIT</label>
                  <select name="semester" className="input-field" value={formData.semester} onChange={handleChange} style={{ height: '60px', borderRadius: '18px', background: 'var(--bg-main)' }}>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Unit {s}</option>)}
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>ACADEMIC COURSE</label>
                  <select name="course" className="input-field" value={formData.course} onChange={handleChange} style={{ height: '60px', borderRadius: '18px', background: 'var(--bg-main)' }}>
                    <option value="BTech">B.Tech Honors</option>
                    <option value="Diploma">Polytechnic / Diploma</option>
                    <option value="MTech">Masters / M.Tech</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>DEPARTMENTAL ASSIGNMENT</label>
                <select name="department" className="input-field" value={formData.department} onChange={handleChange} style={{ height: '60px', borderRadius: '18px', background: 'var(--bg-main)' }}>
                  <option value="Computer">Computer Intelligence</option>
                  <option value="IT">Information Architecture</option>
                  <option value="Mechanical">Mechanical Discipline</option>
                  <option value="Civil">Infrastructure Discipline</option>
                  <option value="ENTC">Telecommunications</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1.25rem', marginTop: '1.5rem' }}>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 2, height: '64px', borderRadius: '20px', fontWeight: 950, fontSize: '1rem', letterSpacing: '1px', boxShadow: '0 20px 40px rgba(59, 130, 246, 0.2)' }} 
                  disabled={loading}
                >
                  {editingId ? 'COMMIT UPDATES' : 'INDEX SUBJECT'}
                </motion.button>
                {editingId && (
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => { setEditingId(null); setFormData({ name: '', code: '', department: user.department || 'Computer', course: 'BTech', semester: 1 }); }} 
                    style={{ flex: 1, height: '64px', borderRadius: '20px', fontWeight: 800 }}
                  >
                    RESET
                  </motion.button>
                )}
              </div>
            </form>
          </motion.div>

          {/* REGISTRY VIEW (RIGHT) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <h3 style={{ fontSize: '1.25rem', fontWeight: 950, letterSpacing: '-0.5px' }}>GLOBAL CATALOGUE</h3>
               <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-muted)' }}>{subjects.length} DISCIPLINES DETECTED</div>
            </div>

            {loading && !subjects.length ? (
              <div style={{ textAlign: 'center', padding: '5rem' }}><div className="loading-spinner" /></div>
            ) : subjects.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '6rem 3rem', background: 'rgba(255,255,255,0.01)', borderRadius: '48px', border: '2px dashed var(--glass-border)' }}>
                <div style={{ padding: '1.5rem', color: 'var(--text-muted)', marginBottom: '1rem' }}><BookOpen size={48} opacity={0.2} style={{ margin: '0 auto' }} /></div>
                <h4 style={{ color: 'var(--text-muted)', margin: 0, fontWeight: 900, letterSpacing: '1px' }}>REGISTRY IS VACANT</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', opacity: 0.6, marginTop: '0.5rem' }}>No academic disciplines have been provisioned yet.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                {subjects.map((subject, idx) => (
                  <motion.div 
                    key={subject._id} 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="subject-item-hover"
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      padding: '2rem 2.5rem', 
                      background: 'var(--bg-glass-strong)', 
                      borderRadius: '32px', 
                      border: '1px solid var(--glass-border)',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                        <span style={{ fontSize: '0.65rem', padding: '4px 12px', background: 'var(--primary-color)', color: '#fff', borderRadius: '8px', fontWeight: 900, letterSpacing: '1px' }}>{subject.code}</span>
                        <h4 style={{ fontWeight: 950, fontSize: '1.3rem', margin: 0, color: '#fff' }}>{subject.name}</h4>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={14} color="var(--primary-color)" /> Unit {subject.semester}</span>
                        <span style={{ opacity: 0.3 }}>|</span>
                        <span>{subject.department} Department</span>
                        {subject.contributor && subject.contributor._id === user._id && (
                          <span style={{ color: 'var(--primary-color)', fontWeight: 950, background: 'var(--primary-light)', padding: '2px 8px', borderRadius: '6px', fontSize: '0.75rem' }}>AUTHOR</span>
                        )}
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {(user.role === 'Admin' || (subject.contributor && subject.contributor._id === user._id)) && (
                        <>
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleEdit(subject)} style={{ width: '44px', height: '44px', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '14px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Pencil size={18} />
                          </motion.button>
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleDelete(subject._id)} style={{ width: '44px', height: '44px', background: 'rgba(239, 68, 68, 0.05)', border: 'none', borderRadius: '14px', color: 'var(--status-error)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Trash2 size={18} />
                          </motion.button>
                        </>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .subject-item-hover:hover {
          transform: translateX(10px) translateY(-4px);
          border-color: var(--primary-color) !important;
          box-shadow: 0 20px 40px rgba(0,0,0,0.3) !important;
          background: rgba(255,255,255,0.03) !important;
        }
        .loading-spinner { width: 40px; height: 40px; border: 3px solid var(--primary-light); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Subjects;
