import React from 'react';

export default function HelpSupport() {
  return (
    <div className="min-h-[calc(100vh-56px)] bg-gradient-to-br from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Help & Support</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Get assistance with FocusED+.</p>
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 text-sm text-gray-600 dark:text-gray-300 space-y-3">
          <p>For now, please reach out to your administrator or support team for help. A dedicated help center will appear here in a future version.</p>
          <ul className="text-xs list-disc list-inside text-gray-500 dark:text-gray-400">
            <li>Check your network connection.</li>
            <li>Reload the page if something looks off.</li>
            <li>Log out and log in again if authentication seems stale.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
