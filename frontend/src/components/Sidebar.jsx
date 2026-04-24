import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHome, FaComments, FaVideo, FaBook, FaUpload, FaClock, FaChartBar } from 'react-icons/fa';
import { useLiveClass } from '../context/LiveClassContext.jsx';

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const userRole = localStorage.getItem('role');
  const { isActive: classOnline } = useLiveClass() || {};

  const NavLink = ({ to, label, icon: Icon }) => (
    <Link
      to={to}
      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        location.pathname === to 
          ? 'bg-indigo-600 text-white' 
          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}
      onClick={() => setOpen(false)}
    >
      {Icon && <Icon />}
      {label}
    </Link>
  );

  const dashboardPath = userRole === 'teacher' ? '/teacher-dashboard' : '/student-dashboard';
  const inLive = location.pathname.startsWith('/classroom/live') || !!classOnline;
  const navItems = [
    { to: dashboardPath, label: 'Dashboard', icon: FaHome },
    { to: inLive ? '/classroom/live/chat' : '/classroom', label: 'Chat', icon: FaComments },
    { to: '/classroom/live', label: 'Live Class', icon: FaVideo },
    { to: inLive ? '/classroom/live/queries' : '/queries', label: 'Queries', icon: FaClock },
    { to: inLive ? '/classroom/live/quiz' : '/quiz', label: 'Quiz', icon: FaChartBar },
    { to: inLive ? '/classroom/live/analytics' : '/analytics', label: 'Analytics', icon: FaChartBar },
    { to: '/lectures', label: 'Recorded Lectures', icon: FaBook },
  ];

  // Add teacher-only links
  if (userRole === 'teacher') {
    navItems.push({ to: '/lectures/upload', label: 'Upload Lecture', icon: FaUpload });
    navItems.push({ to: '/quizzes/analytics', label: 'Quiz Analytics', icon: FaChartBar });
  }
  if (userRole === 'student') {
    navItems.push({ to: '/quizzes/history', label: 'Quiz History', icon: FaChartBar });
  }

  return (
    <div className="relative">
      <div className="lg:hidden p-2">
        <button 
          onClick={() => setOpen((v) => !v)} 
          className="px-3 py-1.5 rounded-md text-sm border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          Menu
        </button>
      </div>
      <div className="hidden lg:block w-64 shrink-0 border-r border-gray-200 dark:border-gray-800 h-[calc(100vh-56px)] sticky top-14 p-4">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.to} {...item} />
          ))}
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden border-b border-gray-200 dark:border-gray-800 px-4 pb-3"
          >
            <div className="space-y-1">
              {navItems.map((item) => (
                <NavLink key={item.to} {...item} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
