import React from 'react';

const COLORS = ['#2563EB', '#14213D', '#0EA5E9', '#8B5CF6', '#10B981', '#F59E0B'];

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
}

const UserAvatar = ({ src, name = 'Student', size = 38, style = {} }) => {
  const initials = getInitials(name);
  const bg = getColor(name);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: src ? 'var(--bg-subtle)' : bg,
        color: '#FFFFFF',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: Math.max(11, Math.round(size * 0.36)),
        overflow: 'hidden',
        flexShrink: 0,
        border: '1px solid var(--border)',
        userSelect: 'none',
        ...style,
      }}
      title={name}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        initials
      )}
    </div>
  );
};

export default UserAvatar;
