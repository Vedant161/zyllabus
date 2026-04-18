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
          setEditFormData({ name: authUser?.name || '', batch: authUser?.batch || '', department: authUser?.department || '' });
        }
        const fileRes = await api.get(`/files?uploaderId=${targetId}`);
        const uploadedFiles = fileRes.data.files || [];
        setFiles(uploadedFiles);
        const totalViews = uploadedFiles.reduce((acc, f) => acc + (f.views || 0), 0);
        const reputation = uploadedFiles.reduce((acc, f) => acc + (f.upvotes || 0) * 10 - (f.downvotes || 0) * 5, 0);
        setStats({ uploads: fileRes.data.total || uploadedFiles.length, views: totalViews, reputation });
      } catch (err) {
        setError("Synchronization Error: Profile data cache missing.");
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
    } catch (err) { setError('Protocol Violation: Failed to synchronize identity update.'); } 
    finally { setIsUpdating(false); }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !supabase) return;
    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${authUser._id}-${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
      const { data } = await api.put('/auth/profile/avatar', { avatarUrl: publicUrl });
      const updated = { ...authUser, avatar: data.avatar };
      setProfileData(updated);
      if (updateProfile) updateProfile(updated);
    } catch (err) {
      console.error(err);
      alert("Verification Error: Institutional storage rejected the asset.");
    } finally { setIsUploading(false); }
  };

  const handleRemoveAvatar = async () => {
     if (!window.confirm("Verify: Terminate visual identity?")) return;
     try {
       await api.delete('/auth/profile/avatar');
       const updated = { ...authUser, avatar: '' };
       setProfileData(updated);
       if (updateProfile) updateProfile(updated);
     } catch (err) { alert("Protocol Failure."); }
  };

  if (loading || !profileData) {
    return (
      <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="loading-spinner" style={{ width: '50px', height: '50px', marginBottom: '1.5rem' }} />
          <p style={{ fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '2px' }}>CALIBRATING SCHOLAR DATA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      {/* IMMERSIVE SCHOLAR HEADER */}
      <div style={{ position: 'relative', height: '400px', width: '100%', marginBottom: '-100px', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, var(--primary-color) 0%, #1e1b4b 100%)', zIndex: 0 }} />
        <motion.div 
          animate={{ x: [0, 50, 0], y: [0, -30, 0] }}
          transition={{ duration: 15, repeat: Infinity }}
          style={{ position: 'absolute', top: '-10%', right: '10%', width: '40%', height: '80%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%)', filter: 'blur(80px)' }} 
        />
        <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(#ffffff 0.5px, transparent 0.5px)', backgroundSize: '30px 30px' }} />
        
        <div className="container" style={{ position: 'relative', zIndex: 10, height: '100%', display: 'flex', alignItems: 'flex-end', paddingBottom: '140px' }}>
          {!isSelf && (
            <button onClick={() => navigate(-1)} style={{ position: 'absolute', top: '2rem', left: '0', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 800, transition: 'all 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}>
              <ArrowLeft size={18} /> BACK TO HUB
            </button>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{ position: 'relative' }}
            >
              <div style={{ width: '180px', height: '180px', borderRadius: '56px', background: 'var(--bg-glass-strong)', border: '6px solid #0f172a', overflow: 'hidden', boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>
                {profileData.avatar ? (
                  <img src={profileData.avatar} alt={profileData.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4.5rem', fontWeight: 950, color: 'var(--primary-color)', background: 'var(--primary-light)' }}>
                    {profileData.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              {isSelf && (
                <motion.button 
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowEditModal(true)}
                  style={{ position: 'absolute', bottom: '0', right: '-10px', width: '48px', height: '48px', background: 'var(--primary-color)', border: '4px solid #0f172a', borderRadius: '18px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 10px 20px rgba(59, 130, 246, 0.4)' }}
                >
                  <Edit3 size={20} />
                </motion.button>
              )}
            </motion.div>
            <div style={{ color: '#fff' }}>
              <div style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '6px 16px', borderRadius: '100px', display: 'inline-block', fontSize: '0.75rem', fontWeight: 900, letterSpacing: '2px', marginBottom: '1rem', border: '1px solid rgba(255,255,255,0.1)' }}>{profileData.role.toUpperCase()} PROFILE</div>
              <h1 style={{ fontSize: '3.5rem', fontWeight: 950, margin: 0, letterSpacing: '-3px', lineHeight: 1 }}>{profileData.name}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '1rem', opacity: 0.8, fontWeight: 700, fontSize: '1rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><GraduationCap size={18} /> {profileData.department}</span>
                <span>•</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Calendar size={18} /> BATCH {profileData.batch}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2.5rem' }}>
          
          {/* LEFT: PASSPORT DETAILS & PULSE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            
            {/* ACADEMIC PULSE */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card" 
              style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '2.5rem', borderRadius: '40px', position: 'relative', overflow: 'hidden' }}
            >
              <div style={{ position: 'absolute', top: 0, right: 0, width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(239, 68, 68, 0.1) 0%, transparent 70%)', filter: 'blur(40px)' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                <Flame size={28} color="#ef4444" />
                <h3 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 900, letterSpacing: '1.5px', color: 'var(--text-muted)' }}>ACADEMIC PULSE</h3>
              </div>
              <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <div style={{ fontSize: '5rem', fontWeight: 950, color: '#ef4444', lineHeight: 1, letterSpacing: '-4px' }}>{profileData.streak || 0}</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '2px', marginTop: '0.5rem' }}>DAY CONTINUITY</div>
              </div>
              <div style={{ height: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', padding: '3px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(((profileData.streak || 0) / 30) * 100, 100)}%` }} transition={{ duration: 1, delay: 0.5 }} style={{ height: '100%', background: 'linear-gradient(90deg, #ef4444, #f9712a)', borderRadius: '10px', boxShadow: '0 0 15px rgba(239, 68, 68, 0.4)' }} />
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem', fontWeight: 600 }}>{30 - (profileData.streak || 0) % 30} days until the next milestone badge.</p>
            </motion.div>

            {/* IDENTITY METRICS */}
            <div className="card" style={{ padding: '2.5rem', borderRadius: '40px', background: 'var(--bg-glass-strong)', border: '1px solid var(--glass-border)' }}>
               <h3 style={{ fontSize: '0.85rem', fontWeight: 900, letterSpacing: '1.5px', color: 'var(--text-muted)', marginBottom: '2rem' }}>SCHOLAR METRICS</h3>
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', textAlign: 'center' }}>
                  <div style={{ padding: '1.5rem 1rem', background: 'var(--bg-main)', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
                     <div style={{ fontSize: '1.75rem', fontWeight: 950, color: 'var(--primary-color)' }}>{stats.uploads}</div>
                     <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '1px', marginTop: '4px' }}>ASSETS</div>
                  </div>
                  <div style={{ padding: '1.5rem 1rem', background: 'var(--bg-main)', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
                     <div style={{ fontSize: '1.75rem', fontWeight: 950, color: '#f59e0b' }}>{stats.reputation}</div>
                     <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '1px', marginTop: '4px' }}>CREDITS</div>
                  </div>
                  <div style={{ padding: '1.5rem 1rem', background: 'var(--bg-main)', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
                     <div style={{ fontSize: '1.75rem', fontWeight: 950, color: '#10b981' }}>{stats.views}</div>
                     <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '1px', marginTop: '4px' }}>REACH</div>
                  </div>
               </div>
               <div style={{ marginTop: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                    <Mail size={18} color="var(--primary-color)" />
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '0.5px' }}>INSTITUTIONAL EMAIL</div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>{profileData.email}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                    <Award size={18} color="var(--primary-color)" />
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '0.5px' }}>RANKING TIER</div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>{stats.reputation > 500 ? 'Academic Strategist' : stats.reputation > 200 ? 'Core Contributor' : 'Verified Scholar'}</div>
                    </div>
                  </div>
               </div>
            </div>
          </div>

          {/* RIGHT: CONTRIBUTION ARCHIVE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
             <div className="card" style={{ flex: 1, padding: '3.5rem', borderRadius: '48px', background: 'var(--bg-glass-strong)', border: '1px solid var(--glass-border)', boxShadow: '0 30px 80px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <div style={{ width: '40px', height: '40px', background: 'var(--primary-light)', color: 'var(--primary-color)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                         <FileText size={20} />
                      </div>
                      <h2 style={{ fontSize: '1.75rem', fontWeight: 950, margin: 0, letterSpacing: '-1.5px' }}>Contribution <span className="gradient-text">Archive</span></h2>
                   </div>
                </div>

                <div style={{ display: 'grid', gap: '1.25rem' }}>
                   {files.length === 0 ? (
                     <div style={{ textAlign: 'center', padding: '5rem 0', background: 'rgba(255,255,255,0.01)', borderRadius: '32px', border: '2px dashed var(--glass-border)' }}>
                        <div style={{ padding: '1.5rem', color: 'var(--text-muted)', marginBottom: '1rem' }}><FileText size={48} opacity={0.2} style={{ margin: '0 auto' }} /></div>
                        <h4 style={{ color: 'var(--text-muted)', margin: 0, fontWeight: 900, letterSpacing: '1px' }}>NO ASSETS DETECTED</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', opacity: 0.6, marginTop: '0.5rem' }}>The archive for this identity is currently void.</p>
                     </div>
                   ) : (
                     files.map((file, idx) => (
                       <motion.div 
                         key={file._id}
                         initial={{ opacity: 0, x: 20 }}
                         animate={{ opacity: 1, x: 0 }}
                         transition={{ delay: idx * 0.05 }}
                       >
                         <Link to={`/files/${file._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                           <div className="file-item-hover" style={{ 
                             padding: '1.75rem 2.5rem', 
                             background: 'var(--bg-main)', 
                             borderRadius: '32px', 
                             border: '1px solid var(--glass-border)', 
                             display: 'flex', 
                             justifyContent: 'space-between', 
                             alignItems: 'center',
                             transition: 'all 0.3s ease'
                           }}>
                             <div style={{ flex: 1 }}>
                               <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                 <span style={{ fontSize: '0.6rem', fontWeight: 950, background: 'var(--primary-light)', color: 'var(--primary-color)', padding: '3px 10px', borderRadius: '6px', letterSpacing: '1px' }}>{file.fileType.toUpperCase()}</span>
                                 <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 900, color: 'var(--text-primary)' }}>{file.title}</h3>
                               </div>
                               <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{file.description.substring(0, 100)}{file.description.length > 100 && '...'}</p>
                             </div>
                             <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
                                <div style={{ textAlign: 'center' }}>
                                   <div style={{ fontSize: '1.1rem', fontWeight: 950, color: 'var(--text-primary)' }}>{file.views}</div>
                                   <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '0.5px' }}>VIEWS</div>
                                </div>
                                <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                   <ArrowRight size={18} />
                                </div>
                             </div>
                           </div>
                         </Link>
                       </motion.div>
                     ))
                   )}
                </div>
             </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showEditModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(2,2,5,0.85)', backdropFilter: 'blur(20px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.9, opacity: 0, y: 30 }} 
              style={{ background: 'var(--bg-glass-strong)', border: '1px solid var(--glass-border)', borderRadius: '48px', padding: '3.5rem', width: '100%', maxWidth: '560px', position: 'relative', boxShadow: '0 50px 100px rgba(0,0,0,0.6)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '2rem', fontWeight: 950, letterSpacing: '-1.5px' }}>Identity <span className="gradient-text">Update</span></h2>
                <button onClick={() => setShowEditModal(false)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: '44px', height: '44px', borderRadius: '14px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={20} /></button>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem', marginBottom: '3rem', padding: '2.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '32px', border: '1px solid var(--glass-border)' }}>
                 <div style={{ width: '130px', height: '130px', borderRadius: '44px', overflow: 'hidden', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--primary-color)', boxShadow: '0 15px 30px rgba(59, 130, 246, 0.25)' }}>
                    {isUploading ? <div className="loading-spinner" style={{ width: '30px', height: '30px', borderSize: '2px' }} /> : (profileData.avatar ? <img src={profileData.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <User color="#fff" size={50} />)}
                 </div>
                 <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
                    <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} accept="image/*" style={{ display: 'none' }} />
                    <motion.button whileHover={{ y: -2 }} onClick={() => fileInputRef.current.click()} className="btn btn-primary" style={{ flex: 1, height: '56px', borderRadius: '18px', fontSize: '0.9rem', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                       <Upload size={18} /> {isUploading ? 'SYNCHRONIZING...' : 'UPLOAD ASSET'}
                    </motion.button>
                    {profileData.avatar && (
                      <button onClick={handleRemoveAvatar} style={{ width: '56px', height: '56px', borderRadius: '18px', border: '1px solid #ef4444', color: '#ef4444', background: 'rgba(239, 68, 68, 0.05)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={22} /></button>
                    )}
                 </div>
              </div>

              <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                 <div className="input-group">
                    <label className="input-label" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>RECOGNIZE NAME</label>
                    <input className="input-field" name="name" value={editFormData.name} onChange={handleEditChange} placeholder="John Doe" required style={{ height: '60px', borderRadius: '18px', background: 'var(--bg-main)' }} />
                 </div>
                 <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isUpdating} 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ height: '64px', borderRadius: '20px', fontWeight: 950, fontSize: '1.1rem', letterSpacing: '1px', boxShadow: '0 20px 40px rgba(59, 130, 246, 0.2)', marginTop: '1rem' }}
                 >
                    {isUpdating ? 'SYNCHRONIZING IDENTITY...' : 'CONFIRM UPDATES'}
                 </motion.button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      <style>{`
        .file-item-hover:hover {
          background: rgba(255,255,255,0.03) !important;
          border-color: var(--primary-color) !important;
          transform: translateY(-4px);
          box-shadow: 0 15px 30px rgba(0,0,0,0.3);
        }
        .loading-spinner { 
          width: 40px; height: 40px; 
          border: 3px solid var(--primary-light); 
          border-top-color: var(--primary-color); 
          border-radius: 50%; 
          animation: spin 0.8s linear infinite; 
          margin: 0 auto;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Profile;
