import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import DiscussionCard from '../../../components/ui/DiscussionCard';
import EmptyState from '../../../components/ui/EmptyState';

const LatestDiscussions = ({ posts = [] }) => {
  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Latest Discussions</h2>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{posts.length} threads</span>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No discussions in this category yet"
          description="Be the first to start a conversation with your peers."
          action={
            <Link to="/forum/c/general/create" className="zy-btn zy-btn-primary">
              Create Discussion
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {posts.map((post) => (
            <DiscussionCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
};

export default LatestDiscussions;
