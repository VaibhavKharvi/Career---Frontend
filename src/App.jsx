import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';

// Import Pages
import Landing from './pages/Landing';
import LoginRegister from './pages/LoginRegister';
import Dashboard from './pages/Dashboard';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import CareerRecommendations from './pages/CareerRecommendations';
import SkillGap from './pages/SkillGap';
import LearningRoadmap from './pages/LearningRoadmap';
import InterviewPrep from './pages/InterviewPrep';
import ChatAssistant from './pages/ChatAssistant';
import JobRecommendations from './pages/JobRecommendations';
import ProfileSettings from './pages/ProfileSettings';
import AdminPanel from './pages/AdminPanel';
import AdminLogin from './pages/AdminLogin';
import AdminUsers from './pages/AdminUsers';
import AdminJobs from './pages/AdminJobs';
import AdminActivity from './pages/AdminActivity';
import AdminSettings from './pages/AdminSettings';
import AdminLayout from './components/AdminLayout';

// Protected Route for candidate/general login access
const ProtectedRoute = ({ children }) => {
  const { user, loading, token } = useAuth();
  
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'var(--bg-app)',
        color: 'var(--primary)',
        fontSize: '1.5rem',
        fontWeight: 600
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="animate-float" style={{ fontSize: '2rem' }}>⚡</div>
          <span>Loading Profile...</span>
        </div>
      </div>
    );
  }
  
  if (!user && !token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Admin Gate — completely isolated admin experience
// Shows AdminLogin if not authenticated as admin, AdminPanel if authenticated
const AdminGate = () => {
  const { user, loading, token, logout } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'var(--bg-app)',
        color: 'var(--primary)',
        fontSize: '1.5rem',
        fontWeight: 600
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="animate-float" style={{ fontSize: '2rem' }}>🛡️</div>
          <span>Verifying Access...</span>
        </div>
      </div>
    );
  }

  // If user is logged in as admin → show AdminLayout with nested route
  if (user && user.role === 'admin') {
    return (
      <AdminLayout>
        <Outlet />
      </AdminLayout>
    );
  }

  // If user is logged in but NOT admin → log them out first so admin can log in
  // (avoid conflict between candidate and admin sessions)
  if (user && user.role !== 'admin') {
    logout();
  }

  // Not logged in (or just logged out non-admin) → show AdminLogin
  return <AdminLogin />;
};

// Collapsible sidebar layout shell
const AppLayout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  return (
    <div className="app-container">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      <div className={`main-content ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="page-wrapper">
          {children}
        </div>
      </div>
    </div>
  );
};

function AppContent() {
  const { loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'var(--bg-app)',
        color: 'var(--primary)',
        fontSize: '1.5rem',
        fontWeight: 600
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="animate-float" style={{ fontSize: '2.5rem' }}>✨</div>
          <span style={{ letterSpacing: '2px' }}>CAREER AI IS BOOTING...</span>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<LoginRegister />} />

      {/* Candidate Secured Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
      <Route path="/resume-analyzer" element={<ProtectedRoute><AppLayout><ResumeAnalyzer /></AppLayout></ProtectedRoute>} />
      <Route path="/career-recommendations" element={<ProtectedRoute><AppLayout><CareerRecommendations /></AppLayout></ProtectedRoute>} />
      <Route path="/skill-gap" element={<ProtectedRoute><AppLayout><SkillGap /></AppLayout></ProtectedRoute>} />
      <Route path="/roadmap" element={<ProtectedRoute><AppLayout><LearningRoadmap /></AppLayout></ProtectedRoute>} />
      <Route path="/interview-prep" element={<ProtectedRoute><AppLayout><InterviewPrep /></AppLayout></ProtectedRoute>} />
      <Route path="/chat-assistant" element={<ProtectedRoute><AppLayout><ChatAssistant /></AppLayout></ProtectedRoute>} />
      <Route path="/jobs" element={<ProtectedRoute><AppLayout><JobRecommendations /></AppLayout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><AppLayout><ProfileSettings /></AppLayout></ProtectedRoute>} />

      {/* Admin — Completely separate isolated route (no sidebar, no AppLayout) */}
      <Route path="/admin" element={<AdminGate />}>
        <Route index element={<AdminPanel />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="activity" element={<AdminActivity />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Page Not Found Redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
