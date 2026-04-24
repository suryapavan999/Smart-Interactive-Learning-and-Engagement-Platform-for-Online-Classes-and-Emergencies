import React from 'react';
import { cn } from '../../utils/cn';

export default function SummaryCard({ icon: Icon, title, value, sub, className }) {
  return (
    <div className={cn('rounded-2xl p-4 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 border border-gray-200/80 dark:border-gray-800 shadow-sm', className)}>
      <div className="flex items-center gap-3">
        {Icon ? (
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
            <Icon size={18} />
          </div>
        ) : null}
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{title}</div>
          <div className="mt-0.5 text-2xl font-semibold">{value}</div>
          {sub ? <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{sub}</div> : null}
        </div>
      </div>
    </div>
  );
}
