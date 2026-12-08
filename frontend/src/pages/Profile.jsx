import React, { useContext, useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Camera, GraduationCap, BookOpen, FileText, Award, Edit3, Settings } from 'lucide-react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import UserAvatar from '../components/ui/UserAvatar';
import StatCard from '../components/ui/StatCard';
import ResourceCard from '../components/ui/ResourceCard';
import Modal from '../components/ui/Modal';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';

const Profile = () => {
  const { id } = useParams();
  const { user: authUser, updateProfile } = useContext(AuthContext);
  const { toast } = useToast();
  const fileInputRef = useRef(null);

  const isSelf = !id || id === authUser?._id;
  const targetId = isSelf ? authUser?._id : id;

  const [profileData, setProfileData] = useState(isSelf ? authUser : null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', course: '', semester: '', bio: '', skills: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!targetId) return;
    const load = async () => {
      setLoading(true);
      try {
        if (!isSelf) {
          const res = await api.get(`/auth/user/${targetId}`);
          setProfileData(res.data);
        } else {
          setProfileData(authUser);
          setEditForm({
            name: authUser?.name || '',
            course: authUser?.course || '',
            semester: authUser?.semester || '',
            bio: authUser?.bio || '',
            skills: (authUser?.skills || []).join(', '),
          });
        }
        const fRes = await api.get(`/files?uploaderId=${targetId}`);
        setFiles(fRes.data?.files || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [targetId, isSelf, authUser]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.get(`/s3/presigned-url?fileName=${encodeURIComponent(file.name)}&fileType=${encodeURIComponent(file.type)}&folder=avatars`);
      const { presignedUrl, publicUrl } = res.data;
      await fetch(presignedUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
      const updated = await api.put('/auth/profile/avatar', { avatar: publicUrl });
      setProfileData(updated.data);
      toast('Profile photo updated', 'success');
    } catch {
      toast('Could not update profile photo', 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile({
        name: editForm.name,
        course: editForm.course,
        semester: editForm.semester,
        bio: editForm.bio,
        skills: editForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setProfileData(updated);
      setShowEditModal(false);
      toast('Profile updated', 'success');
    } catch {
      toast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="main-content"><LoadingSkeleton count={3} /></div>;
  if (!profileData) return <div className="main-content"><EmptyState title="Profile not found" /></div>;

  const totalViews = files.reduce((acc, f) => acc + (f.views || 0), 0);

  return (
    <div className="main-content">
      {/* Header Card */}
      <div className="zy-card" style={{ marginBottom: '1.5rem', padding: '1.75rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <UserAvatar src={profileData.avatar} name={profileData.name} size={84} />
            {isSelf && (
              <>
                <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="zy-icon-btn"
                  style={{ position: 'absolute', bottom: -2, right: -2, width: 30, height: 30, borderRadius: '50%' }}
                  title="Update photo"
                >
                  <Camera size={14} />
                </button>
              </>
            )}
          </div>

          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: '1.55rem' }}>{profileData.name}</h1>
              <span className="zy-badge zy-badge-blue">{profileData.role || 'Student'}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.45rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <GraduationCap size={15} /> {profileData.course || 'B.Tech CSE'} • Sem {profileData.semester || '6'}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <BookOpen size={15} /> {profileData.institution?.name || profileData.college || 'Zyllabus University'}
              </span>
            </div>
            {profileData.bio && (
              <p style={{ marginTop: '0.65rem', marginBottom: 0, fontSize: '0.88rem' }}>{profileData.bio}</p>
            )}
          </div>

          {isSelf && (
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button type="button" className="zy-btn zy-btn-secondary" onClick={() => setShowEditModal(true)}>
                <Edit3 size={15} /> Edit Profile
              </button>
              <Link to="/settings" className="zy-btn zy-btn-soft">
                <Settings size={15} /> Settings
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="zy-grid-3" style={{ marginBottom: '1.75rem' }}>
        <StatCard label="Uploaded Resources" value={files.length} icon={FileText} tone="blue" />
        <StatCard label="Resource Views" value={totalViews} icon={BookOpen} tone="green" />
        <StatCard label="Reputation Points" value={profileData.points || 120} icon={Award} tone="purple" />
      </div>

      <h2 style={{ marginBottom: '1rem' }}>Uploaded Contributions</h2>
      {files.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No uploaded resources yet"
          description="Shared study materials and notes will appear here."
        />
      ) : (
        <div className="zy-grid-2">
          {files.map((f) => <ResourceCard key={f._id} file={f} />)}
        </div>
      )}

      <Modal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Profile"
        footer={
          <>
            <button type="button" className="zy-btn zy-btn-secondary" onClick={() => setShowEditModal(false)}>Cancel</button>
            <button type="submit" form="edit-profile-form" className="zy-btn zy-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="edit-profile-form" onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Full Name</label>
            <input className="zy-input" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
          </div>
          <div className="zy-grid-2">
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Course</label>
              <input className="zy-input" value={editForm.course} onChange={(e) => setEditForm({ ...editForm, course: e.target.value })} />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Semester</label>
              <input className="zy-input" value={editForm.semester} onChange={(e) => setEditForm({ ...editForm, semester: e.target.value })} />
            </div>
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Bio</label>
            <textarea className="zy-textarea" rows={3} value={editForm.bio} onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Skills & Interests (comma separated)</label>
            <input className="zy-input" value={editForm.skills} onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Profile;
