import React, { useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Upload from './pages/Upload';
import AdminDashboard from './pages/AdminDashboard';
import AdminReview from './pages/AdminReview';
import AdminUserManagement from './pages/AdminUserManagement';
import FileDetails from './pages/FileDetails';
import Profile from './pages/Profile';
import Subjects from './pages/Subjects.jsx';
import Landing from './pages/Landing';
import Documentation from './pages/Documentation';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Support from './pages/Support';
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import Leaderboard from './pages/Leaderboard';
import VoiceNote from './pages/VoiceNote';
import StudyRoom from './pages/StudyRoom';
import StudyHall from './pages/StudyHall';
import Mentorship from './pages/Mentorship';
import AdminFileReview from './pages/AdminFileReview';
import Navbar from './components/Navbar';
import './index.css';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (allowedRoles && !allowedRoles.includes(user.role) && user.role !== 'Admin') {
    return <Navigate to="/" />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useContext(AuthContext);

  // Apply dark theme by default or system pref
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  const executiveRoles = ['Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD'];

  return (
    <Router>
      <div className="app-layout">
        {user && <Navbar />}
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
          
          <Route path="/" element={!user ? <Landing /> : <Home />} />
          
          <Route path="/documentation" element={<Documentation />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/support" element={<Support />} />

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

          <Route path="/subjects" element={
            <PrivateRoute allowedRoles={['Contributor', ...executiveRoles]}>
              <Subjects />
            </PrivateRoute>
          } />

          <Route path="/executive" element={
            <PrivateRoute allowedRoles={executiveRoles}>
              <ExecutiveDashboard />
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

          <Route path="/study-hall" element={
            <PrivateRoute>
              <StudyHall />
            </PrivateRoute>
          } />

          <Route path="/mentorship" element={
            <PrivateRoute>
              <Mentorship />
            </PrivateRoute>
          } />

          <Route path="/study-room/:roomId" element={
            <PrivateRoute>
              <StudyRoom />
            </PrivateRoute>
          } />

          <Route path="/study-room" element={<Navigate to="/study-hall" />} />

          <Route path="/admin" element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AdminDashboard />
            </PrivateRoute>
          } />
          <Route path="/admin/users" element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AdminUserManagement />
            </PrivateRoute>
          } />
          <Route path="/review" element={
            <PrivateRoute allowedRoles={['Admin', ...executiveRoles]}>
              <AdminReview />
            </PrivateRoute>
          } />
          <Route path="/review/:id" element={
            <PrivateRoute allowedRoles={['Admin', ...executiveRoles]}>
              <AdminFileReview />
            </PrivateRoute>
          } />
        </Routes>
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
