import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader, ChevronUp, ChevronDown, MessageSquare, ExternalLink, Image as ImageIcon, CornerDownRight, MinusSquare, PlusSquare, Pin, Lock, Edit3, Share, Bookmark, MoreHorizontal } from 'lucide-react';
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

  const authorAvatar = comment.author?.avatar || 'https://randomuser.me/api/portraits/lego/1.jpg';

  return (
    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', paddingLeft: comment.parentComment ? '2rem' : '0' }}>
      
      {/* Flattened comment threading style (no harsh vertical line) */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <img src={authorAvatar} alt="avatar" style={{ width: '28px', height: '28px', borderRadius: '50%', cursor: 'pointer', opacity: isCollapsed ? 0.6 : 1 }} onClick={() => setIsCollapsed(!isCollapsed)} />
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: '#1E293B', fontWeight: '700' }}>{comment.author?.name || '[deleted]'}</span>
          <span>•</span>
          <span>{getRelativeTime(comment.createdAt)}</span>
          <button onClick={() => setIsCollapsed(!isCollapsed)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}>
            {isCollapsed ? <PlusSquare size={14} /> : <MinusSquare size={14} />}
          </button>
        </div>
        
        {!isCollapsed && (
          <>
            {isEditing ? (
              <form onSubmit={submitEdit} style={{ marginBottom: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <textarea 
                  value={editInput} onChange={(e) => setEditInput(e.target.value)}
                  style={{ minHeight: '60px', resize: 'vertical', fontSize: '0.9rem', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', width: '100%' }} autoFocus
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" disabled={!editInput.trim()} style={{ padding: '0.3rem 0.8rem', background: '#2563EB', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>Save</button>
                  <button type="button" onClick={() => setIsEditing(false)} style={{ padding: '0.3rem 0.8rem', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>Cancel</button>
                </div>
              </form>
            ) : (
              <p style={{ margin: '0 0 0.75rem 0', color: '#334155', fontSize: '0.95rem', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                {localBody}
              </p>
            )}
            
            {/* Horizontal Vote/Action bar for comments */}
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                <button onClick={() => handleVote('upvote')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: hasUpvoted ? '#EF4444' : '#94A3B8', display: 'flex', alignItems: 'center', padding: '0.2rem' }}>
                  <ChevronUp size={18} strokeWidth={hasUpvoted ? 3 : 2} />
                </button>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: hasUpvoted ? '#EF4444' : hasDownvoted ? '#3B82F6' : '#64748B' }}>
                  {localScore}
                </span>
                <button onClick={() => handleVote('downvote')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: hasDownvoted ? '#3B82F6' : '#94A3B8', display: 'flex', alignItems: 'center', padding: '0.2rem' }}>
                  <ChevronDown size={18} strokeWidth={hasDownvoted ? 3 : 2} />
                </button>
              </div>
              
              <button onClick={() => setIsReplying(!isReplying)} style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <MessageSquare size={14} /> Reply
              </button>
              
              {isAuthor && !isEditing && (
                <button onClick={() => setIsEditing(true)} style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Edit3 size={14} /> Edit
                </button>
              )}
            </div>

            {isReplying && (
              <form onSubmit={submitReply} style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <textarea 
                  value={replyBody} onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="What are your thoughts?"
                  style={{ minHeight: '80px', resize: 'vertical', width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.9rem' }} autoFocus
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button type="button" onClick={() => setIsReplying(false)} style={{ padding: '0.4rem 1rem', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" disabled={!replyBody.trim()} style={{ padding: '0.4rem 1rem', background: '#2563EB', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' }}>Reply</button>
                </div>
              </form>
            )}

            {/* Render children recursively */}
            {childComments.length > 0 && (
              <div style={{ marginTop: '0.5rem', borderLeft: '1px solid #F1F5F9' }}>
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
  
  const getRelativeTime = (dateString) => {
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const daysDifference = Math.round((new Date(dateString) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysDifference === 0) return 'today';
    return rtf.format(-daysDifference, 'day');
  };

  const getTagColor = (tag) => {
    const lowerTag = (tag || '').toLowerCase();
    if (lowerTag.includes('announcement') || lowerTag.includes('resource')) return '#10b981';
    if (lowerTag.includes('question')) return '#3b82f6';
    if (lowerTag.includes('discussion')) return '#8b5cf6';
    return '#878A8C';
  };

  if (loading) return <div style={{ paddingTop: '8rem', textAlign: 'center', color: '#64748B' }}><Loader className="spin" /> Loading Post...</div>;
  if (!post) return <div style={{ paddingTop: '8rem', textAlign: 'center', color: '#EF4444' }}>Post not found.</div>;

  const hasUpvoted = currentUserId && post.upvotes.includes(currentUserId);
  const hasDownvoted = currentUserId && post.downvotes.includes(currentUserId);
  const authorAvatar = post.author?.avatar || 'https://randomuser.me/api/portraits/lego/1.jpg';

  // Top level comments only
  const rootComments = comments.filter(c => !c.parentComment);

  return (
    <ForumLayout>
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #E2E8F0' }}>
        
        {/* Header Info - Flat Layout */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.85rem', color: '#64748B' }}>
            {post.community && (
              <>
                <Link to={`/forum/c/${post.community.name}`} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: '700', color: '#1E293B', textDecoration: 'none' }}>
                  c/{post.community.name}
                </Link>
                <span>•</span>
              </>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <img src={authorAvatar} alt="author" style={{ width: '24px', height: '24px', borderRadius: '50%' }} />
              <span style={{ fontWeight: '600', color: '#334155' }}>{post.author?.name || 'Unknown'}</span>
            </div>
            <span>•</span>
            <span>{getRelativeTime(post.createdAt)}</span>
            
            {post.isPinned && <Pin size={14} color="#10B981" style={{ marginLeft: '0.25rem' }} />}
            {post.isLocked && <Lock size={14} color="#EF4444" style={{ marginLeft: '0.25rem' }} />}
          </div>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
            <MoreHorizontal size={20} />
          </button>
        </div>

        {/* Title */}
        <h1 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', lineHeight: '1.3' }}>
          {post.title}
          {post.tag && (
            <span style={{ fontSize: '0.75rem', background: getTagColor(post.tag), color: 'white', padding: '0.2rem 0.6rem', borderRadius: '12px', fontWeight: '600', letterSpacing: '0.5px' }}>
              {post.tag}
            </span>
          )}
        </h1>

        {/* Mod Tools */}
        {post.community && currentUserId && (post.community.creator === currentUserId) && (
          <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#F8FAFC', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #F1F5F9' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748B' }}>MOD TOOLS:</span>
            
            {editingTag ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  value={tagInput} 
                  onChange={(e) => setTagInput(e.target.value)} 
                  placeholder="Tag Name" 
                  style={{ padding: '0.3rem 0.6rem', margin: 0, fontSize: '0.8rem', width: '120px', borderRadius: '6px', border: '1px solid #E2E8F0' }} 
                />
                <button onClick={handleSetTag} style={{ padding: '0.3rem 0.8rem', background: '#2563EB', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}>Save</button>
                <button onClick={() => setEditingTag(false)} style={{ padding: '0.3rem 0.8rem', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
              </div>
            ) : (
              <button onClick={() => { setTagInput(post.tag || ''); setEditingTag(true); }} style={{ padding: '0.4rem 0.8rem', background: '#FFFFFF', color: '#334155', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}>
                {post.tag ? 'Edit Tag' : 'Add Tag'}
              </button>
            )}
            
            <button onClick={() => handleModAction('pin')} style={{ padding: '0.4rem 0.8rem', background: '#FFFFFF', color: '#334155', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}>
              {post.isPinned ? 'Unpin Post' : 'Pin Post'}
            </button>
            <button onClick={() => handleModAction('lock')} style={{ padding: '0.4rem 0.8rem', background: '#FFFFFF', color: post.isLocked ? '#10B981' : '#EF4444', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}>
              {post.isLocked ? 'Unlock Comments' : 'Lock Comments'}
            </button>
          </div>
        )}

        {/* Content */}
        {(post.type === 'text' || post.type === 'media' || !post.type) && post.body && (
          <div style={{ color: '#334155', fontSize: '1rem', lineHeight: '1.6', whiteSpace: 'pre-wrap', marginBottom: '1.25rem' }}>
            {post.body}
          </div>
        )}

        {/* External Link */}
        {post.type === 'link' && post.linkUrl && (
          <a href={post.linkUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.25rem', padding: '1rem', width: '100%', background: '#EFF6FF', color: '#2563EB', textDecoration: 'none', borderRadius: '8px', fontWeight: '600' }}>
            <ExternalLink size={18} /> Open Link
          </a>
        )}

        {/* Media */}
        {post.type === 'media' && post.mediaUrl && (
          <div style={{ marginBottom: '1.25rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
            {post.mediaUrl.match(/\.(jpeg|jpg|gif|png)$/) != null ? (
              <img src={post.mediaUrl} alt="Post media" style={{ width: '100%', objectFit: 'contain', background: '#F8FAFC' }} />
            ) : (
              <a href={post.mediaUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '2rem', background: '#F8FAFC', color: '#1E293B', textDecoration: 'none', fontWeight: '600' }}>
                <ImageIcon size={24} /> View Attached File
              </a>
            )}
          </div>
        )}

        {/* Action Row - Horizontal bottom */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', borderTop: '1px solid #F1F5F9', paddingTop: '1.25rem' }}>
          {/* Voting Box */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#F1F5F9', borderRadius: '99px', padding: '0.2rem 0.5rem' }}>
            <button 
              onClick={() => handlePostVote('upvote')}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: hasUpvoted ? '#EF4444' : '#64748B', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
            >
              <ChevronUp size={20} strokeWidth={hasUpvoted ? 3 : 2} />
            </button>
            <span style={{ fontWeight: '700', fontSize: '0.9rem', color: hasUpvoted ? '#EF4444' : hasDownvoted ? '#3B82F6' : '#1E293B', padding: '0 0.5rem' }}>
              {post.score}
            </span>
            <button 
              onClick={() => handlePostVote('downvote')}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: hasDownvoted ? '#3B82F6' : '#64748B', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
            >
              <ChevronDown size={20} strokeWidth={hasDownvoted ? 3 : 2} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748B', fontSize: '0.9rem', padding: '0.4rem 0.75rem', borderRadius: '99px', fontWeight: '600' }}>
            <MessageSquare size={18} /> {comments.length} Comments
          </div>

          <button style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748B', fontSize: '0.9rem', padding: '0.4rem 0.75rem', borderRadius: '99px', border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: '600' }}>
            <Bookmark size={18} /> Save
          </button>
          
          <button style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748B', fontSize: '0.9rem', padding: '0.4rem 0.75rem', borderRadius: '99px', border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: '600' }}>
            <Share size={18} /> Share
          </button>
        </div>
      </div>

      {/* Comment Box */}
      <div style={{ marginBottom: '2rem' }}>
        {post.isLocked ? (
          <div style={{ padding: '1.5rem', textAlign: 'center', color: '#EF4444', background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '12px' }}>
            <Lock size={24} style={{ marginBottom: '0.5rem' }} />
            <p style={{ margin: 0, fontWeight: '700' }}>Comments are locked for this post.</p>
          </div>
        ) : (
          <>
            <p style={{ color: '#1E293B', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
              Comment as {JSON.parse(localStorage.getItem('user'))?.name || 'User'}
            </p>
            <form onSubmit={handleMainCommentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <textarea 
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="What are your thoughts?"
                style={{ width: '100%', minHeight: '120px', resize: 'vertical', padding: '1rem', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '0.95rem' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" disabled={!commentBody.trim()} style={{ padding: '0.5rem 1.5rem', background: '#2563EB', color: 'white', border: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: '700', cursor: 'pointer', opacity: !commentBody.trim() ? 0.6 : 1 }}>Comment</button>
              </div>
            </form>
          </>
        )}
      </div>

      {/* Comment List */}
      <div style={{ paddingTop: '1rem' }}>
        {rootComments.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#94A3B8', fontWeight: '600' }}>No comments yet.</div>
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
