import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  FileText,
  MessageSquare,
  Pin,
  Lock,
  Unlock,
  Activity,
  ExternalLink,
  CheckSquare,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import CategoryTabs from '../../components/ui/CategoryTabs';
import SearchBar from '../../components/ui/SearchBar';
import FilterDropdown from '../../components/ui/FilterDropdown';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmationDialog from '../../components/ui/ConfirmationDialog';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

const ContentModeration = () => {
  const { toast } = useToast();
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);

  const [pendingFiles, setPendingFiles] = useState([]);
  const [allFiles, setAllFiles] = useState([]);
  const [posts, setPosts] = useState([]);
  const [logs, setLogs] = useState([]);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  const [previewFile, setPreviewFile] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // { title, message, onConfirm }
  const [busy, setBusy] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [pendRes, filesRes, postsRes, logsRes] = await Promise.allSettled([
        api.get('/admin/files/pending'),
        api.get('/files'),
        api.get('/forum/posts?sort=new'),
        api.get('/admin/logs'),
      ]);
      if (pendRes.status === 'fulfilled') setPendingFiles(pendRes.value.data || []);
      if (filesRes.status === 'fulfilled') setAllFiles(filesRes.value.data?.files || []);
      if (postsRes.status === 'fulfilled') setPosts(postsRes.value.data || []);
      if (logsRes.status === 'fulfilled') setLogs(logsRes.value.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleApprove = async (fileId) => {
    try {
      await api.put(`/admin/files/${fileId}/approve`);
      toast('Resource approved and published', 'success');
      setSelectedIds((prev) => prev.filter((id) => id !== fileId));
      fetchAll();
    } catch {
      toast('Failed to approve resource', 'error');
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      await Promise.all(selectedIds.map((id) => api.put(`/admin/files/${id}/approve`)));
      toast(`Approved ${selectedIds.length} resources`, 'success');
      setSelectedIds([]);
      fetchAll();
    } catch {
      toast('Some approvals failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async (fileId) => {
    try {
      await api.put(`/files/${fileId}/status`, { status: 'Rejected' });
      toast('Resource marked as Rejected', 'info');
      fetchAll();
    } catch {
      toast('Failed to reject resource', 'error');
    }
  };

  const handleUnpublish = async (fileId) => {
    try {
      await api.put(`/files/${fileId}/status`, { status: 'Pending' });
      toast('Resource moved back to Pending queue', 'info');
      fetchAll();
    } catch {
      toast('Failed to update status', 'error');
    }
  };

  const handleDeleteFile = async (fileId) => {
    setBusy(true);
    try {
      await api.delete(`/files/${fileId}`);
      toast('Resource permanently deleted', 'success');
      fetchAll();
    } catch {
      toast('Failed to delete resource', 'error');
    } finally {
      setBusy(false);
      setConfirmAction(null);
    }
  };

  const handleModPost = async (post, patch) => {
    try {
      await api.put(`/forum/posts/${post._id}/mod`, patch);
      toast('Discussion moderation updated', 'success');
      setPosts((prev) => prev.map((p) => (p._id === post._id ? { ...p, ...patch } : p)));
    } catch {
      toast('Could not update discussion', 'error');
    }
  };

  const handleDeletePost = async (postId) => {
    setBusy(true);
    try {
      await api.delete(`/forum/posts/${postId}`);
      toast('Discussion removed', 'success');
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch {
      toast('Failed to delete discussion', 'error');
    } finally {
      setBusy(false);
      setConfirmAction(null);
    }
  };

  const filteredPending = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pendingFiles.filter((f) => {
      const mQ = !q || f.title?.toLowerCase().includes(q) || f.contributor?.name?.toLowerCase().includes(q);
      const mT = !typeFilter || f.fileType === typeFilter;
      return mQ && mT;
    });
  }, [pendingFiles, search, typeFilter]);

  const filteredAllFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allFiles.filter((f) => {
      const mQ = !q || f.title?.toLowerCase().includes(q) || f.subjectName?.toLowerCase().includes(q);
      const mT = !typeFilter || f.fileType === typeFilter;
      return mQ && mT;
    });
  }, [allFiles, search, typeFilter]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter(
      (p) => !q || p.title?.toLowerCase().includes(q) || p.author?.name?.toLowerCase().includes(q)
    );
  }, [posts, search]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div>
      <PageHeader
        badge={<span className="zy-badge zy-badge-blue"><Shield size={13} /> Moderation Center</span>}
        title="Content & Community Moderation"
        description="Review pending uploads, manage published resources, moderate Common Room threads, and inspect audit logs."
      />

      <div className="zy-grid-4" style={{ marginBottom: '1.5rem' }}>
        <StatCard label="Pending Queue" value={pendingFiles.length} icon={Clock} tone="amber" />
        <StatCard label="Published Resources" value={allFiles.length} icon={FileText} tone="blue" />
        <StatCard label="Forum Discussions" value={posts.length} icon={MessageSquare} tone="purple" />
        <StatCard label="Audit Log Entries" value={logs.length} icon={Activity} tone="green" />
      </div>

      {/* Tabs & Filters */}
      <div
        className="zy-card"
        style={{
          padding: '0.9rem 1rem',
          marginBottom: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.85rem',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <CategoryTabs
          tabs={[
            { id: 'pending', label: 'Pending Queue', icon: Clock, count: pendingFiles.length },
            { id: 'resources', label: 'Published Resources', icon: FileText, count: allFiles.length },
            { id: 'forum', label: 'Community Threads', icon: MessageSquare, count: posts.length },
            { id: 'logs', label: 'Audit Logs', icon: Activity, count: logs.length },
          ]}
          activeTab={tab}
          onChange={(next) => {
            setTab(next);
            setSearch('');
            setTypeFilter('');
          }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          {tab !== 'logs' && (
            <div style={{ width: 240 }}>
              <SearchBar value={search} onChange={setSearch} placeholder="Search title or author..." />
            </div>
          )}
          {(tab === 'pending' || tab === 'resources') && (
            <FilterDropdown
              value={typeFilter}
              onChange={setTypeFilter}
              allLabel="All Types"
              options={['Notes', 'PYQ', 'Lab Manual', 'Assignment', 'Presentation', 'Practice Paper']}
            />
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton variant="list" count={5} />
      ) : (
        <>
          {/* Tab 1: Pending Queue */}
          {tab === 'pending' && (
            <div>
              {selectedIds.length > 0 && (
                <div
                  className="zy-card"
                  style={{
                    padding: '0.75rem 1rem',
                    marginBottom: '1rem',
                    backgroundColor: 'var(--bg-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--primary)' }}>
                    {selectedIds.length} resource(s) selected
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="zy-btn zy-btn-secondary zy-btn-sm" onClick={() => setSelectedIds([])}>
                      Clear
                    </button>
                    <button type="button" className="zy-btn zy-btn-primary zy-btn-sm" disabled={busy} onClick={handleBulkApprove}>
                      <CheckSquare size={14} /> Approve Selected
                    </button>
                  </div>
                </div>
              )}

              {filteredPending.length === 0 ? (
                <EmptyState
                  icon={CheckCircle2}
                  title="Pending queue is clear"
                  description="All submitted academic resources have been reviewed."
                />
              ) : (
                <DataTable
                  data={filteredPending}
                  columns={[
                    {
                      key: 'select',
                      label: '',
                      headerStyle: { width: 40 },
                      render: (f) => (
                        <input
                          type="checkbox"
                          aria-label={`Select ${f.title}`}
                          checked={selectedIds.includes(f._id)}
                          onChange={() => toggleSelect(f._id)}
                        />
                      ),
                    },
                    {
                      key: 'title',
                      label: 'Resource',
                      render: (f) => (
                        <div>
                          <div style={{ fontWeight: 700 }}>{f.title}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                            {f.subjectCode || f.subjectName || 'General'} • Sem {f.semester || 'N/A'}
                          </div>
                        </div>
                      ),
                    },
                    {
                      key: 'fileType',
                      label: 'Type',
                      render: (f) => <span className="zy-badge zy-badge-blue">{f.fileType || 'Resource'}</span>,
                    },
                    {
                      key: 'contributor',
                      label: 'Submitted By',
                      render: (f) => (
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{f.contributor?.name || 'User'}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{f.contributor?.email}</div>
                        </div>
                      ),
                    },
                    {
                      key: 'actions',
                      label: 'Actions',
                      render: (f) => (
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button type="button" className="zy-icon-btn" style={{ width: 32, height: 32 }} onClick={() => setPreviewFile(f)} title="Preview" aria-label="Preview resource">
                            <Eye size={15} />
                          </button>
                          <button type="button" className="zy-btn zy-btn-primary zy-btn-sm" onClick={() => handleApprove(f._id)}>
                            <CheckCircle2 size={14} /> Approve
                          </button>
                          <button type="button" className="zy-btn zy-btn-secondary zy-btn-sm" onClick={() => handleReject(f._id)}>
                            <XCircle size={14} /> Reject
                          </button>
                          <button
                            type="button"
                            className="zy-icon-btn"
                            style={{ width: 32, height: 32, color: 'var(--danger)' }}
                            aria-label="Delete resource"
                            title="Delete"
                            onClick={() =>
                              setConfirmAction({
                                title: 'Delete Submission',
                                message: `Permanently delete "${f.title}"? This cannot be undone.`,
                                onConfirm: () => handleDeleteFile(f._id),
                              })
                            }
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ),
                    },
                  ]}
                />
              )}
            </div>
          )}

          {/* Tab 2: Published Resources */}
          {tab === 'resources' && (
            <DataTable
              data={filteredAllFiles}
              emptyTitle="No published resources found"
              columns={[
                {
                  key: 'title',
                  label: 'Resource',
                  render: (f) => (
                    <div>
                      <div style={{ fontWeight: 700 }}>{f.title}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        {f.subjectName || f.subjectCode || 'General'} • {f.views || 0} views • {f.downloads || 0} downloads
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'fileType',
                  label: 'Category',
                  render: (f) => <span className="zy-badge">{f.fileType || 'Resource'}</span>,
                },
                {
                  key: 'actions',
                  label: 'Moderation',
                  render: (f) => (
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button type="button" className="zy-icon-btn" style={{ width: 32, height: 32 }} onClick={() => setPreviewFile(f)} title="Preview" aria-label="Preview">
                        <Eye size={15} />
                      </button>
                      <button type="button" className="zy-btn zy-btn-secondary zy-btn-sm" onClick={() => handleUnpublish(f._id)}>
                        Move to Pending
                      </button>
                      <button
                        type="button"
                        className="zy-icon-btn"
                        style={{ width: 32, height: 32, color: 'var(--danger)' }}
                        aria-label="Delete resource"
                        onClick={() =>
                          setConfirmAction({
                            title: 'Delete Resource',
                            message: `Permanently remove "${f.title}" from Zyllabus?`,
                            onConfirm: () => handleDeleteFile(f._id),
                          })
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          )}

          {/* Tab 3: Community Threads */}
          {tab === 'forum' && (
            <DataTable
              data={filteredPosts}
              emptyTitle="No discussions found"
              columns={[
                {
                  key: 'title',
                  label: 'Discussion',
                  render: (p) => (
                    <div>
                      <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        {p.title}
                        {p.isPinned && <span className="zy-badge zy-badge-blue">Pinned</span>}
                        {p.isLocked && <span className="zy-badge zy-badge-amber">Locked</span>}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        By {p.author?.name || 'Student'} • {p.community?.displayName || p.community?.name || 'Common Room'}
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'stats',
                  label: 'Engagement',
                  render: (p) => (
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Score {p.score ?? 0} • {p.commentsCount ?? 0} replies
                    </span>
                  ),
                },
                {
                  key: 'actions',
                  label: 'Controls',
                  render: (p) => (
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className={`zy-btn zy-btn-sm ${p.isPinned ? 'zy-btn-soft' : 'zy-btn-secondary'}`}
                        onClick={() => handleModPost(p, { isPinned: !p.isPinned })}
                      >
                        <Pin size={14} /> {p.isPinned ? 'Unpin' : 'Pin'}
                      </button>
                      <button
                        type="button"
                        className={`zy-btn zy-btn-sm ${p.isLocked ? 'zy-btn-soft' : 'zy-btn-secondary'}`}
                        onClick={() => handleModPost(p, { isLocked: !p.isLocked })}
                      >
                        {p.isLocked ? <Unlock size={14} /> : <Lock size={14} />}
                        {p.isLocked ? 'Unlock' : 'Lock'}
                      </button>
                      <button
                        type="button"
                        className="zy-icon-btn"
                        style={{ width: 32, height: 32, color: 'var(--danger)' }}
                        aria-label="Delete discussion"
                        onClick={() =>
                          setConfirmAction({
                            title: 'Delete Discussion',
                            message: `Remove "${p.title}" from the Common Room?`,
                            onConfirm: () => handleDeletePost(p._id),
                          })
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          )}

          {/* Tab 4: Audit Logs */}
          {tab === 'logs' && (
            <DataTable
              data={logs}
              emptyTitle="No audit logs recorded"
              columns={[
                {
                  key: 'action',
                  label: 'Action',
                  render: (l) => <span className="zy-badge zy-badge-blue">{l.action || 'EVENT'}</span>,
                },
                {
                  key: 'actor',
                  label: 'Actor',
                  render: (l) => l.actor?.name || l.userEmail || 'System',
                },
                {
                  key: 'details',
                  label: 'Details',
                  render: (l) => <span style={{ color: 'var(--text-secondary)' }}>{l.details || l.target || '—'}</span>,
                },
                {
                  key: 'createdAt',
                  label: 'Timestamp',
                  render: (l) => (l.createdAt ? new Date(l.createdAt).toLocaleString() : '—'),
                },
              ]}
            />
          )}
        </>
      )}

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewFile)}
        onClose={() => setPreviewFile(null)}
        title={previewFile?.title}
        subtitle={`${previewFile?.fileType || 'Resource'} • Submitted by ${previewFile?.contributor?.name || 'User'}`}
        maxWidth={820}
        footer={
          previewFile && (
            <>
              {previewFile.fileUrl && (
                <a href={previewFile.fileUrl} target="_blank" rel="noopener noreferrer" className="zy-btn zy-btn-secondary">
                  <ExternalLink size={15} /> Open File
                </a>
              )}
              {previewFile.status === 'Pending' && (
                <button
                  type="button"
                  className="zy-btn zy-btn-primary"
                  onClick={() => {
                    handleApprove(previewFile._id);
                    setPreviewFile(null);
                  }}
                >
                  <CheckCircle2 size={15} /> Approve & Publish
                </button>
              )}
            </>
          )
        }
      >
        {previewFile?.fileUrl ? (
          <iframe
            src={previewFile.fileUrl}
            title={previewFile.title}
            style={{ width: '100%', height: '60vh', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}
          />
        ) : (
          <p style={{ margin: 0 }}>{previewFile?.description || 'No file preview available.'}</p>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={confirmAction?.onConfirm}
        title={confirmAction?.title}
        message={confirmAction?.message}
        confirmLabel="Delete"
        loading={busy}
      />
    </div>
  );
};

export default ContentModeration;
