import React from 'react';

const ForumLayout = ({ children, rightSidebar }) => {
  return (
    <div style={{ paddingTop: '1.5rem', paddingBottom: '3rem', minHeight: '100vh', background: '#F8FAFC' }}>
      <div className="container" style={{ maxWidth: '1200px', display: 'flex', gap: '2rem', margin: '0 auto', padding: '0 1.5rem' }}>
        

        {/* Center Main Content */}
        <div style={{ flex: 1, minWidth: 0, maxWidth: '100%' }}>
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
