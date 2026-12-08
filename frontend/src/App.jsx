import React, { useContext, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Upload from './pages/Upload';
import FileDetails from './pages/FileDetails';
import Profile from './pages/Profile';
import Landing from './pages/Landing';
import Documentation from './pages/Documentation';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Pricing from './pages/Pricing';
import Support from './pages/Support';
import Leaderboard from './pages/Leaderboard';
import VoiceNote from './pages/VoiceNote';
import Mentorship from './pages/Mentorship';
import Subjects from './pages/Subjects';
import SubjectWorkspace from './pages/SubjectWorkspace';
import AcademicResources from './pages/AcademicResources';
import Notes from './pages/Notes';
import Practice from './pages/Practice';
import Bookmarks from './pages/Bookmarks';
import Activity from './pages/Activity';
import Progress from './pages/Progress';
import Events from './pages/Events';
import Settings from './pages/Settings';
import GenericFileList from './pages/GenericFileList';

// Forum
import ForumHome from './pages/Forum/ForumHome';
import CommunityPage from './pages/Forum/CommunityPage';
import PostCreate from './pages/Forum/PostCreate';
import PostView from './pages/Forum/PostView';
import DiscoverCommunities from './pages/Forum/DiscoverCommunities';

import AdminApp from './admin/AdminApp';
import TopNav from './components/TopNav';
import Sidebar from './components/Sidebar';
import './index.css';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  if (
    allowedRoles &&
    !allowedRoles.includes(user.role) &&
    !['System Root', 'Admin', 'super-admin', 'Super-Admin', 'SuperAdmin'].includes(user.role)
  ) {
    return <Navigate to="/" />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // B2B White-labeling support
  useEffect(() => {
    if (user?.institution?.branding?.primaryColor) {
      const color = user.institution.branding.primaryColor;
      document.documentElement.style.setProperty('--primary', color);
      document.documentElement.style.setProperty('--primary-color', color);
    } else {
      document.documentElement.style.setProperty('--primary', '#2563EB');
      document.documentElement.style.setProperty('--primary-color', '#2563EB');
    }
  }, [user]);

  const executiveRoles = ['Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD'];
  const isAdminRoute = location.pathname.startsWith('/admin');
  const showShell = user && !isAdminRoute;

  return (
    <div className={showShell ? 'app-layout' : 'guest-layout'}>
      {showShell && (
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="main-content-wrapper">
        {showShell && <TopNav onOpenMobile={() => setMobileMenuOpen(true)} />}

        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />

          <Route path="/" element={!user ? <Landing /> : <Home />} />

          <Route path="/documentation" element={<Documentation />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/support" element={<Support />} />
          <Route path="/pricing" element={<Pricing />} />

          <Route path="/subjects" element={<PrivateRoute><Subjects /></PrivateRoute>} />
          <Route path="/subjects/:id" element={<PrivateRoute><SubjectWorkspace /></PrivateRoute>} />
          <Route path="/resources" element={<PrivateRoute><AcademicResources /></PrivateRoute>} />
          <Route path="/files/:id" element={<PrivateRoute><FileDetails /></PrivateRoute>} />
          <Route
            path="/library"
            element={
              <PrivateRoute>
                <GenericFileList
                  title="My Library"
                  subtitle="Files you have uploaded and shared with peers"
                  apiEndpoint={`/files?uploaderId=${user?._id}`}
                  emptyMessage="You haven't uploaded any files yet."
                />
              </PrivateRoute>
            }
          />
          <Route path="/notes" element={<PrivateRoute><Notes /></PrivateRoute>} />
          <Route path="/practice" element={<PrivateRoute><Practice /></PrivateRoute>} />
          <Route path="/bookmarks" element={<PrivateRoute><Bookmarks /></PrivateRoute>} />
          <Route path="/activity" element={<PrivateRoute><Activity /></PrivateRoute>} />
          <Route path="/progress" element={<PrivateRoute><Progress /></PrivateRoute>} />
          <Route path="/leaderboard" element={<PrivateRoute><Leaderboard /></PrivateRoute>} />
          <Route path="/mentorship" element={<PrivateRoute><Mentorship /></PrivateRoute>} />
          <Route path="/events" element={<PrivateRoute><Events /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
          <Route path="/voice-note" element={<PrivateRoute><VoiceNote /></PrivateRoute>} />

          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/user/:id" element={<PrivateRoute><Profile /></PrivateRoute>} />

          <Route
            path="/upload"
            element={
              <PrivateRoute allowedRoles={['Contributor', 'System Root', 'Admin', ...executiveRoles]}>
                <Upload />
              </PrivateRoute>
            }
          />

          <Route path="/forum" element={<PrivateRoute><ForumHome /></PrivateRoute>} />
          <Route path="/forum/explore" element={<PrivateRoute><DiscoverCommunities /></PrivateRoute>} />
          <Route path="/forum/c/:communityName" element={<PrivateRoute><CommunityPage /></PrivateRoute>} />
          <Route path="/forum/c/:communityName/create" element={<PrivateRoute><PostCreate /></PrivateRoute>} />
          <Route path="/forum/c/:communityName/p/:postId" element={<PrivateRoute><PostView /></PrivateRoute>} />

          <Route
            path="/admin/*"
            element={
              <PrivateRoute allowedRoles={['System Root', 'B2B Executive', 'Content Moderator']}>
                <AdminApp />
              </PrivateRoute>
            }
          />

          <Route path="/nexus" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <AppRoutes />
          </Router>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
