import React from 'react';

const roles = [
  { value: 'student', label: 'Student' },
  { value: 'teacher', label: 'Teacher' },
];

export default function RoleSelector({ value, onChange }) {
  const current = (value || 'student').toString().trim().toLowerCase();

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-gray-600 dark:text-gray-300">Role</span>
        <span className="text-[10px] text-gray-400 dark:text-gray-500">Choose how you use FocusED+</span>
      </div>
      <div className="inline-flex rounded-full bg-gray-100/80 dark:bg-gray-900/80 p-1 border border-gray-200/70 dark:border-gray-700/70 text-xs font-medium">
        {roles.map((r) => {
          const active = current === r.value;
          return (
            <button
              key={r.value}
              type="button"
              onClick={() => onChange?.(r.value)}
              className={`px-3 py-1 rounded-full transition-colors ${
                active
                  ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-indigo-600 hover:bg-gray-100/80 dark:hover:bg-gray-800/80'
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
