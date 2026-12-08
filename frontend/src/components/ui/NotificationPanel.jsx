import React, { useEffect, useRef } from 'react';
import { Bell, CheckCheck, FileText, MessageSquare, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const NotificationPanel = ({ open, onClose, notifications = [], onMarkAllRead }) => {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        right: 0,
        width: '340px',
        maxWidth: 'calc(100vw - 2rem)',
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md)',
        zIndex: 60,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '0.85rem 1rem',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.9rem' }}>
          <Bell size={16} color="var(--primary)" />
          Notifications
        </div>
        {notifications.some((n) => !n.read) && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="zy-btn zy-btn-ghost zy-btn-sm"
            style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
        {notifications.length === 0 ? (
          <div style={{ padding: '2rem 1.25rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            You are all caught up. New resource uploads and replies will appear here.
          </div>
        ) : (
          notifications.map((item) => {
            const Icon = item.type === 'forum' ? MessageSquare : item.type === 'ai' ? Sparkles : FileText;
            return (
              <Link
                key={item.id}
                to={item.link || '#'}
                onClick={onClose}
                style={{
                  display: 'flex',
                  gap: '0.75rem',
                  padding: '0.8rem 1rem',
                  textDecoration: 'none',
                  borderBottom: '1px solid var(--border)',
                  backgroundColor: item.read ? 'transparent' : 'var(--bg-secondary)',
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '10px',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={15} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.825rem', fontWeight: item.read ? 500 : 700, color: 'var(--text-primary)' }}>
                    {item.title}
                  </div>
                  {item.subtitle && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                      {item.subtitle}
                    </div>
                  )}
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {item.time}
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;
