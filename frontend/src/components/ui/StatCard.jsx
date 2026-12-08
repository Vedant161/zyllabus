import React from 'react';

const StatCard = ({ label, value, icon: Icon, hint, tone = 'blue' }) => {
  const tones = {
    blue: { bg: 'var(--bg-secondary)', color: 'var(--primary)' },
    green: { bg: 'var(--success-soft)', color: 'var(--success)' },
    amber: { bg: 'var(--warning-soft)', color: 'var(--warning)' },
    purple: { bg: 'var(--purple-soft)', color: 'var(--purple)' },
    red: { bg: 'var(--danger-soft)', color: 'var(--danger)' },
  };
  const palette = tones[tone] || tones.blue;

  return (
    <div className="zy-card" style={{ padding: '1.15rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
      {Icon && (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            backgroundColor: palette.bg,
            color: palette.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={20} />
        </div>
      )}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</div>
        <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2, marginTop: '0.15rem' }}>
          {value}
        </div>
        {hint && (
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{hint}</div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
