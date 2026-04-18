import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Home, BookOpen, BarChart2, Users, Mic, 
  Settings, Shield, ClipboardList, HelpCircle, 
  LogOut, GraduationCap, Layout
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  
  const navItems = [
    { icon: <Home size={20} />, label: 'Registry Home', path: '/' },
    { icon: <BookOpen size={20} />, label: 'Academic Assets', path: '/subjects' },
    { icon: <BarChart2 size={20} />, label: 'Leaderboard', path: '/leaderboard' },
    { icon: <Users size={20} />, label: 'Study Halls', path: '/study-hall' },
    { icon: <GraduationCap size={20} />, label: 'Mentorship', path: '/mentorship' },
    { icon: <Mic size={20} />, label: 'Vocal Scribes', path: '/voice-note' },
  ];

  const adminItems = [
    { icon: <Layout size={20} />, label: 'Control Center', path: '/admin' },
    { icon: <ClipboardList size={20} />, label: 'Review Queue', path: '/review' },
    { icon: <Shield size={20} />, label: 'User Registry', path: '/admin/users' },
  ];

  const executiveRoles = ['Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD'];
  const isExecutive = user && executiveRoles.includes(user.role);
  const isAdmin = user && user.role === 'Admin';
  const isSuperAdmin = user && user.role === 'SuperAdmin';

  return (
    <aside className="sidebar">
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
        <div>
          <div style={{ padding: '0 0.5rem 2rem', color: '#71717a', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Core Navigation
          </div>
          <nav style={{ display: 'grid', gap: '0.5rem' }}>
            {navItems.map((item) => (
              <NavLink 
                key={item.path} 
                to={item.path}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                style={{ textDecoration: 'none' }}
              >
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1rem', 
                  padding: '0.85rem 1.25rem',
                  borderRadius: '14px',
                  transition: 'var(--transition)',
                  fontWeight: '600'
                }}>
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              </NavLink>
            ))}
          </nav>

          {(isAdmin || isSuperAdmin || isExecutive) && (
            <div style={{ marginTop: '3rem' }}>
              <div style={{ padding: '0 0.5rem 1.5rem', color: '#71717a', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Governance
              </div>
              <nav style={{ display: 'grid', gap: '0.5rem' }}>
                {adminItems.map((item) => (
                  <NavLink 
                    key={item.path} 
                    to={item.path}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '1rem', 
                      padding: '0.85rem 1.25rem',
                      borderRadius: '14px',
                      transition: 'var(--transition)',
                      fontWeight: '600'
                    }}>
                      {item.icon}
                      <span>{item.label}</span>
                    </div>
                  </NavLink>
                ))}
              </nav>
            </div>
          )}
        </div>

        <div style={{ marginTop: 'auto' }}>
          <div style={{ 
            background: 'var(--primary-light)', 
            padding: '1.25rem', 
            borderRadius: '20px', 
            marginBottom: '2rem',
            border: '1px solid var(--glass-border-focus)'
          }}>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--primary-color)', fontWeight: '800', marginBottom: '0.5rem' }}>Academic Integrity</p>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>Contributing to the future of institutional scaling.</p>
          </div>
          
          <button 
            onClick={logout}
            style={{ 
              width: '100%', 
              background: 'rgba(239, 68, 68, 0.05)', 
              color: '#ef4444', 
              border: 'none', 
              padding: '1rem', 
              borderRadius: '16px', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              fontWeight: '700',
              transition: 'var(--transition)'
            }}
            className="logout-btn"
          >
            <LogOut size={20} />
            <span>Terminate Session</span>
          </button>
        </div>
      </div>

      <style>{`
        .sidebar-link {
          color: var(--text-secondary);
        }
        .sidebar-link:hover div {
          background: rgba(255, 255, 255, 0.03);
          color: #fff;
        }
        .sidebar-link.active div {
          background: var(--primary-color);
          color: #fff;
          box-shadow: 0 8px 16px var(--primary-glow);
        }
        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.1) !important;
          transform: translateY(-2px);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
