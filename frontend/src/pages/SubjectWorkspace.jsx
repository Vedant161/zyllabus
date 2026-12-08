import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, FileText, FlaskConical, ClipboardList, History, Presentation, ClipboardCheck } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import CategoryTabs from '../components/ui/CategoryTabs';
import ResourceCard from '../components/ui/ResourceCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import ProgressIndicator from '../components/ui/ProgressIndicator';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BookOpen },
  { id: 'Notes', label: 'Notes', icon: FileText },
  { id: 'Lab Manual', label: 'Lab Manuals', icon: FlaskConical },
  { id: 'Assignment', label: 'Assignments', icon: ClipboardList },
  { id: 'PYQ', label: 'Previous Year Papers', icon: History },
  { id: 'Presentation', label: 'Presentations', icon: Presentation },
  { id: 'Practice Paper', label: 'Practice Materials', icon: ClipboardCheck },
];

const SubjectWorkspace = () => {
  const { id } = useParams();
  const [subject, setSubject] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchWorkspace = async () => {
      setLoading(true);
      try {
        const [subRes, filesRes] = await Promise.all([
          api.get('/subjects'),
          api.get('/files'),
        ]);
        const found = (subRes.data || []).find((s) => s._id === id);
        setSubject(found || null);

        const allFiles = filesRes.data?.files || [];
        const matched = allFiles.filter(
          (f) => f.subject?._id === id || f.subject === id || (found && f.subjectName === found.name)
        );
        setFiles(matched);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkspace();
  }, [id]);

  const tabFiles = useMemo(() => {
    if (activeTab === 'overview') return files;
    return files.filter((f) => (f.fileType || '').toLowerCase().includes(activeTab.toLowerCase()));
  }, [files, activeTab]);

  if (loading) {
    return (
      <div className="main-content">
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="main-content">
        <EmptyState
          title="Subject not found"
          description="This subject may have been removed or moved."
          action={<Link to="/subjects" className="zy-btn zy-btn-primary">Back to Subjects</Link>}
        />
      </div>
    );
  }

  return (
    <div className="main-content">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/subjects" className="zy-btn zy-btn-ghost zy-btn-sm" style={{ paddingLeft: 0 }}>
          <ArrowLeft size={16} /> Back to Subjects
        </Link>
      </div>

      <PageHeader
        badge={
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="zy-badge zy-badge-blue" style={{ fontFamily: 'var(--font-mono)' }}>{subject.code}</span>
            <span className="zy-badge">Semester {subject.semester || 'N/A'}</span>
            {subject.department && <span className="zy-badge">{subject.department}</span>}
          </div>
        }
        title={subject.name}
        description={subject.description || `Curated study workspace for ${subject.name} (${subject.code}).`}
        actions={
          <Link to="/practice" className="zy-btn zy-btn-primary">
            <ClipboardCheck size={16} /> Practice Quizzes
          </Link>
        }
      />

      <div className="zy-card" style={{ padding: '0.85rem 1rem', marginBottom: '1.5rem' }}>
        <CategoryTabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {activeTab === 'overview' && (
        <div className="zy-grid-3" style={{ marginBottom: '1.5rem' }}>
          <div className="zy-card">
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Total Materials</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.25rem' }}>{files.length}</div>
          </div>
          <div className="zy-card">
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Course & Credits</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '0.35rem' }}>{subject.course || 'Core Curriculum'}</div>
          </div>
          <div className="zy-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <ProgressIndicator value={files.length > 0 ? 64 : 15} label="Workspace mastery" />
          </div>
        </div>
      )}

      {tabFiles.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={`No ${activeTab === 'overview' ? 'resources' : activeTab} uploaded yet`}
          description="Check another tab or explore all academic resources."
          action={<Link to="/resources" className="zy-btn zy-btn-secondary">Browse Academic Resources</Link>}
        />
      ) : (
        <div className="zy-grid-2">
          {tabFiles.map((file) => (
            <ResourceCard key={file._id} file={file} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SubjectWorkspace;
