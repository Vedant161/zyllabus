import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowBigUp, ArrowBigDown, MessageSquare, Bookmark } from 'lucide-react';
import api from '../../services/api';
import UserAvatar from './UserAvatar';
import { useToast } from '../../context/ToastContext';

const DiscussionCard = ({ post, onVoteUpdate }) => {
  const { toast } = useToast();
  const initialScore = post.score ?? ((post.upvotes?.length || 0) - (post.downvotes?.length || 0));
  const [votes, setVotes] = useState(initialScore);
  const [saved, setSaved] = useState(Boolean(post.isSaved));

  const communitySlug = post.community?.name || 'general';
  const postUrl = `/forum/c/${communitySlug}/p/${post._id}`;
  const excerpt = post.body || post.content || '';
  const timeStr = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : 'Recently';

  const handleVote = async (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const action = type === 'up' ? 'upvote' : 'downvote';
      const res = await api.post(`/forum/posts/${post._id}/vote`, { action });
      const nextScore = res.data?.score ?? (type === 'up' ? votes + 1 : votes - 1);
      setVotes(nextScore);
      if (onVoteUpdate) onVoteUpdate(post._id, nextScore);
    } catch {
      toast('Sign in to vote on discussions', 'warning');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await api.post(`/forum/posts/${post._id}/save`);
      const next = res.data?.saved ?? !saved;
      setSaved(next);
      toast(next ? 'Discussion saved' : 'Removed from saved', 'success');
    } catch {
      toast('Could not save discussion', 'error');
    }
  };

  return (
    <div className="zy-card zy-card-interactive" style={{ padding: '1.15rem 1.25rem' }}>
      <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
        <UserAvatar src={post.author?.avatar} name={post.author?.name || 'Student'} size={36} />

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Meta line */}
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {post.author?.name || 'Anonymous'}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>• {timeStr}</span>
            <Link
              to={`/forum/c/${communitySlug}`}
              className="zy-badge zy-badge-blue"
              style={{ textDecoration: 'none', marginLeft: 'auto' }}
            >
              {post.category || post.community?.displayName || communitySlug}
            </Link>
          </div>

          {/* Title & Excerpt */}
          <Link to={postUrl} style={{ textDecoration: 'none' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              {post.title}
            </h3>
            {excerpt && (
              <p
                style={{
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  margin: 0,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {excerpt.replace(/[#*`>_]/g, '')}
              </p>
            )}
          </Link>

          {/* Footer actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.85rem', flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                backgroundColor: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '0.15rem 0.35rem',
              }}
            >
              <button
                type="button"
                onClick={(e) => handleVote(e, 'up')}
                className="zy-btn zy-btn-ghost zy-btn-sm"
                style={{ padding: '0.2rem 0.35rem' }}
                aria-label="Upvote"
              >
                <ArrowBigUp size={16} />
              </button>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{votes}</span>
              <button
                type="button"
                onClick={(e) => handleVote(e, 'down')}
                className="zy-btn zy-btn-ghost zy-btn-sm"
                style={{ padding: '0.2rem 0.35rem' }}
                aria-label="Downvote"
              >
                <ArrowBigDown size={16} />
              </button>
            </div>

            <Link
              to={postUrl}
              className="zy-btn zy-btn-ghost zy-btn-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              <MessageSquare size={15} />
              {post.commentsCount ?? post.commentCount ?? post.comments?.length ?? 0} replies
            </Link>

            <button
              type="button"
              onClick={handleSave}
              className="zy-btn zy-btn-ghost zy-btn-sm"
              style={{ marginLeft: 'auto', color: saved ? 'var(--primary)' : 'var(--text-secondary)' }}
            >
              <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscussionCard;
