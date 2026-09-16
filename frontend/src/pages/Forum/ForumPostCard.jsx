import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowDown, MessageSquare, ExternalLink, Image as ImageIcon, Share, Bookmark, Flag, Pin, Lock, MoreHorizontal } from 'lucide-react';
import api from '../../services/api';

const ForumPostCard = ({ post, onVote }) => {
  const [localScore, setLocalScore] = useState(post.score);
  const [upvotes, setUpvotes] = useState(post.upvotes || []);
  const [downvotes, setDownvotes] = useState(post.downvotes || []);
  const [isSaved, setIsSaved] = useState(false); // Can be initialized from user context if available
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(post.body || '');
  const [pollData, setPollData] = useState(post.pollOptions || []);
  
  const currentUserId = JSON.parse(localStorage.getItem('user'))?._id;
  
  const hasUpvoted = currentUserId && upvotes.includes(currentUserId);
  const hasDownvoted = currentUserId && downvotes.includes(currentUserId);
  const isAuthor = currentUserId && post.author?._id === currentUserId;

  const handleVote = async (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      let action = type;
      if (type === 'upvote' && hasUpvoted) action = 'none';
      if (type === 'downvote' && hasDownvoted) action = 'none';

      const res = await api.post(`/forum/posts/${post._id}/vote`, { action });
      setLocalScore(res.data.score);
      setUpvotes(res.data.upvotes);
      setDownvotes(res.data.downvotes);
      if (onVote) onVote(post._id, res.data);
    } catch (err) {
      console.error('Vote failed', err);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await api.post(`/forum/posts/${post._id}/save`);
      setIsSaved(res.data.saved);
    } catch (err) {
      console.error('Save failed', err);
    }
  };

  const handlePollVote = async (e, optionId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUserId) return; // Need auth
    try {
      const res = await api.post(`/forum/posts/${post._id}/poll/${optionId}`);
      setPollData(res.data.pollOptions);
    } catch (err) {
      console.error('Poll vote failed', err);
    }
  };

  const getRelativeTime = (dateString) => {
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const daysDifference = Math.round((new Date(dateString) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysDifference === 0) {
      const hoursDifference = Math.round((new Date() - new Date(dateString)) / (1000 * 60 * 60));
      return hoursDifference === 0 ? 'just now' : rtf.format(-hoursDifference, 'hour');
    }
    return rtf.format(-daysDifference, 'day');
  };

  const getTagColor = (tag) => {
    const lowerTag = (tag || '').toLowerCase();
    if (lowerTag.includes('announcement') || lowerTag.includes('resource')) return '#10b981'; // Green
    if (lowerTag.includes('question')) return '#3b82f6'; // Blue
    if (lowerTag.includes('discussion')) return '#8b5cf6'; // Purple
    return '#878A8C';
  };

  return (
    <div className="card" style={{ padding: 0, marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', overflow: 'hidden', textDecoration: 'none', color: 'inherit' }}>
      
      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '0.75rem 1rem', background: '#FFFFFF' }}>
        
        {post.isPinned && (
           <div style={{ fontSize: '0.75rem', color: '#878A8C', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.5rem' }}>
             <Pin size={14} color="#10b981" /> Pinned by moderators
           </div>
        )}

        <div style={{ fontSize: '0.75rem', color: '#878A8C', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
          {post.community && (
            <Link to={`/forum/c/${post.community.name}`} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: '700', color: '#1c1c1c', textDecoration: 'none' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 'bold' }}>
                {post.community.coverImage ? <img src={post.community.coverImage} alt="icon" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : post.community.name.charAt(0).toUpperCase()}
              </div>
              r/{post.community.name}
            </Link>
          )}
          {post.community && <span>•</span>}
          <span>Posted by u/{post.author?.name || 'Unknown'}</span>
          
          {/* Mock Role Badge */}
          {['Mod_Ananya', 'HelpNerd', 'StudyWithMe'].includes(post.author?.name) && post.author?.name !== 'StudyWithMe' && (
             <span style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '4px', background: '#10b981', color: '#ffffff', fontWeight: '600', marginLeft: '0.2rem' }}>Moderator</span>
          )}

          <span style={{ color: '#878A8C' }}>• {getRelativeTime(post.createdAt)}</span>
          
          {post.isLocked && <Lock size={12} color="#ef4444" style={{ marginLeft: '0.25rem' }} />}
          
          <div style={{ flex: 1 }}></div>
          <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#878A8C' }}>
             <MoreHorizontal size={18} />
          </button>
        </div>

        <Link to={post.community ? `/forum/c/${post.community.name}/p/${post._id}` : `/forum/p/${post._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <h3 style={{ margin: '0.25rem 0 0.5rem 0', fontSize: '1.25rem', fontWeight: '600', color: '#1c1c1c', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {post.title}
            {post.tag && (
              <span style={{ fontSize: '0.7rem', background: getTagColor(post.tag), color: 'white', padding: '0.15rem 0.5rem', borderRadius: '12px', fontWeight: '600', marginLeft: '0.25rem', letterSpacing: '0.5px' }}>
                {post.tag}
              </span>
            )}
          </h3>
          
          {(post.type === 'text' || post.type === 'media' || !post.type) && (
            isEditing ? (
              <div onClick={e => e.stopPropagation()} style={{ marginTop: '0.5rem' }}>
                <textarea 
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  className="input-field"
                  style={{ width: '100%', minHeight: '100px', resize: 'vertical', fontSize: '0.9rem' }}
                />
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button onClick={handleEditSubmit} className="btn btn-primary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Save</button>
                  <button onClick={() => setIsEditing(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Cancel</button>
                </div>
              </div>
            ) : post.body ? (
              <p style={{ color: '#4a4a4a', fontSize: '0.95rem', marginTop: '0.25rem', marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                {post.body}
              </p>
            ) : null
          )}

          {post.type === 'link' && post.linkUrl && (
            <a href={post.linkUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', marginBottom: '0.75rem', color: '#3b82f6', textDecoration: 'none', fontSize: '0.95rem' }} onClick={(e) => e.stopPropagation()}>
              <ExternalLink size={16} /> {post.linkUrl}
            </a>
          )}

          {post.type === 'media' && post.mediaUrl && (
            <div style={{ marginTop: '0.5rem', marginBottom: '0.75rem', borderRadius: '4px', overflow: 'hidden', border: '1px solid #edeff1' }}>
              {post.mediaUrl.match(/\.(jpeg|jpg|gif|png)$/) != null ? (
                <img src={post.mediaUrl} alt="Post media" style={{ width: '100%', maxHeight: '450px', objectFit: 'contain', background: '#F6F7F8' }} />
              ) : (
                <a href={post.mediaUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', background: '#F6F7F8', color: '#1c1c1c', textDecoration: 'none' }} onClick={(e) => e.stopPropagation()}>
                  <ImageIcon size={20} /> View Attached Media
                </a>
              )}
            </div>
          )}

          {post.type === 'poll' && pollData && pollData.length > 0 && (
            <div onClick={(e) => e.stopPropagation()} style={{ marginTop: '0.5rem', marginBottom: '0.75rem', background: '#FFFFFF', borderRadius: '4px', padding: '1rem', border: '1px solid #edeff1' }}>
               {pollData.map(option => {
                 const totalVotes = pollData.reduce((sum, opt) => sum + opt.votes, 0);
                 const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
                 const hasVotedThis = currentUserId && option.voters?.includes(currentUserId);
                 return (
                   <div key={option._id} style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <button 
                        onClick={(e) => handlePollVote(e, option._id)}
                        style={{ flex: 1, padding: '0.6rem 1rem', background: hasVotedThis ? '#eef2ff' : '#FFFFFF', border: `1px solid ${hasVotedThis ? '#3b82f6' : '#edeff1'}`, borderRadius: '4px', cursor: 'pointer', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', overflow: 'hidden' }}
                      >
                         <span style={{ position: 'relative', zIndex: 2, fontWeight: hasVotedThis ? '700' : '500', color: hasVotedThis ? '#3b82f6' : '#1c1c1c' }}>{option.text}</span>
                         {totalVotes > 0 && <span style={{ position: 'relative', zIndex: 2, fontSize: '0.85rem', color: '#878A8C', fontWeight: '600' }}>{percentage}%</span>}
                         {totalVotes > 0 && (
                           <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${percentage}%`, background: hasVotedThis ? '#eef2ff' : '#F6F7F8', zIndex: 1, borderRight: '1px solid rgba(0,0,0,0.05)' }}></div>
                         )}
                      </button>
                   </div>
                 );
               })}
               <div style={{ fontSize: '0.85rem', color: '#878A8C', marginTop: '0.75rem', fontWeight: '500' }}>
                 {pollData.reduce((sum, opt) => sum + opt.votes, 0)} votes
               </div>
            </div>
          )}
        </Link>

        {/* Action Row */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem', alignItems: 'center' }}>
          
          {/* Voting Box */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#F6F7F8', borderRadius: '9999px', padding: '0.25rem 0.5rem' }}>
            <button 
              onClick={(e) => handleVote(e, 'upvote')}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: hasUpvoted ? '#ff4500' : '#878A8C', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.25rem' }}
            >
              <ArrowUp size={18} strokeWidth={hasUpvoted ? 2.5 : 2} />
            </button>
            <span style={{ fontWeight: '700', fontSize: '0.85rem', color: hasUpvoted ? '#ff4500' : hasDownvoted ? '#7193ff' : '#1c1c1c', padding: '0 0.25rem' }}>
              {localScore}
            </span>
            <button 
              onClick={(e) => handleVote(e, 'downvote')}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: hasDownvoted ? '#7193ff' : '#878A8C', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.25rem' }}
            >
              <ArrowDown size={18} strokeWidth={hasDownvoted ? 2.5 : 2} />
            </button>
          </div>

          {/* Comments */}
          <Link to={post.community ? `/forum/c/${post.community.name}/p/${post._id}` : `/forum/p/${post._id}`} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#878A8C', fontSize: '0.85rem', textDecoration: 'none', padding: '0.35rem 0.6rem', borderRadius: '9999px', fontWeight: '600', background: '#F6F7F8' }}>
            <MessageSquare size={16} strokeWidth={2.5} /> {post.commentCount || 0}
          </Link>

          {/* Share */}
          <button style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#878A8C', fontSize: '0.85rem', background: '#F6F7F8', padding: '0.35rem 0.6rem', borderRadius: '9999px', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
            <Share size={16} strokeWidth={2.5} /> Share
          </button>

          {/* Save */}
          <button onClick={handleSave} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isSaved ? '#3b82f6' : '#878A8C', fontSize: '0.85rem', background: '#F6F7F8', padding: '0.35rem 0.6rem', borderRadius: '9999px', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
            <Bookmark size={16} fill={isSaved ? '#3b82f6' : 'none'} strokeWidth={2.5} /> Save
          </button>

          {/* More */}
          <button style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#878A8C', fontSize: '0.85rem', background: '#F6F7F8', padding: '0.35rem 0.6rem', borderRadius: '9999px', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
            <MoreHorizontal size={16} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForumPostCard;
