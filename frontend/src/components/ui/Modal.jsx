import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({ open, onClose, title, subtitle, maxWidth = 540, children, footer }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="zy-modal-backdrop" onClick={onClose}>
      <div
        className="zy-modal"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {(title || onClose) && (
          <div
            style={{
              padding: '1.15rem 1.35rem',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              {title && <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>{title}</h3>}
              {subtitle && (
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {subtitle}
                </p>
              )}
            </div>
            {onClose && (
              <button type="button" onClick={onClose} className="zy-icon-btn" style={{ width: 32, height: 32 }} aria-label="Close modal">
                <X size={16} />
              </button>
            )}
          </div>
        )}

        <div style={{ padding: '1.35rem', overflowY: 'auto', flex: 1 }}>
          {children}
        </div>

        {footer && (
          <div
            style={{
              padding: '0.9rem 1.35rem',
              borderTop: '1px solid var(--border)',
              backgroundColor: 'var(--bg)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.65rem',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
