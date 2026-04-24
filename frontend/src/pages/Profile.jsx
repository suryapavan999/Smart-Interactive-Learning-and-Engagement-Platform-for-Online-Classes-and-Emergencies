import React from 'react';

export default function Profile() {
  const name = localStorage.getItem('username') || 'Learner';
  const email = localStorage.getItem('email') || '';
  const role = (localStorage.getItem('role') || 'student').toString().trim().toLowerCase();

  return (
    <div className="min-h-[calc(100vh-56px)] bg-gradient-to-br from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xl font-semibold">
            {name.trim().charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">{name}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{email || 'No email set'}</div>
          </div>
          <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 uppercase tracking-[0.16em]">
            {role}
          </span>
        </div>
        <div className="rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 p-5 text-sm text-gray-600 dark:text-gray-300">
          Profile details and preferences will appear here in a future version.
        </div>
      </div>
    </div>
  );
}
