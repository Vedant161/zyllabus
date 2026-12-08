import React, { useEffect, useState, useContext } from 'react';
import { TrendingUp, Award, ClipboardCheck, BookOpen, Flame } from 'lucide-react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import ProgressIndicator from '../components/ui/ProgressIndicator';

const WEEKLY_DATA = [
  { day: 'Mon', mins: 45 },
  { day: 'Tue', mins: 65 },
  { day: 'Wed', mins: 30 },
  { day: 'Thu', mins: 80 },
  { day: 'Fri', mins: 55 },
  { day: 'Sat', mins: 90 },
  { day: 'Sun', mins: 40 },
];

const BADGES = [
  { name: 'First Resource Saved', desc: 'Bookmarked your first study guide', earned: true },
  { name: 'Quiz Challenger', desc: 'Completed a practice quiz', earned: true },
  { name: 'Common Room Contributor', desc: 'Participated in peer discussions', earned: true },
  { name: 'Semester Scholar', desc: 'Reach 80% progress across 3 subjects', earned: false },
];

const Progress = () => {
  const { user } = useContext(AuthContext);
  const [subjects, setSubjects] = useState([]);
  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    api.get('/subjects').then((r) => setSubjects((r.data || []).slice(0, 5))).catch(() => {});
    try {
      setAttempts(JSON.parse(localStorage.getItem('zyllabus-quiz-attempts') || '[]'));
    } catch {}
  }, []);

  const maxMins = Math.max(...WEEKLY_DATA.map((d) => d.mins));

  return (
    <div className="main-content">
      <PageHeader
        title="Progress & Achievements"
        description="Track your learning activity, subject mastery, and earned milestones."
      />

      <div className="zy-grid-4" style={{ marginBottom: '1.75rem' }}>
        <StatCard label="Weekly Study Time" value="6h 45m" icon={TrendingUp} tone="blue" />
        <StatCard label="Quizzes Completed" value={attempts.length} icon={ClipboardCheck} tone="green" />
        <StatCard label="Active Streak" value="5 days" icon={Flame} tone="amber" />
        <StatCard label="Reputation Points" value={user?.points || 120} icon={Award} tone="purple" />
      </div>

      <div className="zy-grid-2" style={{ marginBottom: '1.75rem' }}>
        {/* Weekly Activity Chart */}
        <div className="zy-card">
          <h3 style={{ marginBottom: '1rem' }}>Weekly Learning Activity</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', height: 180, paddingTop: '1rem' }}>
            {WEEKLY_DATA.map((d) => (
              <div key={d.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem', height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{d.mins}m</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 36,
                    height: `${Math.round((d.mins / maxMins) * 120)}px`,
                    backgroundColor: 'var(--primary)',
                    borderRadius: '8px 8px 4px 4px',
                    opacity: 0.88,
                  }}
                />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Subject-wise Performance */}
        <div className="zy-card">
          <h3 style={{ marginBottom: '1rem' }}>Subject-wise Progress</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {subjects.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Enroll in subjects to track progress.</p>
            ) : (
              subjects.map((sub, idx) => (
                <ProgressIndicator
                  key={sub._id}
                  label={`${sub.code} — ${sub.name}`}
                  value={[78, 62, 85, 48, 54][idx % 5]}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="zy-card">
        <h3 style={{ marginBottom: '1rem' }}>Achievement Badges</h3>
        <div className="zy-grid-4">
          {BADGES.map((b) => (
            <div
              key={b.name}
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                backgroundColor: b.earned ? 'var(--bg-secondary)' : 'var(--bg)',
                opacity: b.earned ? 1 : 0.65,
              }}
            >
              <Award size={22} color={b.earned ? 'var(--primary)' : 'var(--text-muted)'} style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{b.name}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{b.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Progress;
