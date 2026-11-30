import React, { lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import LoginPage from './components/LoginPage';
import StudentDashboard from './components/StudentDashboard';
import './student-portal.css';
import './campus-ui.css';
import EducatorDashboard from './components/EducatorDashboard';

const EnrollmentLanding = lazy(() => import('./components/EnrollmentLanding'));

function MainContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="campus-ui campus-loading min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Connecting to University Enrollment & Prerequisite Engine...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (window.location.pathname === '/') {
      return <Suspense fallback={null}><EnrollmentLanding /></Suspense>;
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
        <MainContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
