import React from 'react';

const ProgressIndicator = ({
  value = 0,
  max = 100,
  label,
  showPercent = true,
  color = 'var(--primary)',
  height = 8,
}) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  return (
    <div style={{ width: '100%' }}>
      {(label || showPercent) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', fontSize: '0.78rem' }}>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
          {showPercent && <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{pct}%</span>}
        </div>
      )}
      <div
        style={{
          width: '100%',
          height,
          backgroundColor: 'var(--bg-subtle)',
          borderRadius: '99px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            backgroundColor: color,
            borderRadius: '99px',
            transition: 'width 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
          }}
        />
      </div>
    </div>
  );
};

export default ProgressIndicator;
