import React, { useContext } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Terminal, Shield, Activity, Users, FileText, Globe, Cpu, HardDrive, BookOpen, 
  Settings, LogOut, ChevronRight
} from 'lucide-react';
import './Admin.css';

const AdminLayout = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="nexus-container">
      <div className="nexus-grid-bg"></div>
      
      <div className="nexus-layout">
        {/* Fixed Navigation Sidebar */}
        <aside className="nexus-sidebar">
          <div className="sidebar-branding">
            <div className="brand-label">Zyllabus Admin</div>
            <span className="brand-version">Management Console v2.0</span>
          </div>
          
          <nav className="sidebar-nav">
            <NavLink to="/admin/dashboard" className={({ isActive }) => `sidebar-tab ${isActive ? 'active' : ''}`}>
              <div className="icon-box"><Activity size={18} /></div>
              <div className="tab-details"><span className="title">Dashboard</span></div>
            </NavLink>
            
            <NavLink to="/admin/users" className={({ isActive }) => `sidebar-tab ${isActive ? 'active' : ''}`}>
              <div className="icon-box"><Users size={18} /></div>
              <div className="tab-details"><span className="title">Users</span></div>
            </NavLink>
            
            <NavLink to="/admin/content" className={({ isActive }) => `sidebar-tab ${isActive ? 'active' : ''}`}>
              <div className="icon-box"><FileText size={18} /></div>
              <div className="tab-details"><span className="title">Moderation</span></div>
            </NavLink>
            
            <NavLink to="/admin/b2b" className={({ isActive }) => `sidebar-tab ${isActive ? 'active' : ''}`}>
              <div className="icon-box"><Globe size={18} /></div>
              <div className="tab-details"><span className="title">Institutions</span></div>
            </NavLink>
            
            <NavLink to="/admin/ai" className={({ isActive }) => `sidebar-tab ${isActive ? 'active' : ''}`}>
              <div className="icon-box"><Cpu size={18} /></div>
              <div className="tab-details"><span className="title">AI Control</span></div>
            </NavLink>
          </nav>

          <div className="sidebar-footer">
            <div className="operator-profile">
              <div className="user-id-cell">
                <div className="user-avatar-mini">
                  {user?.name?.substring(0, 1).toUpperCase() || 'A'}
                </div>
                <div className="user-meta-stack">
                  <span className="name" style={{ fontSize: '0.8rem' }}>{user?.name}</span>
                  <span className="email" style={{ fontSize: '0.7rem', color: 'var(--admin-primary)' }}>{user?.role}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Dynamic Content Viewport */}
        <main className="nexus-main-viewport">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
