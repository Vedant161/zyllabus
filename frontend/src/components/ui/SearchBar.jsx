import React from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search...',
  size = 'md',
  style = {},
  onSubmit,
}) => {
  const padding = size === 'lg' ? '0.75rem 1rem' : '0.52rem 0.85rem';

  const inner = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding,
        width: '100%',
        ...style,
      }}
    >
      <Search size={size === 'lg' ? 18 : 16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          border: 'none',
          outline: 'none',
          background: 'transparent',
          color: 'var(--text-primary)',
          fontSize: size === 'lg' ? '0.95rem' : '0.875rem',
          flex: 1,
          minWidth: 0,
        }}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          style={{
            border: 'none',
            background: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            display: 'inline-flex',
            padding: '0.1rem',
          }}
        >
          <X size={15} />
        </button>
      )}
    </div>
  );

  if (onSubmit) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(value);
        }}
        style={{ width: '100%' }}
      >
        {inner}
      </form>
    );
  }
  return inner;
};

export default SearchBar;
