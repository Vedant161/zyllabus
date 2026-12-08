import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Pin, Trash2, FileEdit, Check, BookOpen } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';
import SearchBar from '../components/ui/SearchBar';
import CategoryTabs from '../components/ui/CategoryTabs';
import RichTextEditor from '../components/ui/RichTextEditor';
import ResourceCard from '../components/ui/ResourceCard';
import EmptyState from '../components/ui/EmptyState';
import ConfirmationDialog from '../components/ui/ConfirmationDialog';

const STORAGE_KEY = 'zyllabus-personal-notes';

const DEFAULT_NOTES = [
  {
    id: 'note-1',
    title: 'DBMS Normalization Cheat Sheet',
    subject: 'Database Management Systems',
    tags: ['dbms', 'exam-prep'],
    pinned: true,
    body: '## Normal Forms\n- **1NF**: Atomic values, no repeating groups.\n- **2NF**: 1NF + no partial dependency.\n- **3NF**: 2NF + no transitive dependency.\n- **BCNF**: Every determinant is a candidate key.',
    updatedAt: new Date().toISOString(),
  },
];

const Notes = () => {
  const { toast } = useToast();
  const [mode, setMode] = useState('personal');
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });
  const [selectedId, setSelectedId] = useState(() => notes[0]?.id || null);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [saveStatus, setSaveStatus] = useState('Saved');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [courseNotes, setCourseNotes] = useState([]);

  useEffect(() => {
    api.get('/files?fileType=Notes')
      .then((res) => setCourseNotes(res.data?.files || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSaveStatus('Saving...');
    const t = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      setSaveStatus('Saved');
    }, 300);
    return () => clearTimeout(t);
  }, [notes]);

  const subjects = useMemo(() => {
    const s = new Set(notes.map((n) => n.subject).filter(Boolean));
    return Array.from(s);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        const matchesQ =
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q) ||
          (n.tags || []).some((t) => t.toLowerCase().includes(q));
        const matchesSub = !subjectFilter || n.subject === subjectFilter;
        return matchesQ && matchesSub;
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(b.updatedAt) - new Date(a.updatedAt));
  }, [notes, search, subjectFilter]);

  const activeNote = notes.find((n) => n.id === selectedId) || filteredNotes[0] || null;

  const createNote = () => {
    const newNote = {
      id: `note-${Date.now()}`,
      title: 'Untitled Note',
      subject: subjectFilter || 'General',
      tags: [],
      pinned: false,
      body: '',
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [newNote, ...prev]);
    setSelectedId(newNote.id);
  };

  const updateActive = (patch) => {
    if (!activeNote) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
      )
    );
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const remaining = notes.filter((n) => n.id !== deleteTarget.id);
    setNotes(remaining);
    if (selectedId === deleteTarget.id) {
      setSelectedId(remaining[0]?.id || null);
    }
    setDeleteTarget(null);
    toast('Note deleted', 'info');
  };

  return (
    <div className="main-content">
      <PageHeader
        title="Notes"
        description="Organize your personal study notes and browse verified course notes."
        actions={
          mode === 'personal' && (
            <button type="button" className="zy-btn zy-btn-primary" onClick={createNote}>
              <Plus size={16} /> New Note
            </button>
          )
        }
      />

      <div className="zy-card" style={{ padding: '0.65rem 1rem', marginBottom: '1.25rem' }}>
        <CategoryTabs
          tabs={[
            { id: 'personal', label: 'My Notes', icon: FileEdit, count: notes.length },
            { id: 'shared', label: 'Course Notes', icon: BookOpen, count: courseNotes.length },
          ]}
          activeTab={mode}
          onChange={setMode}
        />
      </div>

      {mode === 'shared' ? (
        courseNotes.length === 0 ? (
          <EmptyState icon={BookOpen} title="No course notes available" description="Shared notes uploaded by faculty and contributors will appear here." />
        ) : (
          <div className="zy-grid-2">
            {courseNotes.map((file) => (
              <ResourceCard key={file._id} file={file} />
            ))}
          </div>
        )
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '300px minmax(0, 1fr)', gap: '1.25rem', alignItems: 'start' }}>
          {/* Left Panel: Folders & Notes List */}
          <div className="zy-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search notes or tags..." />

            <select className="zy-select" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
              <option value="">All Subjects</option>
              {subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: '520px', overflowY: 'auto' }}>
              {filteredNotes.length === 0 ? (
                <div style={{ padding: '1.5rem 0.5rem', textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  No matching notes.
                </div>
              ) : (
                filteredNotes.map((n) => {
                  const selected = activeNote?.id === n.id;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => setSelectedId(n.id)}
                      style={{
                        textAlign: 'left',
                        padding: '0.7rem 0.8rem',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                        backgroundColor: selected ? 'var(--bg-secondary)' : 'var(--bg)',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {n.title || 'Untitled Note'}
                        </span>
                        {n.pinned && <Pin size={13} color="var(--primary)" />}
                      </div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                        {n.subject}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Panel: Selected Note Editor */}
          <div className="zy-card" style={{ padding: '1.35rem' }}>
            {!activeNote ? (
              <EmptyState
                icon={FileEdit}
                title="Select or create a note"
                description="Choose a note from the left panel or create a new one."
                action={<button type="button" className="zy-btn zy-btn-primary" onClick={createNote}>Create Note</button>}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={activeNote.title}
                    onChange={(e) => updateActive({ title: e.target.value })}
                    placeholder="Note title..."
                    style={{
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      fontSize: '1.35rem',
                      fontWeight: 800,
                      color: 'var(--text-primary)',
                      flex: 1,
                      minWidth: 200,
                    }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Check size={13} color="var(--success)" /> {saveStatus}
                    </span>
                    <button
                      type="button"
                      className={`zy-icon-btn ${activeNote.pinned ? 'zy-btn-soft' : ''}`}
                      onClick={() => updateActive({ pinned: !activeNote.pinned })}
                      title={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                    >
                      <Pin size={15} />
                    </button>
                    <button
                      type="button"
                      className="zy-icon-btn"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => setDeleteTarget(activeNote)}
                      title="Delete note"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="zy-grid-2">
                  <input
                    type="text"
                    className="zy-input"
                    value={activeNote.subject}
                    onChange={(e) => updateActive({ subject: e.target.value })}
                    placeholder="Subject (e.g., Operating Systems)"
                  />
                  <input
                    type="text"
                    className="zy-input"
                    value={(activeNote.tags || []).join(', ')}
                    onChange={(e) => updateActive({ tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                    placeholder="Tags (comma separated)"
                  />
                </div>

                <RichTextEditor
                  value={activeNote.body}
                  onChange={(val) => updateActive({ body: val })}
                  placeholder="Write your lecture notes, formulas, or summaries..."
                  minHeight={320}
                />
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Note"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Notes;
