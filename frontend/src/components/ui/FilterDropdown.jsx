import React from 'react';

const FilterDropdown = ({ label, value, onChange, options = [], allLabel = 'All', style = {} }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', ...style }}>
    {label && (
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
        {label}
      </span>
    )}
    <select
      className="zy-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ width: 'auto', minWidth: '130px', padding: '0.48rem 0.75rem', fontSize: '0.84rem' }}
    >
      {allLabel !== null && <option value="">{allLabel}</option>}
      {options.map((opt) => {
        const val = typeof opt === 'string' ? opt : opt.value;
        const lbl = typeof opt === 'string' ? opt : opt.label;
        return (
          <option key={val} value={val}>
            {lbl}
          </option>
        );
      })}
    </select>
  </div>
);

export default FilterDropdown;
