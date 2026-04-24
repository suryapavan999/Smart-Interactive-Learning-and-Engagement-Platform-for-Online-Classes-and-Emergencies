import React from 'react';
import { cn } from '../../utils/cn';

export default function ActivityTimeline({ items = [] }) {
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
      <div className="space-y-4">
        {items.slice(0, 8).map((it, idx) => (
          <div key={idx} className="flex items-start gap-3">
            <div className={cn('mt-0.5 w-2 h-2 rounded-full', it.color || 'bg-indigo-500')}></div>
            <div className="flex-1">
              <div className="text-sm font-medium">{it.title}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{it.time}</div>
            </div>
            {it.pill ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                {it.pill}
              </span>
            ) : null}
          </div>
        ))}
        {items.length === 0 && (
          <div className="text-sm text-gray-500 dark:text-gray-400">No recent activity</div>
        )}
      </div>
    </div>
  );
}
