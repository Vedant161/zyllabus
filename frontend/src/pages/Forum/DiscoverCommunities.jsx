import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Users, Search } from 'lucide-react';
import api from '../../services/api';
import ForumLayout from './ForumLayout';

const DiscoverCommunities = () => {
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const res = await api.get('/forum/communities');
        setCommunities(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCommunities();
  }, []);

  const filtered = communities.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase()));

  return (
    <ForumLayout>
      <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h1 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '2rem' }}>
          <Compass size={28} color="var(--primary-color)" /> Discover Communities
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '2rem' }}>
          Find communities that match your interests.
        </p>

        <div style={{ position: 'relative', marginBottom: '2rem' }}>
          <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search communities..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
            style={{ width: '100%', paddingLeft: '3rem', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {loading ? (
            <div style={{ color: 'var(--text-muted)' }}>Loading...</div>
          ) : filtered.length === 0 ? (
            <div style={{ color: 'var(--text-muted)' }}>No communities found.</div>
          ) : (
            filtered.map(c => (
              <div key={c._id} className="card" style={{ padding: '1.5rem', background: 'var(--bg-glass-strong)', border: '1px solid var(--glass-border-focus)', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    {c.coverImage ? <img src={c.coverImage} alt="icon" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : 'c/'}
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>c/{c.name}</h3>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                      <Users size={14} /> {c.members?.length || 0} Members
                    </div>
                  </div>
                </div>
                
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', flex: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {c.description}
                </p>

                <Link to={`/forum/c/${c.name}`} className="btn btn-primary" style={{ marginTop: '1rem', width: '100%', textAlign: 'center' }}>
                  Visit Community
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </ForumLayout>
  );
};

export default DiscoverCommunities;
