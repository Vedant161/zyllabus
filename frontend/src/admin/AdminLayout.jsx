import React, { useContext } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  Activity,
  Users,
  FileText,
  Globe,
  Cpu,
  BookOpen,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import UserAvatar from '../components/ui/UserAvatar';
import './Admin.css';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Overview', icon: Activity },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/subjects', label: 'Subject Management', icon: BookOpen },
  { to: '/admin/content', label: 'Resource & Moderation', icon: FileText },
  { to: '/admin/b2b', label: 'Institutions', icon: Globe },
  { to: '/admin/ai', label: 'AI & Analytics', icon: Cpu },
];

const AdminLayout = () => {
  const { user } = useContext(AuthContext);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
      <aside
        style={{
          width: 250,
          flexShrink: 0,
          backgroundColor: 'var(--surface)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          position: 'sticky',
          top: 0,
        }}
      >
        <div style={{ padding: '1.15rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            <ShieldCheck size={20} color="var(--primary)" />
            Zyllabus Admin
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            Platform Management Console
          </div>
        </div>

        <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
          <div className="zy-nav-label">ADMINISTRATION</div>
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `zy-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div style={{ padding: '0.85rem', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <Link to="/" className="zy-btn zy-btn-secondary zy-btn-sm" style={{ width: '100%' }}>
            <ArrowLeft size={14} /> Student Workspace
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.35rem' }}>
            <UserAvatar src={user?.avatar} name={user?.name} size={32} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 600 }}>{user?.role}</div>
            </div>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, minWidth: 0, padding: '1.75rem 2rem' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
