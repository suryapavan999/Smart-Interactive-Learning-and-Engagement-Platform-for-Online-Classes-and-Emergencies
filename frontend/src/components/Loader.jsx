import React from 'react';

export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
      <div className="h-5 w-5 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
