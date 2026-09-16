import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import Dashboard from './pages/Dashboard';
import UserMatrix from './pages/UserMatrix';
import ContentModeration from './pages/ContentModeration';
import B2BProvisioning from './pages/B2BProvisioning';
import InstitutionDetail from './pages/InstitutionDetail';
import SubjectRegistry from './pages/SubjectRegistry';
import AICore from './pages/AICore';

const AdminApp = () => {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<UserMatrix />} />
        <Route path="content" element={<ContentModeration />} />
        <Route path="b2b" element={<B2BProvisioning />} />
        <Route path="b2b/:id" element={<InstitutionDetail />} />
        <Route path="subjects" element={<SubjectRegistry />} />
        <Route path="ai" element={<AICore />} />
        <Route path="" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  );
};

export default AdminApp;
