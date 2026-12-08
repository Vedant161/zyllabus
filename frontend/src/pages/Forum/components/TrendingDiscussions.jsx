import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, MessageSquare, ArrowBigUp } from 'lucide-react';

const TrendingDiscussions = ({ posts = [] }) => {
  if (!posts || posts.length === 0) return null;

  return (
    <section style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.85rem' }}>
        <Flame size={18} color="var(--warning)" />
        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Trending Discussions</h2>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '1rem',
        }}
      >
        {posts.map((post) => {
          const slug = post.community?.name || 'general';
          const score = post.score ?? ((post.upvotes?.length || 0) - (post.downvotes?.length || 0));
          return (
            <Link
              key={post._id}
              to={`/forum/c/${slug}/p/${post._id}`}
              className="zy-card zy-card-interactive"
              style={{
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
                padding: '1.1rem',
              }}
            >
              <span className="zy-badge zy-badge-blue" style={{ alignSelf: 'flex-start' }}>
                {post.category || post.community?.displayName || slug}
              </span>
              <h3
                style={{
                  fontSize: '0.96rem',
                  fontWeight: 700,
                  margin: 0,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {post.title}
              </h3>
              {(post.body || post.content) && (
                <p
                  style={{
                    fontSize: '0.8rem',
                    margin: 0,
                    color: 'var(--text-secondary)',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {(post.body || post.content).replace(/[#*`>_]/g, '')}
                </p>
              )}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 'auto',
                  paddingTop: '0.55rem',
                  borderTop: '1px solid var(--border)',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span>{post.author?.name || 'Student'}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                    <ArrowBigUp size={14} /> {score}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                    <MessageSquare size={13} /> {post.commentsCount ?? post.commentCount ?? 0}
                  </span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default TrendingDiscussions;
