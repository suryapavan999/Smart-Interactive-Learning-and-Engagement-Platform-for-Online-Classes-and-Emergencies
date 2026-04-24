import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import TeacherDashboard from './pages/TeacherDashboard.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import TeacherDashboardNew from './pages/TeacherDashboardNew.jsx';
import StudentDashboardNew from './pages/StudentDashboardNew.jsx';
import Classroom from './pages/Classroom.jsx';
import VideoClassroom from './pages/VideoClassroom.jsx';
import RecordedLectures from './pages/RecordedLectures.jsx';
import UploadLecture from './pages/UploadLecture.jsx';
import ReappearedQueries from './pages/ReappearedQueries.jsx';
import QuizAnalytics from './pages/QuizAnalytics.jsx';
import QuizHistory from './pages/QuizHistory.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import Queries from './pages/Queries.jsx';
import QuizLanding from './pages/QuizLanding.jsx';
import Analytics from './pages/Analytics.jsx';
import Profile from './pages/Profile.jsx';
import Settings from './pages/Settings.jsx';
import HelpSupport from './pages/HelpSupport.jsx';
import Announcements from './pages/Announcements.jsx';
import { LiveClassProvider } from './context/LiveClassContext.jsx';
import LiveClassLayout from './layouts/LiveClassLayout.jsx';
import LiveChatPanel from './pages/live/LiveChatPanel.jsx';
import LiveQueriesPanel from './pages/live/LiveQueriesPanel.jsx';
import LiveQuizPanel from './pages/live/LiveQuizPanel.jsx';
import LiveAnalyticsPanel from './pages/live/LiveAnalyticsPanel.jsx';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedRole = localStorage.getItem('role');
    const normalizedRole = storedRole ? storedRole.toString().trim().toLowerCase() : null;
    setIsAuthenticated(!!token);
    setUserRole(normalizedRole);
    setAuthReady(true);
  }, []);

  const setAuth = useCallback((value) => {
    setIsAuthenticated(value);
  }, []);

  const setRole = useCallback((value) => {
    setUserRole(value);
  }, []);

  const showNav = location.pathname !== '/login' && location.pathname !== '/register';

  function ProtectedRoute({ children }) {
    if (!authReady) return null; // or a loader if you prefer
    return isAuthenticated ? children : <Navigate to="/login" replace />;
  }

  function DashboardRouter() {
    if (!userRole) return <Navigate to="/login" replace />;
    return userRole === 'teacher' ? <Navigate to="/teacher-dashboard" replace /> : <Navigate to="/student-dashboard" replace />;
  }

  function TeacherOnlyRoute({ children }) {
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (userRole !== 'teacher') return <Navigate to="/dashboard" replace />;
    return children;
  }

  return (
    <LiveClassProvider userRole={userRole}>
      {showNav && <Navbar isAuthenticated={isAuthenticated} userRole={userRole} setAuth={setAuth} setRole={setRole} />}
      <AnimatePresence mode="wait">
        <Routes location={location}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login setAuth={setAuth} setRole={setRole} />} />
          <Route path="/register" element={<Register setAuth={setAuth} setRole={setRole} />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardRouter /></ProtectedRoute>} />
          <Route path="/teacher-dashboard" element={<ProtectedRoute><TeacherDashboardNew /></ProtectedRoute>} />
          <Route path="/student-dashboard" element={<ProtectedRoute><StudentDashboardNew /></ProtectedRoute>} />
          <Route path="/queries" element={<ProtectedRoute><Queries /></ProtectedRoute>} />
          <Route path="/quiz" element={<ProtectedRoute><QuizLanding /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/help" element={<ProtectedRoute><HelpSupport /></ProtectedRoute>} />
          <Route path="/announcements" element={<ProtectedRoute><Announcements /></ProtectedRoute>} />
          <Route path="/classroom" element={<ProtectedRoute><Classroom /></ProtectedRoute>} />
          <Route path="/classroom/live" element={<ProtectedRoute><LiveClassLayout /></ProtectedRoute>}>
            <Route index element={<LiveChatPanel />} />
            <Route path="chat" element={<LiveChatPanel />} />
            <Route path="queries" element={<LiveQueriesPanel />} />
            <Route path="quiz" element={<LiveQuizPanel />} />
            <Route path="analytics" element={<LiveAnalyticsPanel />} />
          </Route>
          <Route path="/queries/reappeared" element={<ProtectedRoute><ReappearedQueries /></ProtectedRoute>} />
          <Route path="/lectures" element={<ProtectedRoute><RecordedLectures /></ProtectedRoute>} />
          <Route path="/lectures/upload" element={<TeacherOnlyRoute><UploadLecture /></TeacherOnlyRoute>} />
          <Route path="/quizzes/analytics" element={<TeacherOnlyRoute><QuizAnalytics /></TeacherOnlyRoute>} />
          <Route path="/quizzes/history" element={<ProtectedRoute><QuizHistory /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AnimatePresence>
      <ToastContainer position="top-right" autoClose={3000} />
    </LiveClassProvider>
  );
}
