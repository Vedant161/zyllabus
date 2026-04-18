import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, LogOut, Upload as UploadIcon, ShieldAlert, Eye, Settings, Users, CheckCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <img 
          src="/zyllabus_logo_transparent.png" 
          alt="Zyllabus Logo" 
          style={{ height: '120px', objectFit: 'contain' }} 
        />
      </Link>

      <button className="mobile-toggle" onClick={toggleMobileMenu} style={{ display: 'none' }}>
        {isMobileMenuOpen ? <LogOut size={24} style={{ transform: 'rotate(180deg)' }} /> : <BookOpen size={24} />}
      </button>
      
      <div className={`nav-menu ${isMobileMenuOpen ? 'active' : ''}`} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <Link to="/profile" className="navbar-profile" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none', color: 'var(--text-primary)', padding: '0.25rem 0.75rem', borderRadius: '99px', background: 'var(--bg-glass)', border: '1px solid var(--glass-border)', transition: 'var(--transition)' }}>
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
            <Link to="/admin" className="btn btn-secondary" title="System Dashboard" onClick={() => setIsMobileMenuOpen(false)}>
              <Settings size={18} /> <span className="mobile-only">Dashboard</span>
            </Link>
            <Link to="/admin/users" className="btn btn-secondary" title="User Registry" onClick={() => setIsMobileMenuOpen(false)}>
              <Users size={18} /> <span className="mobile-only">Users</span>
            </Link>
          </>
        )}

        {['Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD'].includes(user.role) && (
          <Link to="/executive" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }} onClick={() => setIsMobileMenuOpen(false)}>
             <ShieldAlert size={18} /> Executive Portal
          </Link>
        )}
        
        {(['Contributor', 'Admin', 'Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD']).includes(user.role) && (
          <>
            <Link to="/subjects" className="btn btn-secondary" onClick={() => setIsMobileMenuOpen(false)}>
              <BookOpen size={18} /> Subjects
            </Link>
            <Link to="/upload" className="btn btn-secondary" onClick={() => setIsMobileMenuOpen(false)}>
              <UploadIcon size={18} /> Upload
            </Link>
          </>
        )}

        {(['Admin', 'Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD']).includes(user.role) && (
          <Link to="/review" className="btn btn-secondary" title="Review Queue" onClick={() => setIsMobileMenuOpen(false)}>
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
