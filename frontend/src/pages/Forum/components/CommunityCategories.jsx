import React from 'react';
import CategoryTabs from '../../../components/ui/CategoryTabs';

export const COMMUNITY_CATEGORIES = [
  'All Discussions',
  'Study Help',
  'Career & Internships',
  'Projects',
  'Exams',
  'Life @ College',
  'Tech Talks',
  'Off Topic',
];

const CommunityCategories = ({ activeCategory = 'All Discussions', onSelectCategory }) => {
  return (
    <div className="zy-card" style={{ padding: '0.65rem 0.9rem', marginBottom: '1.25rem' }}>
      <CategoryTabs
        tabs={COMMUNITY_CATEGORIES}
        activeTab={activeCategory}
        onChange={onSelectCategory}
      />
    </div>
  );
};

export default CommunityCategories;
