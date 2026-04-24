import React from 'react';
import { motion } from 'framer-motion';

export default function AuthCard({ children, mode = 'login' }) {
  const isLogin = mode === 'login';

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-indigo-500/15 via-sky-500/10 to-purple-600/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Left illustration / copy */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-70 pointer-events-none">
          <div className="absolute -top-24 -left-16 w-80 h-80 bg-indigo-500/40 blur-3xl rounded-full" />
          <div className="absolute -bottom-24 -right-10 w-96 h-96 bg-sky-400/30 blur-3xl rounded-full" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_#4F46E5_0,_transparent_50%),radial-gradient(circle_at_bottom,_#38BDF8_0,_transparent_55%)] opacity-70" />
        </div>
        <div className="relative max-w-md space-y-4 text-white">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium backdrop-blur">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            AI-powered learning platform
          </div>
          <h1 className="text-3xl font-semibold leading-tight">
            {isLogin ? 'Welcome back to FocusED+' : 'Create your FocusED+ account'}
          </h1>
          <p className="text-sm text-indigo-50/85">
            Stay ahead with guided live classes, smart quizzes, and AI-assisted query resolution built for modern classrooms.
          </p>
          <ul className="mt-4 space-y-2 text-xs text-indigo-100/90">
            <li>• Live classroom with persistent sessions</li>
            <li>• Smart quizzes and instant analytics</li>
            <li>• Query tracking to never miss a doubt</li>
          </ul>
        </div>
      </div>

      {/* Right form column */}
      <div className="w-full lg:max-w-lg flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl border border-white/60 dark:border-gray-800/80 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md shadow-xl shadow-indigo-500/10 p-5 sm:p-6"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
