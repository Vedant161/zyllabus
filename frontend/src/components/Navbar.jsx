import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, LogOut, Upload as UploadIcon, ShieldAlert, Eye, Settings, Users, CheckCircle, Menu } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          onClick={toggleSidebar} 
          className="btn btn-secondary mobile-only" 
          style={{ padding: '0.5rem', display: 'none' /* Handled by CSS media queries */ }}
        >
          <Menu size={20} />
        </button>
        <Link to="/" className="navbar-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img 
            src="/zyllabus_logo_transparent.png" 
            alt="Zyllabus Logo" 
            className="navbar-logo"
            style={{ height: '120px', objectFit: 'contain', transition: 'all 0.3s ease' }} 
          />
        </Link>
      </div>
      
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <Link to="/profile" className="navbar-profile-btn" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none', color: 'var(--text-primary)', padding: '0.25rem 0.75rem', borderRadius: '99px', background: 'var(--bg-glass)', border: '1px solid var(--glass-border)', transition: 'var(--transition)' }}>
          {user.avatar ? (
            <img src={user.avatar} alt="Profile" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: '#fff', fontWeight: 'bold' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="navbar-user-name text-sm" style={{ fontWeight: '500' }}>{user.name}</span>
        </Link>

        <div className="navbar-actions desktop-only" style={{ display: 'flex', gap: '0.75rem' }}>
          {user.role === 'Admin' && (
            <>
              <Link to="/admin" className="btn btn-secondary" title="System Dashboard">
                <Settings size={18} />
              </Link>
              <Link to="/admin/users" className="btn btn-secondary" title="User Registry">
                <Users size={18} />
              </Link>
            </>
          )}

          {['Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD'].includes(user.role) && (
            <Link to="/executive" className="btn btn-primary executive-btn" style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}>
               <ShieldAlert size={18} /> <span className="hide-mobile">Executive Portal</span>
            </Link>
          )}
          
          {(['Contributor', 'Admin', 'Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD']).includes(user.role) && (
            <>
              <Link to="/subjects" className="btn btn-secondary">
                <BookOpen size={18} /> <span className="hide-mobile">Subjects</span>
              </Link>
              <Link to="/upload" className="btn btn-secondary">
                <UploadIcon size={18} /> <span className="hide-mobile">Upload</span>
              </Link>
            </>
          )}

          {(['Admin', 'Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD']).includes(user.role) && (
            <Link to="/review" className="btn btn-secondary" title="Review Queue">
              <CheckCircle size={18} /> <span className="hide-mobile">Moderation</span>
            </Link>
          )}
        </div>
        
        <button onClick={handleLogout} className="btn btn-secondary logout-btn">
          <LogOut size={18} /> <span className="hide-mobile">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
