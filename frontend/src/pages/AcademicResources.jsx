import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FolderKanban, Upload, ExternalLink } from 'lucide-react';
import { getFilePath } from '../utils/fileUrl';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import SearchBar from '../components/ui/SearchBar';
import FilterDropdown from '../components/ui/FilterDropdown';
import CategoryTabs from '../components/ui/CategoryTabs';
import ResourceCard from '../components/ui/ResourceCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import DocumentPreview from '../components/ui/DocumentPreview';

const CATEGORIES = [
  { id: '', label: 'All Resources' },
  { id: 'Notes', label: 'Notes' },
  { id: 'PYQ', label: 'Question Papers' },
  { id: 'Lab Manual', label: 'Lab Manuals' },
  { id: 'Assignment', label: 'Assignments' },
  { id: 'Presentation', label: 'Presentations' },
  { id: 'Practice Paper', label: 'Practice' },
];

const AcademicResources = () => {
  const [searchParams] = useSearchParams();
  const [files, setFiles] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('');
  const [semester, setSemester] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [previewFile, setPreviewFile] = useState(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [filesRes, subRes] = await Promise.allSettled([
          api.get('/files'),
          api.get('/subjects'),
        ]);
        if (filesRes.status === 'fulfilled') setFiles(filesRes.value.data?.files || []);
        if (subRes.status === 'fulfilled') setSubjects(subRes.value.data || []);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return files
      .filter((f) => {
        const matchesQ =
          !q ||
          f.title?.toLowerCase().includes(q) ||
          f.description?.toLowerCase().includes(q) ||
          f.subject?.name?.toLowerCase().includes(q) ||
          f.subject?.code?.toLowerCase().includes(q);
        const matchesCat = !category || (f.fileType || '').toLowerCase().includes(category.toLowerCase());
        const matchesSem = !semester || String(f.semester) === semester;
        const matchesSub = !subjectFilter || f.subject?._id === subjectFilter || f.subject === subjectFilter;
        return matchesQ && matchesCat && matchesSem && matchesSub;
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return (b.downloads || 0) - (a.downloads || 0);
        if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [files, search, category, semester, subjectFilter, sortBy]);

  return (
    <div className="main-content">
      <PageHeader
        title="Academic Resources"
        description="Explore verified study materials tailored to your curriculum."
        actions={
          <Link to="/upload" className="zy-btn zy-btn-primary">
            <Upload size={16} /> Upload Material
          </Link>
        }
      />

      {/* Search & Advanced Filters */}
      <div className="zy-card" style={{ padding: '1rem 1.15rem', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <SearchBar
          size="lg"
          value={search}
          onChange={setSearch}
          placeholder="Search notes, question papers, subject codes, or topics..."
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <CategoryTabs tabs={CATEGORIES} activeTab={category} onChange={setCategory} />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <FilterDropdown
              value={subjectFilter}
              onChange={setSubjectFilter}
              allLabel="All Subjects"
              options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
            />
            <FilterDropdown
              value={semester}
              onChange={setSemester}
              allLabel="All Semesters"
              options={['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => ({ value: s, label: `Semester ${s}` }))}
            />
            <FilterDropdown
              value={sortBy}
              onChange={setSortBy}
              allLabel={null}
              options={[
                { value: 'recent', label: 'Recently Uploaded' },
                { value: 'popular', label: 'Most Downloaded' },
                { value: 'views', label: 'Most Viewed' },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No resources match your filters"
          description="Try broadening your search terms or clearing the category and semester filters."
          action={
            <button
              type="button"
              className="zy-btn zy-btn-secondary"
              onClick={() => {
                setSearch('');
                setCategory('');
                setSemester('');
                setSubjectFilter('');
              }}
            >
              Clear Filters
            </button>
          }
        />
      ) : (
        <div className="zy-grid-2">
          {filtered.map((file) => (
            <ResourceCard key={file._id} file={file} onPreview={setPreviewFile} />
          ))}
        </div>
      )}

      {/* Quick Preview Modal */}
      <Modal
        open={Boolean(previewFile)}
        onClose={() => setPreviewFile(null)}
        title={previewFile?.title}
        subtitle={`${previewFile?.fileType || 'Resource'} • ${previewFile?.subject?.code || 'General'}`}
        maxWidth={820}
        footer={
          previewFile && (
            <>
              <Link to={getFilePath(previewFile)} className="zy-btn zy-btn-secondary" onClick={() => setPreviewFile(null)}>
                Open Full Workspace
              </Link>
              {(previewFile.previewPdfUrl || /\.(pdf|png|jpe?g|gif|webp|svg)(\?|#|$)/i.test(previewFile.fileUrl || '')) && (
                <a
                  href={previewFile.previewPdfUrl || previewFile.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zy-btn zy-btn-primary"
                >
                  <ExternalLink size={15} /> Open in new tab
                </a>
              )}
            </>
          )
        }
      >
        <DocumentPreview
          fileUrl={previewFile?.fileUrl}
          previewPdfUrl={previewFile?.previewPdfUrl}
          title={previewFile?.title}
          height="60vh"
          fallbackText={previewFile?.aiSummary || previewFile?.description}
        />
      </Modal>
    </div>
  );
};

export default AcademicResources;
