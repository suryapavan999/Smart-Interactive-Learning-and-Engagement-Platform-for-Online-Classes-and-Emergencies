import React from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { motion } from 'framer-motion';
import { PlayCircle, History, BarChart2 } from 'lucide-react';

export default function QuizLanding() {
  const navigate = useNavigate();
  return (
    <div className="min-h-[calc(100vh-56px)] flex">
      <Sidebar />
      <div className="flex-1 p-4 sm:p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Quiz</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Start, review, and analyze quizzes</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <button onClick={() => navigate('/teacher-dashboard')} className="group rounded-2xl p-5 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm text-left">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white inline-flex"><PlayCircle size={18}/></div>
              <div className="mt-3 font-semibold">Start Quiz Session</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Create multi-question live session</div>
            </button>
            <button onClick={() => navigate('/quizzes/history')} className="group rounded-2xl p-5 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm text-left">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white inline-flex"><History size={18}/></div>
              <div className="mt-3 font-semibold">Quiz History</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">View past attempts</div>
            </button>
            <button onClick={() => navigate('/analytics')} className="group rounded-2xl p-5 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm text-left">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white inline-flex"><BarChart2 size={18}/></div>
              <div className="mt-3 font-semibold">Quiz Analytics</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Explore insights</div>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
