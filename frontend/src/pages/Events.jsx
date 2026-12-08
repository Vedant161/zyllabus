import React, { useState, useEffect, useMemo } from 'react';
import { CalendarDays, MapPin, Clock, CheckCircle2, Plus } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';
import SearchBar from '../components/ui/SearchBar';
import CategoryTabs from '../components/ui/CategoryTabs';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';

const EVENT_TYPES = ['All', 'Workshop', 'Webinar', 'Technical Session', 'Career Event'];

const Events = () => {
  const { toast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registered, setRegistered] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zyllabus-registered-events') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    api.get('/forum/events')
      .then((res) => setEvents(res.data || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      const matchesQ = !q || ev.title?.toLowerCase().includes(q) || ev.description?.toLowerCase().includes(q);
      const matchesCat = category === 'All' || (ev.type || 'Workshop').toLowerCase() === category.toLowerCase();
      return matchesQ && matchesCat;
    });
  }, [events, search, category]);

  const handleRegister = (ev) => {
    const next = { ...registered, [ev._id]: true };
    setRegistered(next);
    localStorage.setItem('zyllabus-registered-events', JSON.stringify(next));
    toast(`Registered for ${ev.title}`, 'success');
  };

  return (
    <div className="main-content">
      <PageHeader
        title="Events"
        description="Discover academic workshops, webinars, technical sessions, and career events."
      />

      <div className="zy-card" style={{ padding: '0.9rem 1rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <CategoryTabs tabs={EVENT_TYPES} activeTab={category} onChange={setCategory} />
        <div style={{ width: 260, maxWidth: '100%' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search events..." />
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No upcoming events found"
          description="Check back soon for new workshops, webinars, and campus sessions."
        />
      ) : (
        <div className="zy-grid-3">
          {filtered.map((ev) => {
            const isReg = Boolean(registered[ev._id]);
            return (
              <div key={ev._id} className="zy-card zy-card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="zy-badge zy-badge-blue">{ev.type || 'Workshop'}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {ev.date ? new Date(ev.date).toLocaleDateString() : 'Upcoming'}
                  </span>
                </div>

                <h3 style={{ margin: 0 }}>{ev.title}</h3>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {ev.description || 'Join peers and faculty for an interactive academic session.'}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {ev.time && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={13} /> {ev.time}
                    </span>
                  )}
                  {ev.location && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={13} /> {ev.location}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                  <button type="button" className="zy-btn zy-btn-secondary zy-btn-sm" onClick={() => setSelectedEvent(ev)}>
                    Details
                  </button>
                  <button
                    type="button"
                    className={`zy-btn zy-btn-sm ${isReg ? 'zy-btn-soft' : 'zy-btn-primary'}`}
                    style={{ flex: 1 }}
                    disabled={isReg}
                    onClick={() => handleRegister(ev)}
                  >
                    {isReg && <CheckCircle2 size={14} />}
                    {isReg ? 'Registered' : 'Register'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title}
        subtitle={`${selectedEvent?.type || 'Event'} • ${selectedEvent?.date ? new Date(selectedEvent.date).toLocaleDateString() : 'Upcoming'}`}
        footer={
          selectedEvent && (
            <button
              type="button"
              className="zy-btn zy-btn-primary"
              disabled={Boolean(registered[selectedEvent._id])}
              onClick={() => handleRegister(selectedEvent)}
            >
              {registered[selectedEvent._id] ? 'Registered' : 'Register Now'}
            </button>
          )
        }
      >
        <p style={{ margin: 0, lineHeight: 1.65 }}>
          {selectedEvent?.description || 'Full event agenda and speaker details will be shared with registered students.'}
        </p>
      </Modal>
    </div>
  );
};

export default Events;
