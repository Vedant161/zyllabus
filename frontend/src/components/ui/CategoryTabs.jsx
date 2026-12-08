import React from 'react';

const CategoryTabs = ({ tabs = [], activeTab, onChange, style = {} }) => (
  <div className="zy-tabs" style={style} role="tablist">
    {tabs.map((tab) => {
      const id = typeof tab === 'string' ? tab : tab.id;
      const label = typeof tab === 'string' ? tab : tab.label;
      const Icon = typeof tab === 'object' ? tab.icon : null;
      const count = typeof tab === 'object' ? tab.count : undefined;
      const isActive = activeTab === id;

      return (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(id)}
          className={`zy-tab ${isActive ? 'active' : ''}`}
        >
          {Icon && <Icon size={15} />}
          <span>{label}</span>
          {count !== undefined && (
            <span
              style={{
                fontSize: '0.72rem',
                padding: '0.05rem 0.4rem',
                borderRadius: '6px',
                backgroundColor: isActive ? 'var(--primary)' : 'var(--bg-subtle)',
                color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export default CategoryTabs;
