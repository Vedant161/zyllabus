import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, LogOut, Upload as UploadIcon, ShieldAlert, Eye, Settings, Users, CheckCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <img 
          src="/zyllabus_logo_transparent.png" 
          alt="Zyllabus Logo" 
          style={{ height: '120px', objectFit: 'contain', transition: 'all 0.3s ease' }} 
        />
      </Link>
      
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none', color: 'var(--text-primary)', padding: '0.25rem 0.75rem', borderRadius: '99px', background: 'var(--bg-glass)', border: '1px solid var(--glass-border)', transition: 'var(--transition)' }} className="navbar-profile">
          {user.avatar ? (
            <img src={user.avatar} alt="Profile" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: '#fff', fontWeight: 'bold' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-sm" style={{ fontWeight: '500' }}>{user.name}</span>
        </Link>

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
          <Link to="/executive" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}>
             <ShieldAlert size={18} /> Executive Portal
          </Link>
        )}
        
        {(['Contributor', 'Admin', 'Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD']).includes(user.role) && (
          <>
            <Link to="/subjects" className="btn btn-secondary">
              <BookOpen size={18} /> Subjects
            </Link>
            <Link to="/upload" className="btn btn-secondary">
              <UploadIcon size={18} /> Upload
            </Link>
          </>
        )}

        {(['Admin', 'Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD']).includes(user.role) && (
          <Link to="/review" className="btn btn-secondary" title="Review Queue">
            <CheckCircle size={18} /> Moderation
          </Link>
        )}
        
        <button onClick={handleLogout} className="btn btn-secondary">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
