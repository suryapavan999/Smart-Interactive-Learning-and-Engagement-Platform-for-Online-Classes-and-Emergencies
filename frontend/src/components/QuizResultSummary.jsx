import React from 'react';
import { motion } from 'framer-motion';
import { RadialBarChart, RadialBar, Legend, ResponsiveContainer } from 'recharts';

export default function QuizResultSummary({ summary, onClose }) {
  if (!summary) return null;
  const total = summary.totalQuestions || 0;
  const correct = summary.correctCount || 0;
  const percent = total ? Math.round((correct / total) * 100) : 0;

  const data = [
    { name: 'Score', value: percent, fill: '#6366F1' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-lg font-semibold">Quiz Session Summary</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Auto-graded results</div>
        </div>
        {onClose && (
          <button onClick={onClose} className="px-3 py-1.5 rounded-md text-sm border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800">Close</button>
        )}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="100%" barSize={18} data={data} startAngle={90} endAngle={90 - (360 * (percent / 100))}>
              <RadialBar dataKey="value" cornerRadius={8} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
        <div className="grid gap-2 content-center">
          <div className="text-3xl font-bold">{correct}/{total}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Correct answers</div>
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm" style={{ background: percent >= 70 ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', color: percent >= 70 ? '#16a34a' : '#ef4444' }}>
            <span className="font-semibold">{percent}%</span>
            <span>{percent >= 70 ? 'Great job!' : 'Keep practicing'}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
