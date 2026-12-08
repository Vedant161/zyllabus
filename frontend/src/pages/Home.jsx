import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  ClipboardCheck,
  TrendingUp,
  ArrowRight,
  CalendarDays,
  Clock,
  Sparkles,
  MessageSquare,
  Bookmark,
} from 'lucide-react';
import { getFilePath } from '../utils/fileUrl';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import StatCard from '../components/ui/StatCard';
import ResourceCard from '../components/ui/ResourceCard';
import ProgressIndicator from '../components/ui/ProgressIndicator';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const Home = () => {
  const { user } = useContext(AuthContext);
  const [recentFiles, setRecentFiles] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [events, setEvents] = useState([]);
  const [bookmarksCount, setBookmarksCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [filesRes, subRes, eventsRes, bmRes] = await Promise.allSettled([
          api.get('/files?sort=createdAt'),
          api.get('/subjects'),
          api.get('/forum/events'),
          api.get('/auth/bookmarks'),
        ]);

        if (filesRes.status === 'fulfilled') {
          setRecentFiles(filesRes.value.data?.files || []);
        }
        if (subRes.status === 'fulfilled') {
          setSubjects(subRes.value.data || []);
        }
        if (eventsRes.status === 'fulfilled') {
          setEvents((eventsRes.value.data || []).slice(0, 3));
        }
        if (bmRes.status === 'fulfilled') {
          const bms = bmRes.value.data?.files || bmRes.value.data || [];
          setBookmarksCount(Array.isArray(bms) ? bms.length : 0);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'Student';
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const recommendedFiles = recentFiles.slice(0, 4);
  const continueSubjects = subjects.slice(0, 3);
  const completedQuizzes = user?.quizAttempts?.length || user?.stats?.quizzesCompleted || 0;
  const learningProgress = Math.min(100, Math.max(12, (bookmarksCount * 8) + (completedQuizzes * 15) + 24));

  return (
    <div className="main-content">
      {/* Welcome Section */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            {getGreeting()}, {firstName}.
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Your next step towards better learning starts here.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="zy-badge">{todayLabel}</span>
          <span className="zy-badge zy-badge-blue">
            {user?.course || 'B.Tech CSE'} • Semester {user?.semester || '6'}
          </span>
        </div>
      </div>

      {/* Editorial Hero Banner */}
      <section
        className="zy-card"
        style={{
          background: 'linear-gradient(135deg, #14213D 0%, #1E3A6D 65%, #2563EB 100%)',
          borderColor: 'transparent',
          color: '#FFFFFF',
          padding: '2rem 2.25rem',
          marginBottom: '1.75rem',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 0.9fr)',
          gap: '1.5rem',
          alignItems: 'center',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.25rem 0.7rem',
              borderRadius: '8px',
              backgroundColor: 'rgba(255,255,255,0.14)',
              fontSize: '0.75rem',
              fontWeight: 600,
              marginBottom: '0.9rem',
            }}
          >
            <Sparkles size={13} /> Academic Command Center
          </span>
          <h2 style={{ color: '#FFFFFF', fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.6rem', lineHeight: 1.2 }}>
            Your learning journey, all in one place.
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.95rem', marginBottom: '1.35rem', maxWidth: 540 }}>
            Discover resources, organize your studies, practice concepts, and stay connected with your academic community.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link
              to="/resources"
              className="zy-btn"
              style={{ backgroundColor: '#FFFFFF', color: '#14213D' }}
            >
              Explore Resources <ArrowRight size={16} />
            </Link>
            <Link
              to="/forum"
              className="zy-btn"
              style={{
                backgroundColor: 'rgba(255,255,255,0.14)',
                color: '#FFFFFF',
                borderColor: 'rgba(255,255,255,0.25)',
              }}
            >
              Visit Community
            </Link>
          </div>
        </div>

        {/* Clean Editorial Desk Illustration */}
        <div className="zy-hide-sm" style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <svg
            viewBox="0 0 280 180"
            width="250"
            height="160"
            aria-hidden="true"
            style={{ maxWidth: '100%', height: 'auto' }}
          >
            <rect x="24" y="136" width="232" height="10" rx="5" fill="rgba(255,255,255,0.22)" />
            <rect x="44" y="108" width="52" height="28" rx="4" fill="#EEF4FF" opacity="0.92" />
            <rect x="50" y="100" width="44" height="8" rx="3" fill="#93C5FD" />
            <rect x="114" y="74" width="94" height="62" rx="8" fill="#FFFFFF" opacity="0.95" />
            <rect x="122" y="83" width="78" height="40" rx="4" fill="#DBEAFE" />
            <rect x="130" y="92" width="44" height="5" rx="2.5" fill="#2563EB" />
            <rect x="130" y="102" width="60" height="4" rx="2" fill="#64748B" opacity="0.55" />
            <rect x="130" y="110" width="36" height="4" rx="2" fill="#64748B" opacity="0.45" />
            <path d="M226 136 L226 78 L244 62" stroke="rgba(255,255,255,0.75)" strokeWidth="4" strokeLinecap="round" fill="none" />
            <circle cx="246" cy="60" r="10" fill="#F59E0B" opacity="0.9" />
            <circle cx="72" cy="52" r="18" fill="rgba(255,255,255,0.14)" />
            <path d="M65 52 L70 57 L80 47" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        </div>
      </section>

      {/* Academic Overview Metrics */}
      <div className="zy-grid-4" style={{ marginBottom: '2rem' }}>
        <StatCard
          label="Subjects Enrolled"
          value={subjects.length}
          icon={BookOpen}
          hint={`Semester ${user?.semester || '6'} curriculum`}
          tone="blue"
        />
        <StatCard
          label="Available Resources"
          value={recentFiles.length}
          icon={FileText}
          hint="Verified notes & papers"
          tone="green"
        />
        <StatCard
          label="Completed Quizzes"
          value={completedQuizzes}
          icon={ClipboardCheck}
          hint="Practice assessments"
          tone="purple"
        />
        <StatCard
          label="Learning Progress"
          value={`${learningProgress}%`}
          icon={TrendingUp}
          hint="Keep your streak going"
          tone="amber"
        />
      </div>

      {/* Continue Learning */}
      <section style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: 0 }}>Continue Learning</h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem' }}>Pick up right where you left off in your enrolled subjects.</p>
          </div>
          <Link to="/subjects" className="zy-btn zy-btn-ghost zy-btn-sm" style={{ color: 'var(--primary)' }}>
            All Subjects <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <LoadingSkeleton count={3} />
        ) : continueSubjects.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No subjects enrolled yet"
            description="Browse the subject catalog to start organizing your semester."
            action={<Link to="/subjects" className="zy-btn zy-btn-primary">Browse Subjects</Link>}
          />
        ) : (
          <div className="zy-grid-3">
            {continueSubjects.map((sub, idx) => {
              const pct = [68, 45, 82][idx % 3];
              return (
                <Link
                  key={sub._id}
                  to={`/subjects/${sub._id}`}
                  className="zy-card zy-card-interactive"
                  style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="zy-badge zy-badge-blue" style={{ fontFamily: 'var(--font-mono)' }}>
                      {sub.code || 'SUB'}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Sem {sub.semester || 'N/A'}
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.02rem' }}>{sub.name}</h3>
                  <ProgressIndicator value={pct} label="Subject completion" height={7} />
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Recommended Resources */}
      <section style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: 0 }}>Recommended Resources</h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem' }}>Personalized materials tailored to your semester.</p>
          </div>
          <Link to="/resources" className="zy-btn zy-btn-ghost zy-btn-sm" style={{ color: 'var(--primary)' }}>
            View All <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <LoadingSkeleton count={4} />
        ) : recommendedFiles.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No resources available yet"
            description="Uploaded notes and study guides will appear here."
          />
        ) : (
          <div className="zy-grid-2">
            {recommendedFiles.map((file) => (
              <ResourceCard key={file._id} file={file} />
            ))}
          </div>
        )}
      </section>

      {/* Recent Activity & Upcoming Events */}
      <div className="zy-grid-2">
        <section className="zy-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Recent Activity</h3>
            <Link to="/activity" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>
              View all
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recentFiles.slice(0, 3).map((file) => (
              <Link
                key={file._id}
                to={getFilePath(file)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.65rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg)',
                  textDecoration: 'none',
                }}
              >
                <FileText size={16} color="var(--primary)" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {file.title}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {file.fileType || 'Document'} • {file.subject?.code || 'General'}
                  </div>
                </div>
                <Clock size={14} color="var(--text-muted)" />
              </Link>
            ))}
            <Link
              to="/bookmarks"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.65rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg)',
                textDecoration: 'none',
              }}
            >
              <Bookmark size={16} color="var(--success)" />
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {bookmarksCount} saved resources in Bookmarks
              </div>
            </Link>
            <Link
              to="/forum"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.65rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg)',
                textDecoration: 'none',
              }}
            >
              <MessageSquare size={16} color="var(--purple)" />
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Join discussions in The Zyllabus Common Room
              </div>
            </Link>
          </div>
        </section>

        <section className="zy-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Upcoming Events</h3>
            <Link to="/events" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>
              Explore events
            </Link>
          </div>
          {events.length === 0 ? (
            <div style={{ padding: '1.5rem 0', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
              No upcoming campus events scheduled right now.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {events.map((ev) => (
                <Link
                  key={ev._id}
                  to="/events"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.85rem',
                    padding: '0.7rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg)',
                    textDecoration: 'none',
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '10px',
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <CalendarDays size={18} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-primary)' }}>{ev.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {ev.date ? new Date(ev.date).toLocaleDateString() : 'Upcoming'} • {ev.type || 'Workshop'}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Home;
