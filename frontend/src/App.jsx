import React, { useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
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

// Forum
import ForumHome from './pages/Forum/ForumHome';
import CommunityPage from './pages/Forum/CommunityPage';
import PostCreate from './pages/Forum/PostCreate';
import PostView from './pages/Forum/PostView';
import DiscoverCommunities from './pages/Forum/DiscoverCommunities';

import AdminApp from './admin/AdminApp';
import Navbar from './components/Navbar';
import './index.css';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  // Admins bypass role checks naturally
  if (allowedRoles && !allowedRoles.includes(user.role) && !['System Root', 'Admin', 'super-admin', 'Super-Admin', 'SuperAdmin'].includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  // Apply B2B White-labeling if applicable
  useEffect(() => {
    // B2B White-labeling: Apply institution's primary color
    if (user && user.institution && user.institution.branding && user.institution.branding.primaryColor) {
      document.documentElement.style.setProperty('--primary-color', user.institution.branding.primaryColor);
      // Generate a slightly transparent version for glows/borders
      const hex = user.institution.branding.primaryColor.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      document.documentElement.style.setProperty('--primary-light', `rgba(${r}, ${g}, ${b}, 0.2)`);
    } else {
      // Default to blue
      document.documentElement.style.setProperty('--primary-color', '#3b82f6');
      document.documentElement.style.setProperty('--primary-light', 'rgba(59, 130, 246, 0.2)');
    }
  }, [user]);

  const executiveRoles = ['Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD'];
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="app-layout">
      {user && !isAdminRoute && <Navbar />}
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
        
        <Route path="/" element={!user ? <Landing /> : <Home />} />
        
        <Route path="/documentation" element={<Documentation />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/support" element={<Support />} />
        <Route path="/pricing" element={<Pricing />} />

        <Route path="/files/:id" element={
          <PrivateRoute>
            <FileDetails />
          </PrivateRoute>
        } />

        <Route path="/profile" element={
          <PrivateRoute>
            <Profile />
          </PrivateRoute>
        } />

        <Route path="/user/:id" element={
          <PrivateRoute>
            <Profile />
          </PrivateRoute>
        } />

        <Route path="/upload" element={
          <PrivateRoute allowedRoles={['Contributor', ...executiveRoles]}>
            <Upload />
          </PrivateRoute>
        } />

        <Route path="/admin/*" element={
          <PrivateRoute allowedRoles={['System Root', 'B2B Executive', 'Content Moderator']}>
            <AdminApp />
          </PrivateRoute>
        } />

        <Route path="/leaderboard" element={
          <PrivateRoute>
            <Leaderboard />
          </PrivateRoute>
        } />

        <Route path="/voice-note" element={
          <PrivateRoute>
            <VoiceNote />
          </PrivateRoute>
        } />

        <Route path="/mentorship" element={
          <PrivateRoute>
            <Mentorship />
          </PrivateRoute>
        } />

        <Route path="/forum" element={
          <PrivateRoute>
            <ForumHome />
          </PrivateRoute>
        } />

        <Route path="/forum/explore" element={
          <PrivateRoute>
            <DiscoverCommunities />
          </PrivateRoute>
        } />
        
        <Route path="/forum/c/:communityName" element={
          <PrivateRoute>
            <CommunityPage />
          </PrivateRoute>
        } />

        <Route path="/forum/c/:communityName/create" element={
          <PrivateRoute>
            <PostCreate />
          </PrivateRoute>
        } />

        <Route path="/forum/c/:communityName/p/:postId" element={
          <PrivateRoute>
            <PostView />
          </PrivateRoute>
        } />

        {/* Redirect old nexus route */}
        <Route path="/nexus" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
