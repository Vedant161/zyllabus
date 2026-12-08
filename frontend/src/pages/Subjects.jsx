import React, { useState, useEffect, useMemo } from 'react';
import { BookOpen } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import SearchBar from '../components/ui/SearchBar';
import FilterDropdown from '../components/ui/FilterDropdown';
import SubjectCard from '../components/ui/SubjectCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subRes, filesRes] = await Promise.allSettled([
          api.get('/subjects'),
          api.get('/files'),
        ]);
        if (subRes.status === 'fulfilled') setSubjects(subRes.value.data || []);
        if (filesRes.status === 'fulfilled') setFiles(filesRes.value.data?.files || []);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const resourceCounts = useMemo(() => {
    const map = {};
    files.forEach((f) => {
      const subId = f.subject?._id || f.subject;
      const subName = f.subject?.name || f.subjectName;
      if (subId) map[subId] = (map[subId] || 0) + 1;
      if (subName) map[subName] = (map[subName] || 0) + 1;
    });
    return map;
  }, [files]);

  const semesters = useMemo(() => {
    const set = new Set(subjects.map((s) => String(s.semester)).filter((v) => v && v !== 'undefined'));
    return Array.from(set).sort((a, b) => Number(a) - Number(b)).map((s) => ({ value: s, label: `Semester ${s}` }));
  }, [subjects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subjects
      .filter((sub) => {
        const matchesSearch =
          !q ||
          sub.name?.toLowerCase().includes(q) ||
          sub.code?.toLowerCase().includes(q) ||
          sub.department?.toLowerCase().includes(q);
        const matchesSem = !semesterFilter || String(sub.semester) === semesterFilter;
        return matchesSearch && matchesSem;
      })
      .sort((a, b) => {
        if (sortBy === 'resources') {
          const countA = resourceCounts[a._id] || resourceCounts[a.name] || 0;
          const countB = resourceCounts[b._id] || resourceCounts[b.name] || 0;
          return countB - countA;
        }
        if (sortBy === 'recent') {
          return new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0);
        }
        return (a.name || '').localeCompare(b.name || '');
      });
  }, [subjects, search, semesterFilter, sortBy, resourceCounts]);

  return (
    <div className="main-content">
      <PageHeader
        title="Subjects"
        description="Explore your curriculum subjects and open each dedicated study workspace."
      />

      {/* Search & Filters */}
      <div
        className="zy-card"
        style={{
          padding: '0.9rem 1rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '0.75rem',
        }}
      >
        <div style={{ flex: '1 1 260px' }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by subject name, code, or department..."
          />
        </div>
        <FilterDropdown
          label="Semester"
          value={semesterFilter}
          onChange={setSemesterFilter}
          options={semesters}
          allLabel="All Semesters"
        />
        <FilterDropdown
          label="Sort"
          value={sortBy}
          onChange={setSortBy}
          allLabel={null}
          options={[
            { value: 'name', label: 'Name (A–Z)' },
            { value: 'resources', label: 'Resource Count' },
            { value: 'recent', label: 'Recently Accessed' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching subjects"
          description="Try clearing your search or semester filter."
          action={
            (search || semesterFilter) && (
              <button
                type="button"
                className="zy-btn zy-btn-secondary"
                onClick={() => {
                  setSearch('');
                  setSemesterFilter('');
                }}
              >
                Reset Filters
              </button>
            )
          }
        />
      ) : (
        <div className="zy-grid-3">
          {filtered.map((sub, idx) => {
            const count = resourceCounts[sub._id] || resourceCounts[sub.name] || 0;
            const progress = count > 0 ? Math.min(100, 35 + ((idx * 17) % 55)) : 0;
            return (
              <SubjectCard
                key={sub._id}
                subject={sub}
                resourceCount={count}
                progress={progress}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Subjects;
