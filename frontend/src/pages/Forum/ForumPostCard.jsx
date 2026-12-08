import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronUp, ChevronDown, MessageSquare, ExternalLink, Image as ImageIcon, Share, Bookmark, Pin, Lock, MoreHorizontal } from 'lucide-react';
import api from '../../services/api';

const ForumPostCard = ({ post, onVote }) => {
  const [localScore, setLocalScore] = useState(post.score);
  const [upvotes, setUpvotes] = useState(post.upvotes || []);
  const [downvotes, setDownvotes] = useState(post.downvotes || []);
  const [isSaved, setIsSaved] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(post.body || '');
  const [pollData, setPollData] = useState(post.pollOptions || []);
  
  const currentUserId = JSON.parse(localStorage.getItem('user'))?._id;
  
  const hasUpvoted = currentUserId && upvotes.includes(currentUserId);
  const hasDownvoted = currentUserId && downvotes.includes(currentUserId);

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

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/forum/posts/${post._id}`, { body: editBody });
      setIsEditing(false);
      post.body = editBody;
    } catch (err) {
      console.error('Edit failed', err);
    }
  };

  const handlePollVote = async (e, optionId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUserId) return;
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
    if (lowerTag.includes('announcement') || lowerTag.includes('resource')) return '#10b981';
    if (lowerTag.includes('question')) return '#3b82f6';
    if (lowerTag.includes('discussion')) return '#8b5cf6';
    return '#878A8C';
  };

  const authorAvatar = post.author?.avatar || 'https://randomuser.me/api/portraits/lego/1.jpg';
  const postUrl = post.community ? `/forum/c/${post.community.name}/p/${post._id}` : `/forum/p/${post._id}`;

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      borderRadius: '12px',
      padding: '1.5rem',
      marginBottom: '1rem',
      border: '1px solid #E2E8F0',
      transition: 'box-shadow 0.2s'
    }}
    onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)'}
    onMouseOut={(e) => e.currentTarget.style.boxShadow = 'none'}
    >
      {/* Header Info */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.8rem', color: '#64748B' }}>
          {post.community && (
            <>
              <Link to={`/forum/c/${post.community.name}`} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: '700', color: '#1E293B', textDecoration: 'none' }} onClick={(e) => e.stopPropagation()}>
                c/{post.community.name}
              </Link>
              <span>•</span>
            </>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <img src={authorAvatar} alt="author" style={{ width: '20px', height: '20px', borderRadius: '50%' }} />
            <span style={{ fontWeight: '600', color: '#334155' }}>{post.author?.name || 'Unknown'}</span>
          </div>
          <span>•</span>
          <span>{getRelativeTime(post.createdAt)}</span>
          
          {post.isPinned && <Pin size={12} color="#10B981" style={{ marginLeft: '0.25rem' }} />}
          {post.isLocked && <Lock size={12} color="#EF4444" style={{ marginLeft: '0.25rem' }} />}
        </div>
        
        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
          <MoreHorizontal size={18} />
        </button>
      </div>

      <Link to={postUrl} style={{ textDecoration: 'none', color: 'inherit' }}>
        {/* Title */}
        <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1.25rem', fontWeight: '700', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {post.title}
          {post.tag && (
            <span style={{ fontSize: '0.7rem', background: getTagColor(post.tag), color: 'white', padding: '0.15rem 0.5rem', borderRadius: '12px', fontWeight: '600', letterSpacing: '0.5px' }}>
              {post.tag}
            </span>
          )}
        </h3>
        
        {/* Body Content */}
        {(post.type === 'text' || post.type === 'media' || !post.type) && (
          isEditing ? (
            <div onClick={e => e.stopPropagation()} style={{ marginBottom: '1rem' }}>
              <textarea 
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                style={{ width: '100%', minHeight: '100px', resize: 'vertical', fontSize: '0.9rem', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0' }}
              />
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button onClick={handleEditSubmit} style={{ padding: '0.4rem 1rem', background: '#2563EB', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>Save</button>
                <button onClick={() => setIsEditing(false)} style={{ padding: '0.4rem 1rem', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
              </div>
            </div>
          ) : post.body ? (
            <p style={{ color: '#334155', fontSize: '0.95rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
              {post.body}
            </p>
          ) : null
        )}

        {/* Link Post */}
        {post.type === 'link' && post.linkUrl && (
          <a href={post.linkUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#2563EB', textDecoration: 'none', fontSize: '0.95rem', fontWeight: '600' }} onClick={(e) => e.stopPropagation()}>
            <ExternalLink size={16} /> {post.linkUrl}
          </a>
        )}

        {/* Media Post */}
        {post.type === 'media' && post.mediaUrl && (
          <div style={{ marginBottom: '1rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
            {post.mediaUrl.match(/\.(jpeg|jpg|gif|png)$/) != null ? (
              <img src={post.mediaUrl} alt="Post media" style={{ width: '100%', maxHeight: '450px', objectFit: 'contain', background: '#F8FAFC' }} />
            ) : (
              <a href={post.mediaUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', background: '#F8FAFC', color: '#1E293B', textDecoration: 'none', fontWeight: '600' }} onClick={(e) => e.stopPropagation()}>
                <ImageIcon size={20} /> View Attached Media
              </a>
            )}
          </div>
        )}

        {/* Poll Post */}
        {post.type === 'poll' && pollData && pollData.length > 0 && (
          <div onClick={(e) => e.stopPropagation()} style={{ marginBottom: '1rem', background: '#F8FAFC', borderRadius: '8px', padding: '1.25rem', border: '1px solid #E2E8F0' }}>
             {pollData.map(option => {
               const totalVotes = pollData.reduce((sum, opt) => sum + opt.votes, 0);
               const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
               const hasVotedThis = currentUserId && option.voters?.includes(currentUserId);
               return (
                 <div key={option._id} style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button 
                      onClick={(e) => handlePollVote(e, option._id)}
                      style={{ flex: 1, padding: '0.75rem 1rem', background: hasVotedThis ? '#EFF6FF' : '#FFFFFF', border: `1px solid ${hasVotedThis ? '#3B82F6' : '#E2E8F0'}`, borderRadius: '6px', cursor: 'pointer', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', overflow: 'hidden' }}
                    >
                       <span style={{ position: 'relative', zIndex: 2, fontWeight: hasVotedThis ? '700' : '600', color: hasVotedThis ? '#1D4ED8' : '#334155' }}>{option.text}</span>
                       {totalVotes > 0 && <span style={{ position: 'relative', zIndex: 2, fontSize: '0.85rem', color: '#64748B', fontWeight: '600' }}>{percentage}%</span>}
                       {totalVotes > 0 && (
                         <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${percentage}%`, background: hasVotedThis ? '#DBEAFE' : '#F1F5F9', zIndex: 1, transition: 'width 0.3s ease' }}></div>
                       )}
                    </button>
                 </div>
               );
             })}
             <div style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.75rem', fontWeight: '600' }}>
               {pollData.reduce((sum, opt) => sum + opt.votes, 0)} total votes
             </div>
          </div>
        )}
      </Link>

      {/* Action Row - Horizontal bottom */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', borderTop: '1px solid #F1F5F9', paddingTop: '1rem' }}>
        
        {/* Voting Box */}
        <div style={{ display: 'flex', alignItems: 'center', background: '#F1F5F9', borderRadius: '99px', padding: '0.2rem 0.5rem' }}>
          <button 
            onClick={(e) => handleVote(e, 'upvote')}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: hasUpvoted ? '#EF4444' : '#64748B', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
          >
            <ChevronUp size={20} strokeWidth={hasUpvoted ? 3 : 2} />
          </button>
          <span style={{ fontWeight: '700', fontSize: '0.9rem', color: hasUpvoted ? '#EF4444' : hasDownvoted ? '#3B82F6' : '#1E293B', padding: '0 0.5rem' }}>
            {localScore}
          </span>
          <button 
            onClick={(e) => handleVote(e, 'downvote')}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: hasDownvoted ? '#3B82F6' : '#64748B', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
          >
            <ChevronDown size={20} strokeWidth={hasDownvoted ? 3 : 2} />
          </button>
        </div>

        {/* Comments */}
        <Link to={postUrl} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748B', fontSize: '0.9rem', textDecoration: 'none', padding: '0.4rem 0.75rem', borderRadius: '99px', fontWeight: '600', transition: 'background-color 0.2s' }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F1F5F9'}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <MessageSquare size={18} /> {post.commentCount || 0}
        </Link>

        {/* Save */}
        <button onClick={handleSave} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isSaved ? '#3B82F6' : '#64748B', fontSize: '0.9rem', padding: '0.4rem 0.75rem', borderRadius: '99px', border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: '600', transition: 'background-color 0.2s' }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F1F5F9'}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <Bookmark size={18} fill={isSaved ? '#3B82F6' : 'none'} color={isSaved ? '#3B82F6' : '#64748B'} /> Save
        </button>
        
        {/* Share */}
        <button style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748B', fontSize: '0.9rem', padding: '0.4rem 0.75rem', borderRadius: '99px', border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: '600', transition: 'background-color 0.2s' }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F1F5F9'}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <Share size={18} /> Share
        </button>

      </div>
    </div>
  );
};

export default ForumPostCard;
