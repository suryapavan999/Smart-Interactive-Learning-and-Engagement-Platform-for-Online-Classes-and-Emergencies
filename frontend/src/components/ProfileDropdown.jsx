import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Settings, HelpCircle, LogOut, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ProfileDropdown({ userName, onLogout }) {
  const [open, setOpen] = useState(false);
  const initials = (userName || 'User').trim().charAt(0).toUpperCase();
  const navigate = useNavigate();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full bg-gray-100/80 dark:bg-gray-800/80 px-2 py-1 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-sm font-semibold">
          {initials}
        </div>
        <ChevronDown size={16} className="text-gray-500 dark:text-gray-400" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-44 rounded-2xl border border-white/20 dark:border-gray-700 bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg shadow-lg shadow-black/10 overflow-hidden z-50"
          >
            <div className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400 border-b border-gray-100/70 dark:border-gray-800/70">
              Signed in as
              <div className="truncate font-medium text-gray-900 dark:text-gray-100 text-[11px]">
                {userName || 'User'}
              </div>
            </div>
            <button
              onClick={() => {
                setOpen(false);
                navigate('/profile');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-indigo-50/80 dark:hover:bg-gray-800/80 text-gray-700 dark:text-gray-200"
            >
              <User size={15} />
              My Profile
            </button>
            <button
              onClick={() => {
                setOpen(false);
                navigate('/settings');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-indigo-50/80 dark:hover:bg-gray-800/80 text-gray-700 dark:text-gray-200"
            >
              <Settings size={15} />
              Settings
            </button>
            <button
              onClick={() => {
                setOpen(false);
                navigate('/help');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-indigo-50/80 dark:hover:bg-gray-800/80 text-gray-700 dark:text-gray-200"
            >
              <HelpCircle size={15} />
              Help & Support
            </button>
            <button
              onClick={() => {
                setOpen(false);
                onLogout?.();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50/80 dark:hover:bg-red-500/10"
            >
              <LogOut size={15} />
              Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
