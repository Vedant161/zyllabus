import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle, Users } from 'lucide-react';
import { API_BASE_URL } from '../config';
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
      // Play success sound
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.volume = 0.5;
      audio.play().catch(e => console.log('Audio play blocked by browser. User interaction required.'));
      
      // Auto-navigate after delay
      const timer = setTimeout(() => navigate('/'), 3500);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/subjects`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setSubjects(data);
      } catch (err) {
        console.error('Failed to fetch subjects');
      }
    };
    fetchSubjects();
  }, [user.token]);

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
    if (!supabase) {
      throw new Error("Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env");
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random()}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    // Assuming we have a public bucket called "acadshare-files"
    const { data, error } = await supabase.storage
      .from('acadshare-files')
      .upload(filePath, file);

    if (error) {
      throw new Error(error.message);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('acadshare-files')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (!fileToUpload) {
        setError('Please select a file to upload directly using Supabase Storage.');
        setLoading(false);
        return;
      }

      let uploadedFileUrl = '';
      try {
        uploadedFileUrl = await uploadToSupabase(fileToUpload);
      } catch (uploadObjErr) {
        setError("Supabase upload failed: " + uploadObjErr.message + ". Please ensure Supabase is configured properly.");
        setLoading(false);
        return;
      }
      
      const payload = { ...formData, fileUrl: uploadedFileUrl };
      
      // If fileType is Notes, we ignore examType.
      if (payload.fileType === 'Notes') {
        delete payload.examType;
      }

      await axios.post(`${API_BASE_URL}/files`, payload, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload API failed.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ 
        position: 'fixed', inset: 0, 
        background: 'var(--bg-main)', 
        zIndex: 9999, 
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center' 
      }}>
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 10, stiffness: 100 }}
          style={{ 
            width: '120px', height: '120px', 
            borderRadius: '50%', 
            background: 'var(--status-success)', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            boxShadow: '0 0 30px rgba(16, 185, 129, 0.4)',
            marginBottom: '2rem',
            position: 'relative'
          }}
        >
          <motion.div
             initial={{ pathLength: 0, opacity: 0 }}
             animate={{ pathLength: 1, opacity: 1 }}
             transition={{ duration: 0.8, ease: "easeInOut", delay: 0.2 }}
          >
             <CheckCircle size={70} color="#fff" strokeWidth={3} />
          </motion.div>
          
          <motion.div 
            animate={{ scale: [1, 1.3], opacity: [0.5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
            style={{ 
              position: 'absolute', inset: -1, border: '4px solid var(--status-success)', borderRadius: '50%' 
            }}
          />
        </motion.div>

        <motion.h1 
          initial={{ y: 20, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ delay: 0.4 }}
          style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '1rem' }}
        >
          UPLOAD SUCCESSFUL!
        </motion.h1>
        
        <motion.p 
          initial={{ y: 20, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ delay: 0.6 }}
          style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '400px' }}
        >
          Thank you for contributing! Your document is now being processed for the community.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 1 }}
          style={{ marginTop: '3rem', color: 'var(--primary-color)', fontSize: '0.9rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <div className="loading-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
          Returning to Dashboard...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '2rem' }}>
          <UploadCloud size={48} color="var(--primary-color)" style={{ marginBottom: '1rem' }} />
          <h1>Contribute Resource</h1>
          <p className="text-secondary" style={{ margin: 0 }}>Upload your files natively using Supabase Storage.</p>
        </div>

        {error && <div style={{ color: 'var(--error)', padding: '0.75rem', background: '#ef444420', borderRadius: '4px', marginBottom: '1rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} className="compact-form" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Main File Selection & Info */}
          <div className="card" style={{ padding: '1.25rem', gap: '1rem', border: '1px dashed var(--glass-border-focus)' }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Document File</label>
              <input name="file" type="file" className="input-field" required onChange={handleFileChange} accept=".pdf,.doc,.docx,.jpg,.png" />
            </div>
          </div>

          <div className="grid-layout" style={{ gridTemplateColumns: '1.5fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label">Title</label>
              <input name="title" type="text" className="input-field" required onChange={handleChange} placeholder="e.g., Unit 1 Notes" value={formData.title} />
            </div>
            <div className="input-group">
              <label className="input-label">File Type</label>
              <select name="fileType" className="input-field" value={formData.fileType} onChange={handleChange}>
                <option value="Notes">Notes</option>
                <option value="PYQ">PYQ</option>
                <option value="Assignment">Assignment</option>
                <option value="Lab Manual">Lab Manual</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Description</label>
            <textarea name="description" className="input-field" required onChange={handleChange} rows="2" placeholder="Brief overview..." value={formData.description}></textarea>
          </div>

          {/* Subject Registry Selection */}
          <div className="input-group">
            <label className="input-label">Select Subject</label>
            <select name="subjectSelect" className="input-field" value={selectedSubjectId} onChange={handleChange} required style={{ borderLeft: '4px solid var(--primary-color)' }}>
              <option value="">-- Choose a Subject --</option>
              <optgroup label="My Registered Subjects">
                {subjects.filter(s => s.contributor && s.contributor._id === user._id || s.contributor === user._id).map(s => (
                  <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
                ))}
              </optgroup>
              <optgroup label="Other Subjects">
                {subjects.filter(s => !(s.contributor && s.contributor._id === user._id || s.contributor === user._id)).map(s => (
                  <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
                ))}
                <option value="other">Register Other Subject...</option>
              </optgroup>
            </select>
          </div>

          {/* Conditional Fields for 'Other' or Summary */}
          {isOtherSubject ? (
            <div className="card" style={{ padding: '1.25rem', background: 'var(--primary-light)', border: '1px solid var(--primary-color)', gap: '1rem' }}>
              <h4 style={{ margin: 0, fontSize: '0.9rem' }}>Manual Subject Details</h4>
              <div className="grid-layout" style={{ gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
                <input name="subjectName" type="text" className="input-field" required onChange={handleChange} placeholder="Subject Name" value={formData.subjectName} />
                <input name="subjectCode" type="text" className="input-field" required onChange={handleChange} placeholder="Code" value={formData.subjectCode} />
              </div>
              <div className="grid-layout" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <select name="department" className="input-field" value={formData.department} onChange={handleChange}>
                  <option value="Computer">Computer</option>
                  <option value="IT">IT</option>
                  <option value="Mechanical">Mechanical</option>
                  <option value="Civil">Civil</option>
                  <option value="ENTC">ENTC</option>
                </select>
                <select name="semester" className="input-field" value={formData.semester} onChange={handleChange}>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                </select>
                <select name="course" className="input-field" value={formData.course} onChange={handleChange}>
                  <option value="BTech">BTech</option>
                  <option value="Diploma">Diploma</option>
                </select>
              </div>
            </div>
          ) : selectedSubjectId && (
            <div style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: '12px', border: '1px solid var(--glass-border-focus)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="tag-chip" style={{ marginBottom: '0.5rem' }}>{formData.subjectCode}</span>
                <p style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)', fontWeight: '600' }}>{formData.subjectName}</p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{formData.course} • {formData.department} • Semester {formData.semester}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', background: 'var(--primary-light)', color: 'var(--primary-color)', borderRadius: '8px', fontWeight: 'bold' }}>
                  {Math.ceil(formData.semester / 2)}{Math.ceil(formData.semester/2) === 1 ? 'st' : Math.ceil(formData.semester/2) === 2 ? 'nd' : Math.ceil(formData.semester/2) === 3 ? 'rd' : 'th'} Year
                </span>
              </div>
            </div>
          )}

          {/* Secondary Details: Batch & Exam */}
          <div className="grid-layout" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label">Batch</label>
              <select name="batch" className="input-field" value={formData.batch} onChange={handleChange}>
                {['2021-2025', '2022-2026', '2023-2027', '2024-2028', '2025-2029'].map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            
            {formData.fileType !== 'Notes' ? (
              <div className="input-group">
                <label className="input-label">Exam Type</label>
                <select name="examType" className="input-field" value={formData.examType} onChange={handleChange} required>
                  <option value="">Select Exam</option>
                  <option value="Mid Sem">Mid Sem</option>
                  <option value="End Sem">End Sem</option>
                  <option value="Practical">Practical</option>
                  <option value="Viva">Viva</option>
                </select>
              </div>
            ) : (
              <div className="input-group">
                <label className="input-label">Tags (comma separated)</label>
                <input name="tags" type="text" className="input-field" onChange={handleChange} placeholder="e.g. unit1, revision" value={formData.tags} />
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '0.5rem', padding: '1rem', fontSize: '1rem', width: '100%', borderRadius: '14px' }}>
            {loading ? 'Processing Upload...' : 'Confirm & Upload'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Upload;
