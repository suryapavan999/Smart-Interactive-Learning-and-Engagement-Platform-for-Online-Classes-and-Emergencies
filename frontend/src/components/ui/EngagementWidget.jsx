import React from 'react';
import { ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts';

export default function EngagementWidget({ score = 72, trend = 'up' }) {
  const data = [{ name: 'Engagement', value: Math.min(100, Math.max(0, Number(score) || 0)) }];
  const arrow = trend === 'down' ? '▼' : '▲';
  const color = trend === 'down' ? '#ef4444' : '#22c55e';
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-semibold">Engagement Snapshot</div>
        <div className="text-xs text-gray-500 dark:text-gray-400">Last 7 days</div>
      </div>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" barSize={12} data={data} startAngle={90} endAngle={-270}>
            <RadialBar dataKey="value" fill="#6366F1" cornerRadius={8} />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 text-center">
        <div className="text-2xl font-semibold">{data[0].value}</div>
        <div className="text-xs" style={{ color }}>{arrow} {trend === 'down' ? 'Decreasing' : 'Improving'}</div>
      </div>
    </div>
  );
}
