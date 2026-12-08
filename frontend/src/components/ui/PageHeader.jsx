import React from 'react';

const PageHeader = ({ title, description, badge, actions, style = {} }) => (
  <div
    style={{
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: '1rem',
      marginBottom: '1.75rem',
      ...style,
    }}
  >
    <div style={{ minWidth: 0 }}>
      {badge && <div style={{ marginBottom: '0.45rem' }}>{badge}</div>}
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
        {title}
      </h1>
      {description && (
        <p style={{ marginTop: '0.35rem', marginBottom: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          {description}
        </p>
      )}
    </div>
    {actions && (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
        {actions}
      </div>
    )}
  </div>
);

export default PageHeader;
