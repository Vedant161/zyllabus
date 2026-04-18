import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useLocation } from 'react-router-dom';

const MainLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  // Close sidebar on navigation
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location]);

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  const isAuthPage = ['/login', '/register'].includes(location.pathname);
  const isStudyRoom = location.pathname.startsWith('/study-room/');

  if (isAuthPage) {
    return <>{children}</>;
  }

  // Study room has its own complex fullscreen-style UI
  if (isStudyRoom) {
     return <div className="app-layout">{children}</div>;
  }

  return (
    <div className={`app-layout ${isSidebarOpen ? 'sidebar-active' : ''}`}>
      <Navbar toggleSidebar={toggleSidebar} />
      <div className="main-content">
        <Sidebar aria-expanded={isSidebarOpen} />
        <main className="page-content">
          {children}
        </main>
      </div>
      
      {/* Mobile Drawer Overlay */}
      <div 
        className="mobile-overlay" 
        onClick={() => setIsSidebarOpen(false)}
      />
    </div>
  );
};

export default MainLayout;
