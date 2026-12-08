import React from 'react';

const LoadingSkeleton = ({ variant = 'cards', count = 6 }) => {
  if (variant === 'list') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="zy-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem' }}>
            <div className="zy-skeleton" style={{ width: 42, height: 42, borderRadius: '12px', flexShrink: 0 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div className="zy-skeleton" style={{ height: 16, width: '55%' }} />
              <div className="zy-skeleton" style={{ height: 12, width: '35%' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="zy-grid-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="zy-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="zy-skeleton" style={{ width: 42, height: 42, borderRadius: '12px' }} />
            <div className="zy-skeleton" style={{ width: 68, height: 22, borderRadius: '8px' }} />
          </div>
          <div className="zy-skeleton" style={{ height: 18, width: '80%' }} />
          <div className="zy-skeleton" style={{ height: 14, width: '60%' }} />
          <div className="zy-skeleton" style={{ height: 10, width: '100%', marginTop: '0.5rem' }} />
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
