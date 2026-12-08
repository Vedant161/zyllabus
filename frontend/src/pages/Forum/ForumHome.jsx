import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import CommunityHero from './components/CommunityHero';
import CommunityCategories from './components/CommunityCategories';
import TrendingDiscussions from './components/TrendingDiscussions';
import LatestDiscussions from './components/LatestDiscussions';
import CommunityRightSidebar from './components/CommunityRightSidebar';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

const ForumHome = () => {
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [latestPosts, setLatestPosts] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All Discussions');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [trendingRes, latestRes, leaderboardRes] = await Promise.allSettled([
          api.get('/forum/posts?sort=hot'),
          api.get('/forum/posts?sort=new'),
          api.get('/social/leaderboard'),
        ]);

        if (trendingRes.status === 'fulfilled') setTrendingPosts((trendingRes.value.data || []).slice(0, 4));
        if (latestRes.status === 'fulfilled') setLatestPosts(latestRes.value.data || []);
        if (leaderboardRes.status === 'fulfilled') setLeaderboard((leaderboardRes.value.data || []).slice(0, 5));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredLatest = useMemo(() => {
    if (activeCategory === 'All Discussions') return latestPosts;
    const catLower = activeCategory.toLowerCase();
    return latestPosts.filter(
      (p) =>
        (p.category || '').toLowerCase().includes(catLower) ||
        (p.community?.displayName || p.community?.name || '').toLowerCase().includes(catLower)
    );
  }, [latestPosts, activeCategory]);

  return (
    <div className="main-content">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 310px',
          gap: '1.5rem',
          alignItems: 'start',
        }}
        className="zy-forum-grid"
      >
        <div style={{ minWidth: 0 }}>
          <CommunityHero />
          <CommunityCategories
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />
          {loading ? (
            <LoadingSkeleton variant="list" count={5} />
          ) : (
            <>
              <TrendingDiscussions posts={trendingPosts} />
              <LatestDiscussions posts={filteredLatest} />
            </>
          )}
        </div>

        <aside className="zy-hide-sm" style={{ position: 'sticky', top: 'calc(var(--header-height) + 1.25rem)' }}>
          <CommunityRightSidebar contributors={leaderboard} />
        </aside>
      </div>
    </div>
  );
};

export default ForumHome;
