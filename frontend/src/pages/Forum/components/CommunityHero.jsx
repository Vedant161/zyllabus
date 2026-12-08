import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Compass, BookOpen } from 'lucide-react';

const CommunityHero = () => {
  return (
    <section
      className="zy-card"
      style={{
        background: 'linear-gradient(120deg, #14213D 0%, #1E3A5F 60%, #2563EB 100%)',
        borderColor: 'transparent',
        color: '#FFFFFF',
        padding: '1.65rem 2rem',
        marginBottom: '1.25rem',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 0.7fr)',
        gap: '1.25rem',
        alignItems: 'center',
      }}
    >
      <div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.75rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#BFDBFE',
            marginBottom: '0.45rem',
          }}
        >
          <BookOpen size={14} /> Academic Commons
        </div>
        <h1 style={{ color: '#FFFFFF', fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.35rem' }}>
          The Zyllabus Common Room
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.94rem', marginBottom: '1.1rem' }}>
          Ask. Share. Discuss. Grow. Connect with peers across courses, projects, and exam prep.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
          <Link
            to="/forum/c/general/create"
            className="zy-btn zy-btn-sm"
            style={{ backgroundColor: '#FFFFFF', color: '#14213D' }}
          >
            <Plus size={15} /> Start Discussion
          </Link>
          <Link
            to="/forum/explore"
            className="zy-btn zy-btn-sm"
            style={{
              backgroundColor: 'rgba(255,255,255,0.14)',
              color: '#FFFFFF',
              borderColor: 'rgba(255,255,255,0.28)',
            }}
          >
            <Compass size={15} /> Explore Groups
          </Link>
        </div>
      </div>

      {/* Warm Editorial Common Room SVG (books, desk, plant) */}
      <div className="zy-hide-sm" style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <svg viewBox="0 0 220 130" width="200" height="118" aria-hidden="true">
          <rect x="16" y="102" width="188" height="8" rx="4" fill="rgba(255,255,255,0.22)" />
          {/* Stack of books */}
          <rect x="30" y="84" width="54" height="18" rx="3" fill="#93C5FD" />
          <rect x="36" y="70" width="44" height="14" rx="3" fill="#FDE68A" />
          <rect x="40" y="58" width="38" height="12" rx="3" fill="#FFFFFF" opacity="0.9" />
          {/* Plant pot */}
          <path d="M156 102 L162 78 L184 78 L190 102 Z" fill="#F59E0B" opacity="0.9" />
          <path d="M173 78 C173 62 156 54 152 66 C158 70 167 73 173 78 Z" fill="#10B981" />
          <path d="M173 78 C173 58 192 52 194 64 C188 70 180 74 173 78 Z" fill="#34D399" />
          {/* Open notebook */}
          <rect x="96" y="76" width="48" height="26" rx="4" fill="#FFFFFF" opacity="0.95" />
          <line x1="120" y1="78" x2="120" y2="100" stroke="#CBD5E1" strokeWidth="1.5" />
        </svg>
      </div>
    </section>
  );
};

export default CommunityHero;
