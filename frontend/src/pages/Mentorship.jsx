import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Users, Plus, Edit, Trash2, Briefcase, MessageSquare, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';
import SearchBar from '../components/ui/SearchBar';
import FilterDropdown from '../components/ui/FilterDropdown';
import UserAvatar from '../components/ui/UserAvatar';
import Modal from '../components/ui/Modal';
import ConfirmationDialog from '../components/ui/ConfirmationDialog';
import EmptyState from '../components/ui/EmptyState';

const Mentorship = () => {
  const { user } = useContext(AuthContext);
  const { toast } = useToast();
  const isAdmin = ['Admin', 'System Root', 'SuperAdmin', 'Super-Admin', 'super-admin'].includes(user?.role);

  const [mentors, setMentors] = useState([]);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [connectedIds, setConnectedIds] = useState({});

  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    mentorRole: '',
    company: '',
    expertise: '',
    avatar: '',
  });

  useEffect(() => {
    api.get('/social/mentors')
      .then((res) => setMentors(res.data || []))
      .catch(() => {});
  }, []);

  const companies = useMemo(() => {
    const s = new Set(mentors.map((m) => m.company).filter(Boolean));
    return Array.from(s);
  }, [mentors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mentors.filter((m) => {
      const matchesQ =
        !q ||
        m.name?.toLowerCase().includes(q) ||
        m.mentorRole?.toLowerCase().includes(q) ||
        m.company?.toLowerCase().includes(q) ||
        (m.expertise || []).some((e) => e.toLowerCase().includes(q));
      const matchesInd = !industryFilter || m.company === industryFilter;
      return matchesQ && matchesInd;
    });
  }, [mentors, search, industryFilter]);

  const handleOpenAdd = () => {
    setEditMode(false);
    setFormData({ id: null, name: '', mentorRole: '', company: '', expertise: '', avatar: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (mentor) => {
    setEditMode(true);
    setFormData({
      id: mentor._id,
      name: mentor.name || '',
      mentorRole: mentor.mentorRole || '',
      company: mentor.company || '',
      expertise: (mentor.expertise || []).join(', '),
      avatar: mentor.avatar || '',
    });
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/social/mentors/${deleteTarget._id}`);
      setMentors((prev) => prev.filter((m) => m._id !== deleteTarget._id));
      toast('Mentor removed', 'info');
    } catch {
      toast('Failed to remove mentor', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      expertise: formData.expertise.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editMode) {
        const { data } = await api.put(`/social/mentors/${formData.id}`, payload);
        setMentors((prev) => prev.map((m) => (m._id === formData.id ? data : m)));
        toast('Mentor updated', 'success');
      } else {
        const { data } = await api.post('/social/mentors', payload);
        setMentors((prev) => [...prev, data]);
        toast('Mentor added', 'success');
      }
      setShowModal(false);
    } catch {
      toast('Failed to save mentor', 'error');
    }
  };

  const handleConnect = (mentor) => {
    setConnectedIds((prev) => ({ ...prev, [mentor._id]: true }));
    toast(`Connection request sent to ${mentor.name}`, 'success');
  };

  return (
    <div className="main-content">
      <PageHeader
        title="Mentorship"
        description="Connect with alumni and industry mentors for academic guidance, projects, and career advice."
        actions={
          isAdmin && (
            <button type="button" className="zy-btn zy-btn-primary" onClick={handleOpenAdd}>
              <Plus size={16} /> Add Mentor
            </button>
          )
        }
      />

      <div className="zy-card" style={{ padding: '0.9rem 1rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ flex: '1 1 260px' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search mentors by name, role, company, or skill..." />
        </div>
        <FilterDropdown
          label="Organization"
          value={industryFilter}
          onChange={setIndustryFilter}
          options={companies}
          allLabel="All Organizations"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No mentors found"
          description="Try clearing your search or check back soon as new alumni mentors join."
        />
      ) : (
        <div className="zy-grid-3">
          {filtered.map((mentor) => {
            const connected = Boolean(connectedIds[mentor._id]);
            return (
              <div key={mentor._id} className="zy-card zy-card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <UserAvatar src={mentor.avatar} name={mentor.name} size={48} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 style={{ margin: 0, fontSize: '1.02rem' }}>{mentor.name}</h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                      {mentor.mentorRole || 'Senior Mentor'}
                    </div>
                    {mentor.company && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.76rem', color: 'var(--primary)', fontWeight: 600, marginTop: '0.2rem' }}>
                        <Briefcase size={13} /> {mentor.company}
                      </div>
                    )}
                  </div>
                </div>

                {mentor.expertise && mentor.expertise.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {mentor.expertise.slice(0, 5).map((skill) => (
                      <span key={skill} className="zy-badge zy-badge-blue">{skill}</span>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                  <button
                    type="button"
                    className={`zy-btn zy-btn-sm ${connected ? 'zy-btn-soft' : 'zy-btn-primary'}`}
                    style={{ flex: 1 }}
                    disabled={connected}
                    onClick={() => handleConnect(mentor)}
                  >
                    {connected ? <CheckCircle2 size={15} /> : <MessageSquare size={15} />}
                    {connected ? 'Request Sent' : 'Connect'}
                  </button>

                  {isAdmin && (
                    <>
                      <button type="button" className="zy-icon-btn" style={{ width: 32, height: 32 }} onClick={() => handleOpenEdit(mentor)} aria-label="Edit mentor">
                        <Edit size={14} />
                      </button>
                      <button type="button" className="zy-icon-btn" style={{ width: 32, height: 32, color: 'var(--danger)' }} onClick={() => setDeleteTarget(mentor)} aria-label="Delete mentor">
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editMode ? 'Edit Mentor' : 'Add Mentor'}
        footer={
          <>
            <button type="button" className="zy-btn zy-btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" form="mentor-form" className="zy-btn zy-btn-primary">Save Mentor</button>
          </>
        }
      >
        <form id="mentor-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Full Name</label>
            <input className="zy-input" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Role / Title</label>
            <input className="zy-input" required value={formData.mentorRole} onChange={(e) => setFormData({ ...formData, mentorRole: e.target.value })} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Company / Institution</label>
            <input className="zy-input" value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Areas of Guidance (comma separated)</label>
            <input className="zy-input" value={formData.expertise} onChange={(e) => setFormData({ ...formData, expertise: e.target.value })} placeholder="System Design, ML, Resume Review" />
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove Mentor"
        message={`Remove ${deleteTarget?.name} from the mentorship directory?`}
        confirmLabel="Remove"
      />
    </div>
  );
};

export default Mentorship;
