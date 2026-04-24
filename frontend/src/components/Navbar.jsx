import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon, Sparkles } from 'lucide-react';
import NavLinks from './NavLinks.jsx';
import ProfileDropdown from './ProfileDropdown.jsx';
import MobileDrawer from './MobileDrawer.jsx';
import { useLiveClass } from '../context/LiveClassContext.jsx';

export default function Navbar({ isAuthenticated, userRole, setAuth, setRole }) {
  const [dark, setDark] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const { isActive: liveActive } = useLiveClass() || {};

  const userName = localStorage.getItem('username') || 'Learner';
  const safeRole = (userRole || localStorage.getItem('role') || 'student').toString().trim().toLowerCase();

  useEffect(() => {
    const stored = localStorage.getItem('theme');
    const isDark = stored ? stored === 'dark' : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  }, [dark]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    setAuth(false);
    setRole(null);
    navigate('/login');
  }, [setAuth, setRole, navigate]);

  const goHome = () => {
    if (safeRole === 'teacher') navigate('/teacher-dashboard');
    else navigate('/student-dashboard');
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="sticky top-0 z-40 border-b border-gray-200/80 dark:border-gray-800/80 bg-white/80 dark:bg-gray-950/80 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Logo + Tagline */}
        <button
          onClick={goHome}
          className="flex items-center gap-3 rounded-full px-2 py-1 -ml-1 hover:bg-indigo-50/80 dark:hover:bg-indigo-950/60 transition-colors"
        >
          <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-indigo-500/40">
            <Sparkles size={18} />
          </div>
          <div className="hidden sm:flex flex-col items-start">
            <span className="font-semibold text-sm tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              FocusED+
            </span>
            <span className="text-[10px] uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
              AI-powered learning & preparedness
            </span>
          </div>
        </button>

        {/* Center: Nav links (desktop) + live status */}
        <div className="flex-1 hidden md:flex items-center justify-center">
          <NavLinks
            role={safeRole}
            liveActive={liveActive}
            variant="desktop"
            onNavigate={(path) => navigate(path)}
          />
        </div>

        {/* Right: welcome, live badge, theme toggle, profile + mobile menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Live status badge (compact) */}
          <div className="hidden sm:flex items-center">
            {liveActive && safeRole === 'teacher' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/40 px-2 py-0.5 text-[11px] font-semibold mr-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                Live Class Running
              </span>
            )}
            {liveActive && safeRole !== 'teacher' && (
              <button
                onClick={() => navigate('/classroom/live')}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 px-2 py-0.5 text-[11px] font-semibold mr-1"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Class Online — Join Now
              </button>
            )}
          </div>

          {/* Welcome message (desktop only) */}
          <div className="hidden lg:flex flex-col items-end max-w-[180px]">
            <span className="text-[10px] uppercase tracking-[0.16em] text-gray-400 dark:text-gray-500">Welcome</span>
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate"
            >
              {userName}
              <span className="ml-1">👋</span>
            </motion.span>
          </div>

          {/* Theme toggle (desktop) */}
          <button
            onClick={toggleTheme}
            className="hidden sm:inline-flex w-9 h-9 rounded-full items-center justify-center bg-gray-100/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Profile dropdown (desktop) */}
          <div className="hidden md:block">
            <ProfileDropdown userName={userName} onLogout={logout} />
          </div>

          {/* Mobile: hamburger + live status dot */}
          <div className="flex md:hidden items-center gap-1">
            {liveActive && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            )}
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex flex-col justify-center items-center w-9 h-9 rounded-full bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <span className="w-4 h-[1.5px] bg-gray-700 dark:bg-gray-200 rounded-full mb-[3px]" />
              <span className="w-4 h-[1.5px] bg-gray-700 dark:bg-gray-200 rounded-full" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        role={safeRole}
        userName={userName}
        liveActive={liveActive}
        dark={dark}
        onToggleTheme={toggleTheme}
        onNavigate={(path) => {
          navigate(path);
          setDrawerOpen(false);
        }}
        onLogout={() => {
          setDrawerOpen(false);
          logout();
        }}
      />
    </nav>
  );
}
