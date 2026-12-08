import React, { useState, useEffect, useMemo } from 'react';
import { Bookmark, FileText, FileEdit, MessageSquare, ClipboardCheck } from 'lucide-react';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import SearchBar from '../components/ui/SearchBar';
import CategoryTabs from '../components/ui/CategoryTabs';
import ResourceCard from '../components/ui/ResourceCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';

const Bookmarks = () => {
  const [tab, setTab] = useState('resources');
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/auth/bookmarks')
      .then((res) => setBookmarks(res.data?.files || res.data || []))
      .catch(() => setBookmarks([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookmarks.filter((item) => {
      const matchesQ = !q || item.title?.toLowerCase().includes(q) || item.subject?.name?.toLowerCase().includes(q);
      if (tab === 'notes') return matchesQ && (item.fileType || '').toLowerCase().includes('note');
      if (tab === 'practice') return matchesQ && (item.fileType || '').toLowerCase().includes('practice');
      return matchesQ;
    });
  }, [bookmarks, search, tab]);

  return (
    <div className="main-content">
      <PageHeader
        title="Bookmarks"
        description="Your saved academic resources, notes, discussions, and practice materials."
      />

      <div className="zy-card" style={{ padding: '0.9rem 1rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <CategoryTabs
          tabs={[
            { id: 'resources', label: 'Resources', icon: FileText, count: bookmarks.length },
            { id: 'notes', label: 'Notes', icon: FileEdit },
            { id: 'discussions', label: 'Discussions', icon: MessageSquare },
            { id: 'practice', label: 'Practice Materials', icon: ClipboardCheck },
          ]}
          activeTab={tab}
          onChange={setTab}
        />
        <div style={{ width: 260, maxWidth: '100%' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search saved..." />
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : tab === 'discussions' ? (
        <EmptyState
          icon={MessageSquare}
          title="No saved discussions yet"
          description="Bookmark threads in The Zyllabus Common Room to revisit them here."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks yet"
          description="Save study materials from Academic Resources to access them quickly here."
        />
      ) : (
        <div className="zy-grid-2">
          {filtered.map((file) => (
            <ResourceCard
              key={file._id}
              file={file}
              isBookmarked={true}
              onBookmarkToggle={(id, next) => {
                if (!next) setBookmarks((prev) => prev.filter((b) => b._id !== id));
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
