import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader } from 'lucide-react';
import api from '../../services/api';
import ForumPostCard from './ForumPostCard';
import ForumLayout from './ForumLayout';
import CommunitySidebar from './CommunitySidebar';

const CommunityPage = () => {
  const { communityName } = useParams();
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    fetchCommunityAndPosts();
  }, [communityName]);

  const fetchCommunityAndPosts = async () => {
    try {
      setLoading(true);
      const resComm = await api.get(`/forum/communities/${communityName}`);
      setCommunity(resComm.data);

      const resPosts = await api.get(`/forum/posts?communityId=${resComm.data._id}`);
      setPosts(resPosts.data);

      const resMem = await api.get(`/forum/communities/${resComm.data._id}/membership`);
      setIsMember(resMem.data.isMember);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    try {
      const res = await api.post(`/forum/communities/${community._id}/join`);
      setIsMember(res.data.joined);
      setCommunity(prev => ({ ...prev, memberCount: res.data.memberCount }));
    } catch (err) {
      console.error('Failed to join/leave', err);
    }
  };

  if (loading) {
    return <div style={{ paddingTop: '8rem', textAlign: 'center', color: 'var(--text-muted)' }}><Loader className="spin" /> Loading Community...</div>;
  }

  if (!community) {
    return <div style={{ paddingTop: '8rem', textAlign: 'center', color: '#ef4444' }}>Community not found.</div>;
  }

  const rightSidebar = <CommunitySidebar community={community} onJoinToggle={handleJoin} isMember={isMember} />;

  return (
    <ForumLayout rightSidebar={rightSidebar}>
      <div style={{ marginBottom: '1rem', borderRadius: '4px', overflow: 'hidden', background: '#FFFFFF', border: '1px solid #edeff1' }}>
        {/* Banner */}
        <div style={{ height: '80px', background: community.bannerImage ? `url(${community.bannerImage}) center/cover` : '#3b82f6' }} />
        
        {/* Header Content */}
        <div style={{ padding: '0 1.5rem 1rem 1.5rem', display: 'flex', alignItems: 'flex-start', gap: '1rem', position: 'relative' }}>
          <div style={{ 
            width: '72px', height: '72px', borderRadius: '50%', background: '#10b981', 
            border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', 
            fontSize: '1.75rem', color: '#FFFFFF', fontWeight: 'bold', marginTop: '-16px', overflow: 'hidden'
          }}>
            {community.coverImage ? <img src={community.coverImage} alt="icon" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : community.name.charAt(0).toUpperCase()}
          </div>
          
          <div style={{ flex: 1, marginTop: '12px' }}>
            <h1 style={{ margin: '0 0 0.25rem 0', fontSize: '1.75rem', fontWeight: '700', color: '#1c1c1c' }}>{community.name}</h1>
            <p style={{ margin: 0, color: '#878A8C', fontSize: '0.9rem', fontWeight: '700' }}>r/{community.name}</p>
          </div>
        </div>
      </div>

      {/* Main Feed Create Post Bar */}
      <div className="card" style={{ padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', borderRadius: '4px' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
            {JSON.parse(localStorage.getItem('user'))?.name?.charAt(0) || 'U'}
          </div>
          <Link to={`/forum/c/${community.name}/create`} className="input-field" style={{ flex: 1, marginBottom: 0, padding: '0.6rem 1rem', background: '#F6F7F8', border: '1px solid #edeff1', borderRadius: '4px', textDecoration: 'none', color: '#878A8C' }}>
            Create Post
          </Link>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', paddingLeft: '38px' }}>
           <Link to={`/forum/c/${community.name}/create`} style={{ flex: 1, background: '#F6F7F8', border: 'none', color: '#4a4a4a', padding: '0.5rem', borderRadius: '9999px', display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', fontWeight: '600', textDecoration: 'none' }}>
             <span style={{ fontWeight: 'bold', fontFamily: 'serif', fontSize: '1.1rem' }}>T</span> Text
           </Link>
           <Link to={`/forum/c/${community.name}/create`} style={{ flex: 1, background: '#F6F7F8', border: 'none', color: '#4a4a4a', padding: '0.5rem', borderRadius: '9999px', display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', fontWeight: '600', textDecoration: 'none' }}>
             <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid currentColor', borderRadius: '2px', position: 'relative' }}><span style={{ position: 'absolute', top: '2px', left: '2px', width: '4px', height: '4px', borderRadius: '50%', background: 'currentColor' }}></span></span> Image
           </Link>
           <Link to={`/forum/c/${community.name}/create`} style={{ flex: 1, background: '#F6F7F8', border: 'none', color: '#4a4a4a', padding: '0.5rem', borderRadius: '9999px', display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', fontWeight: '600', textDecoration: 'none' }}>
             <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>🔗</span> Link
           </Link>
           <Link to={`/forum/c/${community.name}/create`} style={{ flex: 1, background: '#F6F7F8', border: 'none', color: '#4a4a4a', padding: '0.5rem', borderRadius: '9999px', display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', fontWeight: '600', textDecoration: 'none' }}>
             <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>📋</span> Poll
           </Link>
           <button style={{ background: 'transparent', border: 'none', color: '#878A8C', cursor: 'pointer', padding: '0 0.5rem' }}>•••</button>
        </div>
      </div>

      {/* Main Feed */}
      {posts.length === 0 ? (
         <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
           There are no posts in this community yet.
         </div>
      ) : (
        posts.map(post => <ForumPostCard key={post._id} post={post} />)
      )}
    </ForumLayout>
  );
};

export default CommunityPage;
