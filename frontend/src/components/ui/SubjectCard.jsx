import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, FileText } from 'lucide-react';
import ProgressIndicator from './ProgressIndicator';

const SubjectCard = ({ subject, resourceCount = 0, progress = 0 }) => {
  return (
    <Link
      to={`/subjects/${subject._id}`}
      style={{ textDecoration: 'none', display: 'block', height: '100%' }}
    >
      <div
        className="zy-card zy-card-interactive"
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: '12px',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <BookOpen size={20} />
          </div>
          <span className="zy-badge zy-badge-blue" style={{ fontFamily: 'var(--font-mono)' }}>
            {subject.code || 'SUB'}
          </span>
        </div>

        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.3rem' }}>
            {subject.name}
          </h3>
          <p
            style={{
              fontSize: '0.83rem',
              color: 'var(--text-secondary)',
              margin: 0,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {subject.description || `${subject.department || 'Department'} • ${subject.course || 'Core Curriculum'}`}
          </p>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {progress > 0 && (
            <ProgressIndicator value={progress} label="Progress" height={6} />
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '0.65rem',
              borderTop: '1px solid var(--border)',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <FileText size={14} color="var(--text-muted)" />
              Sem {subject.semester || 'N/A'} • {resourceCount} {resourceCount === 1 ? 'resource' : 'resources'}
            </span>
            <span style={{ color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              Open <ArrowRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default SubjectCard;
