import React from 'react';
import { cn } from '../../utils/cn';

export default function QuickActions({ actions = [] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {actions.map((a, idx) => (
        <button
          key={idx}
          onClick={a.onClick}
          className={cn(
            'group flex items-center gap-3 px-5 py-5 rounded-2xl text-left shadow-sm border border-gray-200 dark:border-gray-800',
            'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700',
            a.variant === 'secondary' && 'from-violet-600 to-pink-600 hover:from-violet-700 hover:to-pink-700',
            a.variant === 'neutral' && 'from-gray-900 to-gray-700 hover:from-gray-800 hover:to-gray-700'
          )}
        >
          {a.icon ? (
            <div className="p-2.5 rounded-xl bg-white/15">
              <a.icon size={20} />
            </div>
          ) : null}
          <div>
            <div className="font-semibold">{a.title}</div>
            {a.subtitle ? <div className="text-xs opacity-90">{a.subtitle}</div> : null}
          </div>
        </button>
      ))}
    </div>
  );
}
