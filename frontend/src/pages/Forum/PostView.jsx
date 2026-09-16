import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader, ArrowUp, ArrowDown, MessageSquare, ExternalLink, Image as ImageIcon, CornerDownRight, MinusSquare, PlusSquare, Pin, Lock, Edit3 } from 'lucide-react';
import api from '../../services/api';
import ForumLayout from './ForumLayout';

const CommentItem = ({ comment, allComments, onReplySubmit }) => {
  const [localScore, setLocalScore] = useState(comment.score);
  const [upvotes, setUpvotes] = useState(comment.upvotes || []);
  const [downvotes, setDownvotes] = useState(comment.downvotes || []);
  const [isReplying, setIsReplying] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [localBody, setLocalBody] = useState(comment.body);
  const [isEditing, setIsEditing] = useState(false);
  const [editInput, setEditInput] = useState(comment.body);
  
  const currentUserId = JSON.parse(localStorage.getItem('user'))?._id;
  const isAuthor = currentUserId && comment.author?._id === currentUserId;
  
  const hasUpvoted = currentUserId && upvotes.includes(currentUserId);
  const hasDownvoted = currentUserId && downvotes.includes(currentUserId);

  // Find children comments
  const childComments = allComments.filter(c => c.parentComment === comment._id);

  const handleVote = async (type) => {
    try {
      let action = type;
      if (type === 'upvote' && hasUpvoted) action = 'none';
      if (type === 'downvote' && hasDownvoted) action = 'none';

      const res = await api.post(`/forum/comments/${comment._id}/vote`, { action });
      setLocalScore(res.data.score);
      setUpvotes(res.data.upvotes);
      setDownvotes(res.data.downvotes);
    } catch (err) {
      console.error('Vote failed', err);
    }
  };

  const getRelativeTime = (dateString) => {
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const daysDifference = Math.round((new Date(dateString) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysDifference === 0) return 'today';
    return rtf.format(daysDifference, 'day');
  };

  const submitReply = async (e) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    await onReplySubmit(replyBody, comment._id);
    setIsReplying(false);
    setReplyBody('');
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editInput.trim()) return;
    try {
      await api.put(`/forum/comments/${comment._id}`, { body: editInput });
      setLocalBody(editInput);
      setIsEditing(false);
    } catch (err) {
      console.error('Edit failed', err);
    }
  };

  return (
    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', paddingLeft: comment.parentComment ? '0.5rem' : '0' }}>
      {/* Left threading line */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', opacity: isCollapsed ? 0.6 : 1 }} onClick={() => setIsCollapsed(!isCollapsed)}>
        <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
          {comment.author?.name ? comment.author.name.charAt(0) : '?'}
        </div>
        {!isCollapsed && childComments.length > 0 && (
          <div 
            className="thread-line"
            style={{ width: '2px', background: 'var(--glass-border-focus)', flex: 1, minHeight: '30px', marginTop: '0.5rem', transition: 'var(--transition)' }}
            onMouseEnter={(e) => e.target.style.background = 'var(--primary-color)'}
            onMouseLeave={(e) => e.target.style.background = 'var(--glass-border-focus)'}
          ></div>
        )}
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{comment.author?.name || '[deleted]'}</span>
          <span>•</span>
          <span>{getRelativeTime(comment.createdAt)}</span>
          <button onClick={() => setIsCollapsed(!isCollapsed)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}>
            {isCollapsed ? <PlusSquare size={14} /> : <MinusSquare size={14} />}
          </button>
        </div>
        
        {!isCollapsed && (
          <>
            {isEditing ? (
              <form onSubmit={submitEdit} style={{ marginBottom: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <textarea 
                  value={editInput} onChange={(e) => setEditInput(e.target.value)}
                  className="input-field" style={{ minHeight: '60px', resize: 'vertical', fontSize: '0.9rem', padding: '0.5rem' }} autoFocus
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" disabled={!editInput.trim()} className="btn btn-primary" style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}>Save</button>
                  <button type="button" onClick={() => setIsEditing(false)} className="btn btn-secondary" style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}>Cancel</button>
                </div>
              </form>
            ) : (
              <p style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                {localBody}
              </p>
            )}
            
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <button onClick={() => handleVote('upvote')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: hasUpvoted ? 'var(--primary-color)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <ArrowUp size={16} />
              </button>
              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: hasUpvoted ? 'var(--primary-color)' : hasDownvoted ? '#ef4444' : 'var(--text-primary)' }}>
                {localScore}
              </span>
              <button onClick={() => handleVote('downvote')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: hasDownvoted ? '#ef4444' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <ArrowDown size={16} />
              </button>
              
              <button onClick={() => setIsReplying(!isReplying)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.25rem', marginLeft: '0.5rem' }}>
                <MessageSquare size={14} /> Reply
              </button>
              
              {isAuthor && !isEditing && (
                <button onClick={() => setIsEditing(true)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                  Edit
                </button>
              )}
            </div>

            {isReplying && (
              <form onSubmit={submitReply} style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <textarea 
                  value={replyBody} onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="What are your thoughts?" className="input-field"
                  style={{ minHeight: '80px', resize: 'vertical' }} autoFocus
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button type="button" onClick={() => setIsReplying(false)} className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
                  <button type="submit" disabled={!replyBody.trim()} className="btn btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>Reply</button>
                </div>
              </form>
            )}

            {/* Render children recursively */}
            {childComments.length > 0 && (
              <div style={{ marginTop: '0.5rem', paddingLeft: '1rem', borderLeft: '1px solid var(--glass-border-focus)' }}>
                {childComments.map(child => (
                  <CommentItem key={child._id} comment={child} allComments={allComments} onReplySubmit={onReplySubmit} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const PostView = () => {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentBody, setCommentBody] = useState('');
  const [editingTag, setEditingTag] = useState(false);
  const [tagInput, setTagInput] = useState('');
  
  const currentUserId = JSON.parse(localStorage.getItem('user'))?._id;

  useEffect(() => {
    fetchPostAndComments();
  }, [postId]);

  const fetchPostAndComments = async () => {
    try {
      setLoading(true);
      const resPost = await api.get(`/forum/posts/${postId}`);
      setPost(resPost.data);
      const resComments = await api.get(`/forum/posts/${postId}/comments`);
      setComments(resComments.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePostVote = async (type) => {
    try {
      const hasUpvoted = currentUserId && post.upvotes.includes(currentUserId);
      const hasDownvoted = currentUserId && post.downvotes.includes(currentUserId);
      let action = type;
      if (type === 'upvote' && hasUpvoted) action = 'none';
      if (type === 'downvote' && hasDownvoted) action = 'none';

      const res = await api.post(`/forum/posts/${postId}/vote`, { action });
      setPost(prev => ({ ...prev, score: res.data.score, upvotes: res.data.upvotes, downvotes: res.data.downvotes }));
    } catch (err) {
      console.error('Vote failed', err);
    }
  };

  const handleSetTag = async () => {
    try {
      const res = await api.put(`/forum/posts/${postId}/tag`, { tag: tagInput });
      setPost(prev => ({ ...prev, tag: res.data.tag }));
      setEditingTag(false);
    } catch (err) {
      console.error('Set tag failed', err);
    }
  };

  const handleModAction = async (actionType) => {
    try {
      const payload = {};
      if (actionType === 'pin') payload.isPinned = !post.isPinned;
      if (actionType === 'lock') payload.isLocked = !post.isLocked;
      const res = await api.put(`/forum/posts/${postId}/mod`, payload);
      setPost(prev => ({ ...prev, isPinned: res.data.isPinned, isLocked: res.data.isLocked }));
    } catch (err) {
      console.error('Mod action failed', err);
    }
  };

  const submitComment = async (body, parentCommentId = null) => {
    try {
      const res = await api.post(`/forum/posts/${postId}/comments`, { body, parentComment: parentCommentId });
      setComments(prev => [...prev, res.data]);
    } catch (err) {
      console.error('Comment failed', err);
    }
  };

  const handleMainCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    submitComment(commentBody);
    setCommentBody('');
  };

  if (loading) return <div style={{ paddingTop: '8rem', textAlign: 'center', color: 'var(--text-muted)' }}><Loader className="spin" /> Loading Post...</div>;
  if (!post) return <div style={{ paddingTop: '8rem', textAlign: 'center', color: '#ef4444' }}>Post not found.</div>;

  const hasUpvoted = currentUserId && post.upvotes.includes(currentUserId);
  const hasDownvoted = currentUserId && post.downvotes.includes(currentUserId);

  // Top level comments only
  const rootComments = comments.filter(c => !c.parentComment);

  return (
    <ForumLayout>
      <div className="card" style={{ display: 'flex', gap: '1rem', padding: '1.5rem', marginBottom: '2rem' }}>
        {/* Voting Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', width: '40px' }}>
          <button onClick={() => handlePostVote('upvote')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: hasUpvoted ? 'var(--primary-color)' : 'var(--text-muted)' }}>
            <ArrowUp size={24} />
          </button>
          <span style={{ fontWeight: 'bold', fontSize: '1rem', color: hasUpvoted ? 'var(--primary-color)' : hasDownvoted ? '#ef4444' : 'var(--text-primary)' }}>
            {post.score}
          </span>
          <button onClick={() => handlePostVote('downvote')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: hasDownvoted ? '#ef4444' : 'var(--text-muted)' }}>
            <ArrowDown size={24} />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {post.community && (
              <Link to={`/forum/c/${post.community.name}`} style={{ fontWeight: 'bold', color: 'var(--text-primary)', textDecoration: 'none' }}>
                c/{post.community.name}
              </Link>
            )}
            <span>•</span>
            <span>Posted by {post.author?.name || 'Unknown'}</span>
          </div>

            <h1 style={{ margin: '0.5rem 0', fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {post.title}
              {post.tag && (
                <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', background: 'var(--primary-color)', color: 'white', padding: '0.2rem 0.6rem', borderRadius: '12px', fontWeight: 'bold' }}>
                  {post.tag}
                </span>
              )}
              {post.isPinned && <Pin size={20} color="var(--status-warning)" />}
              {post.isLocked && <Lock size={20} color="var(--status-error)" />}
            </h1>
            
            {post.community && currentUserId && (post.community.creator === currentUserId) && (
              <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-glass-strong)', padding: '0.5rem 1rem', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>MOD TOOLS:</span>
                
                {editingTag ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <input 
                      type="text" 
                      value={tagInput} 
                      onChange={(e) => setTagInput(e.target.value)} 
                      placeholder="Tag Name" 
                      className="input-field" 
                      style={{ padding: '0.2rem 0.5rem', margin: 0, fontSize: '0.8rem', width: '120px' }} 
                    />
                    <button onClick={handleSetTag} className="btn btn-primary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>Save</button>
                    <button onClick={() => setEditingTag(false)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>Cancel</button>
                  </div>
                ) : (
                  <button onClick={() => { setTagInput(post.tag || ''); setEditingTag(true); }} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                    {post.tag ? 'Edit Tag' : 'Add Tag'}
                  </button>
                )}
                
                <button onClick={() => handleModAction('pin')} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                  {post.isPinned ? 'Unpin Post' : 'Pin Post'}
                </button>
                <button onClick={() => handleModAction('lock')} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', color: post.isLocked ? 'var(--status-success)' : 'var(--status-error)' }}>
                  {post.isLocked ? 'Unlock Comments' : 'Lock Comments'}
                </button>
              </div>
            )}
            
            {(post.type === 'text' || post.type === 'media') && post.body && (
              <div style={{ color: 'var(--text-primary)', fontSize: '1rem', lineHeight: '1.6', whiteSpace: 'pre-wrap', marginBottom: '0.5rem' }}>
                {post.body}
              </div>
            )}

          {post.type === 'link' && post.linkUrl && (
            <a href={post.linkUrl} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '0.5rem', padding: '1rem', width: '100%' }}>
              <ExternalLink size={18} /> Open Link
            </a>
          )}

          {post.type === 'media' && post.mediaUrl && (
            <div style={{ marginTop: '0.75rem', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
              {post.mediaUrl.match(/\.(jpeg|jpg|gif|png)$/) != null ? (
                <img src={post.mediaUrl} alt="Post media" style={{ width: '100%', objectFit: 'contain', background: 'var(--bg-glass-strong)' }} />
              ) : (
                <a href={post.mediaUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '2rem', background: 'var(--bg-glass-strong)', color: 'var(--text-primary)', textDecoration: 'none' }}>
                  <ImageIcon size={24} /> View Attached File
                </a>
              )}
            </div>
          )}
          
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MessageSquare size={16} /> {comments.length} Comments</div>
          </div>
        </div>
      </div>

      {/* Comment Box */}
      <div style={{ marginBottom: '2rem' }}>
        {post.isLocked ? (
          <div className="card" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--status-error)', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <Lock size={24} style={{ marginBottom: '0.5rem' }} />
            <p style={{ margin: 0, fontWeight: 'bold' }}>Comments are locked for this post.</p>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              Comment as {JSON.parse(localStorage.getItem('user'))?.name || 'User'}
            </p>
            <form onSubmit={handleMainCommentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <textarea 
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="What are your thoughts?"
                className="input-field"
                style={{ minHeight: '120px', resize: 'vertical' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" disabled={!commentBody.trim()} className="btn btn-primary">Comment</button>
              </div>
            </form>
          </>
        )}
      </div>

      {/* Comment List */}
      <div style={{ paddingTop: '1rem' }}>
        {rootComments.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No comments yet.</div>
        ) : (
          rootComments.map(comment => (
            <CommentItem key={comment._id} comment={comment} allComments={comments} onReplySubmit={submitComment} />
          ))
        )}
      </div>

    </ForumLayout>
  );
};

export default PostView;
