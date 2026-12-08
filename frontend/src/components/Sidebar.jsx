import React, { useContext } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  BookOpen,
  FolderKanban,
  Library,
  FileEdit,
  ClipboardCheck,
  MessageSquare,
  Users,
  CalendarDays,
  Bookmark,
  Activity,
  TrendingUp,
  Award,
  Settings,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Shield,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import UserAvatar from './ui/UserAvatar';

const NAV_SECTIONS = [
  {
    label: 'LEARN',
    items: [
      { name: 'Home', path: '/', icon: Home, exact: true },
      { name: 'Subjects', path: '/subjects', icon: BookOpen },
      { name: 'Academic Resources', path: '/resources', icon: FolderKanban },
      { name: 'My Library', path: '/library', icon: Library },
      { name: 'Notes', path: '/notes', icon: FileEdit },
      { name: 'Practice & Quizzes', path: '/practice', icon: ClipboardCheck },
    ],
  },
  {
    label: 'CONNECT',
    items: [
      { name: 'Community', path: '/forum', icon: MessageSquare },
      { name: 'Mentorship', path: '/mentorship', icon: Users },
      { name: 'Events', path: '/events', icon: CalendarDays },
    ],
  },
  {
    label: 'PERSONAL',
    items: [
      { name: 'Bookmarks', path: '/bookmarks', icon: Bookmark },
      { name: 'My Activity', path: '/activity', icon: Activity },
      { name: 'Progress', path: '/progress', icon: TrendingUp },
      { name: 'Achievements', path: '/leaderboard', icon: Award },
    ],
  },
  {
    label: 'ACCOUNT',
    items: [
      { name: 'Settings', path: '/settings', icon: Settings },
      { name: 'Help & Support', path: '/support', icon: HelpCircle },
    ],
  },
];

const Sidebar = ({ collapsed = false, onToggleCollapse, mobileOpen = false, onCloseMobile }) => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  const isAdmin = ['System Root', 'Admin', 'B2B Executive', 'Content Moderator', 'super-admin', 'Super-Admin', 'SuperAdmin'].includes(user?.role);

  return (
    <>
      <div
        className={`zy-sidebar-backdrop ${mobileOpen ? 'mobile-open' : ''}`}
        onClick={onCloseMobile}
      />
      <aside className={`zy-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="zy-sidebar-header">
          <Link
            to="/"
            onClick={onCloseMobile}
            className="zy-sidebar-brand"
            title="Zyllabus — Learn Smarter. Go Further."
          >
            <img
              src="/zyllabus_logo_transparent.png"
              alt="Zyllabus"
              style={{ width: 32, height: 32, objectFit: 'contain', flexShrink: 0 }}
            />
            {!collapsed && (
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', lineHeight: 1.15 }}>
                  Zyllabus
                </span>
                <span style={{ fontSize: '0.675rem', color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Learn Smarter. Go Further.
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="zy-icon-btn zy-hide-sm"
            style={{ width: 30, height: 30, border: 'none', background: 'transparent' }}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>

          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="zy-icon-btn zy-mobile-menu-btn"
              style={{ width: 30, height: 30, border: 'none', background: 'transparent' }}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className="zy-sidebar-scroll">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="zy-nav-section">
              {!collapsed && <div className="zy-nav-label">{section.label}</div>}
              <nav aria-label={section.label}>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = item.exact
                    ? location.pathname === item.path
                    : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onCloseMobile}
                      title={collapsed ? item.name : undefined}
                      className={`zy-nav-item ${active ? 'active' : ''}`}
                    >
                      <Icon size={18} style={{ flexShrink: 0 }} />
                      {!collapsed && <span>{item.name}</span>}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          ))}

          {isAdmin && (
            <div className="zy-nav-section" style={{ marginTop: '0.5rem' }}>
              <NavLink
                to="/admin/dashboard"
                onClick={onCloseMobile}
                title={collapsed ? 'Admin Console' : undefined}
                className="zy-nav-item"
                style={{ color: 'var(--primary)', backgroundColor: 'var(--bg-secondary)' }}
              >
                <Shield size={18} style={{ flexShrink: 0 }} />
                {!collapsed && <span>Admin Console</span>}
              </NavLink>
            </div>
          )}
        </div>

        {/* User Profile Footer */}
        <div className="zy-sidebar-footer">
          <Link
            to="/profile"
            onClick={onCloseMobile}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: '0.7rem',
              padding: '0.45rem',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              transition: 'var(--transition)',
            }}
          >
            <UserAvatar src={user?.avatar} name={user?.name} size={34} />
            {!collapsed && (
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.name || 'Student'}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.course || 'B.Tech CSE'} • Sem {user?.semester || '6'}
                </div>
              </div>
            )}
          </Link>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
