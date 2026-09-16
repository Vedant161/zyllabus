import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, TrendingUp, BarChart2, Shield, Mail, Plus, Star, Book, HelpCircle, FileText, Users, Loader } from 'lucide-react';
import api from '../../services/api';

const ForumSidebar = () => {
  const [joinedCommunities, setJoinedCommunities] = useState([]);
  const [starredCommunities, setStarredCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem('user')) || {};

  useEffect(() => {
    const fetchJoined = async () => {
      try {
        const res = await api.get('/forum/communities/joined');
        setJoinedCommunities(res.data);
        // Assuming we populated starredCommunities in User or we mock it for now based on what's available
        // For accurate tracking, would fetch user profile, but we'll manage local state for toggling.
        if (user.starredCommunities) {
           setStarredCommunities(user.starredCommunities);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchJoined();
  }, []);

  const toggleStar = async (e, communityId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await api.post(`/forum/communities/${communityId}/star`);
      if (res.data.starred) {
        setStarredCommunities([...starredCommunities, communityId]);
      } else {
        setStarredCommunities(starredCommunities.filter(id => id !== communityId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const navLinkStyle = (path) => ({
    display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 1rem',
    borderRadius: '8px', textDecoration: 'none', fontSize: '0.9rem',
    color: '#1c1c1c',
    background: location.pathname === path ? '#F6F7F8' : 'transparent',
    fontWeight: location.pathname === path ? '600' : '400',
    transition: 'background 0.2s'
  });

  const sectionHeaderStyle = {
    fontSize: '0.7rem', fontWeight: '700', color: '#878A8C', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem', paddingLeft: '1rem', marginTop: '1.5rem'
  };

  return (
    <div style={{ padding: '0 0.5rem', height: '100%' }}>
      {/* Top Nav Links */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
        <Link to="/forum" style={navLinkStyle('/forum')}><Home size={20} /> Home</Link>
        <Link to="/forum/popular" style={navLinkStyle('/forum/popular')}><TrendingUp size={20} /> Popular</Link>
        <Link to="/forum/all" style={navLinkStyle('/forum/all')}><BarChart2 size={20} /> All</Link>
      </div>

      {/* Moderation Section */}
      <div style={sectionHeaderStyle}>Moderation</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
        <Link to="/forum/modqueue" style={navLinkStyle('/forum/modqueue')}><Shield size={20} /> Mod Queue</Link>
        <Link to="/forum/modmail" style={navLinkStyle('/forum/modmail')}><Mail size={20} /> Mod Mail</Link>
        {/* Placeholder for moderated communities, ideally filtered from joinedCommunities */}
        <Link to="/forum/c/AcadShareMod" style={navLinkStyle('/forum/c/AcadShareMod')}>
          <Shield size={20} color="var(--status-success)" /> r/AcadShare Mod
          <Star size={16} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
        </Link>
      </div>

      {/* Communities Section */}
      <div style={{ ...sectionHeaderStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingRight: '1rem' }}>
        COMMUNITIES
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
        <Link to="/forum/create-community" style={navLinkStyle('/forum/create-community')} onClick={(e) => { e.preventDefault(); document.dispatchEvent(new CustomEvent('openCreateCommunityModal')); }}>
          <Plus size={20} /> Create a community
        </Link>
        
        {loading ? (
          <div style={{ padding: '0.5rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}><Loader size={14} className="spin" /> Loading...</div>
        ) : (
          joinedCommunities.map(c => {
            const isStarred = starredCommunities.includes(c._id);
            return (
              <Link key={c._id} to={`/forum/c/${c.name}`} style={{ ...navLinkStyle(`/forum/c/${c.name}`), paddingRight: '0.5rem' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                  {c.coverImage ? <img src={c.coverImage} alt="icon" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : c.name.charAt(0).toUpperCase()}
                </div>
                <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>r/{c.name}</span>
                <button onClick={(e) => toggleStar(e, c._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem' }}>
                  <Star size={16} fill={isStarred ? 'var(--primary-color)' : 'transparent'} color={isStarred ? 'var(--primary-color)' : 'var(--text-muted)'} />
                </button>
              </Link>
            )
          })
        )}
      </div>

      {/* Resources Section */}
      <div style={sectionHeaderStyle}>Resources</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
        <Link to="/forum/wiki" style={navLinkStyle('/forum/wiki')}><Book size={20} /> Wiki</Link>
        <Link to="/forum/guide" style={navLinkStyle('/forum/guide')}><HelpCircle size={20} /> User Guide</Link>
        <Link to="/forum/help" style={navLinkStyle('/forum/help')}><FileText size={20} /> Help Center</Link>
        <Link to="/forum/directory" style={navLinkStyle('/forum/directory')}><Users size={20} /> Community Directory</Link>
      </div>
    </div>
  );
};

export default ForumSidebar;
