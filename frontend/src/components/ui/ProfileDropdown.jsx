import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { User, Settings, Activity, Upload, Shield, LogOut } from 'lucide-react';
import UserAvatar from './UserAvatar';

const ProfileDropdown = ({ open, onClose, user, onLogout }) => {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open, onClose]);

  if (!open) return null;

  const isContributorOrAdmin = ['Contributor', 'System Root', 'Admin', 'super-admin', 'Super-Admin', 'SuperAdmin', 'Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD'].includes(user?.role);
  const isAdmin = ['System Root', 'Admin', 'B2B Executive', 'Content Moderator', 'super-admin', 'Super-Admin', 'SuperAdmin'].includes(user?.role);

  const linkStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    padding: '0.55rem 0.85rem',
    borderRadius: '8px',
    textDecoration: 'none',
    color: 'var(--text-primary)',
    fontSize: '0.85rem',
    fontWeight: 500,
  };

  return (
    <div
      ref={menuRef}
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        right: 0,
        width: '240px',
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md)',
        padding: '0.5rem',
        zIndex: 60,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          padding: '0.6rem 0.65rem 0.75rem',
          borderBottom: '1px solid var(--border)',
          marginBottom: '0.4rem',
        }}
      >
        <UserAvatar src={user?.avatar} name={user?.name} size={36} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.name || 'Student'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.email}
          </div>
        </div>
      </div>

      <Link to="/profile" onClick={onClose} style={linkStyle} className="zy-dropdown-item">
        <User size={16} color="var(--text-secondary)" /> My Profile
      </Link>
      <Link to="/activity" onClick={onClose} style={linkStyle} className="zy-dropdown-item">
        <Activity size={16} color="var(--text-secondary)" /> My Activity
      </Link>
      {isContributorOrAdmin && (
        <Link to="/upload" onClick={onClose} style={linkStyle} className="zy-dropdown-item">
          <Upload size={16} color="var(--text-secondary)" /> Upload Resource
        </Link>
      )}
      <Link to="/settings" onClick={onClose} style={linkStyle} className="zy-dropdown-item">
        <Settings size={16} color="var(--text-secondary)" /> Settings
      </Link>
      {isAdmin && (
        <Link to="/admin/dashboard" onClick={onClose} style={{ ...linkStyle, color: 'var(--primary)' }} className="zy-dropdown-item">
          <Shield size={16} /> Admin Console
        </Link>
      )}

      <div style={{ borderTop: '1px solid var(--border)', margin: '0.4rem 0' }} />

      <button
        type="button"
        onClick={() => {
          onClose();
          onLogout();
        }}
        style={{
          ...linkStyle,
          width: '100%',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--danger)',
          textAlign: 'left',
        }}
      >
        <LogOut size={16} /> Sign Out
      </button>
    </div>
  );
};

export default ProfileDropdown;
