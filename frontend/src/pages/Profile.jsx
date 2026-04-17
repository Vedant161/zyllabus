import React, { useContext, useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, Mail, BookOpen, GraduationCap, ShieldAlert, FileText, 
  ArrowLeft, Download, Eye, Edit3, X, Save, Award, Star, 
  Share2, Flame, TrendingUp, Calendar, Image, User, Upload, Trash2
} from 'lucide-react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: authUser, updateProfile } = useContext(AuthContext);
  const fileInputRef = useRef(null);
  
  const isSelf = !id || id === authUser?._id;
  const targetId = isSelf ? authUser?._id : id;

  const [profileData, setProfileData] = useState(isSelf ? authUser : null);
  const [loading, setLoading] = useState(!isSelf);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ uploads: 0, views: 0, reputation: 0 });
  const [files, setFiles] = useState([]);

  // Edit Profile States
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: authUser?.name || '',
    batch: authUser?.batch || '',
    department: authUser?.department || '',
    password: ''
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const fetchProfileAndFiles = async () => {
      if (!targetId) return;
      try {
        setLoading(true);
        if (!isSelf) {
          const userRes = await api.get(`/auth/user/${targetId}`);
          setProfileData(userRes.data);
        } else {
          setProfileData(authUser);
          setEditFormData(prev => ({ ...prev, name: authUser?.name || '', batch: authUser?.batch || '', department: authUser?.department || '' }));
        }

        const fileRes = await api.get(`/files?uploaderId=${targetId}`);
        
        const uploadedFiles = fileRes.data.files || [];
        setFiles(uploadedFiles);
        const totalViews = uploadedFiles.reduce((acc, f) => acc + (f.views || 0), 0);
        const reputation = uploadedFiles.reduce((acc, f) => acc + (f.upvotes || 0) * 10 - (f.downvotes || 0) * 5, 0);
        setStats({ uploads: fileRes.data.total || uploadedFiles.length, views: totalViews, reputation });

      } catch (err) {
        console.error(err); setError("Failed to load profile.");
      } finally { setLoading(false); }
    };
    fetchProfileAndFiles();
  }, [targetId, isSelf, authUser]);

  const handleEditChange = (e) => setEditFormData({ ...editFormData, [e.target.name]: e.target.value });

  const handleEditSubmit = async (e) => {
    e.preventDefault(); setIsUpdating(true); setError('');
    try {
      const updated = await updateProfile(editFormData);
      setProfileData(updated); setShowEditModal(false);
    } catch (err) { setError('Failed to update profile'); } 
    finally { setIsUpdating(false); }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !supabase) return;

    setIsUploading(true);
    try {
      // 1. Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${authUser._id}-${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // 3. Update backend
      const { data } = await api.put('/auth/profile/avatar', { avatarUrl: publicUrl });

      const updated = { ...authUser, avatar: data.avatar };
      setProfileData(updated);
      if (updateProfile) updateProfile(updated);
    } catch (err) {
      console.error(err);
      alert("Supabase upload failed. Ensure 'avatars' bucket exists and is public.");
    } finally { setIsUploading(false); }
  };

  const handleRemoveAvatar = async () => {
     if (!window.confirm("Remove avatar?")) return;
     try {
       await api.delete('/auth/profile/avatar');
       const updated = { ...authUser, avatar: '' };
       setProfileData(updated);
       if (updateProfile) updateProfile(updated);
     } catch (err) { alert("Removal failed."); }
  };

  if (loading || !profileData) {
    return (<div style={{ textAlign: 'center', padding: '5rem' }}><div className="loading-spinner" /></div>);
  }

  return (
    <div className="container" style={{ 
      paddingTop: window.innerWidth < 768 ? '1rem' : '2rem', 
      paddingBottom: '4rem', 
      maxWidth: '1200px' 
    }}>
      {!isSelf && (<button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '1.5rem', display: 'inline-flex', gap: '0.5rem' }}><ArrowLeft size={16} /> Back</button>)}

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: window.innerWidth < 992 ? '1fr' : 'minmax(0, 1fr) minmax(0, 2fr)', 
        gap: '2rem' 
      }}>
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="card" style={{ textAlign: 'center', padding: window.innerWidth < 768 ? '2rem 1.5rem' : '3rem 2rem', position: 'relative' }}>
            {isSelf && (
              <button onClick={() => setShowEditModal(true)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'var(--primary-light)', color: 'var(--primary-color)', border: 'none', padding: '0.5rem', borderRadius: '50%', cursor: 'pointer' }}><Edit3 size={18} /></button>
            )}
            <div style={{ width: window.innerWidth < 768 ? '100px' : '140px', height: window.innerWidth < 768 ? '100px' : '140px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), #8b5cf6)', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: window.innerWidth < 768 ? '2.5rem' : '4rem', color: '#fff', fontWeight: 'bold', overflow: 'hidden', border: '5px solid var(--border-color)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
               {profileData.avatar ? (
                 <img src={profileData.avatar} alt={profileData.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
               ) : profileData.name.charAt(0).toUpperCase()}
            </div>
            <h1 style={{ fontSize: window.innerWidth < 768 ? '1.5rem' : '1.75rem', marginBottom: '0.25rem' }}>{profileData.name}</h1>
            <p className="tag-chip" style={{ background: 'var(--primary-light)', color: 'var(--primary-color)', fontWeight: '600', width: 'fit-content', margin: '0 auto' }}>{profileData.role}</p>
            
            <div style={{ marginTop: '2rem', display: 'grid', gap: '1.25rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}><Mail size={16} /> <span style={{ wordBreak: 'break-all' }}>{profileData.email}</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}><GraduationCap size={16} /> <span>{profileData.department}</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}><Calendar size={16} /> <span>{profileData.batch}</span></div>
            </div>
          </div>

          <div className="card" style={{ background: 'linear-gradient(145deg, #1e293b, #0f172a)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}><Flame size={24} color="#ef4444" /><h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>STUDY STREAK</h3></div>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}><span style={{ fontSize: '3rem', fontWeight: '950', color: '#ef4444' }}>{profileData.streak || 0}</span></div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}><div style={{ width: `${Math.min(((profileData.streak || 0) / 30) * 100, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #ef4444, #f97316)' }} /></div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="card" style={{ flex: 1, padding: window.innerWidth < 768 ? '1.5rem' : '2rem' }}>
            <div style={{ 
              display: 'flex', 
              flexDirection: window.innerWidth < 480 ? 'column' : 'row',
              justifyContent: 'space-between', 
              alignItems: window.innerWidth < 480 ? 'flex-start' : 'center', 
              marginBottom: '2rem',
              gap: '1rem'
            }}>
               <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', margin: 0 }}><FileText size={24} /> Contributions</h2>
               <div style={{ display: 'flex', gap: '1.5rem' }}>
                  <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 900, fontSize: '1.25rem' }}>{stats.uploads}</div><div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>FILES</div></div>
                  <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 900, fontSize: '1.25rem', color: '#f59e0b' }}>{stats.reputation}</div><div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>REP</div></div>
               </div>
            </div>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {files.length === 0 ? (<div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>No contributions yet.</div>) : (
                files.map(file => (
                  <Link to={`/files/${file._id}`} key={file._id} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="file-item-hover" style={{ 
                      padding: '1.25rem', 
                      background: 'var(--bg-main)', 
                      borderRadius: '16px', 
                      border: '1px solid var(--border-color)', 
                      display: 'flex', 
                      flexDirection: window.innerWidth < 480 ? 'column' : 'row',
                      justifyContent: 'space-between', 
                      alignItems: window.innerWidth < 480 ? 'flex-start' : 'center',
                      gap: '0.5rem'
                    }}>
                      <div style={{ flex: 1 }}><h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '700' }}>{file.title}</h3><p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{file.description}</p></div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}><Eye size={12}/> {file.views} views</span></div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showEditModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} style={{ background: '#0f172a', border: '1px solid var(--border-color)', borderRadius: '24px', padding: '2.5rem', width: '100%', maxWidth: '500px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}><h2 style={{ margin: 0 }}>Edit Identity</h2><X onClick={() => setShowEditModal(false)} style={{ cursor: 'pointer' }} /></div>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', marginBottom: '2.5rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                 <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {isUploading ? <div className="spinner-small" /> : (profileData.avatar ? <img src={profileData.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <User color="#fff" size={40} />)}
                 </div>
                 <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
                    <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} accept="image/*" style={{ display: 'none' }} />
                    <button onClick={() => fileInputRef.current.click()} className="btn btn-secondary" style={{ flex: 1, height: '44px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                       <Upload size={16} /> {isUploading ? 'Scaling...' : 'Choose Image'}
                    </button>
                    {profileData.avatar && (
                      <button onClick={handleRemoveAvatar} style={{ width: '44px', height: '44px', borderRadius: '12px', border: '1px solid #ef4444', color: '#ef4444', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={18} /></button>
                    )}
                 </div>
              </div>

              <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                 <input className="input-field" name="name" value={editFormData.name} onChange={handleEditChange} placeholder="Display Name" required />
                 <button disabled={isUpdating} type="submit" className="btn btn-primary" style={{ height: '56px', borderRadius: '14px', fontWeight: 900 }}>{isUpdating ? 'SYNCHRONIZING...' : 'UPDATE IDENTITY'}</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      <style>{`.loading-spinner { width: 40px; height: 40px; border: 3px solid var(--primary-light); border-top-color: var(--primary-color); borderRadius: 50%; animation: spin 1s linear infinite; margin: 5rem auto; } .spinner-small { width: 24px; height: 24px; border: 2px solid rgba(255,255,255,0.1); border-top-color: #fff; borderRadius: 50%; animation: spin 0.8s linear infinite; } .input-field { background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); padding: 1rem; border-radius: 12px; color: #fff; width: 100%; transition: 0.3s; } @keyframes spin { to { transform: rotate(360deg); } } .loading-spinner { width: 40px; height: 40px; border: 3px solid var(--primary-light); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 1s linear infinite; margin: 5rem auto; }`}</style>
    </div>
  );
};

export default Profile;
