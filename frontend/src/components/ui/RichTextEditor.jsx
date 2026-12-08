import React, { useRef } from 'react';
import { Bold, Italic, List, ListOrdered, Code, Link as LinkIcon, Heading2 } from 'lucide-react';

const RichTextEditor = ({
  value = '',
  onChange,
  placeholder = 'Write your thoughts using markdown...',
  minHeight = 180,
}) => {
  const textareaRef = useRef(null);

  const applyWrap = (before, after = before, fallback = 'text') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallback;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 0);
  };

  const applyLinePrefix = (prefix) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const next = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    onChange(next);
    setTimeout(() => el.focus(), 0);
  };

  const tools = [
    { icon: Heading2, label: 'Heading', action: () => applyLinePrefix('## ') },
    { icon: Bold, label: 'Bold', action: () => applyWrap('**', '**', 'bold text') },
    { icon: Italic, label: 'Italic', action: () => applyWrap('*', '*', 'italic text') },
    { icon: List, label: 'Bullet list', action: () => applyLinePrefix('- ') },
    { icon: ListOrdered, label: 'Numbered list', action: () => applyLinePrefix('1. ') },
    { icon: Code, label: 'Code', action: () => applyWrap('`', '`', 'code') },
    { icon: LinkIcon, label: 'Link', action: () => applyWrap('[', '](https://)', 'link text') },
  ];

  return (
    <div
      style={{
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--surface)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.25rem',
          padding: '0.45rem 0.65rem',
          borderBottom: '1px solid var(--border)',
          backgroundColor: 'var(--bg)',
        }}
      >
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.label}
              type="button"
              title={t.label}
              aria-label={t.label}
              onClick={t.action}
              className="zy-btn zy-btn-ghost zy-btn-sm"
              style={{ padding: '0.35rem 0.45rem' }}
            >
              <Icon size={15} />
            </button>
          );
        })}
        <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          Markdown supported
        </span>
      </div>

      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          minHeight,
          padding: '0.85rem 1rem',
          border: 'none',
          outline: 'none',
          resize: 'vertical',
          backgroundColor: 'transparent',
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-body)',
          fontSize: '0.9rem',
          lineHeight: 1.6,
        }}
      />
    </div>
  );
};

export default RichTextEditor;
