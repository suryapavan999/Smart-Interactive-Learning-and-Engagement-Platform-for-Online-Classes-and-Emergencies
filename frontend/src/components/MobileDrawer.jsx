import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import NavLinks from './NavLinks.jsx';

export default function MobileDrawer({ open, onClose, role, userName, liveActive, dark, onToggleTheme, onNavigate, onLogout }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-40 md:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button className="absolute inset-0 w-full h-full bg-black/30" onClick={onClose} />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            className="absolute right-0 top-0 h-full w-72 bg-white dark:bg-gray-950 shadow-xl shadow-black/20 flex flex-col p-4"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 dark:text-gray-400">Welcome</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate max-w-[160px]">
                  {userName || 'Learner'}
                </span>
              </div>
              <button
                onClick={onToggleTheme}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
              >
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>

            <NavLinks
              role={role}
              liveActive={liveActive}
              variant="mobile"
              onNavigate={(path) => {
                onNavigate?.(path);
              }}
            />

            <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-2">
              <button
                onClick={onLogout}
                className="w-full px-3 py-2 rounded-md text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20"
              >
                Logout
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
