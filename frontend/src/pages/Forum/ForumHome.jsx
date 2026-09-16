import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Users, Search, TrendingUp, Sparkles, Clock, Compass } from 'lucide-react';
import api from '../../services/api';
import ForumPostCard from './ForumPostCard';
import CommunityCreateModal from './CommunityCreateModal';
import ForumLayout from './ForumLayout';

const ForumHome = () => {
  const [posts, setPosts] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('hot');
  const [feedType, setFeedType] = useState('home'); // 'home' or 'all'
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    fetchPosts();
    fetchCommunities();
  }, [sort, feedType]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const endpoint = feedType === 'home' ? '/forum/posts/home' : '/forum/posts';
      const res = await api.get(`${endpoint}?sort=${sort}`);
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCommunities = async () => {
    try {
      // Just fetch some top communities for the sidebar
      const res = await api.get('/forum/communities');
      setCommunities(res.data.slice(0, 5)); // show top 5
    } catch (err) {
      console.error(err);
    }
  };

  const rightSidebar = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
          <Compass size={20} color="var(--primary-color)" /> Top Communities
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {communities.map(c => (
            <Link key={c._id} to={`/forum/c/${c.name}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', padding: '0.5rem 0', color: 'var(--text-primary)' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                {c.coverImage ? <img src={c.coverImage} alt="icon" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : 'c/'}
              </div>
              <span style={{ fontWeight: 'bold' }}>c/{c.name}</span>
            </Link>
          ))}
          {communities.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No communities yet.</p>
          )}
        </div>

        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="btn btn-primary" 
          style={{ width: '100%', marginTop: '1.5rem', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
        >
          <Plus size={18} /> Create Community
        </button>
      </div>

      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span>AcadShare © 2026. All rights reserved.</span>
      </div>
    </div>
  );

  return (
    <ForumLayout rightSidebar={rightSidebar}>
      <div style={{ marginBottom: '1.5rem' }}>
        {/* Create Post Input Bar (Reddit Style) */}
        <div className="card" style={{ padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', borderRadius: '4px' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
              {JSON.parse(localStorage.getItem('user'))?.name?.charAt(0) || 'U'}
            </div>
            <input 
              type="text" 
              placeholder="Create Post" 
              className="input-field" 
              style={{ flex: 1, marginBottom: 0, padding: '0.6rem 1rem', background: '#F6F7F8', border: '1px solid #edeff1', borderRadius: '4px' }}
              onClick={() => setIsCreateModalOpen(true)}
              readOnly
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', paddingLeft: '38px' }}>
             <button style={{ flex: 1, background: '#F6F7F8', border: 'none', color: '#4a4a4a', padding: '0.5rem', borderRadius: '9999px', display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', fontWeight: '600' }} onClick={() => setIsCreateModalOpen(true)}>
               <span style={{ fontWeight: 'bold', fontFamily: 'serif', fontSize: '1.1rem' }}>T</span> Text
             </button>
             <button style={{ flex: 1, background: '#F6F7F8', border: 'none', color: '#4a4a4a', padding: '0.5rem', borderRadius: '9999px', display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', fontWeight: '600' }} onClick={() => setIsCreateModalOpen(true)}>
               <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid currentColor', borderRadius: '2px', position: 'relative' }}><span style={{ position: 'absolute', top: '2px', left: '2px', width: '4px', height: '4px', borderRadius: '50%', background: 'currentColor' }}></span></span> Image
             </button>
             <button style={{ flex: 1, background: '#F6F7F8', border: 'none', color: '#4a4a4a', padding: '0.5rem', borderRadius: '9999px', display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', fontWeight: '600' }} onClick={() => setIsCreateModalOpen(true)}>
               <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>🔗</span> Link
             </button>
             <button style={{ flex: 1, background: '#F6F7F8', border: 'none', color: '#4a4a4a', padding: '0.5rem', borderRadius: '9999px', display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', fontWeight: '600' }} onClick={() => setIsCreateModalOpen(true)}>
               <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>📋</span> Poll
             </button>
             <button style={{ background: 'transparent', border: 'none', color: '#878A8C', cursor: 'pointer', padding: '0 0.5rem' }}>•••</button>
          </div>
        </div>

        {/* Sort Controls (Sticky Sort Bar) */}
        <div className="card" style={{ display: 'flex', padding: '0.5rem 1rem', marginBottom: '1rem', borderRadius: '4px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <button 
              className="btn" 
              style={{ background: 'transparent', color: '#1c1c1c', border: 'none', padding: '0.4rem 0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center', fontWeight: '700' }}
            >
              Hot <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
          <div>
             <button style={{ background: 'transparent', border: 'none', color: '#878A8C', cursor: 'pointer' }}>
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
             </button>
          </div>
        </div>

        {/* Post Feed */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading feed...</div>
        ) : posts.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No posts yet. Be the first to share something!
          </div>
        ) : (
          posts.map(post => <ForumPostCard key={post._id} post={post} />)
        )}
      </div>

      {isCreateModalOpen && (
        <CommunityCreateModal 
          onClose={() => setIsCreateModalOpen(false)} 
          onSuccess={() => { setIsCreateModalOpen(false); fetchCommunities(); }} 
        />
      )}
    </ForumLayout>
  );
};

export default ForumHome;
