import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/AuthContext';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import ChatInputPage from './pages/ChatInputPage';
import AnalysisPage from './pages/AnalysisPage';
import PreviewPage from './pages/PreviewPage';
import PublishedPage from './pages/PublishedPage';
import ViewPage from './pages/ViewPage';
import ManageProductsPage from './pages/ManageProductsPage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen w-screen flex items-center justify-center font-bold text-indigo-600">UMKM.AI...</div>;
  if (!user) return <Navigate to="/" />;
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/new" 
            element={
              <ProtectedRoute>
                <ChatInputPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/project/:projectId/input" 
            element={
              <ProtectedRoute>
                <ChatInputPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/project/:projectId/generate" 
            element={
              <ProtectedRoute>
                <AnalysisPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/project/:projectId/preview" 
            element={
              <ProtectedRoute>
                <PreviewPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/project/:projectId/products" 
            element={
              <ProtectedRoute>
                <ManageProductsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/project/:projectId/publish" 
            element={
              <ProtectedRoute>
                <PublishedPage />
              </ProtectedRoute>
            } 
          />
          <Route path="/view/:projectId" element={<ViewPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
