import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity as ActivityIcon, FileText, ClipboardCheck, Bookmark } from 'lucide-react';
import { getFilePath } from '../utils/fileUrl';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';

const Activity = () => {
  const [recentFiles, setRecentFiles] = useState([]);
  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    api.get('/files?sort=createdAt').then((r) => setRecentFiles((r.data?.files || []).slice(0, 6))).catch(() => {});
    try {
      setAttempts(JSON.parse(localStorage.getItem('zyllabus-quiz-attempts') || '[]'));
    } catch {}
  }, []);

  return (
    <div className="main-content">
      <PageHeader
        title="My Activity"
        description="A chronological log of your recent study materials, quizzes, and saved resources."
      />

      <div className="zy-grid-2">
        <div className="zy-card">
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={17} color="var(--primary)" /> Recent Resources
          </h3>
          {recentFiles.length === 0 ? (
            <EmptyState icon={ActivityIcon} title="No recent activity" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {recentFiles.map((f) => (
                <Link
                  key={f._id}
                  to={getFilePath(f)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.7rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg)',
                    textDecoration: 'none',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--text-primary)' }}>{f.title}</span>
                  <span className="zy-badge">{f.fileType || 'Resource'}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="zy-card">
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardCheck size={17} color="var(--success)" /> Quiz History
          </h3>
          {attempts.length === 0 ? (
            <EmptyState
              icon={ClipboardCheck}
              title="No quiz attempts yet"
              description="Head to Practice & Quizzes to test your knowledge."
              action={<Link to="/practice" className="zy-btn zy-btn-primary zy-btn-sm">Start Practicing</Link>}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {attempts.map((a) => (
                <div
                  key={a.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.7rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{a.title}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{new Date(a.date).toLocaleDateString()}</div>
                  </div>
                  <span className="zy-badge zy-badge-green">{a.accuracy}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Activity;
