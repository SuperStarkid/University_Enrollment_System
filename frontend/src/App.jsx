import React, { lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import './campus-theme.css';
import './student-portal.css';
import './campus-ui.css';
import './campus-continuity.css';
import './campus-blueprint.css';
import './campus-dark.css';
import './campus-product.css';

const EnrollmentLanding = lazy(() => import('./components/EnrollmentLanding'));
const LoginPage = lazy(() => import('./components/LoginPage'));
const StudentDashboard = lazy(() => import('./components/StudentDashboard'));
const EducatorDashboard = lazy(() => import('./components/EducatorDashboard'));

function CampusLoading() {
  return (
    <div className="campus-ui campus-loading min-h-screen flex items-center justify-center">
      <div className="blueprint-loading-panel campus-panel" role="status">
        <img src="/campus-mark.svg" width="34" height="34" alt="" />
        <p>Loading Campus…</p>
      </div>
    </div>
  );
}

function MainContent() {
  const { user, loading } = useAuth();

  if (loading) return <CampusLoading />;

  if (!user) {
    if (window.location.pathname === '/') {
      return <EnrollmentLanding />;
    }
    return <LoginPage initialRegisterMode={new URLSearchParams(window.location.search).get('mode') === 'register'} />;
  }

  if (user.role === 'STUDENT') return <StudentDashboard key={user.id} />;

  return <EducatorDashboard />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Suspense fallback={<CampusLoading />}><a className="campus-skip-link" href="#campus-main">Skip to content</a><MainContent /></Suspense>
      </AuthProvider>
    </ThemeProvider>
  );
}
