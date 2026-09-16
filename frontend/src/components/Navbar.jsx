import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, LogOut, Upload as UploadIcon, ShieldAlert, Eye, Settings, Users, CheckCircle, Zap, Star, MessageSquare } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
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
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span className="text-sm" style={{ fontWeight: '500', lineHeight: 1 }}>{user.name}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.2rem' }}>
              {user.isPro ? (
                <span style={{ fontSize: '0.65rem', background: 'linear-gradient(135deg, #fbbf24, #d97706)', color: '#fff', padding: '0.1rem 0.3rem', borderRadius: '4px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.1rem' }}>
                  <Star size={10} /> PRO
                </span>
              ) : null}
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.1rem', fontWeight: '600' }}>
                <Zap size={10} color="#fbbf24" fill="#fbbf24" /> {user.credits}
              </span>
            </div>
          </div>
        </Link>

        {['System Root', 'B2B Executive', 'Content Moderator', 'SuperAdmin', 'super-admin', 'Admin'].includes(user.role) && (
          <Link to="/admin/dashboard" className="btn btn-secondary" title="Global Command Nexus" onClick={() => setIsMobileMenuOpen(false)} style={{ border: '1px solid rgba(59,130,246,0.5)', background: 'rgba(59,130,246,0.1)' }}>
            <Settings size={18} color="#3b82f6" /> <span className="mobile-only">Command Nexus</span>
          </Link>
        )}
        
        {(['Creator', 'System Root', 'B2B Executive', 'Content Moderator', 'SuperAdmin', 'super-admin', 'Admin']).includes(user.role) && (
          <>
            {['System Root', 'B2B Executive', 'Content Moderator', 'SuperAdmin', 'super-admin', 'Admin'].includes(user.role) ? (
              <Link to="/admin/subjects" className="btn btn-secondary" onClick={() => setIsMobileMenuOpen(false)}>
                <BookOpen size={18} /> Subjects
              </Link>
            ) : null}
            <Link to="/upload" className="btn btn-secondary" onClick={() => setIsMobileMenuOpen(false)}>
              <UploadIcon size={18} /> Upload
            </Link>
          </>
        )}

        <Link to="/forum" className="btn btn-secondary" onClick={() => setIsMobileMenuOpen(false)} style={{ border: '1px solid var(--glass-border)' }}>
          <MessageSquare size={18} /> <span className="mobile-only">Forum</span>
        </Link>

        {!user.isPro && (
          <Link to="/pricing" className="btn btn-primary" onClick={() => setIsMobileMenuOpen(false)} style={{ background: 'linear-gradient(135deg, #fbbf24, #d97706)', color: '#fff', border: 'none', fontWeight: 'bold' }}>
            <Star size={18} /> Upgrade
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
