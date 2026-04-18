import React, { useState, useContext, useEffect } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle, Users } from 'lucide-react';
import { supabase } from '../services/supabase';
import { motion } from 'framer-motion';

const Upload = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '', description: '', department: user.department || 'Computer',
    course: 'BTech', year: '1st', semester: '1', subjectName: '',
    subjectCode: '', batch: user.batch || '2023-2027', examType: '',
    fileType: 'Notes', tags: ''
  });
  
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [isOtherSubject, setIsOtherSubject] = useState(false);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (success) {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.volume = 0.5;
      audio.play().catch(e => {});
      const timer = setTimeout(() => navigate('/'), 4000);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const { data } = await api.get('/subjects');
        setSubjects(data);
      } catch (err) {
        console.error('Failed to synchronize subject registry');
      }
    };
    fetchSubjects();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'subjectSelect') {
      setSelectedSubjectId(value);
      if (value === 'other') {
        setIsOtherSubject(true);
        setFormData(prev => ({ ...prev, subjectName: '', subjectCode: '' }));
      } else {
        setIsOtherSubject(false);
        const sub = subjects.find(s => s._id === value);
        if (sub) {
          setFormData(prev => ({
            ...prev,
            subjectName: sub.name,
            subjectCode: sub.code,
            department: sub.department,
            course: sub.course,
            semester: sub.semester.toString()
          }));
        }
      }
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    setFileToUpload(e.target.files[0]);
  };

  const uploadToSupabase = async (file) => {
    if (!supabase) throw new Error("Supabase infrastructure not detected in current environment.");
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random()}.${fileExt}`;
    const filePath = `uploads/${fileName}`;
    const { data, error } = await supabase.storage.from('acadshare-files').upload(filePath, file);
    if (error) throw new Error(error.message);
    const { data: { publicUrl } } = supabase.storage.from('acadshare-files').getPublicUrl(filePath);
    return publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (!fileToUpload) {
        setError('Verification Failure: Academic asset required for synchronization.');
        setLoading(false);
        return;
      }
      const uploadedFileUrl = await uploadToSupabase(fileToUpload);
      const payload = { ...formData, fileUrl: uploadedFileUrl };
      if (payload.fileType === 'Notes') delete payload.examType;
      await api.post('/files', payload);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Protocol Failure: Could not synchronize asset with repository.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: 'var(--bg-main)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, var(--primary-light) 0%, transparent 70%)', opacity: 0.1 }} />
        <div style={{ position: 'relative', textAlign: 'center', maxWidth: '600px', padding: '0 2rem' }}>
          <motion.div 
            initial={{ scale: 0.5, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 15 }}
            style={{ width: '140px', height: '140px', borderRadius: '48px', background: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 3rem', boxShadow: '0 20px 60px rgba(59, 130, 246, 0.4)', transform: 'rotate(-10deg)' }}
          >
             <CheckCircle size={80} color="#fff" strokeWidth={3} />
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            transition={{ delay: 0.3 }}
            style={{ fontSize: '3.5rem', fontWeight: '950', margin: '0 0 1rem 0', letterSpacing: '-2.5px', color: 'var(--text-primary)' }}
          >
            Asset <span className="gradient-text">Sync Complete</span>
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            transition={{ delay: 0.5 }}
            style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', lineHeight: '1.6', marginBottom: '3rem' }}
          >
            Your research contribution has been successfully indexed. The community will have access once the global registry completes synchronization.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.8 }}
            style={{ padding: '1.5rem', background: 'var(--bg-glass)', borderRadius: '24px', border: '1px solid var(--glass-border)', display: 'inline-flex', alignItems: 'center', gap: '1rem' }}
          >
             <div className="loading-spinner" style={{ width: '20px', height: '20px' }} />
             <span style={{ fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.9rem', letterSpacing: '1px' }}>RETURNING TO HUB...</span>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="container" style={{ padding: '3rem 0' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          
          <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '6px 16px', borderRadius: '30px', fontSize: '0.75rem', fontWeight: '900', marginBottom: '1.5rem', letterSpacing: '1px' }}
            >
               <UploadCloud size={14} /> KNOWLEDGE SYNC
            </motion.div>
            <h1 style={{ fontSize: '3.5rem', fontWeight: '950', margin: 0, letterSpacing: '-2.5px', color: 'var(--text-primary)' }}>Contribute <span className="gradient-text">Resource</span></h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', marginTop: '1.25rem', lineHeight: '1.6' }}>
              Standardize your academic assets. All contributions are processed via secure institutional storage with real-time AI indexing.
            </p>
          </header>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            
            {/* Stage 1: File Provision */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card" 
              style={{ padding: '3rem', borderRadius: '40px', background: 'var(--bg-glass-strong)', border: '1px solid var(--glass-border)', position: 'relative' }}
            >
              <div style={{ position: 'absolute', top: '-15px', left: '40px', background: 'var(--primary-color)', color: '#fff', padding: '4px 16px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: '900', letterSpacing: '1px' }}>STAGE 01: ASSET PROVISION</div>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '2px dashed var(--glass-border)', borderRadius: '28px', padding: '4rem 2rem', textAlign: 'center', transition: 'all 0.3s ease', cursor: 'pointer' }} 
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary-color)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
                onClick={() => document.getElementById('file-upload-input').click()}
              >
                <div style={{ width: '80px', height: '80px', background: 'var(--primary-light)', color: 'var(--primary-color)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
                  <UploadCloud size={32} strokeWidth={2.5} />
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: '0.5rem' }}>{fileToUpload ? fileToUpload.name : "Establish Data Stream"}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{fileToUpload ? `${(fileToUpload.size / 1024 / 1024).toFixed(2)} MB • READY FOR INDEXING` : "Select PDF, DOCX or Visual Resource (Max 50MB)"}</p>
                <input id="file-upload-input" type="file" required onChange={handleFileChange} accept=".pdf,.doc,.docx,.jpg,.png" style={{ display: 'none' }} />
              </div>
            </motion.div>

            {/* Stage 2: Metadata Specification */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card" 
              style={{ padding: '3rem', borderRadius: '40px', background: 'var(--bg-glass-strong)', border: '1px solid var(--glass-border)', position: 'relative' }}
            >
              <div style={{ position: 'absolute', top: '-15px', left: '40px', background: 'var(--primary-color)', color: '#fff', padding: '4px 16px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: '900', letterSpacing: '1px' }}>STAGE 02: METADATA CATALOGING</div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                <div className="input-group">
                  <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>ASSET IDENTITY</label>
                  <input name="title" type="text" className="input-field" required onChange={handleChange} placeholder="e.g. Advanced Quantum Mechanics Lecture Series" value={formData.title} style={{ height: '60px', borderRadius: '18px' }} />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>CLASSIFICATION</label>
                  <select name="fileType" className="input-field" value={formData.fileType} onChange={handleChange} style={{ height: '60px', borderRadius: '18px' }}>
                    <option value="Notes">Comprehensive Notes</option>
                    <option value="PYQ">Past Assessment (PYQ)</option>
                    <option value="Assignment">Verified Assignment</option>
                    <option value="Lab Manual">Practical / Lab Manual</option>
                  </select>
                </div>
              </div>

              <div className="input-group" style={{ marginBottom: '2.5rem' }}>
                <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>SYNOPSIS</label>
                <textarea name="description" className="input-field" required onChange={handleChange} rows="3" placeholder="Provide a granular overview of the resource context..." value={formData.description} style={{ borderRadius: '22px', padding: '1.5rem' }}></textarea>
              </div>

              <div style={{ marginBottom: '2.5rem' }}>
                <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>SYLLABUS SYNCHRONIZATION</label>
                <select name="subjectSelect" className="input-field" value={selectedSubjectId} onChange={handleChange} required style={{ height: '64px', borderRadius: '20px', borderLeft: '6px solid var(--primary-color)' }}>
                  <option value="">-- RESOLVE SUBJECT DOMAIN --</option>
                  <optgroup label="CONTRIBUTOR REGISTRY">
                    {subjects.filter(s => s.contributor && s.contributor._id === user._id || s.contributor === user._id).map(s => (
                      <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
                    ))}
                  </optgroup>
                  <optgroup label="GLOBAL REPOSITORY">
                    {subjects.filter(s => !(s.contributor && s.contributor._id === user._id || s.contributor === user._id)).map(s => (
                      <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
                    ))}
                    <option value="other" style={{ fontWeight: 900, color: 'var(--primary-color)' }}>[+] REGISTER EXTERNAL DOMAIN</option>
                  </optgroup>
                </select>
              </div>

              {isOtherSubject ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ padding: '2.5rem', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '32px', border: '1px solid var(--primary-color)', marginBottom: '2rem' }}>
                  <h4 style={{ margin: '0 0 1.5rem 0', fontSize: '1rem', fontWeight: 900, letterSpacing: '1px' }}>EXTERNAL DOMAIN CONFIGURATION</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                    <input name="subjectName" type="text" className="input-field" required onChange={handleChange} placeholder="Domain Title" value={formData.subjectName} style={{ height: '56px', borderRadius: '16px' }} />
                    <input name="subjectCode" type="text" className="input-field" required onChange={handleChange} placeholder="Node Code" value={formData.subjectCode} style={{ height: '56px', borderRadius: '16px' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                    <select name="department" className="input-field" value={formData.department} onChange={handleChange} style={{ height: '52px', borderRadius: '14px' }}>
                      <option value="Computer">Computer</option>
                      <option value="IT">IT</option>
                      <option value="Mechanical">Mechanical</option>
                      <option value="Civil">Civil</option>
                      <option value="ENTC">ENTC</option>
                    </select>
                    <select name="semester" className="input-field" value={formData.semester} onChange={handleChange} style={{ height: '52px', borderRadius: '14px' }}>
                      {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                    </select>
                    <select name="course" className="input-field" value={formData.course} onChange={handleChange} style={{ height: '52px', borderRadius: '14px' }}>
                      <option value="BTech">Degree (BTech)</option>
                      <option value="Diploma">Diploma</option>
                    </select>
                  </div>
                </motion.div>
              ) : selectedSubjectId && (
                <div style={{ padding: '1.5rem 2.5rem', background: 'var(--bg-main)', borderRadius: '28px', border: '1px solid var(--primary-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 900, background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '4px 12px', borderRadius: '8px', letterSpacing: '1px' }}>{formData.subjectCode}</span>
                    <h4 style={{ margin: '14px 0 6px 0', fontSize: '1.3rem', fontWeight: 950 }}>{formData.subjectName}</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 700 }}>{formData.course} • {formData.department} UNIT • SEMESTER {formData.semester}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 950, color: 'var(--primary-color)' }}>{Math.ceil(formData.semester / 2)}<span style={{ fontSize: '0.9rem', opacity: 0.6 }}>yr</span></div>
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div className="input-group">
                  <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>INSTITUTIONAL BATCH</label>
                  <select name="batch" className="input-field" value={formData.batch} onChange={handleChange} style={{ height: '60px', borderRadius: '18px' }}>
                    {['2021-2025', '2022-2026', '2023-2027', '2024-2028', '2025-2029'].map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                
                {formData.fileType !== 'Notes' ? (
                  <div className="input-group">
                    <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>ASSESSMENT FRAME</label>
                    <select name="examType" className="input-field" value={formData.examType} onChange={handleChange} required style={{ height: '60px', borderRadius: '18px' }}>
                      <option value="">RESOLVE EXAM CONTEXT</option>
                      <option value="Mid Sem">Mid Semester Examination</option>
                      <option value="End Sem">End Semester Examination</option>
                      <option value="Practical">Laboratory Assessment</option>
                      <option value="Viva">Oral Defense (Viva)</option>
                    </select>
                  </div>
                ) : (
                  <div className="input-group">
                    <label className="input-label" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>TAXONOMY TAGS</label>
                    <input name="tags" type="text" className="input-field" onChange={handleChange} placeholder="e.g. thermodynamics, entropy, unit1" value={formData.tags} style={{ height: '60px', borderRadius: '18px' }} />
                  </div>
                )}
              </div>
            </motion.div>

            {error && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-error)', borderRadius: '20px', color: 'var(--status-error)', display: 'flex', alignItems: 'center', gap: '15px', fontWeight: 800 }}>
                <X size={24} /> {error}
              </motion.div>
            )}

            <motion.button 
              type="submit" 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading} 
              className="btn btn-primary" 
              style={{ padding: '1.75rem', fontSize: '1.25rem', width: '100%', borderRadius: '28px', fontWeight: 950, letterSpacing: '1px', boxShadow: '0 20px 40px rgba(59, 130, 246, 0.25)' }}
            >
              {loading ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px' }}>
                   <div className="loading-spinner" style={{ width: '24px', height: '24px', borderWidth: '3px' }} />
                   INITIALIZING PROTOCOL...
                </div>
              ) : 'CONFIRM & SYNCHRONIZE'}
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Upload;
