import React from 'react';
import ForumSidebar from './ForumSidebar';

const ForumLayout = ({ children, rightSidebar }) => {
  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 1.5rem)', minHeight: '100vh', background: 'var(--bg-main)' }}>
      <div className="container" style={{ maxWidth: '1440px', display: 'flex', gap: '2rem', margin: '0 auto', padding: '0 1rem' }}>
        
        {/* Left Nav (Sticky) */}
        <div style={{ width: '250px', flexShrink: 0, display: 'none' }} className="d-lg-block">
          <div style={{ position: 'sticky', top: 'calc(var(--header-height) + 1.5rem)', maxHeight: 'calc(100vh - var(--header-height) - 3rem)', overflowY: 'auto' }}>
            <ForumSidebar />
          </div>
        </div>

        {/* Center Main Content */}
        <div style={{ flex: 1, minWidth: 0, maxWidth: rightSidebar ? 'calc(100% - 250px - 320px - 4rem)' : '100%' }}>
          {children}
        </div>

        {/* Right Sidebar (Optional, Sticky) */}
        {rightSidebar && (
          <div style={{ width: '320px', flexShrink: 0, display: 'none' }} className="d-md-block">
            <div style={{ position: 'sticky', top: 'calc(var(--header-height) + 1.5rem)', maxHeight: 'calc(100vh - var(--header-height) - 3rem)', overflowY: 'auto', paddingBottom: '2rem' }}>
              {rightSidebar}
            </div>
          </div>
        )}
        
      </div>
      
      <style>{`
        @media (max-width: 1024px) { .d-lg-block { display: none !important; } }
        @media (min-width: 1025px) { .d-lg-block { display: block !important; } }
        @media (max-width: 768px) { .d-md-block { display: none !important; } }
        @media (min-width: 769px) { .d-md-block { display: block !important; } }
        /* Hide scrollbar for sidebars but keep functionality */
        .d-lg-block > div::-webkit-scrollbar, .d-md-block > div::-webkit-scrollbar {
          width: 0px;
          background: transparent;
        }
      `}</style>
    </div>
  );
};

export default ForumLayout;
