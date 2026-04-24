import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PersistentJitsiPanel from '../components/live/PersistentJitsiPanel.jsx';
import { useLiveClass } from '../context/LiveClassContext.jsx';
import { AnimatePresence } from 'framer-motion';
import CreateQuizSession from '../components/CreateQuizSession.jsx';
import QuizSessionModal from '../components/QuizSessionModal.jsx';
import LiveControls from '../components/live/LiveControls.jsx';

export default function LiveClassLayout() {
  const { isActive, role, liveQuizSession, clearLiveQuiz } = useLiveClass();
  const [showCreateQuiz, setShowCreateQuiz] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-56px)] flex">
      <Sidebar />
      <div className="flex-1 p-2 sm:p-4">
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr] items-start">
          <div>
            <PersistentJitsiPanel />
          </div>
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3 min-h-[520px]">
            <Outlet />
          </div>
        </div>
      </div>

      {/* Floating Controls for teacher */}
      <LiveControls onStartQuiz={() => setShowCreateQuiz(true)} onViewQueries={() => navigate('/classroom/live/queries')} />

      {/* Create Quiz Session Modal */}
      <AnimatePresence>
        {showCreateQuiz && (
          <CreateQuizSession onClose={() => setShowCreateQuiz(false)} onSessionCreated={() => setShowCreateQuiz(false)} />
        )}
      </AnimatePresence>

      {/* Live Quiz Modal for students */}
      <AnimatePresence>
        {liveQuizSession && role !== 'teacher' && (
          <QuizSessionModal session={liveQuizSession} onClose={clearLiveQuiz} onSubmitted={clearLiveQuiz} />
        )}
      </AnimatePresence>
    </div>
  );
}
