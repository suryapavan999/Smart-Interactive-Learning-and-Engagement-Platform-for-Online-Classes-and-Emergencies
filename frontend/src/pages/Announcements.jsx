import React from 'react';

const demoAnnouncements = [
  { id: 1, title: 'Live class at 7 PM today', time: 'Today • 6:30 PM', type: 'live' },
  { id: 2, title: 'New quiz on Chapter 3 published', time: 'Yesterday • 8:15 PM', type: 'quiz' },
  { id: 3, title: 'Lecture recordings updated', time: '2 days ago', type: 'content' },
];

export default function Announcements() {
  return (
    <div className="min-h-[calc(100vh-56px)] bg-gradient-to-br from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Announcements</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Stay updated with class and quiz notifications.</p>
          </div>
        </div>
        <div className="space-y-2">
          {demoAnnouncements.map((a) => (
            <div
              key={a.id}
              className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate max-w-[220px]">
                  {a.title}
                </div>
                <div className="text-[11px] text-gray-500 dark:text-gray-400">{a.time}</div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] uppercase tracking-[0.16em] text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800">
                {a.type}
              </span>
            </div>
          ))}
          {demoAnnouncements.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 p-5 text-sm text-gray-600 dark:text-gray-300">
              No announcements yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
