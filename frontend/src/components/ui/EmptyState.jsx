import React from 'react';
import { FolderOpen } from 'lucide-react';

const EmptyState = ({
  icon: Icon = FolderOpen,
  title = 'Nothing here yet',
  description,
  action,
  style = {},
}) => (
  <div
    className="zy-card"
    style={{
      textAlign: 'center',
      padding: '3rem 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      borderStyle: 'dashed',
      ...style,
    }}
  >
    <div
      style={{
        width: 52,
        height: 52,
        borderRadius: '14px',
        backgroundColor: 'var(--bg-secondary)',
        color: 'var(--primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '1rem',
      }}
    >
      <Icon size={24} />
    </div>
    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h3>
    {description && (
      <p style={{ marginTop: '0.4rem', marginBottom: action ? '1.25rem' : 0, maxWidth: 420, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        {description}
      </p>
    )}
    {action && <div>{action}</div>}
  </div>
);

export default EmptyState;
