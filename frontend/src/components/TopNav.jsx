import React, { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sun, Moon, Bell, Menu, ChevronDown, FileText, BookOpen, MessageSquare } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { getFilePath } from '../utils/fileUrl';
import UserAvatar from './ui/UserAvatar';
import NotificationPanel from './ui/NotificationPanel';
import ProfileDropdown from './ui/ProfileDropdown';

const TopNav = ({ onOpenMobile }) => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [results, setResults] = useState({ files: [], subjects: [], posts: [] });
  const [searching, setSearching] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 'welcome-1',
      type: 'ai',
      title: 'Zyllabus Workspace Ready',
      subtitle: 'Explore verified notes, quizzes, and The Common Room.',
      time: 'Just now',
      read: false,
      link: '/resources',
    },
  ]);

  const inputRef = useRef(null);
  const searchBoxRef = useRef(null);

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Live debounced search across files, subjects, and forum posts
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ files: [], subjects: [], posts: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const [filesRes, subRes, postsRes] = await Promise.allSettled([
          api.get(`/files?search=${encodeURIComponent(trimmed)}&limit=4`),
          api.get('/subjects'),
          api.get(`/forum/posts?search=${encodeURIComponent(trimmed)}`),
        ]);

        const files = filesRes.status === 'fulfilled' ? (filesRes.value.data.files || []).slice(0, 4) : [];
        const allSubjects = subRes.status === 'fulfilled' ? (subRes.value.data || []) : [];
        const subjects = allSubjects
          .filter((s) => s.name?.toLowerCase().includes(trimmed.toLowerCase()) || s.code?.toLowerCase().includes(trimmed.toLowerCase()))
          .slice(0, 3);
        const posts = postsRes.status === 'fulfilled' ? (postsRes.value.data || []).slice(0, 3) : [];

        setResults({ files, subjects, posts });
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    navigate(`/resources?search=${encodeURIComponent(query.trim())}`);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="zy-topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: 0 }}>
        <button
          type="button"
          onClick={onOpenMobile}
          className="zy-icon-btn zy-mobile-menu-btn"
          aria-label="Open menu"
        >
          <Menu size={19} />
        </button>

        {/* Global Search */}
        <div ref={searchBoxRef} style={{ position: 'relative', flex: 1, maxWidth: '520px' }}>
          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              backgroundColor: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.45rem 0.75rem',
            }}
          >
            <Search size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search resources, subjects, discussions..."
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: 'var(--text-primary)',
                fontSize: '0.875rem',
                flex: 1,
                minWidth: 0,
              }}
            />
            <kbd
              className="zy-hide-sm"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                padding: '0.12rem 0.4rem',
                flexShrink: 0,
              }}
            >
              Ctrl + K
            </kbd>
          </form>

          {searchOpen && query.trim() && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                right: 0,
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-md)',
                zIndex: 60,
                maxHeight: '380px',
                overflowY: 'auto',
                padding: '0.5rem',
              }}
            >
              {searching ? (
                <div style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Searching Zyllabus...</div>
              ) : results.files.length === 0 && results.subjects.length === 0 && results.posts.length === 0 ? (
                <div style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  No instant matches for "{query}". Press Enter to search all resources.
                </div>
              ) : (
                <>
                  {results.subjects.length > 0 && (
                    <div style={{ marginBottom: '0.4rem' }}>
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', padding: '0.3rem 0.5rem' }}>SUBJECTS</div>
                      {results.subjects.map((sub) => (
                        <button
                          key={sub._id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            navigate(`/subjects/${sub._id}`);
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.5rem 0.6rem',
                            border: 'none',
                            background: 'transparent',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            color: 'var(--text-primary)',
                            fontSize: '0.85rem',
                          }}
                        >
                          <BookOpen size={15} color="var(--primary)" />
                          <span style={{ fontWeight: 600 }}>{sub.name}</span>
                          <span className="zy-badge" style={{ marginLeft: 'auto' }}>{sub.code}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.files.length > 0 && (
                    <div style={{ marginBottom: '0.4rem' }}>
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', padding: '0.3rem 0.5rem' }}>RESOURCES</div>
                      {results.files.map((file) => (
                        <button
                          key={file._id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            navigate(getFilePath(file));
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.5rem 0.6rem',
                            border: 'none',
                            background: 'transparent',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            color: 'var(--text-primary)',
                            fontSize: '0.85rem',
                          }}
                        >
                          <FileText size={15} color="var(--success)" />
                          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.title}</span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{file.fileType}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.posts.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', padding: '0.3rem 0.5rem' }}>DISCUSSIONS</div>
                      {results.posts.map((post) => (
                        <button
                          key={post._id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            navigate(`/forum/c/${post.community?.name || 'general'}/p/${post._id}`);
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.5rem 0.6rem',
                            border: 'none',
                            background: 'transparent',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            color: 'var(--text-primary)',
                            fontSize: '0.85rem',
                          }}
                        >
                          <MessageSquare size={15} color="var(--purple)" />
                          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
        <button
          type="button"
          onClick={toggleTheme}
          className="zy-icon-btn"
          aria-label="Toggle color theme"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            className="zy-icon-btn"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 7,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'var(--danger)',
                  border: '2px solid var(--surface)',
                }}
              />
            )}
          </button>
          <NotificationPanel
            open={notifOpen}
            onClose={() => setNotifOpen(false)}
            notifications={notifications}
            onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
          />
        </div>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.28rem 0.55rem 0.28rem 0.35rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              cursor: 'pointer',
              color: 'var(--text-primary)',
            }}
          >
            <UserAvatar src={user?.avatar} name={user?.name} size={32} />
            <div className="zy-hide-sm" style={{ textAlign: 'left', lineHeight: 1.2 }}>
              <div style={{ fontSize: '0.825rem', fontWeight: 700 }}>{user?.name || 'Student'}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                {user?.course || 'B.Tech CSE'} • Sem {user?.semester || '6'}
              </div>
            </div>
            <ChevronDown size={15} color="var(--text-muted)" className="zy-hide-sm" />
          </button>

          <ProfileDropdown
            open={profileOpen}
            onClose={() => setProfileOpen(false)}
            user={user}
            onLogout={logout}
          />
        </div>
      </div>
    </header>
  );
};

export default TopNav;
