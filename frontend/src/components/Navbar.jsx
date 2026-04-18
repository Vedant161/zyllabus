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
          {/* Main navigation is now in the Sidebar */}
        </div>
        
        <button onClick={handleLogout} className="btn btn-secondary logout-btn" style={{ marginLeft: '1rem' }}>
          <LogOut size={18} /> <span className="hide-mobile">Exit Session</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;