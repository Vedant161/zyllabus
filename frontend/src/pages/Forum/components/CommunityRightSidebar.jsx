import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, CalendarDays, Award, Quote, ArrowRight } from 'lucide-react';
import api from '../../../services/api';
import UserAvatar from '../../../components/ui/UserAvatar';

const CommunityRightSidebar = ({ contributors = [] }) => {
  const [communities, setCommunities] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get('/forum/communities').then((r) => setCommunities((r.data || []).slice(0, 4))).catch(() => {});
    api.get('/forum/events').then((r) => setEvents((r.data || []).slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Find Your People */}
      <div className="zy-card" style={{ padding: '1.15rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Users size={16} color="var(--primary)" /> Find Your People
          </h3>
          <Link to="/forum/explore" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>
            Explore
          </Link>
        </div>
        <p style={{ fontSize: '0.8rem', marginBottom: '0.85rem' }}>
          Join subject-specific groups and connect with students sharing your academic interests.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {communities.length === 0 ? (
            <Link to="/forum/explore" className="zy-btn zy-btn-soft zy-btn-sm">
              Discover Communities <ArrowRight size={14} />
            </Link>
          ) : (
            communities.map((c) => (
              <Link
                key={c._id}
                to={`/forum/c/${c.name}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.5rem 0.65rem',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg)',
                  textDecoration: 'none',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                }}
              >
                <span>{c.displayName || c.name}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{c.memberCount || 1} members</span>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Upcoming Community Events */}
      <div className="zy-card" style={{ padding: '1.15rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <CalendarDays size={16} color="var(--success)" /> Upcoming Events
          </h3>
          <Link to="/events" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>
            All
          </Link>
        </div>
        {events.length === 0 ? (
          <p style={{ fontSize: '0.8rem', margin: 0, color: 'var(--text-muted)' }}>No upcoming events scheduled.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {events.map((ev) => (
              <div key={ev._id} style={{ padding: '0.6rem 0.7rem', borderRadius: '8px', backgroundColor: 'var(--bg)' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>{ev.title}</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  {ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'} {ev.time ? `• ${ev.time}` : ''}
                </div>
                <Link to="/events" style={{ display: 'inline-block', marginTop: '0.35rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>
                  Register →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Contributors */}
      <div className="zy-card" style={{ padding: '1.15rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Award size={16} color="var(--warning)" /> Top Contributors
          </h3>
          <Link to="/leaderboard" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>
            Leaderboard
          </Link>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {contributors.length === 0 ? (
            <p style={{ fontSize: '0.8rem', margin: 0, color: 'var(--text-muted)' }}>Leaderboard updating soon.</p>
          ) : (
            contributors.map((c, idx) => (
              <div key={c._id || idx} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', width: 16 }}>#{idx + 1}</span>
                <UserAvatar src={c.avatar} name={c.name} size={30} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.name}
                  </div>
                </div>
                <span className="zy-badge zy-badge-amber">{c.points || c.reputation || 0} pts</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Community Quote */}
      <div className="zy-card" style={{ padding: '1.15rem', backgroundColor: 'var(--bg-secondary)', borderColor: 'transparent' }}>
        <Quote size={18} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
        <p style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
          "Education is not the filling of a pail, but the lighting of a fire."
        </p>
        <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)' }}>— W.B. Yeats</div>
      </div>
    </div>
  );
};

export default CommunityRightSidebar;
